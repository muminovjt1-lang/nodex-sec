"use client";
import { useActionState } from "react";
import { updateProfile } from "./actions";

export default function ProfileForm({ handle, fullName }: { handle: string; fullName: string }) {
  const [state, action, pending] = useActionState(updateProfile, { message: "" });
  return <form className="stack" action={action}>
    <label>Full name<input name="full_name" defaultValue={fullName} maxLength={100} required autoComplete="name" /></label>
    <label>Operator Handle (Nickname)<input name="handle" defaultValue={handle} placeholder="e.g., zen0x"
      pattern="[A-Za-z0-9_]{3,24}" title="3–24 letters, digits, or underscores" maxLength={24} required /></label>
    <button className="button primary" disabled={pending}>{pending ? "Saving…" : "Save profile"}</button>
    {state.message && <p role="status" className={state.success ? "status-success" : "status-error"}>{state.message}</p>}
  </form>;
}
