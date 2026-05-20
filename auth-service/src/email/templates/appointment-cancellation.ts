interface AppointmentCancellationParams {
  recipientFirstName: string;
  otherPartyName: string;
  title: string;
  scheduledTime: string;
  scheduledTimezone: string;
  cancellationReason: string | null;
}

export function appointmentCancellationHtml(
  params: AppointmentCancellationParams,
): string {
  const reasonSection = params.cancellationReason
    ? `
                          <tr>
                            <td>
                              <span style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif; font-size:13px; color:#71717a;">Reason</span>
                              <p style="margin:4px 0 0; font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif; font-size:14px; color:#18181b; line-height:1.5;">${params.cancellationReason}</p>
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
    <title>Meeting Cancelled</title>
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
      Meeting cancelled: ${params.title}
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

                      <h1 style="margin:0 0 16px; font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif; font-size:24px; font-weight:600; color:#dc2626; line-height:1.2;">
                        Meeting Cancelled
                      </h1>

                      <p style="margin:0 0 24px; font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif; font-size:15px; line-height:1.7; color:#52525b;">
                        Hi ${params.recipientFirstName}, the following meeting with <strong>${params.otherPartyName}</strong> has been cancelled.
                      </p>

                      <!-- Meeting Details -->
                      <div style="background:#fef2f2; border-radius:12px; padding:20px 24px; margin-bottom:24px;">
                        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                          <tr>
                            <td style="padding-bottom:12px;">
                              <p style="margin:0; font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif; font-size:16px; font-weight:600; color:#18181b; line-height:1.4; text-decoration:line-through;">
                                ${params.title}
                              </p>
                            </td>
                          </tr>
                          <tr>
                            <td style="padding-bottom:8px;">
                              <span style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif; font-size:13px; color:#71717a;">Was scheduled for</span>
                              <span style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif; font-size:14px; color:#52525b; margin-left:8px;">${params.scheduledTime} (${params.scheduledTimezone})</span>
                            </td>
                          </tr>${reasonSection}
                        </table>
                      </div>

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

export function appointmentCancellationText(
  params: AppointmentCancellationParams,
): string {
  let text = `Meeting Cancelled

Hi ${params.recipientFirstName}, the following meeting with ${params.otherPartyName} has been cancelled.

Title: ${params.title}
Was scheduled for: ${params.scheduledTime} (${params.scheduledTimezone})`;

  if (params.cancellationReason)
    text += `\nReason: ${params.cancellationReason}`;

  return text;
}
