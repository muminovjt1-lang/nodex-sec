"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { database } from "@/lib/supabase/server";
import { formText, validHandle } from "@/lib/data";

export type AuthResult = { message: string; success?: boolean };

export async function authenticate(mode: "login" | "register", _previous: AuthResult, form: FormData): Promise<AuthResult> {
  const db = await database();
  if (!db) return { message: "Authentication is unavailable until Supabase is configured." };
  const email = formText(form, "email");
  const password = form.get("password");
  if (!email || email.length > 254 || typeof password !== "string" || !password || password.length > 128) {
    return { message: "Enter a valid email and password." };
  }
  if (mode === "login") {
    const { data, error } = await db.auth.signInWithPassword({ email, password });
    if (error) return { message: "Sign-in failed. Check your credentials and confirm your email." };
    const { data: profile } = await db.from("profiles").select("*").eq("id", data.user.id).maybeSingle();
    if (profile?.account_status && profile.account_status !== "active") {
      await db.auth.signOut({ scope: "local" });
      return { message: "This account is restricted. Contact a club administrator." };
    }
    redirect("/tasks");
  }

  const fullName = formText(form, "full_name");
  const handle = formText(form, "handle").toLowerCase();
  if (!fullName || fullName.length > 100 || !validHandle(handle)) {
    return { message: "Enter your name and an operator nickname with 3–24 letters, digits, or underscores. Email addresses are invalid handles." };
  }
  if (password.length < 8 || password !== form.get("repeat_password")) {
    return { message: "Use at least eight characters and enter the same password twice." };
  }
  const origin = (await headers()).get("origin");
  const { data, error } = await db.auth.signUp({
    email,
    password,
    options: {
      data: { full_name: fullName, handle },
      emailRedirectTo: origin ? new URL("/auth/callback", origin).href : undefined,
    },
  });
  if (error) return { message: "Could not create the account. Check the details, try a different handle, or try again later." };
  if (data.session) redirect("/tasks");
  return { message: "Check your email for a confirmation link. Open it in this browser.", success: true };
}

export async function signOut() {
  const db = await database();
  if (db) {
    const { error } = await db.auth.signOut({ scope: "local" });
    if (error) redirect("/login?notice=signout");
  }
  redirect("/");
}
