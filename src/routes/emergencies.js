import express from 'express';
import { submitEmergency, getEmergencies, getMyEmergencies, getEmergencyById, updateStatus, updateSeverity, dismissEmergency, getMetaEnums } from '../controllers/emergencies.js';
import { authenticateToken } from '../middleware/auth.js';
import { requireAdmin } from '../middleware/role.js';
import timelineRoutes from './timeline.js';
import commentRoutes from './comments.js';

const router = express.Router();

router.get('/meta/enums', getMetaEnums);

router.use(authenticateToken);

router.post('/', submitEmergency);
router.get('/', getEmergencies);
router.get('/mine', getMyEmergencies);
router.get('/:id', getEmergencyById);

router.patch('/:id/status', requireAdmin, updateStatus);
router.patch('/:id/severity', requireAdmin, updateSeverity);
router.post('/:id/dismiss', requireAdmin, dismissEmergency);

// Sub-routes for timeline and comments
router.use('/:id/timeline', timelineRoutes);
router.use('/:id/comments', commentRoutes);

export default router;
