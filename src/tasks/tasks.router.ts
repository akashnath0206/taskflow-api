import { Router } from 'express';
import { body } from 'express-validator';
import * as tasksController from './tasks.controller';
import { authenticate } from '../middleware/authenticate';

const router = Router();
router.use(authenticate); // All task routes require auth

const createValidation = [
  body('title').trim().notEmpty().isLength({ max: 200 }).withMessage('Title is required (max 200 chars)'),
  body('description').optional().isString().isLength({ max: 2000 }),
  body('priority').optional().isIn(['LOW', 'MEDIUM', 'HIGH']),
  body('dueDate').optional({ nullable: true }).isISO8601().withMessage('dueDate must be ISO 8601'),
];

const updateValidation = [
  body('title').optional().trim().notEmpty().isLength({ max: 200 }),
  body('description').optional({ nullable: true }).isString().isLength({ max: 2000 }),
  body('status').optional().isIn(['PENDING', 'IN_PROGRESS', 'COMPLETED']),
  body('priority').optional().isIn(['LOW', 'MEDIUM', 'HIGH']),
  body('dueDate').optional({ nullable: true }).isISO8601(),
];

router.route('/')
  .get(tasksController.list)
  .post(createValidation, tasksController.create);

router.route('/:id')
  .get(tasksController.getOne)
  .patch(updateValidation, tasksController.update)
  .delete(tasksController.remove);

router.patch('/:id/toggle', tasksController.toggle);

export default router;
