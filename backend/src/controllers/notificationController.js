import Notification from "../models/Notification.js";

// GET /api/notifications
export async function getNotifications(req, res, next) {
  try {
    const notifications = await Notification.find({ user: req.user._id }).sort({
      timestamp: -1,
    });
    res.json({ notifications });
  } catch (error) {
    next(error);
  }
}

// PATCH /api/notifications/:id/read
export async function markNotificationRead(req, res, next) {
  try {
    const notification = await Notification.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      { read: true },
      { returnDocument: "after" }
    );
    if (!notification) {
      return res.status(404).json({ message: "Notification not found." });
    }
    res.json({ notification });
  } catch (error) {
    next(error);
  }
}

// PATCH /api/notifications/read-all
export async function markAllNotificationsRead(req, res, next) {
  try {
    await Notification.updateMany({ user: req.user._id, read: false }, { read: true });
    res.json({ message: "All notifications marked as read." });
  } catch (error) {
    next(error);
  }
}
