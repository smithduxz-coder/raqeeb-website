import { put, list } from "@vercel/blob";
import defaultContent from "../content.json" with { type: "json" };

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
export default async function handler(req, res) {
  try {
    if (req.method === "GET") {
      try {
        const { blobs } = await list({ prefix: "content.json" });
        const blob = blobs.find((b) => b.pathname === "content.json");
        if (blob) {
          const v = blob.uploadedAt ? new Date(blob.uploadedAt).getTime() : Date.now();
          const r = await fetch(blob.url + "?v=" + v, { cache: "no-store" });
          if (r.ok) return send(res, 200, await r.json());
        }
      } catch (e) { /* fall through to default content */ }
      return send(res, 200, defaultContent);
    }
    if (req.method === "POST") { // verify password
      if (!authorized(req, res)) return;
      return send(res, 200, { ok: true });
    }
    if (req.method === "PUT") {
      if (!authorized(req, res)) return;
      let body;
      try { body = await readBody(req); } catch (e) { return send(res, 400, { error: "Invalid JSON." }); }
      if (!body || typeof body !== "object" || Array.isArray(body) ||
          !body.site || typeof body.site !== "object" ||
          !body.home || typeof body.home !== "object") {
        return send(res, 400, { error: "Content must be an object with site and home sections." });
      }
      await put("content.json", JSON.stringify(body, null, 2), {
        access: "public", addRandomSuffix: false, allowOverwrite: true,
        contentType: "application/json", cacheControlMaxAge: 60
      });
      return send(res, 200, { ok: true });
    }
    res.setHeader("Allow", "GET, POST, PUT");
    return send(res, 405, { error: "Method not allowed." });
  } catch (e) {
    return send(res, 500, { error: String(e && e.message || e) });
  }
}
