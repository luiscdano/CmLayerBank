import { Router } from 'express';
import { register, login, refresh, me, logout } from '../controllers/authController.js';
import {
  validateLogin,
  validateRefresh,
  validateRegister,
  validateLogout
} from '../validators/authValidators.js';
import { authenticate } from '../middleware/authMiddleware.js';

const router = Router();

router.post('/register', validateRegister, register);
router.post('/login', validateLogin, login);
router.post('/refresh', validateRefresh, refresh);
router.get('/me', authenticate, me);
router.post('/logout', authenticate, validateLogout, logout);

export default router;
