"use strict";

const crypto = require("crypto");

const SESSION_COOKIE = "nyllism_session";
const STATE_COOKIE = "nyllism_oauth_state";
const DISCORD_STATE_COOKIE = "nyllism_discord_state";
const SESSION_TTL = 60 * 60 * 24 * 7;
const STATE_TTL = 60 * 10;

const readEnv = (name) => String(process.env[name] || "").trim();

function getAuthEnv() {
  return {
    turnstileSecret: readEnv("TURNSTILE_SECRET_KEY"),
    workosClientId: readEnv("WORKOS_CLIENT_ID"),
    workosClientSecret: readEnv("WORKOS_CLIENT_SECRET"),
    workosRedirectUri: readEnv("WORKOS_REDIRECT_URI"),
    sessionSecret: readEnv("AUTH_SESSION_SECRET"),
    siteUrl: readEnv("SITE_URL"),
    discordClientId: readEnv("DISCORD_CLIENT_ID") || "1576815896230367332",
    discordClientSecret: readEnv("DISCORD_CLIENT_SECRET"),
    discordRedirectUri: readEnv("DISCORD_REDIRECT_URI"),
    discordBotToken: readEnv("DISCORD_BOT_TOKEN"),
    discordGuildId: readEnv("DISCORD_GUILD_ID") || "1576818671400124477",
    discordTier1RoleId: readEnv("DISCORD_TIER1_ROLE_ID") || "1576849366877081710"
  };
}

function signValue(value, secret) {
  return crypto.createHmac("sha256", secret).update(value).digest("base64url");
}

function safeEqual(left, right) {
  const a = Buffer.from(String(left || ""));
  const b = Buffer.from(String(right || ""));
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

function signSession(payload, secret) {
  const body = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  return `${body}.${signValue(body, secret)}`;
}

function verifySession(token, secret) {
  if (!token || !secret) return null;
  const [body, signature] = String(token).split(".");
  if (!body || !signature) return null;
  if (!safeEqual(signature, signValue(body, secret))) return null;
  try {
    const data = JSON.parse(Buffer.from(body, "base64url").toString("utf8"));
    if (!data || typeof data !== "object") return null;
    if (!data.exp || Number(data.exp) < Math.floor(Date.now() / 1000)) return null;
    return data;
  } catch (error) {
    return null;
  }
}

function parseCookies(req) {
  const header = String((req && req.headers && req.headers.cookie) || "");
  const cookies = {};
  header.split(";").forEach((part) => {
    const index = part.indexOf("=");
    if (index < 0) return;
    const name = part.slice(0, index).trim();
    const value = part.slice(index + 1).trim();
    if (!name) return;
    try {
      cookies[name] = decodeURIComponent(value);
    } catch (error) {
      cookies[name] = value;
    }
  });
  return cookies;
}

function serializeCookie(name, value, options = {}) {
  const parts = [`${name}=${encodeURIComponent(value || "")}`];
  if (options.maxAge !== undefined) parts.push(`Max-Age=${Math.max(0, Math.floor(options.maxAge))}`);
  if (options.expires instanceof Date) parts.push(`Expires=${options.expires.toUTCString()}`);
  parts.push(`Path=${options.path || "/"}`);
  if (options.httpOnly !== false) parts.push("HttpOnly");
  parts.push(`SameSite=${options.sameSite || "Lax"}`);
  if (options.secure) parts.push("Secure");
  return parts.join("; ");
}

function appendCookie(res, cookie) {
  const existing = res.getHeader("Set-Cookie");
  if (!existing) {
    res.setHeader("Set-Cookie", cookie);
  } else if (Array.isArray(existing)) {
    res.setHeader("Set-Cookie", [...existing, cookie]);
  } else {
    res.setHeader("Set-Cookie", [String(existing), cookie]);
  }
}

function setCookie(res, name, value, options = {}) {
  appendCookie(res, serializeCookie(name, value, options));
}

function clearCookie(res, name, options = {}) {
  setCookie(res, name, "", { ...options, maxAge: 0 });
}

function isSecure(req) {
  return (
    String((req && req.headers && req.headers["x-forwarded-proto"]) || "").split(",")[0].trim() === "https" ||
    readEnv("NODE_ENV") === "production"
  );
}

function getOrigin(req) {
  const forwardedProto = String((req && req.headers && req.headers["x-forwarded-proto"]) || "").split(",")[0].trim();
  const forwardedHost = String((req && req.headers && req.headers["x-forwarded-host"]) || "").split(",")[0].trim();
  const proto = forwardedProto || "http";
  const host = forwardedHost || (req && req.headers && req.headers.host) || "localhost:3000";
  return `${proto}://${host}`;
}

function json(res, status, body) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.end(JSON.stringify(body));
}

function redirect(res, location, status = 302) {
  res.statusCode = status;
  res.setHeader("Location", location);
  res.setHeader("Cache-Control", "no-store");
  res.end();
}

function readJson(req) {
  if (req.body && typeof req.body === "object") return Promise.resolve(req.body);
  if (typeof req.body === "string") {
    try {
      return Promise.resolve(JSON.parse(req.body));
    } catch (error) {
      return Promise.resolve(null);
    }
  }
  return new Promise((resolve) => {
    let raw = "";
    req.on("data", (chunk) => {
      raw += chunk;
      if (raw.length > 100000) {
        raw = "";
        resolve(null);
      }
    });
    req.on("end", () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch (error) {
        resolve(null);
      }
    });
    req.on("error", () => resolve(null));
  });
}

function randomState() {
  return crypto.randomBytes(24).toString("hex");
}

function buildSession(user, extra = {}) {
  const now = Math.floor(Date.now() / 1000);
  return {
    v: 1,
    sub: user.id || user.email || "workos",
    email: user.email || "",
    name: user.name || user.email || "Nyllism member",
    provider: "workos",
    org: user.organizationId || "",
    iat: now,
    exp: now + SESSION_TTL,
    ...extra
  };
}

module.exports = {
  SESSION_COOKIE,
  STATE_COOKIE,
  DISCORD_STATE_COOKIE,
  SESSION_TTL,
  STATE_TTL,
  getAuthEnv,
  signSession,
  verifySession,
  safeEqual,
  parseCookies,
  setCookie,
  clearCookie,
  isSecure,
  getOrigin,
  json,
  redirect,
  readJson,
  randomState,
  buildSession
};
