import { Request, Response, NextFunction } from 'express';
import { validationResult } from 'express-validator';
import * as tasksService from './tasks.service';
import { AppError } from '../utils/AppError';

function validate(req: Request) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    throw new AppError(errors.array().map((e) => e.msg).join(', '), 400);
  }
}

export async function list(req: Request, res: Response, next: NextFunction) {
  try {
    const { status, search, page, limit, sortBy, order } = req.query as Record<string, string>;
    const result = await tasksService.getTasks(req.user!.sub, {
      status: status as tasksService.TaskFilters['status'],
      search,
      page: page ? Number(page) : undefined,
      limit: limit ? Number(limit) : undefined,
      sortBy,
      order: order as 'asc' | 'desc' | undefined,
    });
    res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
}

export async function getOne(req: Request, res: Response, next: NextFunction) {
  try {
    const task = await tasksService.getTask(req.params.id, req.user!.sub);
    res.json({ success: true, data: { task } });
  } catch (err) {
    next(err);
  }
}

export async function create(req: Request, res: Response, next: NextFunction) {
  try {
    validate(req);
    const task = await tasksService.createTask(req.user!.sub, req.body as { title: string; description?: string; priority?: string; dueDate?: string });
    res.status(201).json({ success: true, data: { task } });
  } catch (err) {
    next(err);
  }
}

export async function update(req: Request, res: Response, next: NextFunction) {
  try {
    validate(req);
    const task = await tasksService.updateTask(req.params.id, req.user!.sub, req.body as Record<string, string>);
    res.json({ success: true, data: { task } });
  } catch (err) {
    next(err);
  }
}

export async function remove(req: Request, res: Response, next: NextFunction) {
  try {
    await tasksService.deleteTask(req.params.id, req.user!.sub);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}

export async function toggle(req: Request, res: Response, next: NextFunction) {
  try {
    const task = await tasksService.toggleTask(req.params.id, req.user!.sub);
    res.json({ success: true, data: { task } });
  } catch (err) {
    next(err);
  }
}
