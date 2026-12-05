"use strict";

const {
  getAuthEnv,
  getOrigin,
  parseCookies,
  redirect,
  clearCookie,
  setCookie,
  signSession,
  safeEqual,
  isSecure,
  buildSession,
  SESSION_COOKIE,
  SESSION_TTL,
  STATE_COOKIE
} = require("../../../lib/auth");

module.exports = async function handler(req, res) {
  if (req.method !== "GET") {
    return redirect(res, "/login/?error=method");
  }

  const env = getAuthEnv();
  if (!env.workosClientId || !env.workosClientSecret || !env.sessionSecret) {
    return redirect(res, "/login/?error=not_configured");
  }

  let requestUrl;
  try {
    requestUrl = new URL(req.url, env.siteUrl || getOrigin(req));
  } catch (error) {
    return redirect(res, "/login/?error=state");
  }

  const code = requestUrl.searchParams.get("code");
  const state = requestUrl.searchParams.get("state");
  const cookies = parseCookies(req);
  const expectedState = cookies[STATE_COOKIE];

  clearCookie(res, STATE_COOKIE, { secure: isSecure(req), path: "/" });

  if (!code || !state || !expectedState || !safeEqual(state, expectedState)) {
    return redirect(res, "/login/?error=state");
  }

  try {
    const body = JSON.stringify({
      client_id: env.workosClientId,
      client_secret: env.workosClientSecret,
      grant_type: "authorization_code",
      code
    });

    const response = await fetch("https://api.workos.com/user_management/authenticate", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json"
      },
      body
    });

    if (!response.ok) {
      console.error("[auth] WorkOS token exchange failed", response.status);
      return redirect(res, "/login/?error=workos");
    }

    const payload = await response.json();
    const user = payload.user || payload.profile || {};
    const name =
      [user.first_name, user.last_name].filter(Boolean).join(" ") ||
      user.name ||
      user.email ||
      "Nyllism member";

    const session = buildSession({
      id: user.id || user.email || "workos",
      email: user.email || "",
      name,
      organizationId: payload.organization_id || user.organization_id || ""
    });

    setCookie(res, SESSION_COOKIE, signSession(session, env.sessionSecret), {
      maxAge: SESSION_TTL,
      secure: isSecure(req),
      httpOnly: true,
      sameSite: "Lax",
      path: "/"
    });

    return redirect(res, "/login/?signed_in=1");
  } catch (error) {
    console.error("[auth] WorkOS callback error", error);
    return redirect(res, "/login/?error=workos");
  }
};
