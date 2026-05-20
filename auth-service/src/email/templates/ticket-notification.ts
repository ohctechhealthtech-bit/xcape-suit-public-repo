interface TicketNotificationParams {
  clientFirstName: string;
  professionalName: string;
  ticketNumber: string;
  subject: string;
  severity: string;
  description: string;
  ticketsUrl: string;
}

export function ticketNotificationHtml(
  params: TicketNotificationParams,
): string {
  const descriptionPreview =
    params.description.length > 200
      ? params.description.substring(0, 200) + '...'
      : params.description;

  const severityColor: Record<string, string> = {
    low: '#6b7280',
    medium: '#d97706',
    high: '#ea580c',
    urgent: '#dc2626',
  };
  const color = severityColor[params.severity] || '#6b7280';

  return `
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width,initial-scale=1" />
    <meta name="x-apple-disable-message-reformatting" />
    <title>New query from ${params.professionalName}</title>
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
      ${params.professionalName} has raised a query: ${params.subject}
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
                        New query from your advisor
                      </h1>

                      <p style="margin:0 0 24px; font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif; font-size:15px; line-height:1.7; color:#52525b;">
                        Hi ${params.clientFirstName}, <strong>${params.professionalName}</strong> has raised a query that needs your attention.
                      </p>

                      <!-- Ticket Details -->
                      <div style="background:#f4f4f5; border-radius:12px; padding:20px 24px; margin-bottom:24px;">
                        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                          <tr>
                            <td style="padding-bottom:8px;">
                              <span style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif; font-size:13px; color:#71717a;">Ticket</span>
                              <span style="font-family:'SF Mono',SFMono-Regular,Consolas,'Liberation Mono',Menlo,monospace; font-size:13px; color:#18181b; margin-left:8px;">${params.ticketNumber}</span>
                              <span style="display:inline-block; margin-left:12px; padding:2px 8px; border-radius:4px; font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif; font-size:12px; font-weight:600; color:${color}; background:${color}15; text-transform:capitalize;">${params.severity}</span>
                            </td>
                          </tr>
                          <tr>
                            <td style="padding-bottom:8px;">
                              <p style="margin:0; font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif; font-size:16px; font-weight:600; color:#18181b; line-height:1.4;">
                                ${params.subject}
                              </p>
                            </td>
                          </tr>
                          <tr>
                            <td>
                              <p style="margin:0; font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif; font-size:14px; color:#52525b; line-height:1.6;">
                                ${descriptionPreview}
                              </p>
                            </td>
                          </tr>
                        </table>
                      </div>

                      <!-- CTA Button -->
                      <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin-bottom:24px;">
                        <tr>
                          <td align="center" style="background:#18181b; border-radius:8px;">
                            <a href="${params.ticketsUrl}" target="_blank" style="display:inline-block; padding:12px 32px; font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif; font-size:15px; font-weight:600; color:#ffffff; text-decoration:none;">
                              View Ticket
                            </a>
                          </td>
                        </tr>
                      </table>

                      <p style="margin:0 0 8px; font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif; font-size:13px; line-height:1.6; color:#a1a1aa;">
                        Or copy and paste this link into your browser:
                      </p>
                      <p style="margin:0; font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif; font-size:13px; line-height:1.6; color:#71717a; word-break:break-all;">
                        ${params.ticketsUrl}
                      </p>

                      <!-- Divider -->
                      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                        <tr>
                          <td style="border-top:1px solid #e4e4e7; padding-top:24px; margin-top:24px;">
                            <p style="margin:0; font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif; font-size:13px; line-height:1.6; color:#a1a1aa;">
                              You can respond to this query by logging in and adding a comment on the ticket.
                            </p>
                          </td>
                        </tr>
                      </table>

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

export function ticketNotificationText(
  params: TicketNotificationParams,
): string {
  const descriptionPreview =
    params.description.length > 200
      ? params.description.substring(0, 200) + '...'
      : params.description;

  return `New query from your advisor

Hi ${params.clientFirstName}, ${params.professionalName} has raised a query that needs your attention.

Ticket: ${params.ticketNumber}
Severity: ${params.severity}
Subject: ${params.subject}

${descriptionPreview}

View the ticket: ${params.ticketsUrl}

You can respond to this query by logging in and adding a comment on the ticket.`;
}
