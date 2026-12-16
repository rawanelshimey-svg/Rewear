const mongoose = require("mongoose");
const Clothing = require("../models/Clothing");
const SwipeAction = require("../models/SwipeAction");
const Match = require("../models/Match");
const SwapRequest = require("../models/SwapRequest");
const Notification = require("../models/Notification");

const ACTIVE_REQUEST_STATUSES = ["pending", "accepted"];
const FEED_LIMIT = 40;

const getUserId = (req) => String(req.userId || req.user?._id || "");
const isValidId = (value) => mongoose.isValidObjectId(value);
const idOf = (value) => String(value?._id || value || "");

function formatMatch(match, currentUserId) {
  if (!match) return null;

  const userAId = idOf(match.userA);
  const isUserA = userAId === String(currentUserId);

  return {
    _id: match._id,
    otherUser: isUserA ? match.userB : match.userA,
    myItem: isUserA ? match.itemA : match.itemB,
    theirItem: isUserA ? match.itemB : match.itemA,
    createdAt: match.createdAt
  };
}

// A like is an expression of interest, not a swap request.
async function notifyOwner(user, owner, clothing) {
  try {
    const key = { recipient: owner, actor: user, clothing, type: "piece_liked" };
    await Notification.updateOne(key, { $setOnInsert: key }, { upsert: true });
    return true;
  } catch (error) {
    if (error.code === 11000) return true;
    console.error("Piece like notification failed:", error.message);
    return false;
  }
}

// GET THE CURRENT USER'S SWIPE FEED.
// Prioritize unseen items; once exhausted, cycle through eligible seen items.
// Own, unavailable and pending/accepted swap items are always excluded.
exports.getSwipeFeed = async (req, res) => {
  try {
    const currentUserId = getUserId(req);

    if (!isValidId(currentUserId)) {
      return res.status(401).json({ message: "Please log in to start your journey." });
    }

    const [previousSwipes, activeRequests, ownAvailableItems] = await Promise.all([
      SwipeAction.find({ user: currentUserId }).select("clothing").lean(),
      SwapRequest.find({ status: { $in: ACTIVE_REQUEST_STATUSES } })
        .select("offeredClothing requestedClothing")
        .lean(),
      Clothing.find({
        owner: currentUserId,
        availability: { $ne: false },
        privateOffer: { $ne: true },
        image: { $type: "string", $regex: /\S/ }
      }).select("_id").lean()
    ]);

    const activeRequestItemIds = new Set(
      activeRequests.flatMap((request) => [
        idOf(request.offeredClothing),
        idOf(request.requestedClothing)
      ])
    );
    const ownAvailableCount = ownAvailableItems.filter(
      (ownItem) => !activeRequestItemIds.has(idOf(ownItem._id))
    ).length;
    const hasAvailableItems = ownAvailableCount > 0;

    const requestedExclusions = String(req.query?.excludeIds || "")
      .split(",")
      .filter(isValidId)
      .slice(-150)
      .map(id => new mongoose.Types.ObjectId(id));

    const blockedIds = new Set([
      ...[...activeRequestItemIds].filter(Boolean),
      ...requestedExclusions.map(idOf)
    ]);
    const blockedObjectIds = [...blockedIds]
      .filter(isValidId)
      .map(id => new mongoose.Types.ObjectId(id));

    const eligible = {
      // Include older listings with no availability value; only explicit false is unavailable.
      availability: { $ne: false },
      privateOffer: { $ne: true },
      image: { $type: "string", $regex: /\S/ },
      owner: { $ne: new mongoose.Types.ObjectId(currentUserId) },
      _id: { $nin: blockedObjectIds }
    };
    // Count real, public listings from other members separately from the current
    // user's wardrobe. This makes the empty state explain whether the community
    // feed is genuinely empty instead of implying that the user's own pieces
    // should appear in their discovery deck.
    const eligibleCount = await Clothing.countDocuments(eligible);
    const seenIds = previousSwipes.map(swipe => idOf(swipe.clothing)).filter(Boolean);
    const queryItems = (filter, offset = 0) => Clothing.find(filter)
      .populate("owner", "name")
      .sort({ createdAt: -1, _id: -1 })
      .skip(offset)
      .limit(FEED_LIMIT)
      .lean();

    // First show every unseen eligible listing, regardless of how old it is.
    let items = await queryItems({
      ...eligible,
      _id: { $nin: [...blockedObjectIds, ...seenIds.filter(isValidId).map(id => new mongoose.Types.ObjectId(id))] }
    });
    let replay = false;
    let nextReplayOffset = 0;

    // When the user has seen every eligible listing, cycle through those listings again.
    if (!items.length && seenIds.length) {
      const rawOffset = Number(req.query?.replayOffset || 0);
      let offset = Number.isSafeInteger(rawOffset) && rawOffset >= 0 ? Math.min(rawOffset, 1000000) : 0;
      const seenObjectIds = seenIds.filter(isValidId).map(id => new mongoose.Types.ObjectId(id));
      const seenFilter = {
        ...eligible,
        _id: { $in: seenObjectIds, $nin: blockedObjectIds }
      };
      items = await queryItems(seenFilter, offset);
      if (!items.length && offset > 0) {
        offset = 0;
        items = await queryItems(seenFilter);
      }
      replay = items.length > 0;
      nextReplayOffset = items.length === FEED_LIMIT ? offset + items.length : 0;
    }

    // Lean queries do not apply schema defaults, so normalize legacy records for the client.
    items = items.map(item => ({ ...item, availability: item.availability !== false }));

    return res.status(200).json({
      items,
      hasAvailableItems,
      ownAvailableCount,
      eligibleCount,
      remaining: items.length,
      replay,
      nextReplayOffset
    });
  } catch (error) {
    console.error("Swipe feed error:", error);
    return res.status(500).json({ message: "Could not load the swipe feed." });
  }
};

