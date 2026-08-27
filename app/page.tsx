"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import confetti from "canvas-confetti";
import {
  Shield,
  Terminal as TerminalIcon,
  Cpu,
  Lock,
  Trophy,
  Users,
  Zap,
  ChevronRight,
  Search,
  CheckCircle2,
  Flame,
  Award,
  AlertCircle,
  Play,
  X,
  Layers,
  UserCheck,
  Crown
} from "lucide-react";
import CyberTerminal from "@/components/CyberTerminal";
import BirdFlockCanvas from "@/components/BirdFlockCanvas";
import AnimatedCounter from "@/components/AnimatedCounter";

interface CombinedModule {
  id: string;
  title: string;
  category: "Web Security" | "Reverse Eng" | "Cryptography" | "Forensics";
  level: "Beginner" | "Intermediate" | "Advanced";
  points: number;
  description: string;
  activeStudents: number;
  hint: string;
  flag: string;
}

interface TeamMember {
  name: string;
  role: string;
  badge: string;
  avatar?: string;
  isLeader?: boolean;
}

const teamData: TeamMember[] = [
  {
    name: "Qahramon Choriyev",
    role: "Red Team Specialist / Mentor",
    badge: "Klub Rahbari",
    avatar: "/team/qahramon.jpg",
    isLeader: true,
  },
  {
    name: "Mo'minov Javohir",
    role: "Red Team Operator",
    badge: "Klub A'zosi",
    avatar: "/team/javohir.jpg",
    isLeader: false,
  },
];

const leaderboard = [
  { rank: 1, name: "Mo'minov Javohir", points: 2850, solved: 42, role: "Red Team" },
  { rank: 2, name: "CyberSlayer", points: 2410, solved: 36, role: "Member" },
  { rank: 3, name: "NullPointer", points: 2100, solved: 31, role: "Member" },
  { rank: 4, name: "RootAccess", points: 1890, solved: 27, role: "Member" },
];

const initialModules: CombinedModule[] = [
  {
    id: "mod-1",
    title: "Web Exploitation & Hidden Cookie Vault",
    category: "Web Security",
    level: "Beginner",
    points: 100,
    description: "SQL injection va Cookie fayllari ichidagi yashirin ma'lumotlarni tahlil qilish orqali flagni toping.",
    activeStudents: 28,
    hint: "Kiber terminalga 'status' yoki 'help' buyrug'ini berib ko'ring.",
    flag: "NODEX{w3b_3xp101t_m4st3r}",
  },
  {
    id: "mod-2",
    title: "Binary Analysis & GDB Reversing",
    category: "Reverse Eng",
    level: "Advanced",
    points: 250,
    description: "Assembly kodi reversingi, xotira buzilishi, buffer overflow hujumlari hamda statik tahlil.",
    activeStudents: 14,
    hint: "GDB buferini tekshiring va funksiya manzillarini tahlil qiling.",
    flag: "NODEX{b1n4ry_r3v_gdb_pr0}",
  },
  {
    id: "mod-3",
    title: "RSA Cryptography & Triple Base",
    category: "Cryptography",
    level: "Intermediate",
    points: 150,
    description: "Base64 bilan 3 marta shifrlangan matnni deshitrovka qiling: `Vmtab2EyRXlVWGhWYWtKc1drWndNVmR0U25CUGExcHlaRlZzYW1KWE9VaE1hbXQzV2tSR2FsQlJQVDA9`",
    activeStudents: 22,
    hint: "Base64 zanjirli dekodlash vositalaridan foydalaning.",
    flag: "NODEX{c2VjdXJpdHlfcHJv}",
  },
  {
    id: "mod-4",
    title: "Network Packet Forensics & PCAP Stream",
    category: "Forensics",
    level: "Intermediate",
    points: 200,
    description: "Wireshark tarmog'idan sizdirilgan parolni tahlil qiling va tarmoq trafigini tiklang.",
    activeStudents: 19,
    hint: "HTTP GET so'rovlari va Authorization sarlavhalarini ko'ring.",
    flag: "NODEX{p4ck3t_sn1ff3r_2026}",
  },
];

