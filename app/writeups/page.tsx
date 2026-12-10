import ConsolePage from "@/components/ConsolePage";
import Link from "next/link";
import Markdown from "react-markdown";
import { viewer } from "@/lib/data";

export default async function Writeups() {
  const { db } = await viewer();
  const result = await db?.from("writeups").select("*").eq("published", true).order("created_at", { ascending: false });
  return (
    <ConsolePage title="CTF Write-uplar va Tahlillar">
      {!result || result.error ? <p role="status">Write-ups are currently unavailable.</p>
        : !result.data.length ? <p className="muted">No write-ups have been published yet.</p>
        : <div className="grid md:grid-cols-2 gap-6">{result.data.toSorted((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured))).map((item) => <details className="bg-[#080d1a] border border-emerald-500/20 p-6 rounded-xl" key={item.id}>
          <summary className="font-bold text-white">{item.title}{item.featured && <span className="ml-2 text-xs text-amber-300">Featured</span>}</summary>
          <p className="text-xs text-emerald-400 font-bold">{item.category} / {item.challenge_id ? <Link className="hover:underline" href={`/tasks#lab-${item.challenge_id}`}>{item.challenge_title}</Link> : item.challenge_title}</p>
          <div className="markdown"><Markdown skipHtml>{item.content}</Markdown></div>
        </details>)}</div>}
    </ConsolePage>
  );
}
