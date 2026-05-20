import { forgotPasswordEmailHtml } from './forgot-password';

export function resetPasswordHtml(
  url: string,
  companyName = 'Xcape Suite',
  supportEmail = 'support@xcapesuite.com',
): string {
  return forgotPasswordEmailHtml(companyName, url, supportEmail);
}

export function resetPasswordText(url: string): string {
  return `Reset your password by visiting the following link:\n\n${url}\n\nThis link expires in 1 hour. If you didn't request this, you can safely ignore this email.`;
}
