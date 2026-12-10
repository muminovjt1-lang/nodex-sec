import Link from "next/link";
import { Layers, Terminal, Terminal as TerminalIcon, UserCheck, Wrench } from "lucide-react";
import CyberTerminal from "@/components/CyberTerminal";
import ThreatFeed from "@/components/ThreatFeed";
import RankingsTable from "@/components/RankingsTable";
import BroadcastRefresh from "@/components/BroadcastRefresh";
import ScrollTop from "@/components/ScrollTop";
import { viewer } from "@/lib/data";

const priorities: Record<string, { order: number; classes: string }> = {
  info: { order: 1, classes: "border-cyan-500/40 bg-cyan-950/30 text-cyan-200" },
  warning: { order: 2, classes: "border-amber-500/40 bg-amber-950/20 text-amber-300" },
  alert: { order: 3, classes: "border-rose-500/40 bg-rose-950/30 text-rose-200" },
};

const teamData = [
  {
    name: "Qahramon Choriyev",
    role: "Red Team Specialist / Mentor",
    badge: "Klub Rahbari",
    isLeader: true,
  },
  {
    name: "Mo'minov Javohir",
    role: "Red Team Operator",
    badge: "Klub A'zosi",
    isLeader: false,
  },
];

export default async function Home() {
  const { db } = await viewer();
  const [announcements, kaliTools] = db ? await Promise.all([
    db.from("announcements").select("*").eq("is_active", true).order("created_at", { ascending: false }),
    db.from("tools").select("*").eq("collection", "kali").order("name"),
  ]) : [null, null];
  const { data: announcementRows } = announcements ?? { data: null };
  const { data: toolRows } = kaliTools ?? { data: null };
  const topAnnouncements = announcementRows?.toSorted((a, b) => (priorities[b.priority]?.order ?? 1) - (priorities[a.priority]?.order ?? 1)).slice(0, 3);
  const tools = toolRows?.toSorted((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0));
  return (
    <>
      <BroadcastRefresh />
      <section className="relative pt-12 pb-16 px-6 max-w-7xl mx-auto text-center z-10">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-emerald-500/30 bg-emerald-950/30 text-emerald-400 text-xs mb-8 shadow-[0_0_15px_rgba(16,185,129,0.1)]">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
          <span>NODEX CYBER LABS ONLINE v4.2 // SECURE KERNEL ACTIVE</span>
        </div>

        {topAnnouncements?.map(({ id, message, priority }) => (
          <div key={id} className={`mb-6 p-4 rounded-xl border text-sm max-w-3xl mx-auto ${(priorities[priority] ?? priorities.info).classes}`}>
            📢 <strong>E&apos;lon:</strong> {message}
          </div>
        ))}

        <h1 className="text-3xl sm:text-5xl md:text-7xl font-black tracking-tight mb-6 leading-tight uppercase text-white">
          NEXT-GEN CYBER DEFENSE & <br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-teal-300 to-amber-300">
            PENETRATION TESTING CLUB
          </span>
        </h1>

        <p className="text-gray-300 max-w-3xl mx-auto text-base md:text-lg mb-12 leading-relaxed">
          Nodex — Muhammad al-Xorazmiy nomidagi ixtisoslashtirilgan IT maktabining rasmiy kiberxavfsizlik ekotizimi. Amaliy CTF topshiriqlari, Web zaifliklarni o&apos;rganish va Red Team strategiyalari.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-4 mb-12">
          <Link href="/tasks" className="px-6 py-3 bg-emerald-500 text-black hover:bg-emerald-400 font-bold rounded-xl transition-all shadow-[0_0_20px_rgba(16,185,129,0.3)] flex items-center gap-2">
            <Layers className="w-5 h-5" /> Barcha CTF Tasklarni Ko&apos;rish
          </Link>
          <Link href="/tools" className="px-6 py-3 bg-[#080d1a] border border-emerald-500/40 text-emerald-400 hover:bg-emerald-500/10 font-bold rounded-xl transition-all flex items-center gap-2">
            <Wrench className="w-5 h-5" /> Online Toolar (CyberChef & OSINT)
          </Link>
        </div>

        <div id="terminal" className="pt-4 scroll-mt-28">
          <CyberTerminal />
        </div>
      </section>
      <ThreatFeed />
      <section id="kali-tools" className="py-16 px-6 max-w-7xl mx-auto relative z-10 border-t border-emerald-500/10 scroll-mt-28">
        <div className="bg-[#070b14] border border-amber-500/30 rounded-2xl p-8 shadow-[0_0_50px_rgba(245,158,11,0.15)]">
          <div className="flex items-center justify-between mb-8 pb-4 border-b border-amber-500/20">
            <div className="flex items-center gap-3">
              <Terminal className="w-8 h-8 text-amber-400" />
              <div>
                <h3 className="text-2xl font-bold text-white uppercase">Kali Linux Tool Arsenal </h3>
                <p className="text-xs text-gray-400">Tool documentation for authorized security work</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {tools?.map((tool) => (
              <div key={tool.id} className="bg-[#03060d] border border-emerald-500/20 rounded-xl p-5 flex flex-col justify-between hover:border-amber-500/40 transition-all">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="text-sm font-bold text-white flex items-center gap-2">
                      <TerminalIcon className="w-4 h-4 text-emerald-400" /> {tool.name}
                    </h4>
                    <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-950/60 text-emerald-400 border border-emerald-500/30">{tool.category ?? "Reference"}</span>
                  </div>
                  <p className="text-xs text-gray-300 mb-4 leading-relaxed">{tool.description}</p>
                </div>
                <a href={tool.url} target="_blank" rel="noopener noreferrer" className="bg-[#080d1a] border border-emerald-500/30 p-2 rounded text-[11px] text-emerald-400 hover:border-emerald-400">Open tool ↗</a>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section id="team" className="py-16 px-6 max-w-7xl mx-auto relative z-10 border-t border-emerald-500/10 scroll-mt-28">
        <div className="mb-12 border-b border-emerald-500/20 pb-6 text-left">
          <div className="text-xs text-emerald-400 font-bold tracking-widest uppercase mb-2">{"// CORE OPERATORS & MENTORS"}</div>
          <h2 className="text-3xl md:text-4xl font-extrabold text-white">KLUB RAHBARI VA A&apos;ZOLARI</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 max-w-4xl mx-auto">
          {teamData.map((member, idx) => (
            <div
              key={idx}
              className={`p-6 rounded-2xl border bg-[#080d1a]/90 backdrop-blur-md transition-all flex flex-col items-center text-center ${
                member.isLeader ? "border-amber-500/40" : "border-emerald-500/30"
              }`}
            >
              <div className="w-20 h-20 rounded-full bg-[#03060d] border border-emerald-400 flex items-center justify-center mb-4">
                <UserCheck className="w-10 h-10 text-emerald-400" />
              </div>
              <span className="px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider mb-2 bg-emerald-400/10 text-emerald-400 border border-emerald-400/30">
                {member.badge}
              </span>
              <h3 className="text-xl font-extrabold text-white mb-1">{member.name}</h3>
              <p className="text-xs text-gray-300 font-mono">{member.role}</p>
            </div>
          ))}
        </div>
      </section>
      <section id="leaderboard" className="py-16 px-6 max-w-7xl mx-auto border-t border-emerald-500/10 scroll-mt-28">
        <RankingsTable />
      </section>
      <ScrollTop />
    </>
  );
}
