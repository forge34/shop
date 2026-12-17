import { createPrismaClient } from '@shop/db/client';
import { createApp } from './app.js';
import { loadConfig } from './config.js';

const config = loadConfig();
const prisma = createPrismaClient(process.env.DATABASE_URL);
const app = createApp({
  prisma,
  jwtSecret: config.JWT_SECRET,
  nodeEnv: config.NODE_ENV,
  clientUrl: config.CLIENT_URL,
});

const server = app.listen(config.PORT, () => {
  console.log(`API listening on http://localhost:${config.PORT}`);
});

const shutdown = async () => {
  server.close(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });
};
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
