import {
  buildCalendarLinksHtml,
  buildCalendarLinksText,
  type CalendarLinkParams,
} from './calendar-links';

interface AppointmentNotificationParams {
  recipientFirstName: string;
  otherPartyName: string;
  title: string;
  platform: string;
  meetingLink: string | null;
  recipientTime: string;
  otherPartyTime: string;
  recipientTimezone: string;
  otherPartyTimezone: string;
  duration: string;
  agenda: string | null;
  notes: string | null;
  recipientRole: 'professional' | 'client';
  scheduledAtISO: string;
  durationMinutes: number;
  appointmentsUrl: string | null;
}

const platformLabels: Record<string, string> = {
  zoom: 'Zoom',
  google_meet: 'Google Meet',
  microsoft_teams: 'Microsoft Teams',
  other: 'Other',
};

export function appointmentNotificationHtml(
  params: AppointmentNotificationParams,
): string {
  const platformLabel = platformLabels[params.platform] || params.platform;
  const otherRoleLabel =
    params.recipientRole === 'professional' ? "Client's" : "Advisor's";
  const yourTimeLabel = 'Your time';

  const calendarParams: CalendarLinkParams = {
    title: params.title,
    description: [
      params.agenda ? `Agenda: ${params.agenda}` : '',
      params.meetingLink ? `Join: ${params.meetingLink}` : '',
    ]
      .filter(Boolean)
      .join('\n'),
    startISO: params.scheduledAtISO,
    durationMinutes: params.durationMinutes,
    location: params.meetingLink,
  };

  const calendarLinksSection = buildCalendarLinksHtml(calendarParams);

  const manageSection =
    params.recipientRole === 'professional' && params.appointmentsUrl
      ? `
                      <!-- Manage Appointment -->
                      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                        <tr>
                          <td style="padding-top:8px; border-top:1px solid #e4e4e7;">
                            <p style="margin:0; font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif; font-size:13px; color:#a1a1aa;">
                              Need to make changes?
                              <a href="${params.appointmentsUrl}" style="color:#18181b; text-decoration:underline;">Reschedule or cancel</a>
                              this appointment.
                            </p>
                          </td>
                        </tr>
                      </table>`
      : '';

  const meetingLinkSection = params.meetingLink
    ? `
                      <!-- Join Button -->
                      <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin-bottom:24px;">
                        <tr>
                          <td align="center" style="background:#18181b; border-radius:8px;">
                            <a href="${params.meetingLink}" target="_blank" style="display:inline-block; padding:12px 32px; font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif; font-size:15px; font-weight:600; color:#ffffff; text-decoration:none;">
                              Join Meeting
                            </a>
                          </td>
                        </tr>
                      </table>`
    : '';

  const agendaSection = params.agenda
    ? `
                          <tr>
                            <td style="padding-bottom:8px;">
                              <span style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif; font-size:13px; color:#71717a;">Agenda</span>
                              <p style="margin:4px 0 0; font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif; font-size:14px; color:#18181b; line-height:1.5;">${params.agenda}</p>
                            </td>
                          </tr>`
    : '';

  const notesSection = params.notes
    ? `
                          <tr>
                            <td>
                              <span style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif; font-size:13px; color:#71717a;">Notes</span>
                              <p style="margin:4px 0 0; font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif; font-size:14px; color:#18181b; line-height:1.5;">${params.notes}</p>
                            </td>
                          </tr>`
    : '';

  return `
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width,initial-scale=1" />
    <meta name="x-apple-disable-message-reformatting" />
    <title>Meeting Scheduled</title>
    <style>
      body, table, td, a { -webkit-text-size-adjust: 100%; -ms-text-size-adjust: 100%; }
      table, td { mso-table-lspace: 0pt; mso-table-rspace: 0pt; }
      table { border-collapse: collapse !important; }
      body { margin: 0; padding: 0; width: 100%; }
      @media screen and (max-width: 600px) {
        .container { width: 100% !important; }
        .content { padding: 32px 24px !important; }
      }
    </style>
  </head>

  <body style="background:#fafafa; margin:0; padding:0;">
    <div style="display:none; font-size:1px; line-height:1px; max-height:0; max-width:0; opacity:0; overflow:hidden;">
      Meeting scheduled: ${params.title} with ${params.otherPartyName}
    </div>

    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#fafafa;">
      <tr>
        <td align="center" style="padding:48px 24px;">
          <table role="presentation" width="520" cellpadding="0" cellspacing="0" border="0" class="container">

            <!-- Brand -->
            <tr>
              <td align="center" style="padding-bottom:24px;">
                <p style="margin:0; font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif; font-size:14px; font-weight:600; color:#71717a; letter-spacing:0.5px; text-transform:uppercase;">
                  XCAPE TOOLS
                </p>
              </td>
            </tr>

            <!-- Main Card -->
            <tr>
              <td style="background:#ffffff; border-radius:16px; box-shadow:0 1px 3px rgba(0,0,0,0.04);">
                <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                  <tr>
                    <td class="content" style="padding:48px 40px;">

                      <h1 style="margin:0 0 16px; font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif; font-size:24px; font-weight:600; color:#18181b; line-height:1.2;">
                        Meeting Scheduled
                      </h1>

                      <p style="margin:0 0 24px; font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif; font-size:15px; line-height:1.7; color:#52525b;">
                        Hi ${params.recipientFirstName}, a meeting has been scheduled with <strong>${params.otherPartyName}</strong>.
                      </p>

                      <!-- Meeting Details -->
                      <div style="background:#f4f4f5; border-radius:12px; padding:20px 24px; margin-bottom:24px;">
                        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                          <tr>
                            <td style="padding-bottom:12px;">
                              <p style="margin:0; font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif; font-size:16px; font-weight:600; color:#18181b; line-height:1.4;">
                                ${params.title}
                              </p>
                            </td>
                          </tr>
                          <tr>
                            <td style="padding-bottom:8px;">
                              <span style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif; font-size:13px; color:#71717a;">Platform</span>
                              <span style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif; font-size:14px; color:#18181b; margin-left:8px;">${platformLabel}</span>
                            </td>
                          </tr>
                          <tr>
                            <td style="padding-bottom:8px;">
                              <span style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif; font-size:13px; color:#71717a;">${yourTimeLabel}</span>
                              <span style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif; font-size:14px; font-weight:600; color:#18181b; margin-left:8px;">${params.recipientTime} (${params.recipientTimezone})</span>
                            </td>
                          </tr>
                          <tr>
                            <td style="padding-bottom:8px;">
                              <span style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif; font-size:13px; color:#71717a;">${otherRoleLabel} time</span>
                              <span style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif; font-size:14px; color:#52525b; margin-left:8px;">${params.otherPartyTime} (${params.otherPartyTimezone})</span>
                            </td>
                          </tr>
                          <tr>
                            <td style="padding-bottom:8px;">
                              <span style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif; font-size:13px; color:#71717a;">Duration</span>
                              <span style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif; font-size:14px; color:#18181b; margin-left:8px;">${params.duration}</span>
                            </td>
                          </tr>${agendaSection}${notesSection}
                        </table>
                      </div>

                      ${meetingLinkSection}

                      ${calendarLinksSection}

                      ${manageSection}

                    </td>
                  </tr>
                </table>
              </td>
            </tr>

            <!-- Footer -->
            <tr>
              <td align="center" style="padding-top:32px;">
                <p style="margin:0; font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif; font-size:12px; color:#a1a1aa;">
                  &copy; 2025 Xcape Tools
                </p>
              </td>
            </tr>

          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`.trim();
}

