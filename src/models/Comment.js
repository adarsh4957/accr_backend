import mongoose from 'mongoose';

const commentSchema = new mongoose.Schema({
    emergency_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Emergency', required: true },
    author_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    content: { type: String, required: true },
    is_internal: { type: Boolean, default: false },
    created_at: { type: Date, default: Date.now }
});

export const Comment = mongoose.model('Comment', commentSchema);
