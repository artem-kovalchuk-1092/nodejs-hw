import { celebrate, Joi, Segments } from 'celebrate';
import mongoose from 'mongoose';
import { TAGS } from '../constants/tags.js';

const noteId = Joi.string()
  .custom((value, helpers) =>
    mongoose.isValidObjectId(value) ? value : helpers.error('any.invalid'),
  )
  .required();

const noteFields = {
  title: Joi.string().min(1).trim(),
  content: Joi.string().allow('').trim(),
  tag: Joi.string().valid(...TAGS),
};

export const getAllNotesSchema = celebrate({
  [Segments.QUERY]: Joi.object({
    page: Joi.number().integer().min(1).default(1),
    perPage: Joi.number().integer().min(5).max(20).default(10),
    tag: Joi.string().valid(...TAGS),
    search: Joi.string().allow(''),
  }),
});

export const noteIdSchema = celebrate({
  [Segments.PARAMS]: Joi.object({ noteId }),
});

export const createNoteSchema = celebrate({
  [Segments.BODY]: Joi.object({
    ...noteFields,
    title: noteFields.title.required(),
  }),
});

export const updateNoteSchema = celebrate({
  [Segments.PARAMS]: Joi.object({ noteId }),
  [Segments.BODY]: Joi.object(noteFields).min(1),
});
