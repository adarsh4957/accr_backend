import { Notification } from '../models/Notification.js';

export const getNotifications = async (req, res, next) => {
    try {
        const notifications = await Notification.find({ user_id: req.user.id }).sort({ sent_at: -1 });
        res.json(notifications);
    } catch (err) {
        next(err);
    }
};

export const markAsRead = async (req, res, next) => {
    try {
        const { id } = req.params;
        const notification = await Notification.findOneAndUpdate(
            { _id: id, user_id: req.user.id },
            { is_read: true },
            { new: true }
        );
        res.json(notification);
    } catch (err) {
        next(err);
    }
};

export const markAllAsRead = async (req, res, next) => {
    try {
        await Notification.updateMany(
            { user_id: req.user.id, is_read: false },
            { is_read: true }
        );
        res.json({ success: true });
    } catch (err) {
        next(err);
    }
};
