import mongoose from 'mongoose';

const emergencySchema = new mongoose.Schema({
    reported_by: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true },
    category: { type: String, enum: ['fire', 'flood', 'accident', 'medical', 'crime', 'infrastructure', 'other'], required: true },
    severity: { type: String, enum: ['low', 'medium', 'high', 'critical'], default: 'medium' },
    status: { type: String, enum: ['pending', 'acknowledged', 'in_progress', 'resolved', 'dismissed'], default: 'pending' },
    description: { type: String, required: true },
    latitude: { type: Number, required: true },
    longitude: { type: Number, required: true },
    address: { type: String, required: true },
    city: { type: String, required: true },
    media_urls: { type: [String], default: [] },
    admin_note: { type: String },
    dismissed_reason: { type: String },
    reported_at: { type: Date, default: Date.now },
    acknowledged_at: { type: Date },
    resolved_at: { type: Date }
});

export const Emergency = mongoose.model('Emergency', emergencySchema);
