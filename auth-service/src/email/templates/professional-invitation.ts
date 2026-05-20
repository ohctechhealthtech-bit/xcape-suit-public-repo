interface ProfessionalInvitationParams {
  professionalName: string;
  clientName: string;
  message?: string | null;
  acceptUrl: string;
}

export function professionalInvitationHtml(params: ProfessionalInvitationParams): string {
  const messageBlock = params.message
    ? `
                      <div style="background:#f4f4f5; border-radius:12px; padding:20px 24px; margin-bottom:24px;">
                        <p style="margin:0; font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif; font-size:14px; font-style:italic; color:#52525b; line-height:1.6;">
                          &ldquo;${params.message}&rdquo;
                        </p>
                      </div>`
    : '';

  return `
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width,initial-scale=1" />
    <meta name="x-apple-disable-message-reformatting" />
    <title>You've been invited</title>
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
      ${params.clientName} has invited you to connect on Xcape Tools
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
                        You've been invited
                      </h1>

                      <p style="margin:0 0 24px; font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif; font-size:15px; line-height:1.7; color:#52525b;">
                        Hi ${params.professionalName}, <strong>${params.clientName}</strong> has invited you to connect on Xcape Tools. Once you accept, you'll be able to manage this client via your Xcape Advisor dashboard.
                      </p>
${messageBlock}
                      <!-- CTA Button -->
                      <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin-bottom:24px;">
                        <tr>
                          <td align="center" style="background:#18181b; border-radius:8px;">
                            <a href="${params.acceptUrl}" target="_blank" style="display:inline-block; padding:12px 32px; font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif; font-size:15px; font-weight:600; color:#ffffff; text-decoration:none;">
                              Accept Invitation
                            </a>
                          </td>
                        </tr>
                      </table>

                      <p style="margin:0 0 8px; font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif; font-size:13px; line-height:1.6; color:#a1a1aa;">
                        Or copy and paste this link into your browser:
                      </p>
                      <p style="margin:0 0 24px; font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif; font-size:13px; line-height:1.6; color:#71717a; word-break:break-all;">
                        ${params.acceptUrl}
                      </p>

                      <!-- Divider -->
                      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                        <tr>
                          <td style="border-top:1px solid #e4e4e7; padding-top:24px; margin-top:24px;">
                            <p style="margin:0 0 8px; font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif; font-size:13px; line-height:1.6; color:#a1a1aa;">
                              Note: Professional access is required to accept this invitation. If you don't have an account yet, you'll be prompted to create one with professional access.
                            </p>
                            <p style="margin:0; font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif; font-size:13px; line-height:1.6; color:#a1a1aa;">
                              This invitation expires in 30 days. If you didn't expect this email, you can safely ignore it.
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

export function professionalInvitationText(params: ProfessionalInvitationParams): string {
  const messageBlock = params.message
    ? `\nMessage from ${params.clientName}:\n"${params.message}"\n`
    : '';

  return `You've been invited

Hi ${params.professionalName}, ${params.clientName} has invited you to connect on Xcape Tools. Once you accept, you'll be able to manage this client via your Xcape Advisor dashboard.
${messageBlock}
Accept the invitation: ${params.acceptUrl}

Note: Professional access is required to accept this invitation. If you don't have an account yet, you'll be prompted to create one with professional access.

This invitation expires in 30 days. If you didn't expect this email, you can safely ignore it.`;
}
