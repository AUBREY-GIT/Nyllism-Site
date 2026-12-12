"use strict";

const {
  getAuthEnv,
  getOrigin,
  parseCookies,
  verifySession,
  redirect,
  clearCookie,
  setCookie,
  signSession,
  safeEqual,
  isSecure,
  SESSION_COOKIE,
  SESSION_TTL,
  DISCORD_STATE_COOKIE
} = require("../../../lib/auth");

const API = "https://discord.com/api/v10";

function avatarUrl(user) {
  if (!user || !user.id) return "";
  if (user.avatar) {
    const animated = String(user.avatar).startsWith("a_") ? "gif" : "png";
    return `https://cdn.discordapp.com/avatars/${user.id}/${user.avatar}.${animated}?size=128`;
  }
  try {
    const index = Number(BigInt(user.id) >> 22n) % 6;
    return `https://cdn.discordapp.com/embed/avatars/${index}.png`;
  } catch (error) {
    return "";
  }
}

async function joinGuild(env, user, accessToken) {
  const guild = String(env.discordGuildId || "").trim();
  const role = String(env.discordTier1RoleId || "").trim();
  const bot = String(env.discordBotToken || "").trim();
  if (!/^\d{17,20}$/.test(guild) || !bot) return { joined: false, role: false };

  let joined = false;
  try {
    const response = await fetch(`${API}/guilds/${guild}/members/${user.id}`, {
      method: "PUT",
      headers: {
        Authorization: `Bot ${bot}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ access_token: accessToken })
    });
    joined = response.status === 201 || response.status === 204 || response.status === 409;
  } catch (error) {
    console.warn("[discord] could not join guild", error);
  }

  let assigned = false;
  if (/^\d{17,20}$/.test(role)) {
    try {
      const response = await fetch(`${API}/guilds/${guild}/members/${user.id}/roles/${role}`, {
        method: "PUT",
        headers: { Authorization: `Bot ${bot}` }
      });
      assigned = response.status === 204 || response.status === 200;
    } catch (error) {
      console.warn("[discord] could not assign tier role", error);
    }
  }
  return { joined, role: assigned };
}

module.exports = async function handler(req, res) {
  if (req.method !== "GET") {
    return redirect(res, "/login/?error=method");
  }

  const env = getAuthEnv();
  if (!env.discordClientId || !env.discordClientSecret || !env.sessionSecret) {
    return redirect(res, "/login/?discord=not_configured");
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
  const expectedState = cookies[DISCORD_STATE_COOKIE];
  clearCookie(res, DISCORD_STATE_COOKIE, { secure: isSecure(req), path: "/" });

  if (!code || !state || !expectedState || !safeEqual(state, expectedState)) {
    return redirect(res, "/login/?error=state");
  }

  const session = verifySession(cookies[SESSION_COOKIE], env.sessionSecret);
  if (!session) {
    return redirect(res, "/login/?error=signin");
  }

  const redirectUri = env.discordRedirectUri || `${env.siteUrl || getOrigin(req)}/api/auth/discord/callback`;

  try {
    const tokenResponse = await fetch(`${API}/oauth2/token`, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        client_id: env.discordClientId,
        client_secret: env.discordClientSecret,
        grant_type: "authorization_code",
        code,
        redirect_uri: redirectUri
      })
    });
    if (!tokenResponse.ok) {
      console.error("[discord] token exchange failed", tokenResponse.status);
      return redirect(res, "/login/?discord=error");
    }
    const tokens = await tokenResponse.json();

    const userResponse = await fetch(`${API}/users/@me`, {
      headers: { Authorization: `Bearer ${tokens.access_token}` }
    });
    if (!userResponse.ok) {
      return redirect(res, "/login/?discord=error");
    }
    const user = await userResponse.json();

    const membership = await joinGuild(env, user, tokens.access_token);

    const next = {
      ...session,
      discord: {
        id: String(user.id || ""),
        username: String(user.username || ""),
        name: String(user.global_name || user.username || ""),
        avatar: avatarUrl(user),
        inGuild: membership.joined,
        role: membership.role
      },
      tier: "tier1",
      tierName: "Tier 1",
      discordLinkedAt: Date.now()
    };

    setCookie(res, SESSION_COOKIE, signSession(next, env.sessionSecret), {
      maxAge: SESSION_TTL,
      secure: isSecure(req),
      httpOnly: true,
      sameSite: "Lax",
      path: "/"
    });

    return redirect(res, "/login/?discord=connected");
  } catch (error) {
    console.error("[discord] callback error", error);
    return redirect(res, "/login/?discord=error");
  }
};
