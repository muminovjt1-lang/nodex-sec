"use server";

import { revalidatePath } from "next/cache";
import { formText, validHandle, viewer } from "@/lib/data";

export async function updateProfile(_state: { message: string; success?: boolean }, data: FormData) {
  const { db, user } = await viewer();
  if (!db || !user) return { message: "Sign in to edit your profile." };
  const handle = formText(data, "handle").toLowerCase();
  const fullName = formText(data, "full_name");
  if (!validHandle(handle) || !fullName || fullName.length > 100) return { message: "Enter a name and a handle with 3–24 letters, digits, or underscores." };
  const { error } = await db.rpc("update_own_profile", { p_handle: handle, p_full_name: fullName });
  if (error) return { message: error.code === "23505" ? "That handle is already taken." : "Could not update your profile." };
  revalidatePath("/", "layout");
  return { message: "Profile updated.", success: true };
}
