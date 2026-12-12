"use strict";

const {
  getAuthEnv,
  parseCookies,
  verifySession,
  redirect,
  setCookie,
  signSession,
  isSecure,
  SESSION_COOKIE,
  SESSION_TTL
} = require("../../../lib/auth");

module.exports = async function handler(req, res) {
  if (req.method !== "POST" && req.method !== "GET") {
    return redirect(res, "/login/?error=method");
  }

  const env = getAuthEnv();
  if (!env.sessionSecret) {
    return redirect(res, "/login/?discord=not_configured");
  }

  const session = verifySession(parseCookies(req)[SESSION_COOKIE], env.sessionSecret);
  if (!session) {
    return redirect(res, "/login/?error=signin");
  }

  const next = { ...session };
  delete next.discord;
  delete next.tier;
  delete next.tierName;
  delete next.discordLinkedAt;

  setCookie(res, SESSION_COOKIE, signSession(next, env.sessionSecret), {
    maxAge: SESSION_TTL,
    secure: isSecure(req),
    httpOnly: true,
    sameSite: "Lax",
    path: "/"
  });

  return redirect(res, "/login/?discord=disconnected");
};
