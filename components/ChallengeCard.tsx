"use client";

import { useActionState, useId, useRef } from "react";
import Link from "next/link";
import { submitFlag } from "@/app/tasks/actions";
import type { Challenge } from "@/lib/data";

export default function ChallengeCard({ challenge, solved, signedIn }: { challenge: Challenge; solved: boolean; signedIn: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const titleId = useId();
  const [state, action, pending] = useActionState(submitFlag.bind(null, challenge.id), { status: "", message: "" });
  const accepted = state.status === "accepted" || state.status === "already_solved";
  const complete = solved || accepted;
  return (
    <article className="panel stack">
      <div className="card-meta"><span>{challenge.category} / {challenge.difficulty}</span><span>{challenge.points} BAL</span></div>
      <h2>{challenge.title}</h2>
      <p className="muted">{challenge.description}</p>
      <button ref={trigger} type="button" className="button" onClick={() => dialog.current?.showModal()}>{complete ? "View solved challenge" : "Open challenge"}</button>
      <dialog ref={dialog} aria-labelledby={titleId} onClose={() => trigger.current?.focus()}>
        <div className="stack">
          <div className="section-heading">
            <h2 id={titleId}>{challenge.title}</h2>
            <button type="button" className="button" aria-label="Close challenge" onClick={() => dialog.current?.close()}>Close</button>
          </div>
          <p>{challenge.description}</p>
          {challenge.hint && <details><summary>Show hint</summary><p>{challenge.hint}</p></details>}
          {challenge.artifact_url && <a className="text-link" href={challenge.artifact_url} target="_blank" rel="noopener noreferrer">Open challenge artifact</a>}
          {complete ? <p className="status-success" role="status">{state.message && accepted ? state.message : "Challenge solved."}</p>
            : signedIn ? <form action={action} className="stack">
              <label>Flag<input name="flag" autoComplete="off" spellCheck={false} maxLength={256} required /></label>
              {state.message && <p className="status-error" role="alert">{state.message}</p>}
              <button className="button primary" disabled={pending}>{pending ? "Checking…" : "Submit flag"}</button>
            </form> : <Link href="/login" className="button primary">Sign in to submit a flag</Link>}
        </div>
      </dialog>
    </article>
  );
}
