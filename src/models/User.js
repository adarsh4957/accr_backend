import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    phone: { type: String },
    password_hash: { type: String, required: true },
    role: { type: String, enum: ['user', 'admin'], default: 'user' },
    city: { type: String, required: true },
    state: { type: String, required: true }
}, { timestamps: { createdAt: 'created_at', updatedAt: false } });

export const User = mongoose.model('User', userSchema);
