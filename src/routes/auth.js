import express from 'express';
import { register, login, refresh, getMe, updateMe } from '../controllers/auth.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

router.post('/register', register);
router.post('/login', login);
router.post('/refresh', refresh);
router.post('/logout', authenticateToken, (req, res) => {
    // In a full app, we might blacklist the refresh token in the DB here
    res.json({ success: true, message: 'Logged out successfully' });
});
router.get('/me', authenticateToken, getMe);
router.patch('/me', authenticateToken, updateMe);

export default router;
