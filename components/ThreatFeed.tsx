"use client";

import { useEffect, useState } from "react";
import { Globe, Wifi } from "lucide-react";

const nodes = [
  ["Germany (DE)", "192.0.2.10"], ["United States (US)", "198.51.100.20"],
  ["Uzbekistan (UZ)", "203.0.113.30"], ["South Korea (KR)", "192.0.2.40"],
];
const vectors = ["DDoS Volumetric", "SQLi & Web Exploits", "SSH Brute-Force"];
function event(id: number, from: number, to: number, type: number) {
  return { id, attacker: nodes[from][0], sourceIp: nodes[from][1], target: nodes[to][0], targetIp: nodes[to][1], type: vectors[type] };
}
export default function ThreatFeed() {
  const [attacks, setAttacks] = useState([event(0, 0, 1, 0), event(1, 3, 2, 1), event(2, 1, 3, 2)]);
  const [stats, setStats] = useState({ ddos: 48, sql: 31, ssh: 21 });
  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let timer: number;
    function sync() {
      window.clearInterval(timer);
      if (motion.matches) return;
      timer = window.setInterval(() => {
        const from = Math.floor(Math.random() * nodes.length);
        const to = (from + 1 + Math.floor(Math.random() * (nodes.length - 1))) % nodes.length;
        const next = event(Date.now(), from, to, Math.floor(Math.random() * vectors.length));
        setAttacks((previous) => [next, ...previous.slice(0, 4)]);
        const ddos = 35 + Math.floor(Math.random() * 20);
        const sql = 20 + Math.floor(Math.random() * 15);
        setStats({ ddos, sql, ssh: 100 - ddos - sql });
      }, 3000);
    }
    sync();
    motion.addEventListener("change", sync);
    return () => { window.clearInterval(timer); motion.removeEventListener("change", sync); };
  }, []);
  return (
    <section id="threat-map" className="py-16 px-6 max-w-7xl mx-auto relative z-10 border-t border-emerald-500/10 scroll-mt-28">
      <div className="bg-[#070b14] border border-cyan-500/30 rounded-2xl p-4 sm:p-8 shadow-[0_0_50px_rgba(6,182,212,0.15)]">
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 pb-4 border-b border-cyan-500/20 gap-4">
          <div className="flex items-center gap-3">
            <Globe className="w-8 h-8 text-cyan-400 animate-spin" style={{ animationDuration: "12s" }} />
            <div>
              <h3 className="text-2xl font-bold text-white uppercase">Global Cyber Threat & Attack Map</h3>
              <p className="text-xs text-gray-400">SIMULATED TELEMETRY FEED</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 bg-[#03060d] border border-cyan-500/20 rounded-xl p-6 relative overflow-hidden flex flex-col justify-between min-h-[300px]">
            <div className="space-y-3">
              {attacks.map((att) => (
                <div key={att.id} className="flex flex-col sm:flex-row sm:items-center justify-between bg-[#080d1a] border border-cyan-500/20 p-3 rounded-lg text-xs gap-2">
                  <div className="flex items-center gap-3">
                    <Wifi className="w-4 h-4 text-rose-400 animate-pulse shrink-0" />
                    <div>
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-rose-400 font-bold">{att.attacker}</span>
                        <span className="text-gray-400">➔</span>
                        <span className="text-emerald-400 font-bold">{att.target}</span>
                      </div>
                      <span className="text-gray-400 text-[10px] block font-mono">Src: {att.sourceIp} | Dest: {att.targetIp}</span>
                    </div>
                  </div>
                  <span className="px-2 py-0.5 bg-rose-950/50 border border-rose-500/30 text-rose-300 rounded text-[10px] font-bold">{att.type}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-[#03060d] border border-cyan-500/20 rounded-xl p-6 flex flex-col justify-between">
            <div>
              <h4 className="text-sm font-bold text-cyan-400 uppercase mb-4">{"// Attack Vectors Distribution"}</h4>
              <div className="space-y-4 text-xs">
                <div>
                  <div className="flex justify-between text-gray-300 mb-1">
                    <span>DDoS Volumetric</span>
                    <span className="text-rose-400 font-bold transition-all duration-500">{stats.ddos}%</span>
                  </div>
                  <div className="w-full bg-gray-800 h-1.5 rounded-full overflow-hidden">
                    <div className="bg-rose-500 h-full transition-all duration-700 ease-out" style={{ width: `${stats.ddos}%` }} />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-gray-300 mb-1">
                    <span>SQLi & Web Exploits</span>
                    <span className="text-amber-400 font-bold transition-all duration-500">{stats.sql}%</span>
                  </div>
                  <div className="w-full bg-gray-800 h-1.5 rounded-full overflow-hidden">
                    <div className="bg-amber-500 h-full transition-all duration-700 ease-out" style={{ width: `${stats.sql}%` }} />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-gray-300 mb-1">
                    <span>SSH / Brute-Force</span>
                    <span className="text-cyan-400 font-bold transition-all duration-500">{stats.ssh}%</span>
                  </div>
                  <div className="w-full bg-gray-800 h-1.5 rounded-full overflow-hidden">
                    <div className="bg-cyan-500 h-full transition-all duration-700 ease-out" style={{ width: `${stats.ssh}%` }} />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
