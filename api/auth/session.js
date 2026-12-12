"use strict";

const { getAuthEnv, json, parseCookies, verifySession, SESSION_COOKIE } = require("../../lib/auth");

module.exports = async function handler(req, res) {
  if (req.method !== "GET") {
    return json(res, 405, { ok: false, error: "method_not_allowed" });
  }

  const { sessionSecret } = getAuthEnv();
  if (!sessionSecret) {
    return json(res, 200, { authenticated: false });
  }

  const token = parseCookies(req)[SESSION_COOKIE];
  const session = verifySession(token, sessionSecret);
  if (!session) {
    return json(res, 200, { authenticated: false });
  }

  return json(res, 200, {
    authenticated: true,
    user: {
      id: session.sub,
      email: session.email,
      name: session.name,
      provider: session.provider || "workos",
      organizationId: session.org || "",
      discord: session.discord || null,
      tier: session.tier || "free",
      tierName: session.tierName || "Free"
    }
  });
};
