import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';
import * as fs from 'fs';
import * as path from 'path';

@Injectable()
export class EmailService {
  private readonly logger = new Logger(EmailService.name);
  private transporter: nodemailer.Transporter;

  parseBoolean(value?: string): boolean {
    return value?.toLowerCase() === 'true';
  }
  constructor(private readonly configService: ConfigService) {
    this.transporter = nodemailer.createTransport({
      host: this.configService.get<string>('SMTP_HOST'),
      port: this.configService.get<number>('SMTP_PORT'),
      secure: this.parseBoolean(this.configService.get<string>('SMTP_SECURE')), // true for 465, false for other ports
      auth: {
        user: this.configService.get<string>('SMTP_USER'),
        pass: this.configService.get<string>('SMTP_PASS'),
      },
    });
  }

  async sendPayrollReceipt(
    to: string,
    employeeName: string,
    companyName: string,
    amount: number,
    paidDate: Date,
    periodStart: string,
    periodEnd: string,
    referenceNumber: string,
    disbursementId: string,
    bankName: string,
    bankAccount: string,
    bankRefNo: string,
    paymentMethod: string,
    description: string,
  ): Promise<void> {
    const subject = `[Test] Fund Transfer Confirmation - ${companyName}`;

    const templatePath = path.join(
      __dirname,
      'templates',
      'payroll-receipt.html',
    );
    let htmlContent = fs.readFileSync(templatePath, 'utf-8');

    const formattedAmount = new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(amount);

    const formattedDate = paidDate.toLocaleString('id-ID', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      timeZone: 'Asia/Jakarta',
    });

    htmlContent = htmlContent
      .replace(/{{employeeName}}/g, employeeName)
      .replace(/{{companyName}}/g, companyName)
      .replace(/{{formattedAmount}}/g, formattedAmount)
      .replace(/{{formattedDate}}/g, formattedDate)
      .replace(/{{periodStart}}/g, periodStart)
      .replace(/{{periodEnd}}/g, periodEnd)
      .replace(/{{referenceNumber}}/g, referenceNumber)
      .replace(/{{disbursementId}}/g, disbursementId)
      .replace(/{{bankName}}/g, bankName)
      .replace(/{{bankAccount}}/g, bankAccount)
      .replace(/{{bankRefNo}}/g, bankRefNo)
      .replace(/{{paymentMethod}}/g, paymentMethod)
      .replace(/{{description}}/g, description);

    const mailOptions = {
      from: `"${companyName}" <${this.configService.get<string>(
        'SMTP_FROM_EMAIL',
      )}>`,
      to: to,
      subject: subject,
      html: htmlContent,
    };

    try {
      await this.transporter.sendMail(mailOptions);
      this.logger.log(`Payroll receipt sent to ${to}`);
    } catch (error) {
      this.logger.error(`Failed to send payroll receipt to ${to}`, error.stack);
      throw error;
    }
  }
}
