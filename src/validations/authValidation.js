import { celebrate, Joi, Segments } from 'celebrate';

export const registerUserSchema = celebrate({
  [Segments.BODY]: Joi.object({
    username: Joi.string().trim().min(1).required(),
    email: Joi.string().email().trim().lowercase().required(),
    password: Joi.string().min(8).required(),
  }),
});

export const loginUserSchema = celebrate({
  [Segments.BODY]: Joi.object({
    email: Joi.string().email().trim().lowercase().required(),
    password: Joi.string().required(),
  }),
});