export function appointmentNotificationText(
  params: AppointmentNotificationParams,
): string {
  const platformLabel = platformLabels[params.platform] || params.platform;
  const otherRoleLabel =
    params.recipientRole === 'professional' ? "Client's" : "Advisor's";

  let text = `Meeting Scheduled

Hi ${params.recipientFirstName}, a meeting has been scheduled with ${params.otherPartyName}.

Title: ${params.title}
Platform: ${platformLabel}
Your time: ${params.recipientTime} (${params.recipientTimezone})
${otherRoleLabel} time: ${params.otherPartyTime} (${params.otherPartyTimezone})
Duration: ${params.duration}`;

  if (params.agenda) text += `\nAgenda: ${params.agenda}`;
  if (params.notes) text += `\nNotes: ${params.notes}`;
  if (params.meetingLink) text += `\n\nJoin meeting: ${params.meetingLink}`;

  const calendarParams: CalendarLinkParams = {
    title: params.title,
    description: [
      params.agenda ? `Agenda: ${params.agenda}` : '',
      params.meetingLink ? `Join: ${params.meetingLink}` : '',
    ]
      .filter(Boolean)
      .join('\n'),
    startISO: params.scheduledAtISO,
    durationMinutes: params.durationMinutes,
    location: params.meetingLink,
  };

  text += `\n\n${buildCalendarLinksText(calendarParams)}`;

  if (params.recipientRole === 'professional' && params.appointmentsUrl) {
    text += `\n\nNeed to make changes? Reschedule or cancel: ${params.appointmentsUrl}`;
  }

  return text;
}
