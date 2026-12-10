import { viewer } from "@/lib/data";

const collections = [
  { id: "online", title: "Online utilities" },
  { id: "kali", title: "Kali Linux reference" },
];

export default async function Tools() {
  const { db } = await viewer();
  const result = await db?.from("tools").select("id,name,description,url,collection").order("name");

  return (
    <section className="page">
      <h1>Security tools</h1>
      <p className="muted">External utilities and documentation for research, analysis, and CTF practice.</p>
      {!result || result.error ? <p role="status">The tools directory is currently unavailable.</p>
        : !result.data.length ? <p>No tools listed.</p>
        : collections.map(({ id, title }) => {
          const tools = result.data.filter((tool) => tool.collection === id);
          if (!tools.length) return null;
          return <section key={id} className="stack">
            <h2>{title}</h2>
            <div className="card-grid">{tools.map((tool) => (
              <article className="panel stack" key={tool.id}>
                <h3>{tool.name}</h3><p className="muted">{tool.description}</p>
                <a className="text-link" href={tool.url} target="_blank" rel="noopener noreferrer">Open {tool.name} ↗</a>
              </article>
            ))}</div>
          </section>;
        })}
    </section>
  );
}
