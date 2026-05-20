interface SubscriptionReminderParams {
  clientFirstName: string;
  professionalName: string;
  platformName: string;
  billingUrl: string;
}

export function subscriptionReminderHtml(
  params: SubscriptionReminderParams,
): string {
  return `
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width,initial-scale=1" />
    <meta name="x-apple-disable-message-reformatting" />
    <title>Action needed &mdash; ${params.platformName} access</title>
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
      ${params.professionalName} is requesting access to your ${params.platformName} account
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
                        Your advisor is waiting for access
                      </h1>

                      <p style="margin:0 0 20px; font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif; font-size:15px; line-height:1.7; color:#52525b;">
                        Hi ${params.clientFirstName}, your advisor <strong>${params.professionalName}</strong> has requested access to your <strong>${params.platformName}</strong> data in order to better assist you.
                      </p>

                      <p style="margin:0 0 24px; font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif; font-size:15px; line-height:1.7; color:#52525b;">
                        An active ${params.platformName} subscription is required so your advisor can review your progress, documents, and account details. Please activate your subscription at your earliest convenience.
                      </p>

                      <!-- Callout -->
                      <div style="background:#f4f4f5; border-radius:12px; padding:20px 24px; margin-bottom:24px;">
                        <p style="margin:0; font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif; font-size:14px; color:#52525b; line-height:1.6;">
                          <strong style="color:#18181b;">What happens next?</strong><br />
                          Once your subscription is active, ${params.professionalName} will be able to view your ${params.platformName} dashboard and provide personalized guidance.
                        </p>
                      </div>

                      <!-- CTA Button -->
                      <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin-bottom:24px;">
                        <tr>
                          <td align="center" style="background:#18181b; border-radius:8px;">
                            <a href="${params.billingUrl}" target="_blank" style="display:inline-block; padding:12px 32px; font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif; font-size:15px; font-weight:600; color:#ffffff; text-decoration:none;">
                              Activate Subscription
                            </a>
                          </td>
                        </tr>
                      </table>

                      <p style="margin:0 0 8px; font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif; font-size:13px; line-height:1.6; color:#a1a1aa;">
                        Or copy and paste this link into your browser:
                      </p>
                      <p style="margin:0; font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif; font-size:13px; line-height:1.6; color:#71717a; word-break:break-all;">
                        ${params.billingUrl}
                      </p>

                      <!-- Divider -->
                      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                        <tr>
                          <td style="border-top:1px solid #e4e4e7; padding-top:24px; margin-top:24px;">
                            <p style="margin:0; font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif; font-size:13px; line-height:1.6; color:#a1a1aa;">
                              This is a one-time notification from your advisor. If you have questions, please reach out to ${params.professionalName} directly.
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

export function subscriptionReminderText(
  params: SubscriptionReminderParams,
): string {
  return `Your advisor is waiting for access

Hi ${params.clientFirstName}, your advisor ${params.professionalName} has requested access to your ${params.platformName} data in order to better assist you.

An active ${params.platformName} subscription is required so your advisor can review your progress, documents, and account details. Please activate your subscription at your earliest convenience.

What happens next?
Once your subscription is active, ${params.professionalName} will be able to view your ${params.platformName} dashboard and provide personalized guidance.

Activate your subscription: ${params.billingUrl}

This is a one-time notification from your advisor. If you have questions, please reach out to ${params.professionalName} directly.`;
}
