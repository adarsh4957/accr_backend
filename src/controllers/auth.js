import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';

export const register = async (req, res, next) => {
    try {
        const { name, email, phone, password, city, state, role } = req.body;
        
        const existingUser = await User.findOne({ email: email });
        if (existingUser) {
            return res.status(400).json({ error: 'Email already in use' });
        }

        const hashedPassword = await bcrypt.hash(password, 12);
        
        const user = new User({
            name, email, phone, password_hash: hashedPassword, city, state, role: role || 'user'
        });
        await user.save();

        const token = jwt.sign({ id: user._id, role: user.role, city: user.city }, process.env.JWT_SECRET, { expiresIn: '15m' });
        const refreshToken = jwt.sign({ id: user._id }, process.env.JWT_REFRESH_SECRET, { expiresIn: '7d' });

        const userResponse = { id: user._id, name: user.name, email: user.email, role: user.role, city: user.city, state: user.state };
        res.status(201).json({ user: userResponse, token, refreshToken });
    } catch (err) {
        next(err);
    }
};

export const login = async (req, res, next) => {
    try {
        const { email, password } = req.body;
        const user = await User.findOne({ email });

        if (!user || !(await bcrypt.compare(password, user.password_hash))) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        const token = jwt.sign({ id: user._id, role: user.role, city: user.city }, process.env.JWT_SECRET, { expiresIn: '15m' });
        const refreshToken = jwt.sign({ id: user._id }, process.env.JWT_REFRESH_SECRET, { expiresIn: '7d' });

        const userResponse = { id: user._id, name: user.name, email: user.email, role: user.role, city: user.city, state: user.state };
        res.json({ user: userResponse, token, refreshToken });
    } catch (err) {
        next(err);
    }
};

export const refresh = (req, res) => {
    const { refreshToken } = req.body;
    if (!refreshToken) return res.sendStatus(401);

    jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET, async (err, decoded) => {
        if (err) return res.sendStatus(403);
        
        try {
            const user = await User.findById(decoded.id).select('role city');
            if (!user) return res.sendStatus(403);

            const token = jwt.sign({ id: user._id, role: user.role, city: user.city }, process.env.JWT_SECRET, { expiresIn: '15m' });
            res.json({ token });
        } catch(error) {
            res.sendStatus(500);
        }
    });
};

export const getMe = async (req, res, next) => {
    try {
        const user = await User.findById(req.user.id).select('-password_hash');
        if (!user) return res.status(404).json({ error: 'User not found' });
        res.json(user);
    } catch (err) {
        next(err);
    }
};

export const updateMe = async (req, res, next) => {
    try {
        const { name, phone, password } = req.body;
        const updateData = {};
        
        if (password) {
            updateData.password_hash = await bcrypt.hash(password, 12);
        }
        if (name) updateData.name = name;
        if (phone) updateData.phone = phone;
        
        await User.findByIdAndUpdate(req.user.id, updateData);
        res.json({ success: true });
    } catch (err) {
        next(err);
    }
};
