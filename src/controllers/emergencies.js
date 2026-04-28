import { Emergency } from '../models/Emergency.js';
import { TimelineEvent } from '../models/TimelineEvent.js';
import { Notification } from '../models/Notification.js';
import { User } from '../models/User.js';
import { sendNotificationToUser } from '../websocket/ws.js';
import mongoose from 'mongoose';

export const submitEmergency = async (req, res, next) => {
    try {
        const { title, category, description, latitude, longitude, address, severity, media_urls } = req.body;
        
        const emergency = new Emergency({
            reported_by: req.user.id,
            title, category, severity: severity || 'medium', description,
            latitude, longitude, address, city: req.user.city,
            media_urls: media_urls || []
        });
        await emergency.save();

        // Notify city admins
        const admins = await User.find({ role: 'admin', city: req.user.city }).select('_id');
        for (let admin of admins) {
            const notif = new Notification({
                user_id: admin._id,
                emergency_id: emergency._id,
                title: 'New Emergency Reported',
                body: `A new ${category} emergency was reported in your city.`
            });
            await notif.save();
            sendNotificationToUser(admin._id.toString(), { type: 'notification', data: notif });
        }

        res.status(201).json(emergency);
    } catch (err) {
        next(err);
    }
};

export const getEmergencies = async (req, res, next) => {
    try {
        const query = req.user.role === 'user' ? { reported_by: req.user.id } : { city: req.user.city };
        const emergencies = await Emergency.find(query).sort({ reported_at: -1 });
        res.json(emergencies);
    } catch (err) {
        next(err);
    }
};

export const getMyEmergencies = async (req, res, next) => {
    try {
        const emergencies = await Emergency.find({ reported_by: req.user.id }).sort({ reported_at: -1 });
        res.json(emergencies);
    } catch (err) {
        next(err);
    }
};

export const getEmergencyById = async (req, res, next) => {
    try {
        const { id } = req.params;
        const emergency = await Emergency.findById(id);
        
        if (!emergency) return res.status(404).json({ error: 'Emergency not found' });
        
        if (req.user.role === 'user' && emergency.reported_by.toString() !== req.user.id) {
            return res.status(403).json({ error: 'Access denied' });
        }
        if (req.user.role === 'admin' && emergency.city !== req.user.city) {
            return res.status(403).json({ error: 'Access denied' });
        }
        
        res.json(emergency);
    } catch (err) {
        next(err);
    }
};

export const updateStatus = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { status, admin_note } = req.body;
        
        const validTransitions = {
            'pending': ['acknowledged', 'dismissed'],
            'acknowledged': ['in_progress', 'dismissed'],
            'in_progress': ['resolved'],
            'resolved': [],
            'dismissed': []
        };

        const emergency = await Emergency.findById(id);
        if (!emergency) throw new Error('Not found');
        if (emergency.city !== req.user.city) throw new Error('Access denied');
        
        if (!validTransitions[emergency.status].includes(status)) {
            return res.status(422).json({ error: 'Invalid status transition' });
        }

        const oldStatus = emergency.status;
        emergency.status = status;
        emergency.admin_note = admin_note;
        if (status === 'acknowledged') emergency.acknowledged_at = new Date();
        if (status === 'resolved' || status === 'dismissed') emergency.resolved_at = new Date();
        
        await emergency.save();

        const event = new TimelineEvent({
            emergency_id: id,
            actor_id: req.user.id,
            event_type: 'status_changed',
            from_status: oldStatus,
            to_status: status,
            note: admin_note
        });
        await event.save();

        const notif = new Notification({
            user_id: emergency.reported_by,
            emergency_id: id,
            title: 'Emergency Status Updated',
            body: `Your report status is now ${status}.`
        });
        await notif.save();
        sendNotificationToUser(emergency.reported_by.toString(), { type: 'notification', data: notif });

        res.json(emergency);
    } catch (err) {
        if (err.message === 'Not found') return res.status(404).json({ error: 'Emergency not found' });
        if (err.message === 'Access denied') return res.status(403).json({ error: 'Access denied' });
        next(err);
    }
};

export const updateSeverity = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { severity } = req.body;
        
        const emergency = await Emergency.findOneAndUpdate(
            { _id: id, city: req.user.city },
            { severity },
            { new: true }
        );
        if (!emergency) return res.status(404).json({ error: 'Emergency not found or access denied' });
        
        await TimelineEvent.create({
            emergency_id: id,
            actor_id: req.user.id,
            event_type: 'severity_changed',
            note: `Severity updated to ${severity}`
        });

        res.json(emergency);
    } catch (err) {
        next(err);
    }
};

export const dismissEmergency = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { reason } = req.body;
        if (!reason) return res.status(400).json({ error: 'Reason required for dismissal' });

        const emergency = await Emergency.findById(id);
        if (!emergency) throw new Error('Not found');
        if (emergency.city !== req.user.city) throw new Error('Access denied');
        if (emergency.status === 'resolved' || emergency.status === 'dismissed') {
            return res.status(422).json({ error: 'Cannot dismiss from current status' });
        }

        const oldStatus = emergency.status;
        emergency.status = 'dismissed';
        emergency.dismissed_reason = reason;
        emergency.resolved_at = new Date();
        await emergency.save();

        await TimelineEvent.create([{
            emergency_id: id,
            actor_id: req.user.id,
            event_type: 'dismissed',
            from_status: oldStatus,
            to_status: 'dismissed',
            note: reason
        }]);

        const notif = new Notification({
            user_id: emergency.reported_by,
            emergency_id: id,
            title: 'Emergency Dismissed',
            body: `Your report was dismissed: ${reason}`
        });
        await notif.save();
        sendNotificationToUser(emergency.reported_by.toString(), { type: 'notification', data: notif });

        res.json(emergency);
    } catch (err) {
        if (err.message === 'Not found') return res.status(404).json({ error: 'Emergency not found' });
        if (err.message === 'Access denied') return res.status(403).json({ error: 'Access denied' });
        next(err);
    }
};

export const getMetaEnums = (req, res) => {
    res.json({
        categories: ['fire', 'flood', 'accident', 'medical', 'crime', 'infrastructure', 'other'],
        severities: ['low', 'medium', 'high', 'critical']
    });
};
