// Email through Brevo's HTTP API (free plan; works on hosts that block SMTP).
// Without BREVO_API_KEY and MAIL_FROM, the mail is only printed in this terminal.
const enabled = () => !!(process.env.BREVO_API_KEY && process.env.MAIL_FROM);

async function sendMail(to, subject, text) {
  if (!enabled()) {
    console.log(`\n----- EMAIL (not sent: mail is not set up) -----\nTo: ${to}\nSubject: ${subject}\n${text}\n------------------------------------------------\n`);
    return true;
  }
  try {
    const res = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST', signal: AbortSignal.timeout(15000),
      headers: { 'api-key': process.env.BREVO_API_KEY, 'content-type': 'application/json' },
      body: JSON.stringify({ sender: { name: 'GiftCraft', email: process.env.MAIL_FROM }, to: [{ email: to }], subject, textContent: text }),
    });
    if (!res.ok) console.error(`Email failed: ${res.status} ${(await res.text()).slice(0, 200)}`);
    return res.ok;
  } catch (e) { console.error('Email failed:', e.message); return false; }
}

module.exports = { sendMail, enabled };
