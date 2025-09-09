import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';

@Injectable()
export class XenditService {
  private readonly logger = new Logger(XenditService.name);
  private readonly secretKey: string;
  private readonly xenditApiUrl = 'https://api.xendit.co';

  constructor(private readonly configService: ConfigService) {
    this.secretKey = this.configService.get<string>('XENDIT_SECRET_KEY')!;
  }

  async createPaymentRequest(data: any): Promise<any> {
    try {
      const response = await axios.post(
        `${this.xenditApiUrl}/v3/payment_requests`,
        data,
        {
          headers: {
            'api-version': '2024-11-11',
            'Content-Type': 'application/json',
          },
          auth: {
            username: this.secretKey,
            password: '',
          },
        },
      );
      return response.data;
    } catch (error: any) {
      this.logger.error(
        `Error creating payment request: ${JSON.stringify(
          error?.response?.data || error.message,
        )}`,
      );
      throw new Error(
        error?.response?.data?.message || 'Failed to create payment request',
      );
    }
  }

  async getPaymentRequestById(id: string): Promise<any> {
    try {
      const res = await axios.get(
        `${this.xenditApiUrl}/v3/payment_requests/${id}`,
        {
          headers: {
            'api-version': '2024-11-11',
          },
          auth: {
            username: this.secretKey,
            password: '',
          },
        },
      );

      return res.data;
    } catch (error: any) {
      this.logger.error(
        `Error fetching payment request ${id}:`,
        error?.response?.data || error.message,
      );
      throw new Error(
        error?.response?.data?.message || 'Failed to fetch payment request',
      );
    }
  }

  async cancelPaymentRequest(paymentRequestId: string): Promise<any> {
    try {
      const response = await axios.post(
        `${this.xenditApiUrl}/v3/payment_requests/${paymentRequestId}/cancel`,
        {},
        {
          headers: {
            'api-version': '2024-11-11',
          },
          auth: {
            username: this.secretKey,
            password: '',
          },
        },
      );
      return response.data;
    } catch (error: any) {
      this.logger.error(
        `Error cancelling payment request ${paymentRequestId}:`,
        error?.response?.data || error.message,
      );
      throw new Error(
        error?.response?.data?.message || 'Failed to cancel payment request',
      );
    }
  }

  async simulatePaymentRequestV3(
    paymentRequestId: string,
    amount: number,
  ): Promise<any> {
    try {
      const res = await axios.post(
        `${this.xenditApiUrl}/v3/payment_requests/${paymentRequestId}/simulate`,
        { amount },
        {
          headers: { 'api-version': '2024-11-11' },
          auth: { username: this.secretKey, password: '' },
        },
      );
      return res.data;
    } catch (error: any) {
      this.logger.error(
        `Error simulating payment request ${paymentRequestId}:`,
        error?.response?.data || error.message,
      );
      throw new Error(
        error?.response?.data?.message || 'Failed to simulate payment request',
      );
    }
  }
}
