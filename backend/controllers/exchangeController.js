const SwapRequest = require("../models/SwapRequest");
const Clothing = require("../models/Clothing");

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
    res.status(500).json({
      message: "Failed to get incoming requests"
    });
  }
};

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

      const result = await Clothing.updateMany(
        {
          _id: {
            $in: [
              request.offeredClothing,
              request.requestedClothing
            ]
          },
          availability: true
        },
        { $set: { availability: false } },
        { session }
      );

      if (result.modifiedCount !== 2) {
        throw new Error("ITEMS_UNAVAILABLE");
      }

      request.status = "accepted";
      await request.save({ session });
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

    res.status(500).json({
      message: "Failed to accept swap request"
    });
  } finally {
    await session.endSession();
  }
};

const rejectSwapRequest = async (req, res) => {
  try {
    const request = await SwapRequest.findOneAndUpdate(
      {
        _id: req.params.id,
        receiver: req.userId,
        status: "pending"
      },
      { $set: { status: "rejected" } },
      { new: true }
    );

    if (!request) {
      return res.status(404).json({
        message: "Pending swap request not found"
      });
    }

    res.status(200).json({
      message: "Swap request rejected",
      request
    });

  } catch (error) {
    res.status(500).json({
      message: "Failed to reject swap request"
    });
  }
};

const completeExchange = async (req, res) => {
  try {
    const request = await SwapRequest.findOneAndUpdate(
      {
        _id: req.params.id,
        status: "accepted",
        $or: [
          { requester: req.userId },
          { receiver: req.userId }
        ]
      },
      { $set: { status: "completed" } },
      { new: true }
    );

    if (!request) {
      return res.status(404).json({
        message: "Accepted exchange not found"
      });
    }

    res.status(200).json({
      message: "Exchange completed successfully",
      request
    });

  } catch (error) {
    res.status(500).json({
      message: "Failed to complete exchange"
    });
  }
};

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
    res.status(500).json({
      message: "Failed to get exchange history"
    });
  }
};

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
    res.status(500).json({
      message: "Failed to get active exchanges"
    });
  }
};

module.exports = {
  getIncomingRequests,
  acceptSwapRequest,
  rejectSwapRequest,
  completeExchange,
  getExchangeHistory,
  getActiveExchanges
};