import { createServerClient } from "@supabase/ssr";
import { NextRequest, NextResponse } from "next/server";
import { supabaseConfig } from "@/lib/supabase/config";

export async function proxy(request: NextRequest) {
  const config = supabaseConfig();
  const admin = request.nextUrl.pathname === "/admin" || request.nextUrl.pathname.startsWith("/admin/");
  const go = (path: string, original?: NextResponse) => {
    const response = NextResponse.redirect(new URL(path, request.url), 303);
    response.headers.set("Cache-Control", "private, no-store");
    original?.cookies.getAll().forEach((cookie) => response.cookies.set(cookie));
    return response;
  };

  if (!config) return admin ? go("/login") : NextResponse.next({ request });

  let response = NextResponse.next({ request });
  const db = createServerClient(config.url, config.key, {
    cookieOptions: { httpOnly: true, secure: process.env.NODE_ENV === "production" },
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(items, headers) {
        items.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        items.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        Object.entries(headers).forEach(([key, value]) => response.headers.set(key, value));
      },
    },
  });

  const { data: { user } } = await db.auth.getUser();
  if (!admin) return response;
  if (!user) return go("/login", response);
  const { data: profile } = await db.from("profiles").select("role").eq("id", user.id).maybeSingle();
  return profile?.role === "admin" ? response : go("/", response);
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|artifacts/|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)"],
};
