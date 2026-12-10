import { NextRequest, NextResponse } from "next/server";
import { database } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const go = (path: string) => NextResponse.redirect(new URL(path, request.url), {
    headers: { "Cache-Control": "private, no-store" },
  });
  const code = request.nextUrl.searchParams.get("code");
  const db = await database();
  if (db && code) {
    const { data, error } = await db.auth.exchangeCodeForSession(code);
    if (!error) {
      const { data: profile } = await db.from("profiles").select("*").eq("id", data.user.id).maybeSingle();
      if (profile?.account_status && profile.account_status !== "active") {
        await db.auth.signOut({ scope: "local" });
        return go("/login?notice=restricted");
      }
      return go("/tasks");
    }
  }
  return go("/login?notice=confirmation");
}
