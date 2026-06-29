import { NextResponse } from "next/server";
import {
  clearAdminSessionResponse,
  createAdminSessionResponse,
  getAdminSession,
  isAdminConfigured,
  verifyAdminPassword,
} from "@/lib/adminAuth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const session = await getAdminSession();
  return NextResponse.json({
    admin: Boolean(session),
    configured: isAdminConfigured(),
  });
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => ({}));
  const password =
    body && typeof body === "object" && "password" in body
      ? String(body.password)
      : "";

  if (!isAdminConfigured()) {
    return NextResponse.json(
      { error: "Admin password is not configured." },
      { status: 503 },
    );
  }

  if (!verifyAdminPassword(password)) {
    return NextResponse.json({ error: "Invalid admin password." }, { status: 401 });
  }

  return createAdminSessionResponse();
}

export async function DELETE() {
  return clearAdminSessionResponse();
}
