import express from 'express';
import { addComment, getComments } from '../controllers/comments.js';

const router = express.Router({ mergeParams: true });

router.post('/', addComment);
router.get('/', getComments);

export default router;
