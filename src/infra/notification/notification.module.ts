import { Module } from '@nestjs/common';
import { NotificationController } from './notification.controller';
import { GatewayModule } from 'src/infra/gateway/gateway.module';

@Module({
  imports: [GatewayModule],
  controllers: [NotificationController],
})
export class NotificationModule {}
