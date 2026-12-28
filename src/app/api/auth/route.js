import { NextResponse } from "next/server";
import { cookieName, createSessionToken, validCredentials } from "@/lib/auth";

export async function POST(request) {
  const body = await request.json();
  if (!validCredentials(body.username, body.password)) {
    return NextResponse.json({ error: "The username or password is incorrect." }, { status: 401 });
  }
  const response = NextResponse.json({ ok: true });
  response.cookies.set(cookieName, createSessionToken(), { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict", path: "/", maxAge: 7 * 24 * 60 * 60 });
  return response;
}

export async function DELETE() {
  const response = NextResponse.json({ ok: true });
  response.cookies.set(cookieName, "", { httpOnly: true, sameSite: "strict", path: "/", maxAge: 0 });
  return response;
}
