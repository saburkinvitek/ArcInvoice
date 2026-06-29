import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

const ADMIN_COOKIE = "arcinvoice_admin";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7;

type AdminSession = {
  role: "admin";
  exp: number;
};

export function isAdminConfigured() {
  return Boolean(getAdminPassword());
}

export async function getAdminSession() {
  const cookieStore = await cookies();
  const value = cookieStore.get(ADMIN_COOKIE)?.value;
  return verifySession(value);
}

export async function requireAdmin() {
  const session = await getAdminSession();

  if (session) {
    return undefined;
  }

  return NextResponse.json(
    { error: "Admin login required." },
    { status: isAdminConfigured() ? 401 : 503 },
  );
}

export function createAdminSessionResponse() {
  const response = NextResponse.json({ ok: true, admin: true });
  response.cookies.set(ADMIN_COOKIE, createSessionToken(), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: SESSION_TTL_SECONDS,
    path: "/",
  });
  return response;
}

export function clearAdminSessionResponse() {
  const response = NextResponse.json({ ok: true, admin: false });
  response.cookies.set(ADMIN_COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 0,
    path: "/",
  });
  return response;
}

export function verifyAdminPassword(password: string) {
  const expected = getAdminPassword();

  if (!expected) {
    return false;
  }

  const inputBuffer = Buffer.from(password);
  const expectedBuffer = Buffer.from(expected);

  if (inputBuffer.length !== expectedBuffer.length) {
    return false;
  }

  return timingSafeEqual(inputBuffer, expectedBuffer);
}

function createSessionToken() {
  const payload: AdminSession = {
    role: "admin",
    exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS,
  };
  const encodedPayload = Buffer.from(JSON.stringify(payload), "utf8").toString(
    "base64url",
  );
  return `${encodedPayload}.${sign(encodedPayload)}`;
}

function verifySession(value: string | undefined) {
  if (!value) {
    return undefined;
  }

  const [encodedPayload, signature] = value.split(".");

  if (!encodedPayload || !signature || signature !== sign(encodedPayload)) {
    return undefined;
  }

  try {
    const payload = JSON.parse(
      Buffer.from(encodedPayload, "base64url").toString("utf8"),
    ) as Partial<AdminSession>;

    if (payload.role !== "admin" || !payload.exp) {
      return undefined;
    }

    if (payload.exp <= Math.floor(Date.now() / 1000)) {
      return undefined;
    }

    return payload as AdminSession;
  } catch {
    return undefined;
  }
}

function sign(value: string) {
  return createHmac("sha256", getAdminSecret()).update(value).digest("base64url");
}

function getAdminPassword() {
  return process.env.ARCINVOICE_ADMIN_PASSWORD?.trim();
}

function getAdminSecret() {
  return (
    process.env.ARCINVOICE_ADMIN_SECRET?.trim() ??
    process.env.ARCINVOICE_ADMIN_PASSWORD?.trim() ??
    "arcinvoice-dev-admin-secret"
  );
}
