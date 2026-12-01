import { createHmac, timingSafeEqual } from "node:crypto";

const COOKIE_NAME = "grimorio_session";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 14;

function secret() {
  return process.env.SESSION_SECRET || "";
}

function signature(expires: string) {
  return createHmac("sha256", secret()).update(`grimorio:${expires}`).digest("base64url");
}

function constantTimeMatches(left: string, right: string) {
  const a = Buffer.from(left);
  const b = Buffer.from(right);
  return a.length === b.length && timingSafeEqual(a, b);
}

export function isValidSession(cookieHeader: string | null): boolean {
  if (process.env.NODE_ENV !== "production" && (!process.env.APP_PASSWORD || !secret())) return true;
  if (!process.env.APP_PASSWORD || !secret() || !cookieHeader) return false;
  const match = cookieHeader.split(";").map((part) => part.trim()).find((part) => part.startsWith(`${COOKIE_NAME}=`));
  if (!match) return false;
  const raw = decodeURIComponent(match.slice(COOKIE_NAME.length + 1));
  const [expires, suppliedSignature] = raw.split(".");
  if (!expires || !suppliedSignature || !/^\d+$/.test(expires) || Number(expires) < Math.floor(Date.now() / 1000)) return false;
  return constantTimeMatches(signature(expires), suppliedSignature);
}

export function createSessionCookie() {
  const expires = String(Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS);
  const value = `${expires}.${signature(expires)}`;
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  return `${COOKIE_NAME}=${encodeURIComponent(value)}; HttpOnly; Path=/; SameSite=Strict; Max-Age=${SESSION_TTL_SECONDS}${secure}`;
}

export function clearSessionCookie() {
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  return `${COOKIE_NAME}=; HttpOnly; Path=/; SameSite=Strict; Max-Age=0${secure}`;
}

export function passwordMatches(candidate: string) {
  const expected = process.env.APP_PASSWORD || "";
  if (!expected) return false;
  return constantTimeMatches(candidate, expected);
}

export function appCredentialsConfigured() {
  return Boolean(process.env.APP_PASSWORD && secret());
}
