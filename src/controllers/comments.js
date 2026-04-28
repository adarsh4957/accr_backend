import { Comment } from '../models/Comment.js';
import { Emergency } from '../models/Emergency.js';

export const addComment = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { content, is_internal } = req.body;
        
        const emergency = await Emergency.findById(id);
        if (!emergency) return res.status(404).json({ error: 'Emergency not found' });
        
        if (req.user.role === 'user' && emergency.reported_by.toString() !== req.user.id) {
            return res.status(403).json({ error: 'Access denied' });
        }
        if (req.user.role === 'admin' && emergency.city !== req.user.city) {
            return res.status(403).json({ error: 'Access denied' });
        }

        const internal = req.user.role === 'admin' ? !!is_internal : false;

        const comment = new Comment({
            emergency_id: id,
            author_id: req.user.id,
            content,
            is_internal: internal
        });
        await comment.save();

        res.status(201).json(comment);
    } catch (err) {
        next(err);
    }
};

export const getComments = async (req, res, next) => {
    try {
        const { id } = req.params;
        const query = { emergency_id: id };
        if (req.user.role !== 'admin') {
            query.is_internal = false;
        }
        
        const comments = await Comment.find(query).sort({ created_at: 1 });
        res.json(comments);
    } catch (err) {
        next(err);
    }
};
