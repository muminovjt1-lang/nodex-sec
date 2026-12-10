"use server";

import { createHash } from "node:crypto";
import { revalidatePath } from "next/cache";
import { categories, difficulties, formText, requireAdmin, validId } from "@/lib/data";

export type AdminEntity = "challenges" | "writeups" | "announcements" | "roles" | "balances";
export type AdminResult = { message: string; success?: boolean };

function allowed(options: readonly string[], value: string) {
  return options.includes(value);
}

export async function manage(entity: AdminEntity, id: string | null, _state: AdminResult, form: FormData): Promise<AdminResult> {
  const { db, user } = await requireAdmin();
  const read = (field: string) => formText(form, field);
  const checked = (field: string) => form.get(field) === "on";
  const invalid = (message: string) => ({ message });
  if (id !== null && !validId(id)) return invalid("Invalid record.");
  let result;

  if (form.get("intent") === "delete") {
    if (!id) return invalid("Choose a record to delete.");
    switch (entity) {
      case "challenges":
        result = await db.from(entity).update({ deleted_at: new Date().toISOString(), is_active: false }).eq("id", id).is("deleted_at", null).select("id").single();
        break;
      case "writeups":
      case "announcements":
        result = await db.from(entity).delete().eq("id", id).select("id").single();
        break;
      default:
        return invalid("This record cannot be deleted here.");
    }
  } else if (entity === "challenges") {
    const title = read("title");
    const description = read("description");
    const category = read("category");
    const difficulty = read("difficulty");
    const hint = read("hint");
    const points = Number(read("points"));
    const artifact = read("artifact_url");
    const flag = read("flag");
    let artifactUrl: string | null = null;
    if (/^\/artifacts\/[a-z0-9-]+\.txt$/.test(artifact)) {
      artifactUrl = artifact;
    } else if (artifact) {
      try {
        const url = new URL(artifact);
        if (!["https:", "http:"].includes(url.protocol) || url.username || url.password || artifact.length > 2048) {
          return invalid("Enter an HTTP or HTTPS artifact URL without credentials.");
        }
        artifactUrl = url.href;
      } catch {
        return invalid("Enter a valid artifact URL.");
      }
    }
    if (!title || title.length > 160 || !description || description.length > 10000 ||
      !allowed(categories, category) || !allowed(difficulties, difficulty) ||
      !Number.isInteger(points) || points < 1 || points > 100000 || hint.length > 2000 ||
      (!id && !flag) || flag.length > 256) {
      return invalid("Check the required challenge fields, point range, and flag.");
    }
    const values = { title, description, category, difficulty, points, hint, artifact_url: artifactUrl,
      is_active: checked("is_active"), ...(flag ? { flag_hash: createHash("sha256").update(flag).digest("hex") } : {}) };
    result = id ? await db.from(entity).update(values).eq("id", id).is("deleted_at", null).select("id").single()
      : await db.from(entity).insert(values);
  } else if (entity === "writeups") {
    const title = read("title");
    const challenge_title = read("challenge_title");
    const content = read("content");
    const category = read("category");
    if (!title || title.length > 160 || !challenge_title || challenge_title.length > 160 || !content ||
      content.length > 30000 || !allowed(categories, category)) {
      return invalid("Enter a title, challenge title, category, and Markdown content.");
    }
    const values = { title, challenge_title, category, content, published: checked("published") };
    result = id ? await db.from(entity).update(values).eq("id", id).select("id").single()
      : await db.from(entity).insert({ ...values, author_id: user.id });
  } else if (entity === "announcements") {
    const message = read("message");
    if (!message || message.length > 600) return invalid("Enter an announcement of 1–600 characters.");
    const values = { message, is_active: checked("is_active") };
    result = id ? await db.from(entity).update(values).eq("id", id).select("id").single()
      : await db.from(entity).insert(values);
  } else if (entity === "roles" || entity === "balances") {
    if (!id) return invalid("Choose a member.");
    const role = entity === "roles" ? read("role") : null;
    const delta = entity === "balances" ? Number(read("delta")) : null;
    if (role !== null && (!allowed(["member", "admin"], role) || (id === user.id && role !== "admin"))) {
      return invalid("Choose a valid role. You cannot demote your own account.");
    }
    if (delta !== null && (!Number.isInteger(delta) || delta === 0 || Math.abs(delta) > 1000000)) {
      return invalid("Enter a nonzero adjustment between −1,000,000 and 1,000,000.");
    }
    result = await db.rpc("set_member", { p_id: id, p_role: role, p_bal_delta: delta });
  } else {
    return invalid("Unknown action.");
  }

  if (result.error) {
    if (result.error.code === "23514" && entity === "balances") return invalid("The resulting BAL must be zero or greater.");
    return invalid("The change could not be saved. Refresh the page and try again.");
  }
  revalidatePath("/", "layout");
  return { message: form.get("intent") === "delete" ? "Deleted." : "Saved.", success: true };
}
