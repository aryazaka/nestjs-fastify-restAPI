import { ConfigModule } from '@nestjs/config';
import { Module } from '@nestjs/common';
import { LoggerModule } from './infra/logger/logger.module';
import { RedisModule } from './infra/redis/redis.module';
import { DevtoolsModule } from '@nestjs/devtools-integration';
import { AuthModule } from './modules/auth/auth.module';
import { XenditModule } from './infra/xendit/xendit.module';
import { GatewayModule } from './infra/gateway/gateway.module';
import { EmailModule } from 'src/infra/email/email.module';
import { NotificationModule } from './infra/notification/notification.module';

@Module({
  imports: [
    DevtoolsModule.register({
      http: process.env.NODE_ENV !== 'production',
      port: 8001,
    }),
    // LoggerModule,
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    RedisModule,
    AuthModule,
    XenditModule,
    GatewayModule,
    EmailModule,
    NotificationModule,
  ],
})
export class AppModule {}
