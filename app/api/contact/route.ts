import { NextRequest, NextResponse } from 'next/server';
import { Resend } from 'resend';
import { inviaConUnNuovoTentativo } from '@/lib/eventi/evento-server';

const NOTIFICATION_RECIPIENTS = [
  'info@bioergotech.org',
  'olufemi.yusuf@bioergotech.org',
  'guido.putignano@bioergotech.org',
];

/** The form is public and its text goes into two HTML emails: no markup gets through. */
const esc = (v: unknown) =>
  String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

const text = (v: unknown) => (typeof v === 'string' ? v.trim() : '');

type Submission = { name: string; email: string; organisation: string; subject: string; message: string };

/**
 * The message did not reach the staff, and no table stores contact messages:
 * the server log is the only copy, so it carries every submitted field, on one
 * line of JSON. To find them, search the logs for "contact_message_not_delivered".
 */
function notDelivered(submission: Submission, reason: string) {
  console.error(JSON.stringify({ event: 'contact_message_not_delivered', at: new Date().toISOString(), reason, submission }));
  return NextResponse.json(
    { error: 'Your message could not be sent. Please write to us directly at info@bioergotech.org.' },
    { status: 502 }
  );
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => null);
    if (!body || typeof body !== 'object') {
      return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
    }
    const submission: Submission = {
      name: text(body.name),
      email: text(body.email),
      organisation: text(body.organisation),
      subject: text(body.subject),
      message: text(body.message),
    };
    const { name, email, organisation, subject, message } = submission;

    // Basic server-side validation
    if (!name || !email || !subject || !message) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: 'Invalid email address' },
        { status: 400 }
      );
    }

    const key = process.env.RESEND_API_KEY;
    if (!key) return notDelivered(submission, 'RESEND_API_KEY is not set');
    const resend = new Resend(key);

    const html = { name: esc(name), email: esc(email), organisation: esc(organisation), subject: esc(subject), message: esc(message) };

    // 1. Send notification email to bioERGOtech team. Resend reports most
    // failures in its answer, without throwing.
    const notification = await inviaConUnNuovoTentativo(() => resend.emails.send({
      from: 'bioERGOtech Contact Form <noreply@bioergotech.org>',
      to: NOTIFICATION_RECIPIENTS,
      replyTo: email,
      subject: `[Contact Form] ${subject}, from ${name}`,
      html: `
        <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; max-width: 600px; margin: 0 auto; background: #ffffff;">
          
          <!-- Header -->
          <div style="background: #1A2332; padding: 32px 40px; border-radius: 12px 12px 0 0;">
            <h1 style="color: #2EC4B6; font-size: 22px; margin: 0; font-weight: 700; letter-spacing: -0.5px;">
              bioERGOtech Foundation
            </h1>
            <p style="color: #94A3B8; font-size: 13px; margin: 4px 0 0;">New contact form submission</p>
          </div>

          <!-- Body -->
          <div style="padding: 36px 40px; background: #F8FAFB; border: 1px solid #E2E8F0; border-top: none; border-radius: 0 0 12px 12px;">
            
            <table style="width: 100%; border-collapse: collapse; margin-bottom: 28px;">
              <tr>
                <td style="padding: 12px 0; border-bottom: 1px solid #E2E8F0; color: #718096; font-size: 13px; width: 130px; vertical-align: top; font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px;">Name</td>
                <td style="padding: 12px 0; border-bottom: 1px solid #E2E8F0; color: #1A2332; font-size: 14px; font-weight: 500;">${html.name}</td>
              </tr>
              <tr>
                <td style="padding: 12px 0; border-bottom: 1px solid #E2E8F0; color: #718096; font-size: 13px; vertical-align: top; font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px;">Email</td>
                <td style="padding: 12px 0; border-bottom: 1px solid #E2E8F0; color: #1A2332; font-size: 14px;">
                  <a href="mailto:${html.email}" style="color: #1A2332; text-decoration: none;">${html.email}</a>
                </td>
              </tr>
              ${organisation ? `
              <tr>
                <td style="padding: 12px 0; border-bottom: 1px solid #E2E8F0; color: #718096; font-size: 13px; vertical-align: top; font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px;">Organisation</td>
                <td style="padding: 12px 0; border-bottom: 1px solid #E2E8F0; color: #1A2332; font-size: 14px;">${html.organisation}</td>
              </tr>
              ` : ''}
              <tr>
                <td style="padding: 12px 0; border-bottom: 1px solid #E2E8F0; color: #718096; font-size: 13px; vertical-align: top; font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px;">Subject</td>
                <td style="padding: 12px 0; border-bottom: 1px solid #E2E8F0; color: #1A2332; font-size: 14px; font-weight: 600;">${html.subject}</td>
              </tr>
            </table>

            <div style="background: white; border: 1px solid #E2E8F0; border-radius: 8px; padding: 20px;">
              <p style="color: #718096; font-size: 12px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px; margin: 0 0 10px;">Message</p>
              <p style="color: #1A2332; font-size: 14px; line-height: 1.7; margin: 0; white-space: pre-wrap;">${html.message}</p>
            </div>

            <div style="margin-top: 24px; padding: 16px; background: #2EC4B6/10; border-left: 3px solid #2EC4B6; border-radius: 0 6px 6px 0; background-color: #f0fdf9;">
              <p style="color: #065f46; font-size: 13px; margin: 0;">
                💡 Reply directly to this email to respond to <strong>${html.name}</strong> at <strong>${html.email}</strong>
              </p>
            </div>

            <p style="color: #A0AEC0; font-size: 11px; margin: 28px 0 0; text-align: center;">
              Submitted via bioergotech.org/contact · ${new Date().toLocaleString('en-GB', { timeZone: 'Europe/Rome', dateStyle: 'medium', timeStyle: 'short' })} CET
            </p>
          </div>
        </div>
      `,
    }));
    if (!notification.ok) return notDelivered(submission, notification.errore);

    // 2. Send auto-reply to the person who submitted. The staff already have the
    // message: if this one fails, the submission is still a success.
    const confirmation = await inviaConUnNuovoTentativo(() => resend.emails.send({
      from: 'bioERGOtech Foundation <noreply@bioergotech.org>',
      to: email,
      subject: `We have received your message | bioERGOtech Foundation`,
      html: `
        <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; max-width: 600px; margin: 0 auto; background: #ffffff;">
          
          <div style="background: #1A2332; padding: 32px 40px; border-radius: 12px 12px 0 0;">
            <h1 style="color: #2EC4B6; font-size: 22px; margin: 0; font-weight: 700;">bioERGOtech Foundation</h1>
            <p style="color: #94A3B8; font-size: 13px; margin: 4px 0 0;">Life science foundation</p>
          </div>

          <div style="padding: 36px 40px; background: #F8FAFB; border: 1px solid #E2E8F0; border-top: none; border-radius: 0 0 12px 12px;">
            <h2 style="color: #1A2332; font-size: 20px; margin: 0 0 12px; font-weight: 700;">Thank you, ${html.name}!</h2>
            <p style="color: #4A5568; font-size: 15px; line-height: 1.7; margin: 0 0 16px;">
              We have received your message regarding <strong>${html.subject}</strong> and will get back to you within 1 to 2 business days.
            </p>
            <p style="color: #4A5568; font-size: 15px; line-height: 1.7; margin: 0 0 28px;">
              In the meantime, you can explore our programmes in biotechnology and the life sciences. They are free for students and schools.
            </p>

            <a href="https://www.bioergotech.org/programmes"
               style="display: inline-block; background: #1A2332; color: white; text-decoration: none; padding: 14px 28px; border-radius: 8px; font-size: 14px; font-weight: 600;">
              Explore our programmes
            </a>

            <hr style="border: none; border-top: 1px solid #E2E8F0; margin: 32px 0;" />
            <p style="color: #A0AEC0; font-size: 12px; margin: 0; line-height: 1.6;">
              bioERGOtech Foundation · Taranto, Italy<br>
              <a href="mailto:info@bioergotech.org" style="color: #1A2332;">info@bioergotech.org</a> ·
              <a href="https://www.bioergotech.org" style="color: #1A2332;">www.bioergotech.org</a>
            </p>
          </div>
        </div>
      `,
    }));
    if (!confirmation.ok) console.error('Contact form: confirmation not sent:', confirmation.errore);

    return NextResponse.json({ success: true, confirmationSent: confirmation.ok });

  } catch (error) {
    console.error('Contact form error:', error);
    return NextResponse.json(
      { error: 'Something went wrong. Please try again, or write to us directly at info@bioergotech.org.' },
      { status: 500 }
    );
  }
}
