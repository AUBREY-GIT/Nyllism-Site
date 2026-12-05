"use strict";

const {
  getAuthEnv,
  getOrigin,
  json,
  redirect,
  randomState,
  setCookie,
  isSecure,
  STATE_COOKIE,
  STATE_TTL
} = require("../../../lib/auth");

module.exports = async function handler(req, res) {
  if (req.method !== "GET") {
    return json(res, 405, { ok: false, error: "method_not_allowed" });
  }

  const env = getAuthEnv();
  if (!env.workosClientId || !env.workosClientSecret || !env.sessionSecret) {
    return redirect(res, "/login/?error=not_configured");
  }

  const origin = env.siteUrl || getOrigin(req);
  const redirectUri = env.workosRedirectUri || `${origin}/api/auth/workos/callback`;
  const state = randomState();

  setCookie(res, STATE_COOKIE, state, {
    maxAge: STATE_TTL,
    secure: isSecure(req),
    httpOnly: true,
    sameSite: "Lax",
    path: "/"
  });

  const url = new URL("https://api.workos.com/user_management/authorize");
  url.searchParams.set("client_id", env.workosClientId);
  url.searchParams.set("redirect_uri", redirectUri);
  url.searchParams.set("response_type", "code");
  url.searchParams.set("provider", "authkit");
  url.searchParams.set("state", state);

  return redirect(res, url.toString());
};
