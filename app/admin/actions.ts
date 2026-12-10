"use server";

import { createHash } from "node:crypto";
import { revalidatePath } from "next/cache";
import { categories, difficulties, formText, requireAdmin, validHandle, validId } from "@/lib/data";

export type AdminEntity = "challenges" | "writeups" | "announcements" | "tools" | "operator_handle" | "operator_role" | "operator_balance" | "operator_status" | "operator_reset_solve";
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

  const intent = form.get("intent");
  if (intent === "clone" || intent === "activate" || intent === "draft") {
    if (!id || entity !== "challenges") return invalid("Choose a challenge.");
    result = intent === "clone" ? await db.rpc("clone_challenge", { p_id: id })
      : await db.from(entity).update({ is_active: intent === "activate" }).eq("id", id).is("deleted_at", null).select("id").single();
  } else if (intent === "delete") {
    if (!id) return invalid("Choose a record to delete.");
    switch (entity) {
      case "challenges":
        result = await db.from(entity).update({ deleted_at: new Date().toISOString(), is_active: false }).eq("id", id).is("deleted_at", null).select("id").single();
        break;
      case "writeups":
      case "announcements":
      case "tools":
        result = await db.from(entity).delete().eq("id", id).select("id").single();
        break;
      default:
        return invalid("This record cannot be deleted here.");
    }
  } else if (entity === "challenges") {
    const title = read("title");
    const rawDescription = read("description");
    const snippet = read("snippet");
    const description = snippet ? `${rawDescription}\n\nPractice artifact:\n${snippet}` : rawDescription;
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
    if (!title || title.length > 160 || !rawDescription || description.length > 10000 ||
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
    const linked = read("challenge_id");
    const content = read("content");
    const category = read("category");
    if (!title || title.length > 160 || (linked && !validId(linked)) || !content ||
      content.length > 30000 || !allowed(categories, category)) {
      return invalid("Enter a title, challenge title, category, and Markdown content.");
    }
    const challenge = linked ? await db.from("challenges").select("title,category").eq("id", linked).maybeSingle() : null;
    if (linked && !challenge?.data) return invalid("Choose an existing challenge.");
    const challenge_title = challenge?.data?.title ?? (read("challenge_title") || category);
    const values = { title, challenge_title, challenge_id: linked || null, category: challenge?.data?.category ?? category,
      content, published: checked("published"), featured: checked("featured") };
    result = id ? await db.from(entity).update(values).eq("id", id).select("id").single()
      : await db.from(entity).insert({ ...values, author_id: user.id });
  } else if (entity === "announcements") {
    const message = read("message");
    if (!message || message.length > 600) return invalid("Enter an announcement of 1–600 characters.");
    const priority = read("priority");
    if (!allowed(["info", "warning", "alert"], priority)) return invalid("Choose a broadcast priority.");
    const values = { message, priority, is_active: checked("is_active") };
    result = id ? await db.from(entity).update(values).eq("id", id).select("id").single()
      : await db.from(entity).insert(values);
  } else if (entity === "tools") {
    const name = read("name");
    const description = read("description");
    const category = read("category");
    const collection = read("collection");
    const url = read("url");
    const sort_order = Number(read("sort_order"));
    const internal = /^\/[a-zA-Z0-9_-][^\s\\]*$/.test(url);
    let external = false;
    if (!internal) {
      try {
        const parsed = new URL(url);
        external = /^https?:\/\//.test(url) && !parsed.username && !parsed.password && !/\s/.test(url);
      } catch {}
    }
    if (!name || name.length > 120 || !description || description.length > 1200 || !category || category.length > 80 ||
      !allowed(["online", "kali"], collection) || !Number.isInteger(sort_order) || sort_order < 0 || sort_order > 100000 ||
      url.length > 2048 || (!internal && !external)) return invalid("Check the catalog fields and enter a site-relative or HTTP(S) URL.");
    const values = { name, description, category, collection, url, sort_order };
    result = id ? await db.from(entity).update(values).eq("id", id).select("id").single()
      : await db.from(entity).insert(values);
  } else if (entity === "operator_handle" || entity === "operator_role" || entity === "operator_balance" ||
    entity === "operator_status" || entity === "operator_reset_solve") {
    if (!id) return invalid("Choose an operator.");
    const operation = entity.slice("operator_".length);
    const value = read("value");
    const reason = read("reason");
    if (["status", "balance", "reset_solve"].includes(operation) && (reason.length < 3 || reason.length > 500)) {
      return invalid("Enter a reason of 3–500 characters.");
    }
    if (operation === "handle" && !validHandle(value.toLowerCase())) return invalid("Enter a nickname with 3–24 letters, digits, or underscores.");
    if (operation === "reset_solve" && !validId(value)) return invalid("Choose a solved challenge.");
    if (operation === "balance" && (!/^-?[0-9]+$/.test(value) || Number(value) === 0 || Math.abs(Number(value)) > 1000000)) {
      return invalid("Enter a nonzero BAL adjustment between −1,000,000 and 1,000,000.");
    }
    result = await db.rpc("admin_operator_action", { p_id: id, p_action: operation, p_value: value, p_reason: reason });
  } else {
    return invalid("Unknown action.");
  }

  if (result.error) {
    if (result.error.code === "23514" && entity === "operator_balance") return invalid("The resulting BAL must be zero or greater.");
    if (result.error.code === "23505") return invalid("That handle or URL is already in use.");
    if (result.error.code === "P0002") return invalid("That record or solve no longer exists.");
    return invalid("The change could not be saved. Refresh the page and try again.");
  }
  revalidatePath("/", "layout");
  return { message: intent === "delete" ? "Deleted." : intent === "clone" ? "Cloned as a draft." : "Saved.", success: true };
}
