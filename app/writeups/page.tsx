import Markdown from "react-markdown";
import { viewer } from "@/lib/data";

export default async function Writeups() {
  const { db } = await viewer();
  const result = await db?.from("writeups").select("id,title,challenge_title,category,content,created_at").eq("published", true).order("created_at", { ascending: false });
  return (
    <section className="page">
      <h1>Club write-ups</h1>
      {!result || result.error ? <p role="status">Write-ups are currently unavailable.</p>
        : !result.data.length ? <p className="muted">No write-ups have been published yet.</p>
        : result.data.map((item) => <article className="panel stack" key={item.id}>
          <p className="eyebrow">{item.category} / {item.challenge_title}</p>
          <h2>{item.title}</h2>
          <div className="markdown"><Markdown skipHtml>{item.content}</Markdown></div>
        </article>)}
    </section>
  );
}