export default function Home() {
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [activeTaskModal, setActiveTaskModal] = useState<CombinedModule | null>(null);
  const [userFlags, setUserFlags] = useState<{ [key: string]: string }>({});
  const [solvedTasks, setSolvedTasks] = useState<{ [key: string]: boolean }>({});
  const [errorStatus, setErrorStatus] = useState<{ [key: string]: string }>({});
  const [userScore, setUserScore] = useState(0);

  // Dynamic state Management for Admin additions
  const [modulesList, setModulesList] = useState<CombinedModule[]>(initialModules);
  const [announcementText, setAnnouncementText] = useState("");

  useEffect(() => {
    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }
    window.scrollTo(0, 0);

    const savedMods = localStorage.getItem("nodex_modules");
    if (savedMods) {
      setModulesList(JSON.parse(savedMods));
    }
    const savedAnn = localStorage.getItem("nodex_announcement");
    if (savedAnn) {
      setAnnouncementText(savedAnn);
    }
  }, []);

  const filteredModules = modulesList.filter((mod) => {
    const matchesCategory = selectedCategory === "All" || mod.category === selectedCategory;
    const matchesSearch =
      mod.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      mod.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const handleFlagSubmit = (taskId: string, correctFlag: string, points: number) => {
    const inputFlag = userFlags[taskId]?.trim();
    if (inputFlag === correctFlag) {
      if (!solvedTasks[taskId]) {
        setSolvedTasks((prev) => ({ ...prev, [taskId]: true }));
        setUserScore((prev) => prev + points);
        setErrorStatus((prev) => ({ ...prev, [taskId]: "" }));
        confetti({ particleCount: 130, spread: 85, origin: { y: 0.5 } });
      }
    } else {
      setErrorStatus((prev) => ({ ...prev, [taskId]: "Xato flag! Qayta urinib ko'ring." }));
    }
  };

  return (
    <div className="min-h-screen bg-[#03060d] text-gray-100 font-mono relative overflow-hidden selection:bg-emerald-500 selection:text-black">
      <BirdFlockCanvas />

      {/* Navbar */}
      <header className="sticky top-0 z-50 border-b border-emerald-500/20 bg-[#03060d]/85 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-emerald-500/10 border border-emerald-500/30 rounded-lg">
              <Shield className="w-7 h-7 text-emerald-400 animate-pulse" />
            </div>
            <div>
              <span className="font-extrabold text-xl tracking-wider text-white">
                NODEX<span className="text-emerald-400">_SEC</span>
              </span>
              <span className="block text-[10px] text-gray-400 tracking-widest uppercase">
                CYBERSECURITY CLUB PLATFORM
              </span>
            </div>
          </div>

          <nav className="hidden md:flex items-center space-x-8 text-sm">
            <a href="#terminal" className="hover:text-emerald-400 transition-colors flex items-center gap-1.5">
              <TerminalIcon className="w-4 h-4 text-emerald-400" /> TERMINAL
            </a>
            <a href="#team" className="hover:text-emerald-400 transition-colors flex items-center gap-1.5">
              <UserCheck className="w-4 h-4 text-emerald-400" /> TEAM
            </a>
            <a href="#modules" className="hover:text-emerald-400 transition-colors flex items-center gap-1.5">
              <Layers className="w-4 h-4 text-emerald-400" /> MODULES & LABS
            </a>
            <a href="#leaderboard" className="hover:text-emerald-400 transition-colors flex items-center gap-1.5">
              <Trophy className="w-4 h-4 text-amber-400" /> RANKINGS
            </a>
          </nav>

          <div className="flex items-center space-x-4">
            <div className="hidden sm:flex items-center gap-2 bg-emerald-950/40 border border-emerald-500/30 px-3 py-1.5 rounded-lg text-xs">
              <Trophy className="w-4 h-4 text-amber-400" />
              <span>BAL:</span>
              <span className="font-bold text-emerald-400 text-sm">{userScore} PTS</span>
            </div>
            <Link
              href="/admin"
              className="px-5 py-2.5 bg-emerald-500/10 border border-emerald-500/40 text-emerald-400 hover:bg-emerald-500 hover:text-black transition-all rounded-lg font-bold text-xs tracking-wider shadow-[0_0_20px_rgba(16,185,129,0.2)] flex items-center gap-2"
            >
              <Lock className="w-3.5 h-3.5" /> ADMIN PORTAL
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative pt-20 pb-16 px-6 max-w-7xl mx-auto text-center z-10">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-emerald-500/30 bg-emerald-950/30 text-emerald-400 text-xs mb-8 shadow-[0_0_15px_rgba(16,185,129,0.1)]">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
          <span>NODEX CYBER LABS ONLINE v4.0</span>
        </div>

        {announcementText && (
          <div className="mb-6 p-4 rounded-xl border border-amber-500/40 bg-amber-950/20 text-amber-300 text-sm max-w-3xl mx-auto">
            📢 <strong>E'lon:</strong> {announcementText}
          </div>
        )}

        <h1 className="text-5xl md:text-7xl font-black tracking-tight mb-6 leading-tight uppercase">
          NEXT-GEN CYBER DEFENSE & <br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-teal-300 to-amber-300">
            PENETRATION TESTING CLUB
          </span>
        </h1>

        <p className="text-gray-400 max-w-3xl mx-auto text-base md:text-lg mb-12 leading-relaxed">
          Nodex — Muhammad al-Xorazmiy nomidagi ixtisoslashtirilgan IT maktabining rasmiy kiberxavfsizlik ekotizimi. Amaliy CTF topshiriqlari, Web zaifliklarni o'rganish va Red Team strategiyalari.
        </p>

        {/* Live Metrics Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto mb-16">
          <div className="p-5 rounded-xl border border-emerald-500/20 bg-[#080d1a]/80 backdrop-blur-sm">
            <Users className="w-6 h-6 text-emerald-400 mx-auto mb-2" />
            <div className="text-2xl font-black text-white"><AnimatedCounter end={120} suffix="+" /></div>
            <div className="text-xs text-gray-400 uppercase tracking-wider mt-1">Active Club Members</div>
          </div>
          <div className="p-5 rounded-xl border border-emerald-500/20 bg-[#080d1a]/80 backdrop-blur-sm">
            <Trophy className="w-6 h-6 text-amber-400 mx-auto mb-2" />
            <div className="text-2xl font-black text-white"><AnimatedCounter end={45} suffix="+" /></div>
            <div className="text-xs text-gray-400 uppercase tracking-wider mt-1">CTF Challenges Solved</div>
          </div>
          <div className="p-5 rounded-xl border border-emerald-500/20 bg-[#080d1a]/80 backdrop-blur-sm">
            <Zap className="w-6 h-6 text-teal-400 mx-auto mb-2" />
            <div className="text-2xl font-black text-white"><AnimatedCounter end={99} suffix=".9%" /></div>
            <div className="text-xs text-gray-400 uppercase tracking-wider mt-1">Uptime & Defense Rate</div>
          </div>
          <div className="p-5 rounded-xl border border-emerald-500/20 bg-[#080d1a]/80 backdrop-blur-sm">
            <Flame className="w-6 h-6 text-rose-400 mx-auto mb-2" />
            <div className="text-2xl font-black text-white"><AnimatedCounter end={1} suffix=" ST RANK" /></div>
            <div className="text-xs text-gray-400 uppercase tracking-wider mt-1">School Cyber League</div>
          </div>
        </div>

        <div id="terminal" className="pt-4">
          <CyberTerminal />
        </div>
      </section>

      {/* Team Section (Rahbar va A'zolar) */}
      <section id="team" className="py-16 px-6 max-w-7xl mx-auto relative z-10 border-t border-emerald-500/10">
        <div className="mb-12 border-b border-emerald-500/20 pb-6 text-left">
          <div className="text-xs text-emerald-400 font-bold tracking-widest uppercase mb-2">// CORE OPERATORS & MENTORS</div>
          <h2 className="text-3xl md:text-4xl font-extrabold text-white">KLUB RAHBARI VA A'ZOLARI</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 max-w-4xl mx-auto">
          {teamData.map((member, idx) => (
            <div
              key={idx}
              className={`p-6 rounded-2xl border bg-[#080d1a]/90 backdrop-blur-md transition-all flex flex-col items-center text-center group ${
                member.isLeader
                  ? "border-amber-500/40 hover:border-amber-400 shadow-[0_0_25px_rgba(245,158,11,0.1)]"
                  : "border-emerald-500/30 hover:border-emerald-400 shadow-[0_0_25px_rgba(16,185,129,0.1)]"
              }`}
            >
              {/* Profile Rasm Joyi */}
              <div className="relative mb-5">
                <div
                  className={`w-28 h-28 rounded-full overflow-hidden border-2 flex items-center justify-center bg-[#03060d] ${
                    member.isLeader ? "border-amber-400" : "border-emerald-400"
                  }`}
                >
                  {member.avatar ? (
                    <img
                      src={member.avatar}
                      alt={member.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                      onError={(e) => {
                        (e.target as HTMLElement).style.display = "none";
                      }}
                    />
                  ) : null}
                  <UserCheck className="w-12 h-12 text-gray-500 absolute" />
                </div>
                {member.isLeader && (
                  <div className="absolute -top-2 -right-1 bg-amber-400 text-black p-1.5 rounded-full shadow-lg">
                    <Crown className="w-4 h-4" />
                  </div>
                )}
              </div>

              <span
                className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider mb-2 ${
                  member.isLeader
                    ? "bg-amber-400/10 text-amber-400 border border-amber-400/30"
                    : "bg-emerald-400/10 text-emerald-400 border border-emerald-400/30"
                }`}
              >
                {member.badge}
              </span>

              <h3 className="text-xl font-extrabold text-white mb-1">{member.name}</h3>
              <p className="text-xs text-gray-400 font-mono mb-4">{member.role}</p>

              <div className="w-full bg-[#03060d] border border-emerald-500/10 p-2.5 rounded-lg text-xs text-emerald-400 flex items-center justify-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" /> RED TEAM OPERATOR
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Modules Section */}
      <section id="modules" className="py-20 px-6 max-w-7xl mx-auto relative z-10 border-t border-emerald-500/10">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 border-b border-emerald-500/20 pb-6">
          <div>
            <div className="text-xs text-emerald-400 font-bold tracking-widest uppercase mb-2">// SECURITY TRAINING & LABS</div>
            <h2 className="text-3xl md:text-4xl font-extrabold text-white">CYBERSECURITY MODULES</h2>
          </div>

          <div className="mt-6 md:mt-0 flex flex-wrap items-center gap-3">
            <div className="relative">
              <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search module..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-[#0b101d] border border-emerald-500/20 rounded-lg pl-9 pr-4 py-2 text-xs text-white focus:outline-none focus:border-emerald-500/50 w-48"
              />
            </div>
            {["All", "Web Security", "Reverse Eng", "Cryptography", "Forensics"].map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-2 rounded-lg text-xs font-semibold transition-all ${
                  selectedCategory === cat
                    ? "bg-emerald-500 text-black shadow-[0_0_15px_rgba(16,185,129,0.3)]"
                    : "bg-[#0b101d] border border-emerald-500/20 text-gray-400 hover:text-white"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredModules.map((mod) => (
            <div
              key={mod.id}
              className={`p-6 rounded-xl border transition-all group flex flex-col justify-between ${
                solvedTasks[mod.id]
                  ? "bg-emerald-950/20 border-emerald-500/50"
                  : "bg-[#080d19] border-emerald-500/20 hover:border-emerald-500/50"
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="px-3 py-1 bg-emerald-950/60 border border-emerald-500/30 text-emerald-400 rounded-md text-[11px] font-bold">
                    {mod.category}
                  </span>
                  <div className="flex items-center gap-3">
                    <span className="text-xs text-amber-400 font-semibold">{mod.points} PTS</span>
                    <span className="text-xs text-gray-400">{mod.level}</span>
                  </div>
                </div>
                <h3 className="text-xl font-bold text-white group-hover:text-emerald-400 transition-colors mb-2 flex items-center gap-2">
                  {mod.title}
                  {solvedTasks[mod.id] && <CheckCircle2 className="w-5 h-5 text-emerald-400" />}
                </h3>
                <p className="text-gray-400 text-xs leading-relaxed mb-6">{mod.description}</p>
              </div>

              <div className="flex items-center justify-between border-t border-emerald-500/10 pt-4 text-xs">
                <span className="text-gray-500 flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5 text-emerald-400" /> {mod.activeStudents} Enrolled
                </span>
                <button
                  onClick={() => setActiveTaskModal(mod)}
                  className="px-4 py-2 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 hover:bg-emerald-500 hover:text-black font-bold rounded-lg transition-all flex items-center gap-1.5"
                >
                  Start Lab <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Task Modal */}
      {activeTaskModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="bg-[#080d1a] border border-emerald-500/40 rounded-2xl w-full max-w-2xl p-6 sm:p-8 shadow-[0_0_50px_rgba(16,185,129,0.2)] relative">
            <div className="flex items-center justify-between border-b border-emerald-500/20 pb-4 mb-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-emerald-500/10 border border-emerald-500/30 rounded-lg">
                  <Cpu className="w-6 h-6 text-emerald-400" />
                </div>
                <div>
                  <div className="text-xs text-emerald-400 font-bold uppercase">{activeTaskModal.category}</div>
                  <h2 className="text-xl font-extrabold text-white">{activeTaskModal.title}</h2>
                </div>
              </div>
              <button
                onClick={() => setActiveTaskModal(null)}
                className="p-1.5 text-gray-400 hover:text-white hover:bg-emerald-500/20 rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 mb-6">
              <div className="flex items-center justify-between text-xs bg-[#03060d] p-3 rounded-lg border border-emerald-500/10">
                <span className="text-gray-400">Daraja: <b className="text-amber-400">{activeTaskModal.level}</b></span>
                <span className="text-gray-400">Mukofot: <b className="text-emerald-400">{activeTaskModal.points} PTS</b></span>
              </div>

              <div>
                <label className="text-xs text-emerald-400 font-bold uppercase block mb-1">Topshiriq Tafsiloti:</label>
                <p className="text-sm text-gray-300 leading-relaxed bg-[#03060d] p-4 rounded-lg border border-emerald-500/10">
                  {activeTaskModal.description}
                </p>
              </div>

              <div className="bg-emerald-950/30 border border-emerald-500/20 p-3.5 rounded-lg text-xs">
                <span className="text-emerald-400 font-bold">MASLAHAT:</span> {activeTaskModal.hint}
              </div>
            </div>

            <div>
              {solvedTasks[activeTaskModal.id] ? (
                <div className="p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-lg text-emerald-400 text-sm text-center font-bold">
                  [+] FLAG QABUL QILINDI! (+{activeTaskModal.points} PTS)
                </div>
              ) : (
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      placeholder="NODEX{flag_here}"
                      value={userFlags[activeTaskModal.id] || ""}
                      onChange={(e) => setUserFlags({ ...userFlags, [activeTaskModal.id]: e.target.value })}
                      className="w-full bg-[#03060d] border border-emerald-500/30 rounded-lg px-4 py-3 text-sm text-white focus:outline-none focus:border-emerald-500 font-mono"
                    />
                    <button
                      onClick={() => handleFlagSubmit(activeTaskModal.id, activeTaskModal.flag, activeTaskModal.points)}
                      className="px-5 py-3 bg-emerald-500 text-black hover:bg-emerald-400 font-bold rounded-lg text-sm flex items-center gap-1.5 transition-all"
                    >
                      <Play className="w-4 h-4 fill-current" /> Submit
                    </button>
                  </div>
                  {errorStatus[activeTaskModal.id] && (
                    <div className="text-xs text-rose-400 flex items-center gap-1 mt-1">
                      <AlertCircle className="w-4 h-4" /> {errorStatus[activeTaskModal.id]}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Leaderboard Section */}
      <section id="leaderboard" className="py-16 px-6 max-w-7xl mx-auto relative z-10 border-t border-emerald-500/10">
        <div className="bg-[#070b14] border border-emerald-500/20 rounded-2xl p-8 shadow-[0_0_40px_rgba(0,0,0,0.8)]">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-3">
              <Award className="w-8 h-8 text-amber-400" />
              <div>
                <h3 className="text-2xl font-bold text-white">NODEX TOP RANKINGS</h3>
                <p className="text-xs text-gray-400">Live points leaderboard from internal CTF competitions</p>
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-emerald-500/20 text-xs text-emerald-400 uppercase">
                  <th className="py-3 px-4">Rank</th>
                  <th className="py-3 px-4">Hacker Alias</th>
                  <th className="py-3 px-4">Role</th>
                  <th className="py-3 px-4">Challenges Solved</th>
                  <th className="py-3 px-4 text-right">Total Score</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-emerald-500/10">
                {leaderboard.map((user) => (
                  <tr key={user.rank} className="hover:bg-emerald-950/20 transition-colors">
                    <td className="py-4 px-4 font-bold text-amber-400">#{user.rank}</td>
                    <td className="py-4 px-4 font-bold text-white flex items-center gap-2">
                      <div className="w-7 h-7 rounded-full bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-xs text-emerald-400">
                        {user.name.slice(0, 2).toUpperCase()}
                      </div>
                      {user.name}
                    </td>
                    <td className="py-4 px-4 text-xs text-gray-400">{user.role}</td>
                    <td className="py-4 px-4 text-xs text-emerald-400">{user.solved} flags</td>
                    <td className="py-4 px-4 text-right font-black text-emerald-400">{user.points} PTS</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-emerald-500/20 py-10 text-center text-xs text-gray-500 bg-[#020408] relative z-10">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <div>© 2026 NODEX CYBERSEC CLUB.</div>
          <div className="flex items-center space-x-6 text-gray-400">
            <span>Powered by Next.js 16 & Vercel</span>
            <span>Security Operations Center</span>
          </div>
        </div>
      </footer>
    </div>
  );
}