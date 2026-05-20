export type {
  EmailSender,
  SendEmailParams,
  EmailConfig,
} from './email-sender.interface';
export { createEmailSender } from './email-sender.factory';
export { ResendEmailSender } from './resend.sender';
export { SesEmailSender } from './ses.sender';
export { otpEmailHtml, otpEmailText } from './templates/otp';
export {
  resetPasswordHtml,
  resetPasswordText,
} from './templates/reset-password';
export {
  professionalRequestNotificationHtml,
  professionalRequestNotificationText,
} from './templates/professional-request-notification';
export {
  professionalRequestApprovedHtml,
  professionalRequestApprovedText,
} from './templates/professional-request-approved';
export {
  professionalRequestRejectedHtml,
  professionalRequestRejectedText,
} from './templates/professional-request-rejected';
export {
  subscriptionReminderHtml,
  subscriptionReminderText,
} from './templates/subscription-reminder';
export {
  ticketNotificationHtml,
  ticketNotificationText,
} from './templates/ticket-notification';
export {
  appointmentNotificationHtml,
  appointmentNotificationText,
} from './templates/appointment-notification';
export {
  appointmentReminderHtml,
  appointmentReminderText,
} from './templates/appointment-reminder';
export {
  appointmentCancellationHtml,
  appointmentCancellationText,
} from './templates/appointment-cancellation';
