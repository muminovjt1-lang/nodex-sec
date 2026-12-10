import ConsolePage from "@/components/ConsolePage";
import Markdown from "react-markdown";
import { viewer } from "@/lib/data";

export default async function Writeups() {
  const { db } = await viewer();
  const result = await db?.from("writeups").select("id,title,challenge_title,category,content,created_at").eq("published", true).order("created_at", { ascending: false });
  return (
    <ConsolePage title="CTF Write-uplar va Tahlillar">
      {!result || result.error ? <p role="status">Write-ups are currently unavailable.</p>
        : !result.data.length ? <p className="muted">No write-ups have been published yet.</p>
        : <div className="grid md:grid-cols-2 gap-6">{result.data.map((item) => <details className="bg-[#080d1a] border border-emerald-500/20 p-6 rounded-xl" key={item.id}>
          <summary className="font-bold text-white">{item.title}</summary>
          <p className="text-xs text-emerald-400 font-bold">{item.category} / {item.challenge_title}</p>
          <div className="markdown"><Markdown skipHtml>{item.content}</Markdown></div>
        </details>)}</div>}
    </ConsolePage>
  );
}
