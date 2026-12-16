
const SwapRequest = require("../models/SwapRequest");
const Clothing = require("../models/Clothing");
const Notification = require("../models/Notification");
const { transferExchangePieces } = require("../services/ownershipTransfer");
const {
  normalizeDestination,
  awardExchangeStamps
} = require("../services/passportService");

async function createNotificationSafely(notification) {
  try {
    await Notification.create(notification);
  } catch (error) {
    // Notifications are supplementary; never undo a successful exchange action.
    console.error("Notification creation failed:", error.message);
  }
}

// ==========================================
// GET INCOMING REQUESTS
// ==========================================

const getIncomingRequests = async (req, res) => {
  try {
    const requests = await SwapRequest.find({
      receiver: req.userId
    })
      .populate("requester", "name")
      .populate("offeredClothing")
      .populate("requestedClothing")
      .sort({ createdAt: -1 });

    res.status(200).json(requests);

  } catch (error) {
    console.error("Incoming requests error:", error);

    res.status(500).json({
      message: "Failed to get incoming requests"
    });
  }
};

// ==========================================
// ACCEPT SWAP REQUEST
// ==========================================

const acceptSwapRequest = async (req, res) => {
  const session = await SwapRequest.startSession();

  try {
    let request;

    await session.withTransaction(async () => {

      request = await SwapRequest.findOne({
        _id: req.params.id,
        receiver: req.userId,
        status: "pending"
      }).session(session);

      if (!request) {
        throw new Error("REQUEST_NOT_FOUND");
      }

      if (String(request.requester) === String(request.receiver) ||
          String(request.offeredClothing) === String(request.requestedClothing)) {
        throw new Error("ITEMS_UNAVAILABLE");
      }
      // Verify ownership again at acceptance: older requests may be stale.
      const offered = await Clothing.updateOne(
        { _id: request.offeredClothing, owner: request.requester, availability: true },
        { $set: { availability: false } }, { session }
      );
      const requested = await Clothing.updateOne(
        { _id: request.requestedClothing, owner: request.receiver, availability: true, privateOffer: { $ne: true } },
        { $set: { availability: false } }, { session }
      );
      if (offered.modifiedCount !== 1 || requested.modifiedCount !== 1) {
        throw new Error("ITEMS_UNAVAILABLE");
      }

      request.status = "accepted";

      await request.save({ session });
    });

    await createNotificationSafely({
      recipient: request.requester,
      actor: req.userId,
      type: "swap_accepted",
      swapRequest: request._id
    });

    res.status(200).json({
      message: "Swap request accepted",
      request
    });

  } catch (error) {

    if (error.message === "REQUEST_NOT_FOUND") {
      return res.status(404).json({
        message: "Pending swap request not found"
      });
    }

    if (error.message === "ITEMS_UNAVAILABLE") {
      return res.status(409).json({
        message: "One or both items are unavailable"
      });
    }

    console.error("Accept request error:", error);

    res.status(500).json({
      message: "Failed to accept swap request"
    });

  } finally {
    await session.endSession();
  }
};

// ==========================================
// REJECT SWAP REQUEST
// ==========================================

const rejectSwapRequest = async (req, res) => {
  try {

    const request = await SwapRequest.findOneAndUpdate(
      {
        _id: req.params.id,
        receiver: req.userId,
        status: "pending"
      },
      {
        $set: {
          status: "rejected"
        }
      },
      {
        new: true
      }
    );

    if (!request) {
      return res.status(404).json({
        message: "Pending swap request not found"
      });
    }

    await createNotificationSafely({
      recipient: request.requester,
      actor: req.userId,
      type: "swap_rejected",
      swapRequest: request._id
    });

    res.status(200).json({
      message: "Swap request rejected",
      request
    });

  } catch (error) {

    console.error("Reject request error:", error);

    res.status(500).json({
      message: "Failed to reject swap request"
    });
  }
};

// ==========================================
// CONFIRM EXCHANGE LOCATION
// BOTH USERS MUST CONFIRM
// ==========================================

