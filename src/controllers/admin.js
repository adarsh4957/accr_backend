import { Emergency } from '../models/Emergency.js';
import { User } from '../models/User.js';

export const getStats = async (req, res, next) => {
    try {
        const { start_date, end_date } = req.query;
        const matchStage = { city: req.user.city };
        
        if (start_date && end_date) {
            matchStage.reported_at = {
                $gte: new Date(start_date),
                $lte: new Date(end_date)
            };
        }

        const [statsResult, categoryResult, avgResult] = await Promise.all([
            Emergency.aggregate([
                { $match: matchStage },
                { $group: { _id: '$status', count: { $sum: 1 } } }
            ]),
            Emergency.aggregate([
                { $match: matchStage },
                { $group: { _id: '$category', count: { $sum: 1 } } }
            ]),
            Emergency.aggregate([
                { $match: matchStage },
                {
                    $group: {
                        _id: null,
                        avg_time_to_acknowledge: { 
                            $avg: { $subtract: ['$acknowledged_at', '$reported_at'] } 
                        },
                        avg_time_to_resolve: { 
                            $avg: { $subtract: ['$resolved_at', '$acknowledged_at'] } 
                        }
                    }
                }
            ])
        ]);

        const avg = avgResult[0] || {};
        
        res.json({
            by_status: statsResult.map(s => ({ status: s._id, count: s.count })),
            by_category: categoryResult.map(c => ({ category: c._id, count: c.count })),
            averages: {
                time_to_acknowledge_seconds: (avg.avg_time_to_acknowledge || 0) / 1000,
                time_to_resolve_seconds: (avg.avg_time_to_resolve || 0) / 1000
            }
        });
    } catch (err) {
        next(err);
    }
};

export const getUsers = async (req, res, next) => {
    try {
        const { role } = req.query;
        const query = { city: req.user.city };
        if (role) query.role = role;
        
        const users = await User.find(query)
            .select('-password_hash')
            .sort({ created_at: -1 });
        res.json(users);
    } catch (err) {
        next(err);
    }
};

export const updateUserRole = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { role } = req.body;
        
        if (!['user', 'admin'].includes(role)) {
            return res.status(400).json({ error: 'Invalid role' });
        }
        
        const user = await User.findOneAndUpdate(
            { _id: id, city: req.user.city },
            { role },
            { new: true }
        ).select('id name email role');
        
        if (!user) return res.status(404).json({ error: 'User not found or access denied' });
        res.json(user);
    } catch (err) {
        next(err);
    }
};
