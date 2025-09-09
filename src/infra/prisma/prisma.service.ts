import { Injectable, OnModuleInit, Logger } from '@nestjs/common';
import { Prisma, PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit {
  private readonly logger = new Logger(PrismaService.name);

  async onModuleInit() {
    const maxRetries = 5;
    let retries = 0;

    while (retries < maxRetries) {
      try {
        await this.$connect();
        this.logger.log('✅ Prisma successfully connected to the database');
        break;
      } catch (error) {
        retries++;
        const delay = 2000 * retries;
        this.logger.warn(
          `❌ Failed to connect to DB (attempt ${retries}): ${error.message}`,
        );
        if (retries >= maxRetries) {
          this.logger.error('🚨 Exceeded max retries. Exiting app...');
          process.exit(1);
        }
        this.logger.log(`⏳ Retrying in ${delay / 1000}s...`);
        await new Promise((res) => setTimeout(res, delay));
      }
    }
  }

  softDeleteMiddleware: Prisma.Middleware = async (params, next) => {
    const modelsWithSoftDelete: (keyof typeof Prisma.ModelName)[] = [
      'User',
    ];

    if (modelsWithSoftDelete.includes(params.model as any)) {
      if (params.action === 'delete') {
        // Change action to 'update' and set 'deletedAt' field
        params.action = 'update';
        params.args.data = { deletedAt: new Date() };
      }
      if (params.action === 'deleteMany') {
        // Change action to 'updateMany' and set 'deletedAt' field
        params.action = 'updateMany';
        if (params.args.data != undefined) {
          params.args.data.deletedAt = new Date();
        } else {
          params.args.data = { deletedAt: new Date() };
        }
      }

      const findActions: Prisma.PrismaAction[] = [
        'findUnique',
        'findFirst',
        'findMany',
        'count',
        'aggregate',
      ];
      if (findActions.includes(params.action)) {
        // Add 'deletedAt: null' to the where clause
        params.args.where = {
          ...params.args.where,
          deletedAt: null,
        };
      }
    }
    return next(params);
  };

  // Opsional: disconnect on shutdown
  async onModuleDestroy() {
    await this.$disconnect();
    this.logger.log('🔌 Prisma disconnected from the database');
  }
}
