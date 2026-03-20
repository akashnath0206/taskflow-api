import 'dotenv/config';
import app from './app';
import { logger } from './utils/logger';
import { prisma } from './prisma/client';

const PORT = process.env.PORT ?? 4000;

async function bootstrap() {
  try {
    await prisma.$connect();
    logger.info('✅ Database connected');

    app.listen(PORT, () => {
      logger.info(`🚀 TaskFlow API running on http://localhost:${PORT}`);
      logger.info(`📖 Environment: ${process.env.NODE_ENV ?? 'development'}`);
    });
  } catch (err) {
    logger.error('❌ Failed to start server', err);
    await prisma.$disconnect();
    process.exit(1);
  }
}

process.on('SIGTERM', async () => {
  logger.info('SIGTERM received. Shutting down gracefully...');
  await prisma.$disconnect();
  process.exit(0);
});

bootstrap();
