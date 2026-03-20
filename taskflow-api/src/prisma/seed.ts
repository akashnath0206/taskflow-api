import { PrismaClient, Priority, TaskStatus } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  const passwordHash = await bcrypt.hash('Password123!', 12);

  const alice = await prisma.user.upsert({
    where: { email: 'alice@taskflow.dev' },
    update: {},
    create: {
      email: 'alice@taskflow.dev',
      username: 'alice',
      passwordHash,
    },
  });

  const bob = await prisma.user.upsert({
    where: { email: 'bob@taskflow.dev' },
    update: {},
    create: {
      email: 'bob@taskflow.dev',
      username: 'bob',
      passwordHash,
    },
  });

  await prisma.task.createMany({
    data: [
      {
        title: 'Design system architecture',
        description: 'Plan the microservices layout for the new platform.',
        status: TaskStatus.COMPLETED,
        priority: Priority.HIGH,
        userId: alice.id,
      },
      {
        title: 'Set up CI/CD pipeline',
        description: 'Configure GitHub Actions with deploy to Railway.',
        status: TaskStatus.IN_PROGRESS,
        priority: Priority.HIGH,
        userId: alice.id,
      },
      {
        title: 'Write API documentation',
        description: 'Document all endpoints using OpenAPI spec.',
        status: TaskStatus.PENDING,
        priority: Priority.MEDIUM,
        userId: alice.id,
        dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      },
      {
        title: 'Add unit tests',
        description: 'Achieve 80% coverage for auth and tasks modules.',
        status: TaskStatus.PENDING,
        priority: Priority.LOW,
        userId: bob.id,
      },
      {
        title: 'Optimize database queries',
        description: 'Add missing indexes and review slow queries.',
        status: TaskStatus.IN_PROGRESS,
        priority: Priority.MEDIUM,
        userId: bob.id,
      },
    ],
    skipDuplicates: true,
  });

  console.log('✅ Seeding complete!');
  console.log('👤 Demo users:');
  console.log('   alice@taskflow.dev / Password123!');
  console.log('   bob@taskflow.dev   / Password123!');
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
