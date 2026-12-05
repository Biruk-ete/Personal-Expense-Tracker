import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Resend } from 'resend';

@Injectable()
export class EmailService {
  private readonly resend: Resend;

  constructor(private readonly configService: ConfigService) {
    const apiKey = this.configService.get<string>('RESEND_API_KEY');

    if (!apiKey) {
      throw new Error('RESEND_API_KEY is not configured.');
    }

    this.resend = new Resend(apiKey);
  }

  async sendPasswordResetEmail(
    email: string,
    resetToken: string,
  ): Promise<void> {
    const frontendUrl = this.configService.get<string>('FRONTEND_URL');

    if (!frontendUrl) {
      throw new Error('FRONTEND_URL is not configured.');
    }

    const resetLink = `${frontendUrl}/reset-password?token=${resetToken}`;

    const { error } = await this.resend.emails.send({
      from: 'Cashly <onboarding@resend.dev>',
      to: email,
      subject: 'Reset Your Cashly Password',
      html: `
        <h2>Password Reset Request</h2>
        <p>We received a request to reset your Cashly password.</p>
        <p>Click the link below to create a new password:</p>
        <a href="${resetLink}">Reset Password</a>
        <p>This link expires in 15 minutes.</p>
        <p>If you did not request this, you can ignore this email.</p>
      `,
    });

    if (error) {
      console.error('Resend email error:', error);

      throw new InternalServerErrorException(
        'Unable to send password reset email.',
      );
    }
  }
}
