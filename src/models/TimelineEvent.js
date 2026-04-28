import mongoose from 'mongoose';

const timelineEventSchema = new mongoose.Schema({
    emergency_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Emergency', required: true },
    actor_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    event_type: { type: String, enum: ['status_changed', 'comment_added', 'severity_changed', 'dismissed'], required: true },
    from_status: { type: String },
    to_status: { type: String },
    note: { type: String },
    occurred_at: { type: Date, default: Date.now }
});

export const TimelineEvent = mongoose.model('TimelineEvent', timelineEventSchema);
