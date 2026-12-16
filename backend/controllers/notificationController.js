const mongoose = require("mongoose");
const Notification = require("../models/Notification");

// GET THE CURRENT USER'S NOTIFICATIONS
exports.getNotifications = async (req, res) => {
  try {
    const [notifications, unreadCount] = await Promise.all([
      Notification.find({ recipient: req.userId })
        .populate("actor", "name profilePicture")
        .populate("clothing", "description descriptionTranslations")
        .sort({ createdAt: -1 })
        .limit(40)
        .lean(),

      Notification.countDocuments({
        recipient: req.userId,
        readAt: null
      })
    ]);

    return res.status(200).json({
      notifications,
      unreadCount
    });
  } catch (error) {
    console.error("Get notifications error:", error.message);
    return res.status(500).json({
      message: "Could not load notifications."
    });
  }
};

// MARK ONE NOTIFICATION AS READ
exports.markNotificationRead = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        message: "Invalid notification ID."
      });
    }

    const notification = await Notification.findOneAndUpdate(
      {
        _id: req.params.id,
        recipient: req.userId,
        readAt: null
      },
      {
        $set: { readAt: new Date() }
      },
      {
        new: true
      }
    );

    return res.status(200).json({
      success: true,
      notification
    });
  } catch (error) {
    console.error("Mark notification read error:", error.message);
    return res.status(500).json({
      message: "Could not update notification."
    });
  }
};

// MARK ALL NOTIFICATIONS AS READ
exports.markAllNotificationsRead = async (req, res) => {
  try {
    await Notification.updateMany(
      {
        recipient: req.userId,
        readAt: null
      },
      {
        $set: { readAt: new Date() }
      }
    );

    return res.status(200).json({
      success: true
    });
  } catch (error) {
    console.error("Mark all notifications read error:", error.message);
    return res.status(500).json({
      message: "Could not update notifications."
    });
  }
};
