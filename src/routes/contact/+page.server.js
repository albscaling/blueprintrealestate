import { fail } from '@sveltejs/kit';
import nodemailer from 'nodemailer';

function getEnv(name, fallback) {
  return process.env[name] ?? fallback;
}

async function getTransporter() {
  const host = getEnv('SMTP_HOST');
  const port = Number(getEnv('SMTP_PORT', '587'));
  const user = getEnv('SMTP_USER');
  const pass = getEnv('SMTP_PASS');

  if (!host || !user || !pass) {
    throw new Error('Email transport not configured. Please set SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS');
  }

  const secure = port === 465;
  return nodemailer.createTransport({
    host,
    port,
    secure,
    auth: { user, pass }
  });
}

export const actions = {
  send: async ({ request }) => {
    const form = await request.formData();
    const name = String(form.get('name') || '').trim();
    const email = String(form.get('email') || '').trim();
    const message = String(form.get('message') || '').trim();

    if (!name || !email || !message) {
      return fail(400, { error: 'Please fill in all fields.' });
    }

    // very basic email check
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return fail(400, { error: 'Please provide a valid email.' });
    }

    try {
      const transporter = await getTransporter();
      const to = getEnv('CONTACT_TO', 'ronronigjecaj13@gmail.com');
      const from = getEnv('CONTACT_FROM', getEnv('SMTP_USER'));

      await transporter.sendMail({
        to,
        from,
        subject: `New Contact Form Submission from ${name}`,
        replyTo: email,
        text: `Name: ${name}\nEmail: ${email}\n\nMessage:\n${message}`,
        html: `
          <div style="font-family: system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, sans-serif;">
            <h2>New Contact Form Submission</h2>
            <p><strong>Name:</strong> ${name}</p>
            <p><strong>Email:</strong> ${email}</p>
            <p><strong>Message:</strong></p>
            <pre style="white-space: pre-wrap; font-family: inherit;">${message.replace(/</g, '&lt;')}</pre>
          </div>
        `
      });

      return { success: true };
    } catch (err) {
      console.error('Contact send error:', err);
      return fail(500, { error: 'Failed to send message. Please try again later.' });
    }
  }
};
