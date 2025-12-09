import { Router } from 'express';
import { authenticate } from '../middleware/authMiddleware.js';
import { createNotification, listNotifications } from '../controllers/notificationController.js';

const router = Router();
router.use(authenticate);
router.get('/', listNotifications);
router.post('/', createNotification);

export default router;
