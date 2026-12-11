import { Router } from 'express';
import {
  loginUser,
  logoutUser,
  refreshSession,
  registerUser,
} from '../controllers/authController.js';
import { loginUserSchema, registerUserSchema } from '../validations/authValidation.js';

const authRoutes = Router();

authRoutes.post('/auth/register', registerUserSchema, registerUser);
authRoutes.post('/auth/login', loginUserSchema, loginUser);
authRoutes.post('/auth/refresh', refreshSession);
authRoutes.post('/auth/logout', logoutUser);

export default authRoutes;
