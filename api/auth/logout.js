"use strict";

const { json, clearCookie, isSecure, SESSION_COOKIE } = require("../../lib/auth");

module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    return json(res, 405, { ok: false, error: "method_not_allowed" });
  }

  clearCookie(res, SESSION_COOKIE, {
    secure: isSecure(req),
    httpOnly: true,
    sameSite: "Lax",
    path: "/"
  });

  return json(res, 200, { ok: true });
};
