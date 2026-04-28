import { TimelineEvent } from '../models/TimelineEvent.js';

export const getTimeline = async (req, res, next) => {
    try {
        const { id } = req.params; // emergency ID
        const events = await TimelineEvent.find({ emergency_id: id }).sort({ occurred_at: 1 });
        res.json(events);
    } catch (err) {
        next(err);
    }
};
