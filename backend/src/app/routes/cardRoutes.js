import { Router } from 'express';
import { authenticate } from '../middleware/authMiddleware.js';
import { issueCard, listCards, updateCardStatus } from '../controllers/cardController.js';
import { validateCardStatus, validateIssueCard } from '../validators/cardValidators.js';

const router = Router();

router.use(authenticate);
router.get('/', listCards);
router.post('/', validateIssueCard, issueCard);
router.patch('/:cardId/status', validateCardStatus, updateCardStatus);

export default router;
