import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { database } from "./supabase/server";

export const categories = ["Web", "Crypto", "Forensics", "Reverse", "Pwn", "OSINT"] as const;
export const difficulties = ["Easy", "Medium", "Hard"] as const;
export const challengeFields = "id,title,category,difficulty,points,description,hint,artifact_url,is_active";

export type Challenge = {
  id: string; title: string; category: string; difficulty: string;
  points: number; description: string; hint: string; artifact_url: string | null; is_active: boolean;
};

export const viewer = cache(async () => {
  const db = await database();
  const user = db ? (await db.auth.getUser()).data.user : null;
  const profile = db && user
    ? (await db.from("profiles").select("id, handle, role, bal").eq("id", user.id).maybeSingle()).data
    : null;
  return { db, user, profile };
});

export async function requireAdmin() {
  const { db, user, profile } = await viewer();
  if (!db || !user) redirect("/login");
  if (profile?.role !== "admin") redirect("/");
  return { db, user };
}

export function formText(form: FormData, field: string) {
  const value = form.get(field);
  return typeof value === "string" ? value.trim() : "";
}

export function validId(value: string) {
  return /^[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(value);
}
