import express from 'express';
import {
  register,
  login,
  getMe,
  updateMyProfile,
  updateMyPassword,
  updateMyMembership,
} from '../controllers/auth-controller.js';
import {authenticate} from '../../middlewares/authentication.js';
import {loginLimiter} from '../../middlewares/rate-limit.js';

const router = express.Router();

router.post('/register', register);
router.post('/login', loginLimiter, login);
router.get('/me', authenticate, getMe);
router.patch('/me', authenticate, updateMyProfile);
router.patch('/password', authenticate, updateMyPassword);
router.patch('/membership', authenticate, updateMyMembership);

export default router;
