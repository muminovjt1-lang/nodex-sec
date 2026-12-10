import ConsolePage from "@/components/ConsolePage";
import { Wrench } from "lucide-react";
import { viewer } from "@/lib/data";

const collections = [
  { id: "online", title: "Online utilities" },
  { id: "kali", title: "Kali Linux reference" },
];

export default async function Tools() {
  const { db } = await viewer();
  const result = await db?.from("tools").select("*").order("name");

  return (
    <ConsolePage title="Online Kiberxavfsizlik Toolari">
      <p className="text-sm text-gray-300 mb-6">External utilities and documentation for research, analysis, and CTF practice.</p>
      {!result || result.error ? <p role="status">The tools directory is currently unavailable.</p>
        : !result.data.length ? <p>No tools listed.</p>
        : collections.map(({ id, title }) => {
          const tools = result.data.filter((tool) => tool.collection === id).sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0));
          if (!tools.length) return null;
          return <section key={id} className="mb-8 space-y-4">
            <h2 className="text-emerald-400">{title}</h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">{tools.map((tool) => (
              <article className="bg-[#080d1a] border border-emerald-500/30 p-6 rounded-xl hover:border-emerald-400 transition-all space-y-3" key={tool.id}>
                <h3 className="font-bold flex items-center gap-2"><Wrench size={16} className="text-emerald-400" />{tool.name}</h3>{tool.category && <p className="text-xs text-cyan-300">{tool.category}</p>}<p className="muted">{tool.description}</p>
                <a className="text-link" href={tool.url} target="_blank" rel="noopener noreferrer">Open {tool.name} ↗</a>
              </article>
            ))}</div>
          </section>;
        })}
    </ConsolePage>
  );
}
