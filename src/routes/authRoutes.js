import { Router } from 'express';
import { celebrate, Segments } from 'celebrate';
import {
  loginUser,
  logoutUser,
  requestResetEmail,
  resetPassword,
  refreshUserSession,
  registerUser,
} from '../controllers/authController.js';
import {
  loginUserSchema,
  registerUserSchema,
  requestResetEmailSchema,
  resetPasswordSchema,
} from '../validations/authValidation.js';

const authRoutes = Router();

authRoutes.post(
  '/auth/register',
  celebrate({ [Segments.BODY]: registerUserSchema }),
  registerUser,
);
authRoutes.post('/auth/login', celebrate({ [Segments.BODY]: loginUserSchema }), loginUser);
authRoutes.post('/auth/refresh', refreshUserSession);
authRoutes.post('/auth/logout', logoutUser);
authRoutes.post(
  '/auth/request-reset-email',
  celebrate({ [Segments.BODY]: requestResetEmailSchema }),
  requestResetEmail,
);
authRoutes.post(
  '/auth/reset-password',
  celebrate({ [Segments.BODY]: resetPasswordSchema }),
  resetPassword,
);

export default authRoutes;
