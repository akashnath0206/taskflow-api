import { Router } from 'express';
import { body } from 'express-validator';
import * as authController from './auth.controller';
import { authenticate } from '../middleware/authenticate';

const router = Router();

// POST /auth/register
router.post(
  '/register',
  [
    body('email').isEmail().normalizeEmail().withMessage('Valid email required'),
    body('username')
      .isAlphanumeric()
      .isLength({ min: 3, max: 20 })
      .withMessage('Username must be 3–20 alphanumeric characters'),
    body('password')
      .isStrongPassword({ minLength: 8, minNumbers: 1, minUppercase: 1 })
      .withMessage(
        'Password must be at least 8 characters with 1 uppercase & 1 number',
      ),
  ],
  authController.register,
);

// POST /auth/login
router.post(
  '/login',
  [
    body('email').isEmail().normalizeEmail(),
    body('password').notEmpty().withMessage('Password is required'),
  ],
  authController.login,
);

// POST /auth/refresh
router.post('/refresh', authController.refresh);

// POST /auth/logout
router.post('/logout', authController.logout);

// POST /auth/logout-all  (requires valid access token)
router.post('/logout-all', authenticate, authController.logoutAll);

// GET /auth/me
router.get('/me', authenticate, authController.me);

export default router;
