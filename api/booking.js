const TO_EMAIL = process.env.SERENE_TO_EMAIL || "connect@serenesaath.com";
const FROM_EMAIL = process.env.SERENE_FROM_EMAIL || "Serene Saath <connect@serenesaath.com>";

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

async function sendEmail({ to, subject, text, replyTo }) {
  if (!process.env.RESEND_API_KEY) {
    throw new Error("RESEND_API_KEY is not configured.");
  }

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: FROM_EMAIL,
      to,
      subject,
      text,
      reply_to: replyTo,
    }),
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(`Resend email failed: ${response.status} ${body}`);
  }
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

  const clientMessage = `Hi ${clean(readField(data, "name"))},

Your ${title} request has been received.

Please join from a quiet, private space a few minutes before the confirmed time. Serene Saath will review your preferred slot and share the final Google Meet link.

Your submitted details:

${summary}

Warmly,
Serene Saath
`;

  const adminMessage = `New ${title} booking request from Serene Saath website:

${summary}

Google Meet link: To be created and shared after slot review.
Payment: Not collected in this test flow.
OTP required: No
Submitted at: ${new Date().toISOString()}
`;

  try {
    await Promise.all([
      sendEmail({
        to: TO_EMAIL,
        subject: `New Serene Saath ${isFree ? "free introductory session" : "therapy session"} booking request`,
        text: adminMessage,
        replyTo: email,
      }),
      sendEmail({
        to: email,
        subject: `Your Serene Saath ${isFree ? "free introductory session" : "therapy session"} request was received`,
        text: clientMessage,
        replyTo: TO_EMAIL,
      }),
    ]);
  } catch (error) {
    console.error(error);
    return send(res, 500, "Email delivery is not configured yet. Please set RESEND_API_KEY in Vercel and verify connect@serenesaath.com.");
  }

  return send(res, 200, `Your ${title} request has been received. Please check your email for confirmation.`);
}
