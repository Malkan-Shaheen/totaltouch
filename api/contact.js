// Emails a contact form submission through Resend.
// Env: RESEND_API_KEY, CONTACT_TO, and optionally CONTACT_FROM (needs a domain verified in Resend).
const LIMITS = { name: 100, email: 200, phone: 40, message: 5000 };

module.exports = async (req, res) => {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ status: 'error', message: 'Method not allowed.' });
  }

  const body = req.body || {};
  // Honeypot: people never see this field, so only bots fill it in.
  if (body.website) return res.status(200).json({ status: 'success', message: 'Message submitted successfully!' });

  const form = {};
  for (const [field, max] of Object.entries(LIMITS)) {
    const value = typeof body[field] === 'string' ? body[field].trim() : '';
    if (!value || value.length > max) {
      return res.status(400).json({ status: 'error', message: `Please enter a valid ${field}.` });
    }
    form[field] = value;
  }
  if (!/^[^\s@,<>]+@[^\s@,<>]+\.[^\s@,<>]+$/.test(form.email)) {
    return res.status(400).json({ status: 'error', message: 'Please enter a valid email.' });
  }

  try {
    const { RESEND_API_KEY, CONTACT_TO, CONTACT_FROM } = process.env;
    if (!RESEND_API_KEY || !CONTACT_TO) throw new Error('RESEND_API_KEY or CONTACT_TO is not set');
    const sent = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: CONTACT_FROM || 'Total Touch Website <onboarding@resend.dev>',
        to: [CONTACT_TO],
        reply_to: form.email,
        subject: `New enquiry from ${form.name.replace(/\s+/g, ' ')}`,
        text: `Name: ${form.name}\nEmail: ${form.email}\nPhone: ${form.phone}\n\n${form.message}`,
      }),
    });
    if (!sent.ok) throw new Error(`Resend ${sent.status}: ${await sent.text()}`);
    return res.status(200).json({ status: 'success', message: 'Message submitted successfully!' });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ status: 'error', message: 'Your message could not be sent. Please call us instead.' });
  }
};
