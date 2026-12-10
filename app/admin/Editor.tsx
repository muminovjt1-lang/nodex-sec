"use client";

import { useActionState, type ReactNode } from "react";
import { manage, type AdminEntity } from "./actions";

export default function Editor({ entity, id = null, children, label = "Save", removable = false, challengeActive }: {
  entity: AdminEntity; id?: string | null; children: ReactNode; label?: string; removable?: boolean; challengeActive?: boolean;
}) {
  const [state, action, pending] = useActionState(manage.bind(null, entity, id), { message: "" });
  return (
    <form action={action} className="stack">
      {children}
      <div className="actions">
        <button className="button primary" disabled={pending}>{pending ? "Saving…" : label}</button>
        {challengeActive !== undefined && <>
          <button className="button" name="intent" value={challengeActive ? "draft" : "activate"} formNoValidate disabled={pending}>{challengeActive ? "Move to draft" : "Activate"}</button>
          <button className="button" name="intent" value="clone" formNoValidate disabled={pending}>Clone as draft</button>
        </>}
        {removable && <button className="button danger" disabled={pending} name="intent" value="delete" formNoValidate
          onClick={(event) => { if (!window.confirm("Delete this record?")) event.preventDefault(); }}>Delete</button>}
      </div>
      {state.message && <p role="status" className={state.success ? "status-success" : "status-error"}>{state.message}</p>}
    </form>
  );
}
