import nodemailer from "nodemailer";

const TO_EMAIL = process.env.SERENE_TO_EMAIL || "connect@serenesaath.com";
const FROM_EMAIL = process.env.SERENE_FROM_EMAIL || "Serene Saath <connect@serenesaath.com>";
const LOGO_URL = process.env.SERENE_LOGO_URL || "https://www.serenesaath.com/assets/img/serene_saath_logo.jpeg";

const requiredFields = [
  "booking_type",
  "name",
  "email",
  "age",
  "gender",
  "concern",
  "occupation",
  "whatsapp",
  "session_option",
  "preferred_date",
  "time_slot_1",
  "consent",
];

const labels = {
  booking_type: "Booking type",
  name: "Name / initials",
  email: "Email",
  age: "Age",
  gender: "Gender",
  concern: "Concern",
  occupation: "Occupation",
  whatsapp: "WhatsApp",
  session_option: "Preferred session option",
  preferred_date: "Preferred date",
  time_slot_1: "Time slot 1",
  time_slot_2: "Time slot 2",
  time_slot_3: "Time slot 3",
  session_count: "Sessions / package",
  emergency_name: "Emergency contact name",
  emergency_relation: "Emergency contact relation",
  emergency_phone: "Emergency contact phone",
};

function send(res, status, message) {
  res.statusCode = status;
  res.setHeader("Content-Type", "text/plain; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.end(message);
}

function clean(value) {
  return String(value || "")
    .replace(/[<>]/g, "")
    .trim();
}

function escapeHtml(value) {
  return String(value || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function bookingKind(data) {
  return clean(data.booking_type);
}

function readField(data, key) {
  const value = data[key];
  return Array.isArray(value) ? value[0] : value;
}

function buildSummary(data) {
  return Object.entries(labels)
    .map(([key, label]) => {
      const value = clean(readField(data, key));
      return value ? `${label}: ${value}` : "";
    })
    .filter(Boolean)
    .join("\n");
}

function buildDetailRows(data) {
  return Object.entries(labels)
    .map(([key, label]) => {
      const value = clean(readField(data, key));
      if (!value) return "";
      return `
        <tr>
          <td style="padding:12px 14px;border-bottom:1px solid #e8eee8;color:#687568;font-size:13px;width:38%;">${escapeHtml(label)}</td>
          <td style="padding:12px 14px;border-bottom:1px solid #e8eee8;color:#11180f;font-size:14px;font-weight:600;">${escapeHtml(value)}</td>
        </tr>`;
    })
    .filter(Boolean)
    .join("");
}

function sessionLinkFor(data) {
  const option = clean(readField(data, "session_option"));
  const links = {
    google_meet: process.env.GOOGLE_MEET_LINK || "",
    zoom: process.env.ZOOM_LINK || "",
    whatsapp_video: process.env.WHATSAPP_LINK || "https://wa.me/917597702915",
    voice_call: process.env.VOICE_CALL_LINK || "tel:+917597702915",
    chat: process.env.CHAT_LINK || "https://wa.me/917597702915",
  };
  return links[option] || "";
}

function sessionLabelFor(data) {
  const option = clean(readField(data, "session_option"));
  const labelsByOption = {
    google_meet: "Google Meet",
    zoom: "Zoom",
    whatsapp_video: "WhatsApp video",
    voice_call: "Voice call",
    chat: "Chat",
  };
  return labelsByOption[option] || "Session";
}

function buildHtmlEmail({ heading, intro, detailsHtml, sessionLink, sessionLabel, footerNote }) {
  const ctaHtml = sessionLink
    ? `<a href="${escapeHtml(sessionLink)}" style="display:inline-block;background:#7399dc;color:#ffffff;text-decoration:none;font-weight:700;border-radius:6px;padding:13px 18px;margin-top:8px;">Open ${escapeHtml(sessionLabel)}</a>`
    : `<p style="margin:8px 0 0;color:#687568;font-size:14px;line-height:1.6;">Final ${escapeHtml(sessionLabel)} details will be shared after the preferred slot is reviewed.</p>`;

  return `<!doctype html>
<html>
  <body style="margin:0;background:#f5f7f2;font-family:Arial,Helvetica,sans-serif;color:#11180f;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#f5f7f2;padding:28px 12px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:640px;background:#ffffff;border:1px solid #e4eadf;border-radius:12px;overflow:hidden;">
            <tr>
              <td style="padding:28px 28px 18px;text-align:center;background:#fbfcf8;">
                <img src="${escapeHtml(LOGO_URL)}" alt="Serene Saath" width="132" style="display:inline-block;max-width:132px;height:auto;margin-bottom:18px;">
                <h1 style="margin:0;color:#11180f;font-size:24px;line-height:1.25;">${escapeHtml(heading)}</h1>
              </td>
            </tr>
            <tr>
              <td style="padding:26px 28px 8px;">
                <p style="margin:0 0 18px;color:#364034;font-size:15px;line-height:1.7;">${escapeHtml(intro)}</p>
                <div style="background:#eef5ec;border:1px solid #dce8d8;border-radius:10px;padding:18px;margin-bottom:22px;">
                  <p style="margin:0 0 10px;color:#11180f;font-size:15px;font-weight:700;">Session access</p>
                  ${ctaHtml}
                </div>
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border:1px solid #e8eee8;border-radius:10px;overflow:hidden;border-collapse:separate;">
                  ${detailsHtml}
                </table>
                <p style="margin:22px 0 0;color:#687568;font-size:13px;line-height:1.6;">${escapeHtml(footerNote)}</p>
              </td>
            </tr>
            <tr>
              <td style="padding:20px 28px 28px;text-align:center;color:#687568;font-size:12px;">
                Serene Saath · Calm Spaces. Shared Journeys
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

async function sendEmail({ to, subject, text, html, replyTo }) {
  const host = process.env.SMTP_HOST || "smtp.hostinger.com";
  const port = Number(process.env.SMTP_PORT || 465);
  const user = process.env.SMTP_USER || "connect@serenesaath.com";
  const pass = process.env.SMTP_PASS;

  if (!pass) {
    throw new Error("SMTP_PASS is not configured.");
  }

  const transporter = nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: {
      user,
      pass,
    },
  });

  await transporter.sendMail({
    from: FROM_EMAIL,
    to,
    subject,
    text,
    html,
    replyTo,
  });
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return send(res, 405, "Method not allowed.");
  }

  const data = req.body || {};

  for (const field of requiredFields) {
    if (!clean(readField(data, field))) {
      return send(res, 422, "Please complete the required fields.");
    }
  }

  const type = bookingKind(data);
  if (!["introductory_call", "session"].includes(type)) {
    return send(res, 422, "Please select a valid booking type.");
  }

  if (type === "session" && !clean(readField(data, "session_count"))) {
    return send(res, 422, "Please select a session/package option.");
  }

  const email = clean(readField(data, "email")).toLowerCase();
  if (!isValidEmail(email)) {
    return send(res, 422, "Please enter a valid email address.");
  }

  const age = Number(clean(readField(data, "age")));
  if (!Number.isInteger(age) || age < 13 || age > 100) {
    return send(res, 422, "Please enter a valid age between 13 and 100.");
  }

  const date = clean(readField(data, "preferred_date"));
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return send(res, 422, "Please select a valid preferred date.");
  }

  const isFree = type === "introductory_call";
  const title = isFree ? "free 15-minute introductory session" : "therapy session";
  const summary = buildSummary(data);
  const detailsHtml = buildDetailRows(data);
  const sessionLink = sessionLinkFor(data);
  const sessionLabel = sessionLabelFor(data);

  const clientMessage = `Hi ${clean(readField(data, "name"))},

Your ${title} request has been received.

Please join from a quiet, private space a few minutes before the confirmed time. Serene Saath will review your preferred slot and share the final Google Meet link.

Your submitted details:

${summary}

Warmly,
Serene Saath
`;
  const clientHtml = buildHtmlEmail({
    heading: `Your ${title} request was received`,
    intro: `Hi ${clean(readField(data, "name"))}, your ${title} request has been received. Please join from a quiet, private space a few minutes before the confirmed time.`,
    detailsHtml,
    sessionLink,
    sessionLabel,
    footerNote: "If the meeting link changes, Serene Saath will share the updated link before the session.",
  });

  const adminMessage = `New ${title} booking request from Serene Saath website:

${summary}

Google Meet link: To be created and shared after slot review.
Payment: Not collected in this test flow.
OTP required: No
Submitted at: ${new Date().toISOString()}
`;
  const adminHtml = buildHtmlEmail({
    heading: `New ${title} booking request`,
    intro: "A new booking request was submitted through the Serene Saath website. Review the preferred slot and follow up with the client.",
    detailsHtml,
    sessionLink,
    sessionLabel,
    footerNote: `Submitted at: ${new Date().toISOString()}. Payment is not collected in this test flow. OTP required: No.`,
  });

  try {
    await Promise.all([
      sendEmail({
        to: TO_EMAIL,
        subject: `New Serene Saath ${isFree ? "free introductory session" : "therapy session"} booking request`,
        text: adminMessage,
        html: adminHtml,
        replyTo: email,
      }),
      sendEmail({
        to: email,
        subject: `Your Serene Saath ${isFree ? "free introductory session" : "therapy session"} request was received`,
        text: clientMessage,
        html: clientHtml,
        replyTo: TO_EMAIL,
      }),
    ]);
  } catch (error) {
    console.error(error);
    return send(res, 500, "Email delivery failed. Please verify the Hostinger SMTP username/password for connect@serenesaath.com.");
  }

  return send(res, 200, `Your ${title} request has been received. Please check your email for confirmation.`);
}
