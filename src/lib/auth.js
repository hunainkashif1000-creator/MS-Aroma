import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

const cookieName = "aether_admin";
function secret() {
  const value = process.env.ADMIN_SESSION_SECRET;
  if (!value || value.length < 32) throw new Error("Set ADMIN_SESSION_SECRET to a random value of at least 32 characters");
  return value;
}
function sign(value) { return createHmac("sha256", secret()).update(value).digest("hex"); }

export function validCredentials(username, password) {
  const expectedUser = process.env.ADMIN_USERNAME;
  const expectedPassword = process.env.ADMIN_PASSWORD;
  return !!expectedUser && !!expectedPassword && username === expectedUser && password === expectedPassword;
}

export function createSessionToken() {
  const value = `${Date.now() + 7 * 24 * 60 * 60 * 1000}`;
  return `${value}.${sign(value)}`;
}

export function isValidToken(token) {
  if (!token) return false;
  const [value, signature] = token.split(".");
  if (!value || !signature || Number(value) < Date.now()) return false;
  const expected = sign(value);
  return signature.length === expected.length && timingSafeEqual(Buffer.from(signature), Buffer.from(expected));
}

export async function isAdmin() {
  return isValidToken(cookies().get(cookieName)?.value);
}

export { cookieName };
