export interface CalendarLinkParams {
  title: string;
  description: string;
  startISO: string;
  durationMinutes: number;
  location: string | null;
}

function toUtcCompact(iso: string): string {
  return iso.replace(/[-:]/g, '').replace(/\.\d{3}/, '');
}

function addMinutes(iso: string, minutes: number): string {
  const date = new Date(iso);
  date.setMinutes(date.getMinutes() + minutes);
  return date.toISOString();
}

export function buildGoogleCalendarUrl(p: CalendarLinkParams): string {
  const start = toUtcCompact(p.startISO);
  const end = toUtcCompact(addMinutes(p.startISO, p.durationMinutes));
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: p.title,
    dates: `${start}/${end}`,
    details: p.description,
  });
  if (p.location) params.set('location', p.location);
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

export function buildOutlookCalendarUrl(p: CalendarLinkParams): string {
  const endISO = addMinutes(p.startISO, p.durationMinutes);
  const params = new URLSearchParams({
    subject: p.title,
    startdt: p.startISO,
    enddt: endISO,
    body: p.description,
    path: '/calendar/action/compose',
  });
  if (p.location) params.set('location', p.location);
  return `https://outlook.live.com/calendar/0/action/compose?${params.toString()}`;
}

export function buildIcsDataUrl(p: CalendarLinkParams): string {
  const start = toUtcCompact(p.startISO);
  const end = toUtcCompact(addMinutes(p.startISO, p.durationMinutes));
  const escDesc = p.description.replace(/\n/g, '\\n');
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Xcape Tools//Appointment//EN',
    'BEGIN:VEVENT',
    `DTSTART:${start}`,
    `DTEND:${end}`,
    `SUMMARY:${p.title}`,
    `DESCRIPTION:${escDesc}`,
    ...(p.location ? [`LOCATION:${p.location}`] : []),
    'END:VEVENT',
    'END:VCALENDAR',
  ];
  return `data:text/calendar;charset=utf-8,${encodeURIComponent(lines.join('\r\n'))}`;
}

const fontStack =
  "-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif";
const linkStyle = `font-family:${fontStack}; font-size:13px; color:#18181b; text-decoration:underline;`;

export function buildCalendarLinksHtml(p: CalendarLinkParams): string {
  const googleUrl = buildGoogleCalendarUrl(p);
  const outlookUrl = buildOutlookCalendarUrl(p);
  const icsUrl = buildIcsDataUrl(p);

  return `
                      <!-- Add to Calendar -->
                      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-bottom:16px;">
                        <tr>
                          <td style="padding:12px 0; border-top:1px solid #e4e4e7;">
                            <p style="margin:0 0 8px; font-family:${fontStack}; font-size:13px; color:#71717a;">
                              Add to calendar
                            </p>
                            <a href="${googleUrl}" target="_blank" style="${linkStyle} margin-right:16px;">Google</a>
                            <a href="${outlookUrl}" target="_blank" style="${linkStyle} margin-right:16px;">Outlook</a>
                            <a href="${icsUrl}" target="_blank" style="${linkStyle}">Apple / Other</a>
                          </td>
                        </tr>
                      </table>`;
}

export function buildCalendarLinksText(p: CalendarLinkParams): string {
  const googleUrl = buildGoogleCalendarUrl(p);
  const outlookUrl = buildOutlookCalendarUrl(p);
  const icsUrl = buildIcsDataUrl(p);

  return `Add to calendar:
  Google: ${googleUrl}
  Outlook: ${outlookUrl}
  Apple / Other: ${icsUrl}`;
}
