import { NextRequest, NextResponse } from "next/server";
import { database } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const go = (path: string) => NextResponse.redirect(new URL(path, request.url), {
    headers: { "Cache-Control": "private, no-store" },
  });
  const code = request.nextUrl.searchParams.get("code");
  const db = await database();
  if (db && code) {
    const { error } = await db.auth.exchangeCodeForSession(code);
    if (!error) return go("/tasks");
  }
  return go("/login?notice=confirmation");
}
