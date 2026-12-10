"use server";

import { revalidatePath } from "next/cache";
import { formText, validId, viewer } from "@/lib/data";

export type SubmissionResult = { status: string; message: string };

const responses: Record<string, string> = {
  accepted: "Flag accepted. BAL updated.",
  already_solved: "You already solved this challenge.",
  incorrect: "Flag rejected. Check your answer and try again.",
  invalid: "Enter a flag of 1–256 characters.",
  restricted: "This account is restricted from submitting flags.",
  unavailable: "This challenge is unavailable.",
  rate_limited: "Too many attempts. Wait a minute before trying again.",
};

export async function submitFlag(id: string, _state: SubmissionResult, form: FormData): Promise<SubmissionResult> {
  const { db, user } = await viewer();
  if (!db || !user) return { status: "error", message: "Sign in to submit a flag." };
  const flag = formText(form, "flag");
  if (!validId(id) || !flag || flag.length > 256) return { status: "invalid", message: responses.invalid };

  const { data, error } = await db.rpc("submit_flag", { p_challenge_id: id, p_flag: flag });
  if (error || typeof data !== "string" || !Object.hasOwn(responses, data)) {
    return { status: "error", message: "Could not submit the flag. Try again." };
  }
  if (data === "accepted" || data === "already_solved") {
    revalidatePath("/", "layout");
  }
  return { status: data, message: responses[data] };
}
