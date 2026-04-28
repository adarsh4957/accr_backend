import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema({
    user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    emergency_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Emergency' },
    title: { type: String, required: true },
    body: { type: String, required: true },
    channel: { type: String, enum: ['in_app', 'push', 'email'], default: 'in_app' },
    is_read: { type: Boolean, default: false },
    sent_at: { type: Date, default: Date.now }
});

export const Notification = mongoose.model('Notification', notificationSchema);
