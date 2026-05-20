interface NotificationParams {
  firstName: string;
  lastName: string;
  email: string;
  professionalType: string;
  firmName: string;
  licenseNumber?: string | null;
  yearsOfExperience: number;
  phoneNumber: string;
}

const typeLabels: Record<string, string> = {
  cpa: 'CPA',
  international_tax_attorney: 'International Tax Attorney',
  cross_border_tax_specialist: 'Cross-Border Tax Specialist',
  immigration_attorney: 'Immigration Attorney',
  estate_planner: 'Estate Planner',
};

export function professionalRequestNotificationHtml(
  params: NotificationParams,
): string {
  const typeLabel = typeLabels[params.professionalType] || params.professionalType;
  return `
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width,initial-scale=1" />
    <meta name="x-apple-disable-message-reformatting" />
    <title>New Professional Request</title>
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
      New professional request from ${params.firstName} ${params.lastName}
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
                        New Professional Request
                      </h1>

                      <p style="margin:0 0 24px; font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif; font-size:15px; line-height:1.7; color:#52525b;">
                        A new professional has submitted a request to join the platform:
                      </p>

                      <!-- Data Table -->
                      <div style="background:#f4f4f5; border-radius:12px; padding:20px 24px; margin-bottom:32px;">
                        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                          <tr>
                            <td style="padding:8px 12px; font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif; font-size:14px; color:#71717a; border-bottom:1px solid #e4e4e7;">Name</td>
                            <td style="padding:8px 12px; font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif; font-size:14px; color:#18181b; font-weight:600; border-bottom:1px solid #e4e4e7;">${params.firstName} ${params.lastName}</td>
                          </tr>
                          <tr>
                            <td style="padding:8px 12px; font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif; font-size:14px; color:#71717a; border-bottom:1px solid #e4e4e7;">Email</td>
                            <td style="padding:8px 12px; font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif; font-size:14px; color:#18181b; border-bottom:1px solid #e4e4e7;">${params.email}</td>
                          </tr>
                          <tr>
                            <td style="padding:8px 12px; font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif; font-size:14px; color:#71717a; border-bottom:1px solid #e4e4e7;">Phone</td>
                            <td style="padding:8px 12px; font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif; font-size:14px; color:#18181b; border-bottom:1px solid #e4e4e7;">${params.phoneNumber}</td>
                          </tr>
                          <tr>
                            <td style="padding:8px 12px; font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif; font-size:14px; color:#71717a; border-bottom:1px solid #e4e4e7;">Type</td>
                            <td style="padding:8px 12px; font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif; font-size:14px; color:#18181b; border-bottom:1px solid #e4e4e7;">${typeLabel}</td>
                          </tr>
                          <tr>
                            <td style="padding:8px 12px; font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif; font-size:14px; color:#71717a; border-bottom:1px solid #e4e4e7;">Firm</td>
                            <td style="padding:8px 12px; font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif; font-size:14px; color:#18181b; border-bottom:1px solid #e4e4e7;">${params.firmName}</td>
                          </tr>
                          <tr>
                            <td style="padding:8px 12px; font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif; font-size:14px; color:#71717a; border-bottom:1px solid #e4e4e7;">License #</td>
                            <td style="padding:8px 12px; font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif; font-size:14px; color:#18181b; border-bottom:1px solid #e4e4e7;">${params.licenseNumber || 'N/A'}</td>
                          </tr>
                          <tr>
                            <td style="padding:8px 12px; font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif; font-size:14px; color:#71717a;">Experience</td>
                            <td style="padding:8px 12px; font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif; font-size:14px; color:#18181b;">${params.yearsOfExperience} years</td>
                          </tr>
                        </table>
                      </div>

                      <!-- Divider -->
                      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                        <tr>
                          <td style="border-top:1px solid #e4e4e7; padding-top:24px;">
                            <p style="margin:0; font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif; font-size:13px; line-height:1.6; color:#a1a1aa;">
                              Please review this request in the admin panel.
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

export function professionalRequestNotificationText(
  params: NotificationParams,
): string {
  const typeLabel = typeLabels[params.professionalType] || params.professionalType;
  return `New Professional Request

Name: ${params.firstName} ${params.lastName}
Email: ${params.email}
Phone: ${params.phoneNumber}
Type: ${typeLabel}
Firm: ${params.firmName}
License #: ${params.licenseNumber || 'N/A'}
Experience: ${params.yearsOfExperience} years

Please review this request in the admin panel.`;
}
