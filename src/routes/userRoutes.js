import { Router } from 'express';
import { updateAvatar } from '../controllers/userController.js';
import { authenticate } from '../middleware/authenticate.js';
import { upload } from '../middleware/multer.js';

const userRoutes = Router();

userRoutes.patch('/users/me/avatar', authenticate, upload.single('avatar'), updateAvatar);

export default userRoutes;
