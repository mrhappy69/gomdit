import { SignJWT, jwtVerify } from "jose";
import { CFG } from "./config";
import { cookies } from "next/headers";

const COOKIE_NAME = "admin_session";

function key() {
  return new TextEncoder().encode(CFG.JWT_SECRET);
}

export async function createAdminSession() {
  const token = await new SignJWT({ role: "admin" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(key());

  const c = await cookies();
  c.set(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: true,
    path: "/",
  });
}

export async function clearAdminSession() {
  const c = await cookies();
  c.set(COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: true,
    path: "/",
    maxAge: 0,
  });
}

export async function requireAdmin(): Promise<boolean> {
  const c = await cookies();
  const token = c.get(COOKIE_NAME)?.value;
  if (!token) return false;
  try {
    await jwtVerify(token, key(), { algorithms: ["HS256"] });
    return true;
  } catch {
    return false;
  }
}

export function checkAdminCredentials(username: string, password: string) {
  return username === CFG.ADMIN_USERNAME && password === CFG.ADMIN_PASSWORD;
}
