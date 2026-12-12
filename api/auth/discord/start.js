"use strict";

const {
  getAuthEnv,
  getOrigin,
  parseCookies,
  verifySession,
  redirect,
  randomState,
  setCookie,
  isSecure,
  DISCORD_STATE_COOKIE,
  SESSION_COOKIE,
  STATE_TTL
} = require("../../../lib/auth");

module.exports = async function handler(req, res) {
  if (req.method !== "GET") {
    return redirect(res, "/login/?error=method");
  }

  const env = getAuthEnv();
  if (!env.discordClientId || !env.discordClientSecret || !env.sessionSecret) {
    return redirect(res, "/login/?discord=not_configured");
  }

  // The Discord link belongs to a signed-in Nyllism account.
  const session = verifySession(parseCookies(req)[SESSION_COOKIE], env.sessionSecret);
  if (!session) {
    return redirect(res, "/login/?error=signin");
  }

  const origin = env.siteUrl || getOrigin(req);
  const redirectUri = env.discordRedirectUri || `${origin}/api/auth/discord/callback`;
  const state = randomState();

  setCookie(res, DISCORD_STATE_COOKIE, state, {
    maxAge: STATE_TTL,
    secure: isSecure(req),
    httpOnly: true,
    sameSite: "Lax",
    path: "/"
  });

  const url = new URL("https://discord.com/oauth2/authorize");
  url.searchParams.set("client_id", env.discordClientId);
  url.searchParams.set("redirect_uri", redirectUri);
  url.searchParams.set("response_type", "code");
  url.searchParams.set("scope", "identify guilds.join");
  url.searchParams.set("state", state);
  url.searchParams.set("prompt", "consent");

  return redirect(res, url.toString());
};
