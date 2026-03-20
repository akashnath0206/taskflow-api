import { Prisma, TaskStatus } from '@prisma/client';
import { prisma } from '../prisma/client';
import { AppError } from '../utils/AppError';

export interface TaskFilters {
  status?: TaskStatus;
  priority?: string;
  search?: string;
  page?: number;
  limit?: number;
  sortBy?: string;
  order?: 'asc' | 'desc';
}

export async function getTasks(userId: string, filters: TaskFilters) {
  const {
    status,
    search,
    page = 1,
    limit = 10,
    sortBy = 'createdAt',
    order = 'desc',
  } = filters;

  const safeLimit = Math.min(Math.max(Number(limit), 1), 50);
  const safePage = Math.max(Number(page), 1);
  const skip = (safePage - 1) * safeLimit;

  const where: Prisma.TaskWhereInput = {
    userId,
    ...(status && { status }),
    ...(search && {
      OR: [
        { title: { contains: search } },
        { description: { contains: search } },
      ],
    }),
  };

  const allowedSorts = ['createdAt', 'updatedAt', 'title', 'dueDate', 'priority'];
  const safeSort = allowedSorts.includes(sortBy) ? sortBy : 'createdAt';

  const [total, tasks] = await prisma.$transaction([
    prisma.task.count({ where }),
    prisma.task.findMany({
      where,
      skip,
      take: safeLimit,
      orderBy: { [safeSort]: order },
    }),
  ]);

  return {
    tasks,
    pagination: {
      total,
      page: safePage,
      limit: safeLimit,
      totalPages: Math.ceil(total / safeLimit),
      hasMore: safePage * safeLimit < total,
    },
  };
}

export async function getTask(id: string, userId: string) {
  const task = await prisma.task.findFirst({ where: { id, userId } });
  if (!task) throw new AppError('Task not found', 404);
  return task;
}

export async function createTask(
  userId: string,
  data: {
    title: string;
    description?: string;
    priority?: string;
    dueDate?: string;
  },
) {
  return prisma.task.create({
    data: {
      title: data.title,
      description: data.description,
      priority: (data.priority as Prisma.EnumPriorityFilter | undefined) ?? 'MEDIUM',
      dueDate: data.dueDate ? new Date(data.dueDate) : undefined,
      userId,
    } as Prisma.TaskUncheckedCreateInput,
  });
}

export async function updateTask(
  id: string,
  userId: string,
  data: Partial<{
    title: string;
    description: string;
    status: string;
    priority: string;
    dueDate: string | null;
  }>,
) {
  await getTask(id, userId); // throws 404 if not found / not owned

  return prisma.task.update({
    where: { id },
    data: {
      ...(data.title !== undefined && { title: data.title }),
      ...(data.description !== undefined && { description: data.description }),
      ...(data.status !== undefined && { status: data.status as TaskStatus }),
      ...(data.priority !== undefined && { priority: data.priority as Prisma.EnumPriorityFilter }),
      ...(data.dueDate !== undefined && {
        dueDate: data.dueDate ? new Date(data.dueDate) : null,
      }),
    } as Prisma.TaskUncheckedUpdateInput,
  });
}

export async function deleteTask(id: string, userId: string) {
  await getTask(id, userId);
  await prisma.task.delete({ where: { id } });
}

export async function toggleTask(id: string, userId: string) {
  const task = await getTask(id, userId);
  const next: TaskStatus =
    task.status === TaskStatus.COMPLETED
      ? TaskStatus.PENDING
      : TaskStatus.COMPLETED;
  return prisma.task.update({ where: { id }, data: { status: next } });
}
