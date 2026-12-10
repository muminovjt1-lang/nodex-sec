"use client";

import { useActionState, useState } from "react";
import { authenticate } from "@/app/auth/actions";

export default function AuthForm({ mode }: { mode: "login" | "register" }) {
  const [state, action, pending] = useActionState(authenticate.bind(null, mode), { message: "" });
  const [show, setShow] = useState(false);
  const register = mode === "register";
  return (
    <form action={action} className="grid gap-3">
      {register && <>
        <label>Full Name<input name="full_name" autoComplete="name" maxLength={100} required /></label>
        <label>Operator Handle (Nickname)<input name="handle" placeholder="e.g., zen0x" autoComplete="username" pattern="[A-Za-z0-9_]{3,24}" title="Use 3–24 letters, digits, or underscores. Email addresses are invalid handles." maxLength={24} required /></label>
      </>}
      <label>Email address<input name="email" type="email" autoComplete={register ? "email" : "username"} maxLength={254} required /></label>
      <label>Password<input name="password" type={show ? "text" : "password"} autoComplete={register ? "new-password" : "current-password"} minLength={register ? 8 : undefined} maxLength={128} required /></label>
      {register && <label>Repeat password<input name="repeat_password" type={show ? "text" : "password"} autoComplete="new-password" minLength={8} maxLength={128} required /></label>}
      <label className="check"><input type="checkbox" checked={show} onChange={(event) => setShow(event.target.checked)} /> Show passwords</label>
      <p aria-live="polite" className={state.success ? "status-success" : "status-error"}>{state.message}</p>
      <button className="w-full rounded-lg bg-[#10b981] py-3 text-sm font-bold text-[#03060d] hover:bg-emerald-400" disabled={pending}>{pending ? "Please wait…" : register ? "Create account" : "Sign In"}</button>
    </form>
  );
}
