import express from 'express';
import { getStats, getUsers, updateUserRole } from '../controllers/admin.js';
import { authenticateToken } from '../middleware/auth.js';
import { requireAdmin } from '../middleware/role.js';

const router = express.Router();

router.use(authenticateToken);
router.use(requireAdmin);

router.get('/stats', getStats);
router.get('/users', getUsers);
router.patch('/users/:id/role', updateUserRole);

export default router;
