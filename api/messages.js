import { put, list, del } from "@vercel/blob";

const TYPES = ["contact", "application", "status"];
let seq = 0;
const CAPS = { name: 120, country: 80, phone: 40, email: 200, position: 120, appid: 120, message: 2000 };

function send(res, status, body) {
  res.setHeader("Cache-Control", "no-store");
  return res.status(status).json(body);
}
function authorized(req, res) {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected) { send(res, 500, { error: "ADMIN_PASSWORD is not configured on the server." }); return false; }
  if (req.headers["x-admin-password"] !== expected) { send(res, 401, { error: "Wrong password." }); return false; }
  return true;
}
async function readBody(req) {
  if (req.body && typeof req.body === "object") return req.body;
  if (typeof req.body === "string" && req.body) return JSON.parse(req.body);
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  const raw = Buffer.concat(chunks).toString("utf8");
  return raw ? JSON.parse(raw) : null;
}
function clean(v) { return typeof v === "string" ? v.trim() : ""; }
async function findBlob(pathname) {
  const { blobs } = await list({ prefix: pathname });
  return blobs.find((b) => b.pathname === pathname) || null;
}
async function fetchJson(blob) {
  const v = blob.uploadedAt ? new Date(blob.uploadedAt).getTime() : Date.now();
  const r = await fetch(blob.url + "?v=" + v, { cache: "no-store" });
  if (!r.ok) throw new Error("Could not read stored message.");
  return r.json();
}

export default async function handler(req, res) {
  try {
    if (req.method === "POST") { // public submission
      let body;
      try { body = await readBody(req); } catch (e) { return send(res, 400, { error: "Invalid JSON." }); }
      if (!body || typeof body !== "object" || Array.isArray(body)) {
        return send(res, 400, { error: "Invalid submission." });
      }
      // Honeypot: bots fill the hidden "website" field. Pretend success, store nothing.
      if (clean(body.website)) return send(res, 200, { ok: true });
      const type = clean(body.type) || "contact";
      if (!TYPES.includes(type)) return send(res, 400, { error: "Unknown message type." });
      const fields = {};
      for (const key of Object.keys(CAPS)) {
        fields[key] = clean(body[key]);
        if (fields[key].length > CAPS[key]) {
          return send(res, 400, { error: key + " is too long (max " + CAPS[key] + " characters)." });
        }
      }
      if (!fields.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.email)) {
        return send(res, 400, { error: "Please enter a valid email address." });
      }
      if (type !== "status" && !fields.name) return send(res, 400, { error: "Please enter your name." });
      if (type === "contact" && !fields.message) return send(res, 400, { error: "Please enter a message." });
      const now = new Date();
      const record = {
        id: now.getTime() + "-" + String(++seq).padStart(6, "0") + "-" +
          ((globalThis.crypto && crypto.randomUUID) ? crypto.randomUUID() : Math.random().toString(36).slice(2)),
        createdAt: now.toISOString(),
        read: false,
        type,
        ...fields
      };
      await put("messages/" + now.toISOString().replace(/[:.]/g, "-") + "-" + record.id + ".json",
        JSON.stringify(record, null, 2), {
          access: "public", addRandomSuffix: true, allowOverwrite: false,
          contentType: "application/json", cacheControlMaxAge: 0
        });
      return send(res, 200, { ok: true });
    }
    if (req.method === "GET") { // admin inbox
      if (!authorized(req, res)) return;
      const { blobs } = await list({ prefix: "messages/", limit: 1000 });
      const messages = [];
      for (const blob of blobs) {
        try {
          const data = await fetchJson(blob);
          messages.push({ ...data, pathname: blob.pathname });
        } catch (e) { /* skip unreadable entries */ }
      }
      messages.sort((a, b) => String(b.createdAt || "").localeCompare(String(a.createdAt || "")) ||
        String(b.id || "").localeCompare(String(a.id || "")));
      return send(res, 200, { messages });
    }
    if (req.method === "PATCH") { // admin: mark read/unread
      if (!authorized(req, res)) return;
      let body;
      try { body = await readBody(req); } catch (e) { return send(res, 400, { error: "Invalid JSON." }); }
      const pathname = body && clean(body.pathname);
      if (!pathname || !pathname.startsWith("messages/") || typeof body.read !== "boolean") {
        return send(res, 400, { error: "Provide a messages/ pathname and a read boolean." });
      }
      const blob = await findBlob(pathname);
      if (!blob) return send(res, 404, { error: "Message not found." });
      const data = await fetchJson(blob);
      data.read = body.read;
      await put(pathname, JSON.stringify(data, null, 2), {
        access: "public", addRandomSuffix: false, allowOverwrite: true,
        contentType: "application/json", cacheControlMaxAge: 0
      });
      return send(res, 200, { ok: true, message: { ...data, pathname } });
    }
    if (req.method === "DELETE") { // admin: delete message
      if (!authorized(req, res)) return;
      let body;
      try { body = await readBody(req); } catch (e) { return send(res, 400, { error: "Invalid JSON." }); }
      const pathname = body && clean(body.pathname);
      if (!pathname || !pathname.startsWith("messages/")) {
        return send(res, 400, { error: "Provide a messages/ pathname." });
      }
      const blob = await findBlob(pathname);
      if (!blob) return send(res, 404, { error: "Message not found." });
      await del(blob.url);
      return send(res, 200, { ok: true });
    }
    res.setHeader("Allow", "GET, POST, PATCH, DELETE");
    return send(res, 405, { error: "Method not allowed." });
  } catch (e) {
    return send(res, 500, { error: String(e && e.message || e) });
  }
}
