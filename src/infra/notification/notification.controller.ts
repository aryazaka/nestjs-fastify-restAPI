import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { GatewayService } from 'src/infra/gateway/gateway.service';

@Controller()
export class NotificationController {
  constructor(private readonly gatewayService: GatewayService) {}

  @MessagePattern('payslip_status_update')
  handlePayslipStatusUpdate(
    @Payload() data: { employeeId: number; [key: string]: any },
  ) {
    const { employeeId, ...payload } = data;
    this.gatewayService.broadcastToUser(
      employeeId,
      'payslip-status-update',
      payload,
    );
  }
}
