"use strict";
/* POST /api/visit — emails the site owner the name a visitor entered, straight from your own Gmail (SMTP).
   Settings come from api/_config.js (or Vercel environment variables, which win if set). */
const nodemailer = require("nodemailer");
const cfg = require("./_config.js"); /* your email settings live in api/_config.js */

const hits = new Map(); /* small per-instance rate limit: 8 requests / 10 min / IP */
let transport = null;

function validName(n) {
  if (typeof n !== "string" || n.length < 5 || n.length > 60) return false;
  if (/(.)\1{3,}/u.test(n)) return false;
  const parts = n.split(" ");
  if (parts.length < 2 || parts.length > 6) return false;
  const wordRe = /^\p{L}[\p{L}.'’\-]*$/u;
  let long = 0;
  for (const p of parts) {
    if (!wordRe.test(p)) return false;
    if (p.replace(/[^\p{L}]/gu, "").length >= 2) long++;
  }
  return long >= 2;
}

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const dec = (s) => { try { return decodeURIComponent(s || ""); } catch { return s || ""; } };

function device(ua) {
  ua = String(ua || "");
  const type = /iPad|Tablet/i.test(ua) ? "Tablet" : /Mobi|iPhone|Android/i.test(ua) ? "Mobile" : "Desktop";
  const os = /Windows/i.test(ua) ? "Windows" : /Android/i.test(ua) ? "Android" : /iPhone|iPad|iOS/i.test(ua) ? "iOS" : /Mac OS X|Macintosh/i.test(ua) ? "macOS" : /Linux/i.test(ua) ? "Linux" : "";
  const br = /Edg\//i.test(ua) ? "Edge" : /OPR\/|Opera/i.test(ua) ? "Opera" : /SamsungBrowser/i.test(ua) ? "Samsung Internet" : /Firefox|FxiOS/i.test(ua) ? "Firefox" : /Chrome|CriOS/i.test(ua) ? "Chrome" : /Safari/i.test(ua) ? "Safari" : "";
  return [type, os, br].filter(Boolean).join(" · ") || "Unknown";
}

function getTransport(user, pass) {
  if (!transport) {
    const port = parseInt(process.env.SMTP_PORT, 10) || 465;
    transport = nodemailer.createTransport({
      host: process.env.SMTP_HOST || "smtp.gmail.com",
      port,
      secure: port === 465,
      auth: { user, pass },
      pool: true,
      connectionTimeout: 8000,
      greetingTimeout: 8000,
      socketTimeout: 12000
    });
  }
  return transport;
}

module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") return res.status(405).json({ ok: false, error: "method_not_allowed" });

  const origin = req.headers.origin; /* same-site requests only */
  if (origin) {
    try { if (new URL(origin).host !== req.headers.host) return res.status(403).json({ ok: false, error: "forbidden" }); }
    catch { return res.status(403).json({ ok: false, error: "forbidden" }); }
  }

  const ip = String(req.headers["x-forwarded-for"] || "").split(",")[0].trim() || "unknown";
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((t) => now - t < 600000);
  if (recent.length >= 8) return res.status(429).json({ ok: false, error: "too_many_requests" });
  recent.push(now); hits.set(ip, recent);
  if (hits.size > 500) for (const [k, v] of hits) if (!v.some((t) => now - t < 600000)) hits.delete(k);

  let body = req.body;
  if (typeof body === "string") { try { body = JSON.parse(body); } catch { body = {}; } }
  body = body || {};
  if (body.hp) return res.status(200).json({ ok: true }); /* honeypot: pretend success */

  const name = String(body.name || "").replace(/\s+/g, " ").trim();
  if (!validName(name)) return res.status(400).json({ ok: false, error: "invalid_name" });

  const user = (process.env.GMAIL_USER || cfg.GMAIL_USER || "").trim();
  let pass = (process.env.GMAIL_APP_PASSWORD || cfg.GMAIL_APP_PASSWORD || "").replace(/\s+/g, "");
  if (/^PASTE_/i.test(pass)) pass = ""; /* placeholder not replaced yet */
  if (!user || !pass) {
    console.error("visit: email settings are missing — fill in api/_config.js");
    return res.status(503).json({ ok: false, error: "not_configured" });
  }
  const to = (process.env.NOTIFY_EMAIL || cfg.NOTIFY_EMAIL || user).trim();

  const page = String(body.page || "/").replace(/[^\w\-./]/g, "").slice(0, 80) || "/";
  const where = [dec(req.headers["x-vercel-ip-city"]), dec(req.headers["x-vercel-ip-country-region"]), dec(req.headers["x-vercel-ip-country"])].filter(Boolean).join(", ") || "Unknown";
  const when = new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "medium", timeStyle: "short" }) + " IST";
  const rows = [["Name", name], ["Page", page], ["Time", when], ["Location", where], ["Device", device(req.headers["user-agent"])]];

  const text = "New visitor on University Portal\n\n" + rows.map(([k, v]) => `${k}: ${v}`).join("\n") + "\n";
  const html = `<div style="font-family:system-ui,Arial,sans-serif;max-width:480px"><h2 style="margin:0 0 12px">New visitor on University Portal</h2><table style="border-collapse:collapse;width:100%">` +
    rows.map(([k, v]) => `<tr><td style="padding:6px 14px 6px 0;color:#666;vertical-align:top;white-space:nowrap">${esc(k)}</td><td style="padding:6px 0;font-weight:${k === "Name" ? 700 : 400}">${esc(v)}</td></tr>`).join("") +
    `</table></div>`;

  try {
    await getTransport(user, pass).sendMail({
      from: `"University Portal" <${user}>`,
      to,
      subject: `New visitor: ${name}`,
      text, html
    });
    return res.status(200).json({ ok: true });
  } catch (e) {
    console.error("visit: send failed", e.code || "", e.message);
    transport = null; /* rebuild the connection next time */
    return res.status(502).json({ ok: false, error: "email_failed" });
  }
};