// SAVE A LIKE/PASS AND NOTIFY THE CLOTHING OWNER.
exports.recordSwipe = async (req, res) => {
  try {
    const currentUserId = getUserId(req);
    const { clothingId, action } = req.body || {};

    if (!isValidId(currentUserId)) {
      return res.status(401).json({ message: "Please log in to continue." });
    }

    if (!isValidId(clothingId)) {
      return res.status(400).json({ message: "Invalid clothing item." });
    }

    if (!["like", "pass"].includes(action)) {
      return res.status(400).json({ message: "Choose like or pass." });
    }

    const item = await Clothing.findById(clothingId).populate("owner", "name");

    if (
      !item ||
      item.privateOffer === true ||
      item.availability === false ||
      typeof item.image !== "string" ||
      !item.image.trim()
    ) {
      return res.status(409).json({ message: "This item is no longer available." });
    }

    const otherUserId = idOf(item.owner);

    if (!otherUserId || otherUserId === currentUserId) {
      return res.status(400).json({ message: "You cannot swipe on your own clothing." });
    }

    const activeRequest = await SwapRequest.findOne({
      status: { $in: ACTIVE_REQUEST_STATUSES },
      $or: [
        { offeredClothing: item._id },
        { requestedClothing: item._id }
      ]
    }).select("_id").lean();

    if (activeRequest) {
      return res.status(409).json({ message: "This item is already part of an active swap request." });
    }

    // A repeat pass never removes a previously saved like. A repeat like
    // upgrades a pass, and the notification upsert is idempotent.
    const key = { user: currentUserId, clothing: item._id };
    const update = action === "like"
      ? { $set: { action: "like", owner: otherUserId } }
      : { $setOnInsert: { action: "pass", owner: otherUserId } };
    let previousSwipe;
    try {
      previousSwipe = await SwipeAction.findOneAndUpdate(key, update, {
        upsert: true, new: false, runValidators: true
      });
    } catch (error) {
      if (error.code !== 11000) throw error;
      previousSwipe = await SwipeAction.findOneAndUpdate(key, update, {
        upsert: false, new: false, runValidators: true
      });
    }
    const alreadyLiked = previousSwipe?.action === "like";
    const notificationSent = action === "like"
      ? await notifyOwner(currentUserId, otherUserId, item._id)
      : false;
    return res.status(200).json({
      success: true, action, alreadyRecorded: Boolean(previousSwipe),
      alreadyLiked, notificationSent,
      savedAction: action === "like" || alreadyLiked ? "like" : "pass"
    });
  } catch (error) {
    console.error("Record swipe error:", error);
    return res.status(500).json({ message: "Could not save your swipe. Please try again." });
  }
};

// GET MATCHES FOR THE CURRENT USER.
exports.getMyMatches = async (req, res) => {
  try {
    const currentUserId = getUserId(req);

    if (!isValidId(currentUserId)) {
      return res.status(401).json({ message: "Please log in first." });
    }

    const matches = await Match.find({
      $or: [{ userA: currentUserId }, { userB: currentUserId }]
    })
      .sort({ createdAt: -1 })
      .populate("userA", "name profileImage profilePicture")
      .populate("userB", "name profileImage profilePicture")
      .populate("itemA")
      .populate("itemB");

    const formatted = matches
      .filter((match) => match.itemA && match.itemB)
      .map((match) => formatMatch(match, currentUserId));

    return res.status(200).json({ matches: formatted });
  } catch (error) {
    console.error("Load matches error:", error);
    return res.status(500).json({ message: "Could not load your matches." });
  }
};

// Only the authenticated user's outgoing and incoming interest is returned.
exports.getMyInterests = async (req, res) => {
  try {
    const user = getUserId(req);
    if (!isValidId(user)) return res.status(401).json({ message: "Please log in first." });
    const [liked, received] = await Promise.all([
      SwipeAction.find({ user, action: "like" }).sort({ createdAt: -1 })
        .populate("clothing").populate("owner", "name").lean(),
      SwipeAction.find({ owner: user, action: "like" }).sort({ createdAt: -1 })
        .populate("clothing").populate("user", "name").lean()
    ]);
    return res.json({ liked: liked.filter(x => x.clothing && x.owner && x.clothing.privateOffer !== true && idOf(x.clothing.owner) !== user && idOf(x.clothing.owner) === idOf(x.owner)), received: received.filter(x => x.clothing && x.user && idOf(x.clothing.owner) === user) });
  } catch (error) {
    console.error("Load interests error:", error);
    return res.status(500).json({ message: "Could not load clothing interests." });
  }
};
