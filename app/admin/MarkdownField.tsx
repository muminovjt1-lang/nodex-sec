"use client";
import { useState } from "react";
import Markdown from "react-markdown";

export default function MarkdownField({ name, label, initial = "", maxLength }: { name: string; label: string; initial?: string; maxLength: number }) {
  const [value, setValue] = useState(initial);
  return <div className="field-grid w-full">
    <label>{label}<textarea name={name} maxLength={maxLength} rows={8} value={value} required onChange={(event) => setValue(event.target.value)} /></label>
    <div className="min-w-0 rounded-lg border border-slate-800 p-3">
      <p className="text-xs font-bold text-emerald-300">Live preview</p>
      <div className="markdown text-sm break-words"><Markdown skipHtml>{value}</Markdown>{!value && <p className="muted">Preview appears as you type.</p>}</div>
    </div>
  </div>;
}
