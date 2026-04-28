import express from 'express';
import { getTimeline } from '../controllers/timeline.js';

const router = express.Router({ mergeParams: true });

router.get('/', getTimeline);

export default router;
