import { Router } from 'express';
import { celebrate, Segments } from 'celebrate';
import { authenticate } from '../middleware/authenticate.js';
import {
  createNote,
  deleteNote,
  getAllNotes,
  getNoteById,
  updateNote,
} from '../controllers/notesController.js';
import {
  createNoteSchema,
  getAllNotesSchema,
  noteIdSchema,
  updateNoteSchema,
} from '../validations/notesValidation.js';

const notesRoutes = Router();

notesRoutes.get(
  '/notes',
  authenticate,
  celebrate({ [Segments.QUERY]: getAllNotesSchema }),
  getAllNotes,
);
notesRoutes.get(
  '/notes/:noteId',
  authenticate,
  celebrate({ [Segments.PARAMS]: noteIdSchema }),
  getNoteById,
);
notesRoutes.post(
  '/notes',
  authenticate,
  celebrate({ [Segments.BODY]: createNoteSchema }),
  createNote,
);
notesRoutes.patch(
  '/notes/:noteId',
  authenticate,
  celebrate({
    [Segments.PARAMS]: noteIdSchema,
    [Segments.BODY]: updateNoteSchema,
  }),
  updateNote,
);
notesRoutes.delete(
  '/notes/:noteId',
  authenticate,
  celebrate({ [Segments.PARAMS]: noteIdSchema }),
  deleteNote,
);

export default notesRoutes;
