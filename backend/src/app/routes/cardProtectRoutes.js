import { Router } from 'express';
import { authenticate } from '../middleware/authMiddleware.js';
import { freezeCard, issueProtect, unfreezeCard } from '../controllers/cardProtectController.js';

const router = Router();
router.use(authenticate);
router.post('/issue', issueProtect);
router.post('/:cardId/freeze', freezeCard);
router.post('/:cardId/unfreeze', unfreezeCard);

export default router;
