interface ApprovedParams {
  firstName: string;
  loginUrl: string;
}

export function professionalRequestApprovedHtml(
  params: ApprovedParams,
): string {
  return `
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width,initial-scale=1" />
    <meta name="x-apple-disable-message-reformatting" />
    <title>Professional Account Approved</title>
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
      Your professional account has been approved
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
                        You've been approved
                      </h1>

                      <p style="margin:0 0 8px; font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif; font-size:15px; line-height:1.7; color:#52525b;">
                        Hi ${params.firstName},
                      </p>

                      <p style="margin:0 0 32px; font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif; font-size:15px; line-height:1.7; color:#52525b;">
                        Your professional account request has been approved. You can now log in using the email and password you provided during registration.
                      </p>

                      <!-- CTA -->
                      <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin-bottom:32px;">
                        <tr>
                          <td align="center" bgcolor="#18181b" style="border-radius:8px;">
                            <a href="${params.loginUrl}"
                               style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif; font-size:14px; font-weight:500; color:#ffffff; text-decoration:none; padding:14px 28px; display:inline-block;">
                              Log In &rarr;
                            </a>
                          </td>
                        </tr>
                      </table>

                      <!-- Divider -->
                      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                        <tr>
                          <td style="border-top:1px solid #e4e4e7; padding-top:24px;">
                            <p style="margin:0; font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif; font-size:13px; line-height:1.6; color:#a1a1aa;">
                              Welcome to the platform!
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

export function professionalRequestApprovedText(
  params: ApprovedParams,
): string {
  return `Hi ${params.firstName},

Your professional account request has been approved. You can now log in using the email and password you provided during registration.

Log in here: ${params.loginUrl}

Welcome to the platform!`;
}
