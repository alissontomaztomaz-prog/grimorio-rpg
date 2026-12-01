import { NextResponse } from "next/server";
import { appCredentialsConfigured, clearSessionCookie, createSessionCookie, isValidSession, passwordMatches } from "@/lib/auth";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const enabled = appCredentialsConfigured();
  const developmentBypass = process.env.NODE_ENV !== "production" && !enabled;
  return NextResponse.json({ enabled, authenticated: developmentBypass || isValidSession(request.headers.get("cookie")) }, { headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: Request) {
  if (!appCredentialsConfigured()) {
    return NextResponse.json({ error: "A proteção ainda não foi configurada. Adicione APP_PASSWORD e SESSION_SECRET nas variáveis privadas do Vercel." }, { status: 503 });
  }
  let body: { password?: unknown };
  try { body = await request.json(); }
  catch { return NextResponse.json({ error: "Pedido inválido." }, { status: 400 }); }
  const password = typeof body.password === "string" ? body.password.slice(0, 200) : "";
  if (!passwordMatches(password)) return NextResponse.json({ error: "Senha incorreta." }, { status: 401 });
  const response = NextResponse.json({ authenticated: true }, { headers: { "Cache-Control": "no-store" } });
  response.headers.append("Set-Cookie", createSessionCookie());
  return response;
}

export async function DELETE() {
  const response = NextResponse.json({ authenticated: false }, { headers: { "Cache-Control": "no-store" } });
  response.headers.append("Set-Cookie", clearSessionCookie());
  return response;
}
