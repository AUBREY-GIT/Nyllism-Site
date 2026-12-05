"use strict";

const { getAuthEnv, json, readJson } = require("../../lib/auth");

module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    return json(res, 405, { ok: false, error: "method_not_allowed" });
  }

  const { turnstileSecret } = getAuthEnv();
  if (!turnstileSecret) {
    return json(res, 503, { ok: false, error: "not_configured" });
  }

  const body = await readJson(req);
  const token = body && String(body.token || "").trim();
  if (!token) {
    return json(res, 400, { ok: false, error: "missing_token" });
  }

  const form = new URLSearchParams({ secret: turnstileSecret, response: token });
  const forwardedFor = String((req.headers && req.headers["x-forwarded-for"]) || "").split(",")[0].trim();
  const remoteIp = forwardedFor || (req.socket && req.socket.remoteAddress) || "";
  if (remoteIp) form.set("remoteip", remoteIp);

  try {
    const response = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: form
    });
    const result = await response.json();
    if (!result.success) {
      return json(res, 400, {
        ok: false,
        error: "turnstile_failed",
        codes: Array.isArray(result["error-codes"]) ? result["error-codes"] : []
      });
    }
    return json(res, 200, { ok: true });
  } catch (error) {
    return json(res, 502, { ok: false, error: "turnstile_unreachable" });
  }
};
