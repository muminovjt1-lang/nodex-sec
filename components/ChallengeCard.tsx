"use client";

import { useActionState, useId, useRef } from "react";
import { ChevronRight, Play, X } from "lucide-react";
import Markdown from "react-markdown";
import Link from "next/link";
import { submitFlag } from "@/app/tasks/actions";
import type { Challenge } from "@/lib/data";

const triggerStyle = "w-full py-2.5 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 hover:bg-emerald-500 hover:text-black font-bold rounded-lg text-xs transition-all flex items-center justify-center gap-1.5";

export default function ChallengeCard({ challenge, solved, signedIn, restricted }: { challenge: Challenge; solved: boolean; signedIn: boolean; restricted: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const titleId = useId();
  const [state, action, pending] = useActionState(submitFlag.bind(null, challenge.id), { status: "", message: "" });
  const accepted = state.status === "accepted" || state.status === "already_solved";
  const complete = solved || accepted;
  const [description, ...artifactParts] = challenge.description.split("\n\nPractice artifact:\n");
  const artifact = artifactParts.join("\n\nPractice artifact:\n");
  return (
    <article id={`lab-${challenge.id}`} className="scroll-mt-28 bg-[#080d19] border border-emerald-500/20 p-6 rounded-xl flex flex-col justify-between gap-4 min-w-0">
      <div>
        <div className="flex items-center justify-between gap-2 mb-3">
          <span className="px-3 py-1 bg-emerald-950/60 border border-emerald-500/30 text-emerald-400 rounded text-[11px] font-bold">{challenge.category} / {challenge.difficulty}</span>
          <span className="text-xs text-amber-400 font-bold whitespace-nowrap">{challenge.points} PTS</span>
        </div>
        <h2 className="text-lg font-bold text-white mb-2">{challenge.title}</h2>
        <p className="text-xs text-gray-300 leading-relaxed">{description}</p>
      </div>
      <button ref={trigger} type="button" className={triggerStyle} onClick={() => dialog.current?.showModal()}>{complete ? "View Solved Lab" : "Start Lab"} <ChevronRight className="w-4 h-4" /></button>
      <dialog ref={dialog} aria-labelledby={titleId} onClose={() => trigger.current?.focus()} className="border-emerald-500/40 rounded-2xl">
        <div className="space-y-5">
          <div className="flex items-center justify-between gap-2 border-b border-emerald-500/20 pb-4">
            <h2 id={titleId} className="text-xl font-extrabold text-white">{challenge.title}</h2>
            <button type="button" className="p-2 text-gray-400 hover:text-white" aria-label="Close challenge" onClick={() => dialog.current?.close()}><X size={20} /></button>
          </div>
          <div className="markdown bg-[#03060d] p-4 rounded-lg border border-emerald-500/10 text-sm"><Markdown skipHtml>{description}</Markdown></div>
          {artifact && <div><h3 className="text-xs text-cyan-300 font-bold mb-2">Practice artifact</h3><pre className="whitespace-pre-wrap wrap-anywhere bg-[#03060d] p-3 rounded border border-cyan-500/20 text-xs">{artifact}</pre></div>}
          {challenge.hint && <details><summary className="text-xs text-amber-300">Show hint</summary><p className="text-sm">{challenge.hint}</p></details>}
          {challenge.artifact_url && <a className="text-link block text-sm" href={challenge.artifact_url} target="_blank" rel="noopener noreferrer">Open challenge artifact ↗</a>}
          {complete ? <p className="status-success text-sm" role="status">{accepted ? state.message : "Challenge solved."}</p>
            : restricted ? <p className="status-error">This account is restricted from submitting flags.</p> : signedIn ? <form action={action} className="space-y-3">
              <label>Flag<input className="rounded-lg border-emerald-500/30" name="flag" placeholder="NODEX{answer}" autoComplete="off" spellCheck={false} maxLength={256} required /></label>
              {state.message && <p className="status-error" role="alert">{state.message}</p>}
              <button className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold bg-emerald-500 hover:bg-emerald-400 text-black" disabled={pending}>
                <Play size={14} /> {pending ? "Checking…" : "Submit flag"}
              </button>
            </form> : <Link href="/login" className="button primary">Sign in to submit a flag</Link>}
        </div>
      </dialog>
    </article>
  );
}