const completeExchange = async (req, res) => {
  const session = await SwapRequest.startSession();

  let responseData = null;
  let notificationEntries = [];

  try {
    await session.withTransaction(async () => {
      // Reset this inside the transaction callback because MongoDB may retry it.
      notificationEntries = [];

      const request = await SwapRequest.findOne({
        _id: req.params.id,
        status: "accepted",
        $or: [
          { requester: req.userId },
          { receiver: req.userId }
        ]
      }).session(session);

      if (!request) {
        throw new Error("EXCHANGE_NOT_FOUND");
      }

      const destination = normalizeDestination(
        req.body?.destination
      );

      if (!destination) {
        throw new Error("INVALID_DESTINATION");
      }

      const currentUserId = req.userId.toString();
      const requesterId = request.requester.toString();
      const receiverId = request.receiver.toString();

      if (!Array.isArray(request.locationConfirmations)) {
        request.locationConfirmations = [];
      }

      const confirmations = request.locationConfirmations;

      const alreadyConfirmedThisDestination = confirmations.some(
        (confirmation) =>
          confirmation.user.toString() === currentUserId &&
          confirmation.destination === destination
      );

      const ownConfirmation = confirmations.find(
        (confirmation) =>
          confirmation.user.toString() === currentUserId
      );

      const destinationChanged =
        request.exchangeDestination !== destination ||
        confirmations.some(
          (confirmation) =>
            confirmation.destination !== destination
        );

      // A changed destination resets the other participant's confirmation.
      if (destinationChanged) {
        request.exchangeDestination = destination;
        request.locationConfirmations = [
          {
            user: req.userId,
            destination,
            confirmedAt: new Date()
          }
        ];
      } else if (ownConfirmation) {
        ownConfirmation.confirmedAt = new Date();
      } else {
        request.locationConfirmations.push({
          user: req.userId,
          destination,
          confirmedAt: new Date()
        });
      }

      const requesterConfirmed =
        request.locationConfirmations.some(
          (confirmation) =>
            confirmation.user.toString() === requesterId &&
            confirmation.destination === destination
        );

      const receiverConfirmed =
        request.locationConfirmations.some(
          (confirmation) =>
            confirmation.user.toString() === receiverId &&
            confirmation.destination === destination
        );

      const bothConfirmed =
        requesterConfirmed && receiverConfirmed;

      let currentUserPassport = null;

      if (bothConfirmed) {
        // Both ownership transfers and both passport awards commit together.
        await transferExchangePieces(request, session);
        // The passport service awards the selected destination and,
        // for special destinations, its associated governorate too.
        const requesterPassport = await awardExchangeStamps({
          userId: request.requester,
          exchangeId: request._id,
          destination,
          session
        });

        const receiverPassport = await awardExchangeStamps({
          userId: request.receiver,
          exchangeId: request._id,
          destination,
          session
        });

        currentUserPassport =
          currentUserId === requesterId
            ? requesterPassport
            : receiverPassport;

        request.status = "completed";

        notificationEntries = [
          {
            recipient: request.requester,
            actor: req.userId,
            type: "exchange_completed",
            swapRequest: request._id,
            destination
          },
          {
            recipient: request.receiver,
            actor: req.userId,
            type: "exchange_completed",
            swapRequest: request._id,
            destination
          }
        ];
      } else if (!alreadyConfirmedThisDestination) {
        const otherParticipant =
          currentUserId === requesterId
            ? request.receiver
            : request.requester;

        notificationEntries = [
          {
            recipient: otherParticipant,
            actor: req.userId,
            type: "destination_confirmation",
            swapRequest: request._id,
            destination
          }
        ];
      }

      await request.save({ session });

      responseData = {
        message: bothConfirmed
          ? "Both participants confirmed. Exchange completed."
          : "Confirmation saved. Waiting for the other participant.",

        completed: bothConfirmed,
        request,

        newlyUnlockedStamps:
          currentUserPassport?.newlyUnlockedStamps || [],

        passportProgress:
          currentUserPassport?.progress || null
      };
    });

    // Notifications are saved after the exchange transaction commits.
    // A notification outage must not undo a completed exchange.
    if (notificationEntries.length) {
      try {
        await Notification.insertMany(notificationEntries);
      } catch (notificationError) {
        console.error(
          "Exchange notification creation failed:",
          notificationError.message
        );
      }
    }

    return res.status(200).json(responseData);

  } catch (error) {
    if (error.message === "EXCHANGE_NOT_FOUND") {
      return res.status(404).json({
        message: "Accepted exchange not found"
      });
    }

    if (error.message === "OWNERSHIP_CONFLICT") {
      return res.status(409).json({ message: "An exchange item is missing or its ownership has changed. No transfer or stamp was applied." });
    }

    if (error.message === "INVALID_DESTINATION") {
      return res.status(400).json({
        message: "Please select a valid Egyptian destination."
      });
    }

    console.error("Exchange completion error:", error);

    return res.status(500).json({
      message: "Failed to confirm exchange location."
    });

  } finally {
    await session.endSession();
  }
};

// GET EXCHANGE HISTORY
// ==========================================

const getExchangeHistory = async (req, res) => {
  try {

    const exchanges = await SwapRequest.find({
      status: "completed",
      $or: [
        { requester: req.userId },
        { receiver: req.userId }
      ]
    })
      .populate("requester", "name")
      .populate("receiver", "name")
      .populate("offeredClothing")
      .populate("requestedClothing")
      .sort({ updatedAt: -1 });

    res.status(200).json(exchanges);

  } catch (error) {

    console.error("Exchange history error:", error);

    res.status(500).json({
      message: "Failed to get exchange history"
    });
  }
};

// ==========================================
// GET ACTIVE EXCHANGES
// ==========================================

const getActiveExchanges = async (req, res) => {
  try {

    const exchanges = await SwapRequest.find({
      status: "accepted",
      $or: [
        { requester: req.userId },
        { receiver: req.userId }
      ]
    })
      .populate("requester", "name")
      .populate("receiver", "name")
      .populate("offeredClothing")
      .populate("requestedClothing")
      .sort({ updatedAt: -1 });

    res.status(200).json(exchanges);

  } catch (error) {

    console.error("Active exchanges error:", error);

    res.status(500).json({
      message: "Failed to get active exchanges"
    });
  }
};

// ==========================================
// EXPORT CONTROLLER FUNCTIONS
// ==========================================

module.exports = {
  getIncomingRequests,
  acceptSwapRequest,
  rejectSwapRequest,
  completeExchange,
  getExchangeHistory,
  getActiveExchanges
};
