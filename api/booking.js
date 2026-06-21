import nodemailer from "nodemailer";
import crypto from "node:crypto";

const TO_EMAIL = process.env.SERENE_TO_EMAIL || "connect@serenesaath.com";
const FROM_EMAIL = process.env.SERENE_FROM_EMAIL || "Serene Saath <connect@serenesaath.com>";
const LOGO_URL = process.env.SERENE_LOGO_URL || "https://www.serenesaath.com/assets/img/serene_saath_logo.jpeg";
const OTP_SECRET = process.env.BOOKING_OTP_SECRET || "serene-saath-booking-otp-secret";
const OTP_TTL_MINUTES = Number(process.env.BOOKING_OTP_TTL_MINUTES || 10);
const OTP_RESEND_COOLDOWN_SECONDS = Number(process.env.BOOKING_OTP_RESEND_COOLDOWN_SECONDS || 60);
const OTP_MAX_RESENDS = Number(process.env.BOOKING_OTP_MAX_RESENDS || 3);
const SITE_NAME = process.env.SERENE_SITE_NAME || "Serene Saath";
const SITE_TIME_ZONE = process.env.SERENE_TIME_ZONE || "Asia/Kolkata";
const DEFAULT_CALENDLY_URL = "https://calendly.com/serenesaath/serene-saath";
const configuredCalendlyUrl = process.env.CALENDLY_URL || "";
const CALENDLY_URL = /^https:\/\/calendly\.com\/[^/?#]+(?:\/[^/?#]+)?/.test(configuredCalendlyUrl)
  && configuredCalendlyUrl !== "https://calendly.com/serenesaath/new-meeting"
  ? process.env.CALENDLY_URL
  : DEFAULT_CALENDLY_URL;

const requiredBaseFields = [
  "booking_type",
  "name",
  "email",
  "age",
  "gender",
  "concern",
  "occupation",
  "whatsapp",
  "session_option",
  "consent",
];

const requiredFreeFields = ["preferred_date", "time_slot_1"];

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

function sendJson(res, status, body) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.end(JSON.stringify(body));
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

function encodePayload(payload) {
  const json = JSON.stringify(payload);
  const data = Buffer.from(json, "utf8").toString("base64url");
  const signature = crypto.createHmac("sha256", OTP_SECRET).update(data).digest("hex");
  return `${data}.${signature}`;
}

function decodePayload(token) {
  if (!token.includes(".")) return null;
  const [data, signature] = token.split(".");
  const expectedSignature = crypto.createHmac("sha256", OTP_SECRET).update(data).digest("hex");
  if (!signature || signature.length !== expectedSignature.length) {
    return null;
  }
  if (!crypto.timingSafeEqual(Buffer.from(signature || ""), Buffer.from(expectedSignature))) {
    return null;
  }

  try {
    const json = Buffer.from(data, "base64url").toString("utf8");
    return JSON.parse(json);
  } catch {
    return null;
  }
}

function generateOtp() {
  return String(crypto.randomInt(100000, 1000000));
}

function sanitizeBookingData(data) {
  return Object.entries(labels).reduce((acc, [key]) => {
    const value = clean(readField(data, key));
    if (value) acc[key] = value;
    return acc;
  }, {});
}

function requiredFieldsFor(type) {
  return type === "session" ? requiredBaseFields : requiredBaseFields.concat(requiredFreeFields);
}

function pad(num) {
  return String(num).padStart(2, "0");
}

function parseDateTimeFromSlot(date, slotText, isFree) {
  const raw = clean(slotText);
  if (!raw) return null;

  const firstMatch = raw.match(/(\d{1,2})\s*:\s*(\d{2})\s*(am|pm)?/i);
  if (!firstMatch) return null;

  let startHour = Number(firstMatch[1]);
  const startMinute = Number(firstMatch[2]);
  const startMeridian = (firstMatch[3] || "").toLowerCase();

  if (startHour < 1 || startHour > 12 || Number.isNaN(startMinute)) return null;

  const to24h = (hour, minute, meridian) => {
    let h = hour;
    if (meridian === "pm" && h !== 12) h += 12;
    if (meridian === "am" && h === 12) h = 0;
    return { h, m: minute };
  };

  let start24;
  if (startMeridian) {
    start24 = to24h(startHour === 12 ? 12 : startHour, startMinute, startMeridian);
  } else {
    if (startHour > 23 || Number.isNaN(startMinute) || startMinute > 59) return null;
    start24 = { h: startHour, m: startMinute };
  }

  const rangeMatch = raw.match(/(\d{1,2})\s*:\s*(\d{2})\s*(am|pm)?\s*(?:-|–|to|to\b)\s*(\d{1,2})\s*:\s*(\d{2})\s*(am|pm)?/i);
  let endMinutes = null;

  if (rangeMatch) {
    let endHour = Number(rangeMatch[4]);
    const endMinute = Number(rangeMatch[5]);
    const endMeridian = (rangeMatch[6] || "").toLowerCase();
    if (endHour < 1 || endHour > 12 || Number.isNaN(endMinute)) return null;

    if (endMeridian) {
      endMinutes = to24h(endHour === 12 ? 12 : endHour, endMinute, endMeridian);
    } else {
      if (endHour > 23 || endMinute > 59) return null;
      endMinutes = { h: endHour, m: endMinute };
    }
  }

  const fallbackDurationMins = isFree ? 15 : 60;
  const end = endMinutes
    ? ((endMinutes.h * 60 + endMinutes.m) > (start24.h * 60 + start24.m)
      ? endMinutes
      : to24h(start24.h, start24.m, "")
    )
    : {
        h: start24.h,
        m: start24.m + fallbackDurationMins,
      };

  let endHour = end.h;
  let endMinute = end.m;
  if (endMinute >= 60) {
    endHour += Math.floor(endMinute / 60);
    endMinute %= 60;
  }

  if (endHour >= 24) {
    return null;
  }

  const ymd = String(date).replace(/-/g, "");
  return {
    start: `${ymd}T${pad(start24.h)}${pad(start24.m)}00`,
    end: `${ymd}T${pad(endHour)}${pad(endMinute)}00`,
  };
}

function calendarLinks(data, isFree) {
  const date = clean(readField(data, "preferred_date"));
  const timeSlot = clean(readField(data, "time_slot_1"));
  const event = parseDateTimeFromSlot(date, timeSlot, isFree);
  const name = clean(readField(data, "name"));
  const whatsapp = clean(readField(data, "whatsapp"));
  const concern = clean(readField(data, "concern"));
  const kind = isFree ? "Free 15-minute introductory session" : "Therapy session";

  const details = `Client: ${name}%0AContact: ${whatsapp}%0AConcern: ${concern}%0ASlot: ${date} ${timeSlot}`;
  if (!event) {
    const title = `${encodeURIComponent(`${kind} request from ${name}`)}`;
    return {
      calendar: `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&details=${details}&location=Serene%20Saath`,
      ics: "",
    };
  }

  const title = encodeURIComponent(`${kind} - ${name}`);
  const timezone = encodeURIComponent(SITE_TIME_ZONE);
  return {
    calendar: `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&dates=${event.start}/${event.end}&ctz=${timezone}&details=${details}&location=Serene%20Saath`,
    ics: `data:text/calendar;charset=utf-8,BEGIN:VCALENDAR%0AVERSION:2.0%0ABEGIN:VEVENT%0ASUMMARY:${encodeURIComponent(kind)}%20-%20${encodeURIComponent(name)}%0ADTSTART;TZID=${encodeURIComponent(SITE_TIME_ZONE)}:${event.start}%0ADTEND;TZID=${encodeURIComponent(SITE_TIME_ZONE)}:${event.end}%0ADESCRIPTION:${encodeURIComponent(concern)}%0ALOCATION:Serene%20Saath%0AEND:VEVENT%0AEND:VCALENDAR`,
  };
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

function buildHtmlEmail({ heading, intro, detailsHtml, sessionLink, sessionLabel, scheduleLinks, otpCode, footerNote, showSessionAccess = true }) {
  const ctaHtml = sessionLink
    ? `<a href="${escapeHtml(sessionLink)}" style="display:inline-block;background:#7399dc;color:#ffffff;text-decoration:none;font-weight:700;border-radius:6px;padding:13px 18px;margin-top:8px;">Open ${escapeHtml(sessionLabel)}</a>`
    : `<p style="margin:8px 0 0;color:#687568;font-size:14px;line-height:1.6;">Final ${escapeHtml(sessionLabel)} details will be shared after the preferred slot is reviewed.</p>`;

  const schedulerHtml = scheduleLinks?.calendar
    ? `
      <div style="margin-top:20px;text-align:left;">
        <p style="margin:0 0 10px;color:#11180f;font-size:15px;font-weight:700;">Schedule your session</p>
        <a href="${escapeHtml(scheduleLinks.calendar)}" style="display:inline-block;background:#2f855a;color:#ffffff;text-decoration:none;font-weight:700;border-radius:6px;padding:12px 16px;margin-right:8px;margin-bottom:8px;">Create Google Calendar slot</a>
        ${scheduleLinks.ics ? `<a href="${escapeHtml(scheduleLinks.ics)}" style="display:inline-block;background:#11180f;color:#ffffff;text-decoration:none;font-weight:700;border-radius:6px;padding:12px 16px;">Download .ics invite</a>` : ""}
      </div>
    `
    : "";

  const otpHtml = otpCode
    ? `
      <div style="background:#eef5ec;border:1px solid #dce8d8;border-radius:10px;padding:22px;margin-bottom:22px;text-align:center;">
        <p style="margin:0 0 10px;color:#11180f;font-size:15px;font-weight:700;">Your verification code</p>
        <div style="display:inline-block;letter-spacing:8px;background:#ffffff;border:1px solid #dce8d8;border-radius:8px;padding:16px 20px;color:#11180f;font-size:30px;font-weight:800;line-height:1;">${escapeHtml(otpCode)}</div>
        <p style="margin:12px 0 0;color:#687568;font-size:13px;line-height:1.6;">Paste this code on the website to confirm your paid session. It expires in ${OTP_TTL_MINUTES} minutes.</p>
      </div>
    `
    : "";

  const sessionAccessHtml = showSessionAccess
    ? `
      <div style="background:#eef5ec;border:1px solid #dce8d8;border-radius:10px;padding:18px;margin-bottom:22px;">
        <p style="margin:0 0 10px;color:#11180f;font-size:15px;font-weight:700;">Session access</p>
        ${ctaHtml}
        ${schedulerHtml}
      </div>
    `
    : "";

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
                ${otpHtml}
                ${sessionAccessHtml}
                ${detailsHtml ? `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border:1px solid #e8eee8;border-radius:10px;overflow:hidden;border-collapse:separate;">${detailsHtml}</table>` : ""}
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

function otpTextTemplate({ name, email, isFree, otp, bookingType, token }) {
  const actionLabel = isFree ? "free session" : "therapy session";
  if (isFree) {
    return `Hi ${name},\n\nYour ${actionLabel} booking request has been received.\n\nWe don't require OTP for free slots.\n\nRegards,\nSerene Saath`;
  }

  return `Hi ${name},\n\nYour paid session booking request has been received.\n\nOTP: ${otp}\n\nUse this OTP to confirm your booking after you submit it in the form.\n\nThis OTP expires in ${OTP_TTL_MINUTES} minutes.\n\nDo not share this OTP.\n\nBooking token (copy for verification): ${token}\n\nRegards,\nSerene Saath`;
}

async function sendPaidOtpEmail({ name, email, otp, token, sessionLabel }) {
  const clientText = otpTextTemplate({ name, email, isFree: false, otp, bookingType: "therapy session", token });
  const clientHtml = buildHtmlEmail({
    heading: "Confirm your paid session",
    intro: `Hi ${name}, use this OTP to continue your paid session booking. The scheduling calendar appears after verification.`,
    detailsHtml: "",
    sessionLink: "",
    sessionLabel,
    scheduleLinks: null,
    otpCode: otp,
    footerNote: `OTP required. Expires in ${OTP_TTL_MINUTES} minutes.`,
    showSessionAccess: false,
  });

  await sendEmail({
    to: email,
    subject: "Your Serene Saath paid session OTP",
    text: clientText,
    html: clientHtml,
    replyTo: TO_EMAIL,
  });
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return send(res, 405, "Method not allowed.");
  }

  const data = req.body || {};

  const action = clean(readField(data, "booking_action"));

  const email = clean(readField(data, "email")).toLowerCase();
  if (!email) {
    return sendJson(res, 422, { status: "error", message: "Email is required." });
  }
  if (!isValidEmail(email)) {
    return sendJson(res, 422, { status: "error", message: "Please enter a valid email address." });
  }

  const type = bookingKind(data);
  if (!["introductory_call", "session"].includes(type)) {
    return sendJson(res, 422, { status: "error", message: "Please select a valid booking type." });
  }

  const isFree = type === "introductory_call";
  const title = isFree ? "free 15-minute introductory session" : "therapy session";

  if (action !== "verify_otp" && action !== "resend_otp") {
    for (const field of requiredFieldsFor(type)) {
      if (!clean(readField(data, field))) {
        return sendJson(res, 422, { status: "error", message: "Please complete the required fields." });
      }
    }

    if (type === "session" && !clean(readField(data, "session_count"))) {
      return sendJson(res, 422, { status: "error", message: "Please select a session/package option." });
    }

    const age = Number(clean(readField(data, "age")));
    if (!Number.isInteger(age) || age < 13 || age > 100) {
      return sendJson(res, 422, { status: "error", message: "Please enter a valid age between 13 and 100." });
    }

    const date = clean(readField(data, "preferred_date"));
    if (!isFree && !date) {
      // Paid sessions use Calendly after OTP, so the legacy preferred slot is intentionally optional.
    } else if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return sendJson(res, 422, { status: "error", message: "Please select a valid preferred date." });
    }
  }

  if (action === "resend_otp") {
    const token = clean(readField(data, "booking_token"));
    if (!token) {
      return sendJson(res, 422, { status: "error", message: "Missing booking token." });
    }

    const payload = decodePayload(token);
    if (!payload || payload.type !== "session") {
      return sendJson(res, 400, { status: "error", message: "Invalid booking token." });
    }
    if (Date.now() < Number(payload.resendAfter || 0)) {
      const waitSeconds = Math.ceil((Number(payload.resendAfter || 0) - Date.now()) / 1000);
      return sendJson(res, 429, { status: "error", message: `Please wait ${waitSeconds} seconds before resending OTP.`, wait_seconds: waitSeconds });
    }
    if (Number(payload.resendCount || 0) >= OTP_MAX_RESENDS) {
      return sendJson(res, 429, { status: "error", message: "Maximum OTP resend limit reached. Please start again." });
    }

    const otp = generateOtp();
    const nextPayload = {
      ...payload,
      otp,
      expiresAt: Date.now() + OTP_TTL_MINUTES * 60 * 1000,
      resendAfter: Date.now() + OTP_RESEND_COOLDOWN_SECONDS * 1000,
      resendCount: Number(payload.resendCount || 0) + 1,
    };
    const bookingToken = encodePayload(nextPayload);

    try {
      await sendPaidOtpEmail({
        name: clean(payload.data?.name || payload.name),
        email: clean(payload.data?.email || payload.email),
        otp,
        token: bookingToken,
        sessionLabel: sessionLabelFor(payload.data || {}),
      });

      return sendJson(res, 200, {
        status: "otp_sent",
        message: `A new OTP was sent to ${clean(payload.data?.email || payload.email)}.`,
        booking_token: bookingToken,
        resend_after_seconds: OTP_RESEND_COOLDOWN_SECONDS,
      });
    } catch (error) {
      console.error(error);
      return sendJson(res, 500, { status: "error", message: "OTP email delivery failed. Please try again." });
    }
  }

  if (action === "verify_otp") {
    const otpFromUser = clean(readField(data, "booking_otp"));
    const token = clean(readField(data, "booking_token"));

    if (!otpFromUser) {
      return sendJson(res, 422, { status: "error", message: "Please enter OTP." });
    }
    if (!token) {
      return sendJson(res, 422, { status: "error", message: "Missing booking token." });
    }

    const payload = decodePayload(token);
    if (!payload) {
      return sendJson(res, 400, { status: "error", message: "Invalid or tampered booking token." });
    }
    if (Date.now() > payload.expiresAt) {
      return sendJson(res, 410, { status: "error", message: "OTP has expired. Please request again." });
    }
    if (String(payload.otp) !== otpFromUser) {
      return sendJson(res, 401, { status: "error", message: "Invalid OTP." });
    }
    if (payload.type !== "session") {
      return sendJson(res, 400, { status: "error", message: "Only paid session booking can be OTP verified." });
    }

    const bookingData = payload.data;
    const detailsHtml = buildDetailRows(bookingData);
    const sessionLink = sessionLinkFor(bookingData);
    const sessionLabel = sessionLabelFor(bookingData);
    const scheduling = calendarLinks(bookingData, false);
    const clientHtml = buildHtmlEmail({
      heading: `Your Serene Saath therapy session is confirmed`,
      intro: `Hi ${clean(bookingData.name)}, your paid session request has been confirmed using OTP verification.`,
      detailsHtml,
      sessionLink,
      sessionLabel,
      scheduleLinks: scheduling,
      footerNote: "This is the confirmed booking request. Serene Saath will share final meeting details soon if needed.",
    });
    const adminHtml = buildHtmlEmail({
      heading: `OTP-confirmed therapy session booking`,
      intro: "A therapy session booking was confirmed by OTP.",
      detailsHtml,
      sessionLink,
      sessionLabel,
      scheduleLinks: scheduling,
      footerNote: `Confirmed at ${new Date().toISOString()}. OTP verification succeeded.`,
    });

    try {
      await Promise.all([
        sendEmail({
          to: TO_EMAIL,
          subject: "Paid session booking confirmed by OTP",
          text: `Session confirmed for ${clean(bookingData.name)} (${clean(bookingData.email)}). OTP verified: ${otpFromUser}.`,
          html: adminHtml,
          replyTo: clean(bookingData.email),
        }),
        sendEmail({
          to: clean(bookingData.email),
          subject: "Your Serene Saath paid session is confirmed",
          text: `Hi ${clean(bookingData.name)},\n\nYour session is confirmed.`,
          html: clientHtml,
          replyTo: TO_EMAIL,
        }),
      ]);
      return sendJson(res, 200, {
        status: "confirmed",
        message: "OTP verified. Please choose your final slot below.",
        calendly_url: CALENDLY_URL,
        name: clean(bookingData.name),
        email: clean(bookingData.email),
      });
    } catch (error) {
      console.error(error);
      return sendJson(res, 500, { status: "error", message: "Email delivery failed. Please try again." });
    }
  }

  const summary = buildSummary(data);
  const detailsHtml = buildDetailRows(data);
  const sessionLink = sessionLinkFor(data);
  const sessionLabel = sessionLabelFor(data);
  const scheduling = calendarLinks(data, isFree);

  if (!isFree) {
    const otp = generateOtp();
    const payload = {
      version: 1,
      type,
      email,
      name: clean(readField(data, "name")),
      otp,
      expiresAt: Date.now() + OTP_TTL_MINUTES * 60 * 1000,
      resendAfter: Date.now() + OTP_RESEND_COOLDOWN_SECONDS * 1000,
      resendCount: 0,
      data: sanitizeBookingData(data),
    };
    const bookingToken = encodePayload(payload);
    const name = clean(readField(data, "name"));

    const adminText = `New paid session booking request from Serene Saath website:\n\n${summary}\n\nStatus: OTP sent to client. Waiting for verification.\n`;
    const adminHtml = buildHtmlEmail({
      heading: "New paid session booking request",
      intro: "A paid session request was submitted. OTP has been sent to the client. The OTP code is not included in this admin email.",
      detailsHtml,
      sessionLink: "",
      sessionLabel,
      scheduleLinks: null,
      footerNote: `OTP expires at ${new Date(payload.expiresAt).toISOString()}.`,
      showSessionAccess: false,
    });

    try {
      await Promise.all([
        sendEmail({
          to: TO_EMAIL,
          subject: "New Serene Saath paid session request - OTP pending",
          text: adminText,
          html: adminHtml,
          replyTo: email,
        }),
        sendPaidOtpEmail({ name, email, otp, token: bookingToken, sessionLabel }),
      ]);

      return sendJson(res, 200, {
        status: "otp_sent",
        message: `OTP sent to ${email}. Please paste and verify to confirm your paid session.`,
        booking_token: bookingToken,
        resend_after_seconds: OTP_RESEND_COOLDOWN_SECONDS,
      });
    } catch (error) {
      console.error(error);
      return sendJson(res, 500, { status: "error", message: "Email delivery failed. Please verify SMTP config." });
    }
  }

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
    scheduleLinks: scheduling,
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
    scheduleLinks: scheduling,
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
    return sendJson(res, 500, { status: "error", message: "Email delivery failed. Please verify the Hostinger SMTP username/password for connect@serenesaath.com." });
  }

  return sendJson(res, 200, {
    status: "submitted",
    message: `Your ${title} request has been received. Please check your email for confirmation.`,
  });
}
