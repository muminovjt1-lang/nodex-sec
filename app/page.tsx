"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import confetti from "canvas-confetti";
import {
  Shield,
  Terminal as TerminalIcon,
  Lock,
  Trophy,
  ChevronRight,
  AlertCircle,
  Play,
  X,
  Layers,
  UserCheck,
  Award,
  Globe,
  Terminal,
  Wifi,
  FileText,
  ArrowUp,
  ExternalLink,
  ArrowLeft,
  Wrench,
  Search,
  MapPin,
  History
} from "lucide-react";
import CyberTerminal from "@/components/CyberTerminal";
import BirdFlockCanvas from "@/components/BirdFlockCanvas";

interface CombinedModule {
  id: string;
  title: string;
  category: "Web Security" | "Reverse Eng" | "Cryptography" | "Forensics" | "OSINT";
  level: "Beginner" | "Intermediate" | "Advanced" | "Expert";
  points: number;
  description: string;
  activeStudents: number;
  hint: string;
  flag: string;
  author?: string;
}

interface TeamMember {
  name: string;
  role: string;
  badge: string;
  isLeader?: boolean;
}

interface KaliTool {
  id: string;
  name: string;
  command: string;
  category: string;
  description: string;
  example: string;
}

interface ThreatAttack {
  id: number;
  sourceIp: string;
  targetIp: string;
  attacker: string;
  target: string;
  type: string;
  protocol: string;
  severity: "CRITICAL" | "HIGH" | "MEDIUM";
  time: string;
}

const teamData: TeamMember[] = [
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

const leaderboard = [
  { rank: 1, name: "Mo'minov Javohir", points: 2850, solved: 42, role: "Red Team" },
  { rank: 2, name: "CyberSlayer", points: 2410, solved: 36, role: "Member" },
  { rank: 3, name: "NullPointer", points: 2100, solved: 31, role: "Member" },
  { rank: 4, name: "RootAccess", points: 1890, solved: 27, role: "Member" },
  { rank: 5, name: "BitShift", points: 1650, solved: 24, role: "Candidate" },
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
    author: "Mo'minov Javohir"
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
    author: "Qahramon Choriyev"
  },
  {
    id: "mod-3",
    title: "RSA Cryptography & Triple Base",
    category: "Cryptography",
    level: "Intermediate",
    points: 150,
    description: "Base64 bilan 3 marta shifrlangan matnni deshitrovka qiling.",
    activeStudents: 22,
    hint: "Base64 zanjirli dekodlash vositalaridan foydalaning.",
    flag: "NODEX{c2VjdXJpdHlfcHJv}",
    author: "CyberSlayer"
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
    author: "Mo'minov Javohir"
  },
  {
    id: "mod-5",
    title: "OSINT Target Coordinates & Metadata",
    category: "OSINT",
    level: "Beginner",
    points: 120,
    description: "Berilgan rasm faylining EXIF metadannolarini o'qib, olingan koordinatalar bo'yicha shahar nomini toping.",
    activeStudents: 35,
    hint: "ExifTool yordamida GPS kenglik va uzunliklarini aniqlang.",
    flag: "NODEX{0s1nt_g03_urganch}",
    author: "Mo'minov Javohir"
  }
];

const kaliTools: KaliTool[] = [
  {
    id: "t-1",
    name: "Nmap (Network Mapper)",
    command: "nmap -sS -A -T4 <target_ip>",
    category: "Reconnaissance",
    description: "Tarmoqdagi ochiq portlar, xizmatlar versiyalari va operatsion tizimni aniqlash uchun eng kuchli skaner.",
    example: "nmap -p- --min-rate=5000 192.168.1.1"
  },
  {
    id: "t-2",
    name: "Wireshark / TShark",
    command: "tshark -i eth0 -Y 'http.request'",
    category: "Sniffing",
    description: "Tarmoq trafigini real vaqt rejimida ushlash va paketlarni chuqur tahlil qilish uchun asosiy vosita.",
    example: "wireshark &"
  },
  {
    id: "t-3",
    name: "Sqlmap",
    command: "sqlmap -u 'http://target.com/page.php?id=1' --dbs",
    category: "Web Vulnerability",
    description: "Ma'lumotlar bazasidagi SQL injection zaifliklarini avtomatik aniqlash va ma'lumotlarni dump qilish.",
    example: "sqlmap -u 'http://site.uz/news.php?id=5' --dump"
  },
  {
    id: "t-4",
    name: "Metasploit Framework",
    command: "msfconsole",
    category: "Exploit Tools",
    description: "Tizimlardagi zaifliklarni sinovdan o'tkazish uchun mo'ljallangan keng qamrovli exploit platformasi.",
    example: "use exploit/multi/handler"
  },
  {
    id: "t-5",
    name: "Aircrack-ng",
    command: "aircrack-ng -w wordlist.txt -b <BSSID> capture.cap",
    category: "Wireless Attacks",
    description: "Wi-Fi tarmoqlarining WEP/WPA/WPA2 kalitlarini ushlangan paketlar orqali tiklash va sinash.",
    example: "airmon-ng start wlan0"
  },
  {
    id: "t-6",
    name: "Gobuster / Dirb",
    command: "gobuster dir -u http://target.com -w common.txt",
    category: "Web Recon",
    description: "Veb-saytlardagi yashirin papkalar, fayllar va admin panel manzillarini tezkor aniqlash.",
    example: "gobuster dir -u http://site.uz -w /usr/share/wordlists/dirb/big.txt"
  },
  {
    id: "t-7",
    name: "John the Ripper",
    command: "john --wordlist=pass.txt hash.txt",
    category: "Password Cracking",
    description: "Hashlangan parollarni tezkor aniqlash va bruteforce qilish uchun mo'ljallangan dastur.",
    example: "john --format=raw-md5 hashes.txt"
  },
  {
    id: "t-8",
    name: "Hydra",
    command: "hydra -l admin -P pass.txt ssh://<target_ip>",
    category: "Brute-Force",
    description: "SSH, FTP, Telnet va boshqa tarmoq protokollari uchun parollarni avtomatlashgan tarzda sinash.",
    example: "hydra -L users.txt -p 123456 192.168.1.50 ftp"
  }
];

export default function Home() {
  const [currentView, setCurrentView] = useState<"main" | "writeups" | "ctf" | "tools">("main");
  const [activeTaskModal, setActiveTaskModal] = useState<CombinedModule | null>(null);
  const [userFlags, setUserFlags] = useState<{ [key: string]: string }>({});
  const [solvedTasks, setSolvedTasks] = useState<{ [key: string]: boolean }>({});
  const [errorStatus, setErrorStatus] = useState<{ [key: string]: string }>({});
  const [userScore, setUserScore] = useState(2850);
  const [modulesList] = useState<CombinedModule[]>(initialModules);
  const [announcementText] = useState("Al-Khwarizmi CyberWinter Cup 2.0 ro'yxatdan o'tish boshlandi! Barcha operatorlar ishtirok etishi shart.");
  const [showScrollTop, setShowScrollTop] = useState(false);

  const [attacks, setAttacks] = useState<ThreatAttack[]>([
    { id: 1, sourceIp: "185.220.101.5", targetIp: "8.8.4.4", attacker: "Germany (DE)", target: "United States (US)", type: "DDoS / SYN Flood", protocol: "TCP/UDP", severity: "CRITICAL", time: "Hozirgina" },
    { id: 2, sourceIp: "45.154.255.88", targetIp: "192.168.1.10", attacker: "Russia (RU)", target: "Germany (DE)", type: "Ransomware Probe", protocol: "HTTPS", severity: "HIGH", time: "1s oldin" },
    { id: 3, sourceIp: "175.45.176.3", targetIp: "210.122.5.1", attacker: "North Korea (KP)", target: "South Korea (KR)", type: "APT Spear Phishing", protocol: "SMTP", severity: "CRITICAL", time: "3s oldin" }
  ]);

  // Dynamic Attack Vectors state
  const [stats, setStats] = useState({ ddos: 48, sql: 31, ssh: 21 });

  // View o'zgarganda sahifani eng tepaga o'tkazish
  const changeView = (view: "main" | "writeups" | "ctf" | "tools") => {
    setCurrentView(view);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  useEffect(() => {
    window.scrollTo(0, 0);

    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 400);
    };
    window.addEventListener("scroll", handleScroll);

    // Hujumlar va statistikani dinamik ravishda o'zgartirish
    const attackInterval = setInterval(() => {
      const countries = [
        { name: "United States (US)", ip: "104.244.42.1" },
        { name: "China (CN)", ip: "202.108.22.5" },
        { name: "Russia (RU)", ip: "95.173.136.2" },
        { name: "Uzbekistan (UZ)", ip: "84.54.80.35" },
        { name: "Germany (DE)", ip: "185.220.101.7" }
      ];

      const attackTypes = ["DDoS Volumetric", "SQLi & Web Exploits", "SSH Brute-Force", "Ransomware Probe", "DNS Amplification"];

      const src = countries[Math.floor(Math.random() * countries.length)];
      let tgt = countries[Math.floor(Math.random() * countries.length)];
      while (tgt.name === src.name) {
        tgt = countries[Math.floor(Math.random() * countries.length)];
      }

      const randomType = attackTypes[Math.floor(Math.random() * attackTypes.length)];

      const newAttack: ThreatAttack = {
        id: Date.now(),
        sourceIp: src.ip,
        targetIp: tgt.ip,
        attacker: src.name,
        target: tgt.name,
        type: randomType,
        protocol: "TCP/IP",
        severity: "CRITICAL",
        time: "Hozirgina"
      };

      setAttacks(prev => [newAttack, ...prev.slice(0, 4)]);

      // Dinamik ravishda statistikani tebrantirish (yig'indisi 100% bo'lishi saqlanadi)
      const newDdos = Math.floor(Math.random() * 20) + 35; // 35 - 55%
      const newSql = Math.floor(Math.random() * 15) + 20;  // 20 - 35%
      const newSsh = 100 - (newDdos + newSql);

      setStats({ ddos: newDdos, sql: newSql, ssh: newSsh });

    }, 3000);

    return () => {
      clearInterval(attackInterval);
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const scrollToSection = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault();
    if (currentView !== "main") {
      setCurrentView("main");
      setTimeout(() => {
        const element = document.getElementById(id);
        if (element) element.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 100);
    } else {
      const element = document.getElementById(id);
      if (element) element.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const handleFlagSubmit = (taskId: string, correctFlag: string, points: number) => {
    const inputFlag = userFlags[taskId]?.trim();
    if (inputFlag === correctFlag) {
      if (!solvedTasks[taskId]) {
        setSolvedTasks((prev) => ({ ...prev, [taskId]: true }));
        setUserScore((prev) => prev + points);
        setErrorStatus((prev) => ({ ...prev, [taskId]: "" }));
        confetti({ particleCount: 150, spread: 90, origin: { y: 0.5 } });
      }
    } else {
      setErrorStatus((prev) => ({ ...prev, [taskId]: "Xato flag! Qayta urinib ko'ring." }));
    }
  };

  return (
    <div className="min-h-screen bg-[#03060d] text-gray-100 font-mono relative overflow-hidden selection:bg-emerald-500 selection:text-black">
      <BirdFlockCanvas />

      {/* FIXED HEADER */}
      <header className="fixed top-0 left-0 right-0 z-50 border-b border-emerald-500/20 bg-[#03060d]/95 backdrop-blur-xl w-full">
        <div className="w-full px-6 h-20 flex items-center justify-between max-w-7xl mx-auto">
          <div className="flex items-center space-x-3 cursor-pointer" onClick={() => changeView("main")}>
            <div className="p-2 bg-emerald-500/10 border border-emerald-500/30 rounded-lg shadow-[0_0_15px_rgba(16,185,129,0.2)]">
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

          <nav className="hidden xl:flex items-center space-x-6 text-xs font-semibold">
            <button onClick={() => changeView("tools")} className="hover:text-emerald-400 transition-colors flex items-center gap-1.5 text-emerald-300 cursor-pointer">
              <Wrench className="w-4 h-4 text-emerald-400" /> Online Toolar
            </button>
            <button onClick={() => changeView("ctf")} className="hover:text-emerald-400 transition-colors flex items-center gap-1.5 text-emerald-300 cursor-pointer">
              <Layers className="w-4 h-4 text-emerald-400" /> CTF Mashqlar
            </button>
            <button onClick={() => changeView("writeups")} className="hover:text-emerald-400 transition-colors flex items-center gap-1.5 text-emerald-300 cursor-pointer">
              <FileText className="w-4 h-4 text-emerald-400" /> Write-uplar
            </button>
            <a href="#terminal" onClick={(e) => scrollToSection(e, "terminal")} className="hover:text-emerald-400 transition-colors flex items-center gap-1.5 text-gray-300 cursor-pointer">
              <TerminalIcon className="w-4 h-4 text-emerald-400" /> TERMINAL
            </a>
            <a href="#threat-map" onClick={(e) => scrollToSection(e, "threat-map")} className="hover:text-emerald-400 transition-colors flex items-center gap-1.5 text-gray-300 cursor-pointer">
              <Globe className="w-4 h-4 text-cyan-400" /> THREAT MAP
            </a>
            <a href="#kali-tools" onClick={(e) => scrollToSection(e, "kali-tools")} className="hover:text-emerald-400 transition-colors flex items-center gap-1.5 text-gray-300 cursor-pointer">
              <Terminal className="w-4 h-4 text-amber-400" /> KALI TOOLS
            </a>
            <a href="#team" onClick={(e) => scrollToSection(e, "team")} className="hover:text-emerald-400 transition-colors flex items-center gap-1.5 text-gray-300 cursor-pointer">
              <UserCheck className="w-4 h-4 text-emerald-400" /> TEAM
            </a>
            <a href="#leaderboard" onClick={(e) => scrollToSection(e, "leaderboard")} className="hover:text-emerald-400 transition-colors flex items-center gap-1.5 text-gray-300 cursor-pointer">
              <Trophy className="w-4 h-4 text-amber-400" /> RANKINGS
            </a>
          </nav>

          <div className="flex items-center space-x-4">
            <div className="hidden sm:flex items-center gap-2 bg-emerald-950/40 border border-emerald-500/30 px-3 py-1.5 rounded-lg text-xs text-gray-200">
              <Trophy className="w-4 h-4 text-amber-400" />
              <span>BAL:</span>
              <span className="font-bold text-emerald-400 text-sm">{userScore} PTS</span>
            </div>
            <Link
              href="/admin"
              className="px-4 py-2 bg-emerald-500/10 border border-emerald-500/40 text-emerald-400 hover:bg-emerald-500 hover:text-black transition-all rounded-lg font-bold text-xs tracking-wider shadow-[0_0_20px_rgba(16,185,129,0.2)] flex items-center gap-2"
            >
              <Lock className="w-3.5 h-3.5" /> ADMIN
            </Link>
          </div>
        </div>
      </header>

      {/* MAIN VIEW */}
      {currentView === "main" && (
        <main className="pt-28">
          <section className="relative pt-12 pb-16 px-6 max-w-7xl mx-auto text-center z-10">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-emerald-500/30 bg-emerald-950/30 text-emerald-400 text-xs mb-8 shadow-[0_0_15px_rgba(16,185,129,0.1)]">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
              <span>NODEX CYBER LABS ONLINE v4.2 // SECURE KERNEL ACTIVE</span>
            </div>

            {announcementText && (
              <div className="mb-6 p-4 rounded-xl border border-amber-500/40 bg-amber-950/20 text-amber-300 text-sm max-w-3xl mx-auto shadow-[0_0_20px_rgba(245,158,11,0.1)]">
                📢 <strong>E'lon:</strong> {announcementText}
              </div>
            )}

            <h1 className="text-5xl md:text-7xl font-black tracking-tight mb-6 leading-tight uppercase text-white">
              NEXT-GEN CYBER DEFENSE & <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-teal-300 to-amber-300">
                PENETRATION TESTING CLUB
              </span>
            </h1>

            <p className="text-gray-300 max-w-3xl mx-auto text-base md:text-lg mb-12 leading-relaxed">
              Nodex — Muhammad al-Xorazmiy nomidagi ixtisoslashtirilgan IT maktabining rasmiy kiberxavfsizlik ekotizimi. Amaliy CTF topshiriqlari, Web zaifliklarni o'rganish va Red Team strategiyalari.
            </p>

            <div className="flex flex-wrap items-center justify-center gap-4 mb-12">
              <button onClick={() => changeView("ctf")} className="px-6 py-3 bg-emerald-500 text-black hover:bg-emerald-400 font-bold rounded-xl transition-all shadow-[0_0_20px_rgba(16,185,129,0.3)] flex items-center gap-2">
                <Layers className="w-5 h-5" /> Barcha CTF Tasklarni Ko'rish
              </button>
              <button onClick={() => changeView("tools")} className="px-6 py-3 bg-[#080d1a] border border-emerald-500/40 text-emerald-400 hover:bg-emerald-500/10 font-bold rounded-xl transition-all flex items-center gap-2">
                <Wrench className="w-5 h-5" /> Online Toolar (CyberChef & OSINT)
              </button>
            </div>

            <div id="terminal" className="pt-4 scroll-mt-28">
              <CyberTerminal />
            </div>
          </section>

          {/* THREAT MAP SECTION */}
          <section id="threat-map" className="py-16 px-6 max-w-7xl mx-auto relative z-10 border-t border-emerald-500/10 scroll-mt-28">
            <div className="bg-[#070b14] border border-cyan-500/30 rounded-2xl p-8 shadow-[0_0_50px_rgba(6,182,212,0.15)]">
              <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 pb-4 border-b border-cyan-500/20 gap-4">
                <div className="flex items-center gap-3">
                  <Globe className="w-8 h-8 text-cyan-400 animate-spin" style={{ animationDuration: "12s" }} />
                  <div>
                    <h3 className="text-2xl font-bold text-white uppercase">Global Cyber Threat & Attack Map</h3>
                    <p className="text-xs text-gray-400">Real-time live telemetry stream showing source ➔ target nations</p>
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
                            <div className="flex items-center gap-1.5">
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

                {/* DINAMIK O'ZGARUVCHI ATTACK VECTORS DISTRIBUTION */}
                <div className="bg-[#03060d] border border-cyan-500/20 rounded-xl p-6 flex flex-col justify-between">
                  <div>
                    <h4 className="text-sm font-bold text-cyan-400 uppercase mb-4">// Attack Vectors Distribution</h4>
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

          {/* KALI TOOLS SECTION */}
          <section id="kali-tools" className="py-16 px-6 max-w-7xl mx-auto relative z-10 border-t border-emerald-500/10 scroll-mt-28">
            <div className="bg-[#070b14] border border-amber-500/30 rounded-2xl p-8 shadow-[0_0_50px_rgba(245,158,11,0.15)]">
              <div className="flex items-center justify-between mb-8 pb-4 border-b border-amber-500/20">
                <div className="flex items-center gap-3">
                  <Terminal className="w-8 h-8 text-amber-400" />
                  <div>
                    <h3 className="text-2xl font-bold text-white uppercase">Kali Linux Tool Arsenal (8 Essential Tools)</h3>
                    <p className="text-xs text-gray-400">Professional penetration testing commands and usage examples</p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {kaliTools.map((tool) => (
                  <div key={tool.id} className="bg-[#03060d] border border-emerald-500/20 rounded-xl p-5 flex flex-col justify-between hover:border-amber-500/40 transition-all">
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="text-sm font-bold text-white flex items-center gap-2">
                          <TerminalIcon className="w-4 h-4 text-emerald-400" /> {tool.name}
                        </h4>
                        <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-950/60 text-emerald-400 border border-emerald-500/30">{tool.category}</span>
                      </div>
                      <p className="text-xs text-gray-300 mb-4 leading-relaxed">{tool.description}</p>
                    </div>
                    <div className="space-y-2">
                      <div>
                        <span className="text-[10px] text-gray-400 uppercase block mb-1">Command Syntax:</span>
                        <div className="bg-[#080d1a] border border-emerald-500/30 p-2 rounded text-[11px] text-emerald-400 font-mono overflow-x-auto">
                          {tool.command}
                        </div>
                      </div>
                      <div>
                        <span className="text-[10px] text-gray-400 uppercase block mb-1">Example Usage:</span>
                        <div className="bg-[#080d1a] border border-amber-500/20 p-2 rounded text-[11px] text-amber-300 font-mono overflow-x-auto">
                          {tool.example}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* TEAM SECTION */}
          <section id="team" className="py-16 px-6 max-w-7xl mx-auto relative z-10 border-t border-emerald-500/10 scroll-mt-28">
            <div className="mb-12 border-b border-emerald-500/20 pb-6 text-left">
              <div className="text-xs text-emerald-400 font-bold tracking-widest uppercase mb-2">// CORE OPERATORS & MENTORS</div>
              <h2 className="text-3xl md:text-4xl font-extrabold text-white">KLUB RAHBARI VA A'ZOLARI</h2>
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

          {/* LEADERBOARD SECTION */}
          <section id="leaderboard" className="py-16 px-6 max-w-7xl mx-auto relative z-10 border-t border-emerald-500/10 scroll-mt-28">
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
                      <tr key={user.rank} className="hover:bg-emerald-950/25 transition-colors">
                        <td className="py-4 px-4 font-bold text-amber-400">#{user.rank}</td>
                        <td className="py-4 px-4 font-bold text-white">{user.name}</td>
                        <td className="py-4 px-4 text-xs text-gray-300">{user.role}</td>
                        <td className="py-4 px-4 text-xs text-emerald-400">{user.solved} flags</td>
                        <td className="py-4 px-4 text-right font-black text-emerald-400">{user.points} PTS</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        </main>
      )}

      {/* CTF TASKS VIEW */}
      {currentView === "ctf" && (
        <div className="pt-32 pb-20 px-6 max-w-7xl mx-auto z-10 relative">
          <div className="flex items-center justify-between mb-8 pb-4 border-b border-emerald-500/20">
            <button onClick={() => changeView("main")} className="px-4 py-2 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 hover:bg-emerald-500 hover:text-black rounded-lg font-bold text-xs flex items-center gap-2 transition-all">
              <ArrowLeft className="w-4 h-4" /> Orqaga Qaytish
            </button>
            <h2 className="text-2xl font-black text-white uppercase">CTF Mashqlar va Laboratoriyalar</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {modulesList.map((mod) => (
              <div key={mod.id} className="bg-[#080d19] border border-emerald-500/20 p-6 rounded-xl flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="px-3 py-1 bg-emerald-950/60 border border-emerald-500/30 text-emerald-400 rounded text-[11px] font-bold">{mod.category}</span>
                    <span className="text-xs text-amber-400 font-bold">{mod.points} PTS</span>
                  </div>
                  <h3 className="text-lg font-bold text-white mb-2">{mod.title}</h3>
                  <p className="text-xs text-gray-300 mb-6">{mod.description}</p>
                </div>
                <button
                  onClick={() => setActiveTaskModal(mod)}
                  className="w-full py-2.5 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 hover:bg-emerald-500 hover:text-black font-bold rounded-lg text-xs transition-all flex items-center justify-center gap-1.5"
                >
                  Start Lab <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* WRITE-UPS VIEW */}
      {currentView === "writeups" && (
        <div className="pt-32 pb-20 px-6 max-w-7xl mx-auto z-10 relative">
          <div className="flex items-center justify-between mb-8 pb-4 border-b border-emerald-500/20">
            <button onClick={() => changeView("main")} className="px-4 py-2 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 hover:bg-emerald-500 hover:text-black rounded-lg font-bold text-xs flex items-center gap-2 transition-all">
              <ArrowLeft className="w-4 h-4" /> Orqaga Qaytish
            </button>
            <h2 className="text-2xl font-black text-white uppercase">CTF Write-uplar va Tahlillar</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-[#080d1a] border border-emerald-500/20 p-6 rounded-xl">
              <span className="text-xs text-emerald-400 font-bold">Al-Khwarizmi CyberWinter Cup 1.0</span>
              <h4 className="text-lg font-bold text-white mt-1 mb-2">Web Exploitation Write-up: Bypass Admin Panel</h4>
              <p className="text-xs text-gray-300 mb-4">SQL Injection va JWT token manipulyatsiyasi orqali admin huquqlarini qo'lga kiritish bo'yicha qo'llanma.</p>
              <span className="text-xs text-emerald-400 font-mono">Muallif: Mo'minov Javohir</span>
            </div>
            <div className="bg-[#080d1a] border border-emerald-500/20 p-6 rounded-xl">
              <span className="text-xs text-emerald-400 font-bold">CUTS CTF 2026</span>
              <h4 className="text-lg font-bold text-white mt-1 mb-2">Binary Reverse Engineering Write-up</h4>
              <p className="text-xs text-gray-300 mb-4">GDB va Ghidra yordamida xotiradagi baytlarni tahlil qilib, yashirin flagni chiqarib olish jarayoni.</p>
              <span className="text-xs text-emerald-400 font-mono">Muallif: Qahramon Choriyev</span>
            </div>
          </div>
        </div>
      )}

      {/* ONLINE TOOLAR VIEW (CyberChef, Cryții, CrackStation, Wayback Machine, IP Location) */}
      {currentView === "tools" && (
        <div className="pt-32 pb-20 px-6 max-w-7xl mx-auto z-10 relative">
          <div className="flex items-center justify-between mb-8 pb-4 border-b border-emerald-500/20">
            <button onClick={() => changeView("main")} className="px-4 py-2 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 hover:bg-emerald-500 hover:text-black rounded-lg font-bold text-xs flex items-center gap-2 transition-all">
              <ArrowLeft className="w-4 h-4" /> Orqaga Qaytish
            </button>
            <h2 className="text-2xl font-black text-white uppercase">Online Kiberxavfsizlik Toolari</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <a href="https://gchq.github.io/CyberChef/" target="_blank" rel="noopener noreferrer" className="bg-[#080d1a] border border-emerald-500/30 p-6 rounded-xl hover:border-emerald-400 transition-all flex flex-col justify-between group">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <Wrench className="w-8 h-8 text-emerald-400" />
                  <ExternalLink className="w-5 h-5 text-gray-400 group-hover:text-white" />
                </div>
                <h3 className="text-xl font-bold text-white mb-2">CyberChef</h3>
                <p className="text-xs text-gray-300 leading-relaxed">Shifrlash, dekodlash, hashing va ma'lumotlarni tahlil qilish uchun GCHQ tomonidan yaratilgan "Cyber Swiss Army Knife".</p>
              </div>
              <span className="mt-6 text-xs text-emerald-400 font-bold flex items-center gap-1">Saytga o'tish ➔</span>
            </a>

            <a href="https://cryptii.com/" target="_blank" rel="noopener noreferrer" className="bg-[#080d1a] border border-emerald-500/30 p-6 rounded-xl hover:border-emerald-400 transition-all flex flex-col justify-between group">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <Terminal className="w-8 h-8 text-cyan-400" />
                  <ExternalLink className="w-5 h-5 text-gray-400 group-hover:text-white" />
                </div>
                <h3 className="text-xl font-bold text-white mb-2">Cryții</h3>
                <p className="text-xs text-gray-300 leading-relaxed">Matn va fayllarni turli formatlarda konvertatsiya qilish, shifrlash va kodlash uchun qulay onlayn vosita.</p>
              </div>
              <span className="mt-6 text-xs text-cyan-400 font-bold flex items-center gap-1">Saytga o'tish ➔</span>
            </a>

            <a href="https://crackstation.net/" target="_blank" rel="noopener noreferrer" className="bg-[#080d1a] border border-emerald-500/30 p-6 rounded-xl hover:border-emerald-400 transition-all flex flex-col justify-between group">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <Lock className="w-8 h-8 text-amber-400" />
                  <ExternalLink className="w-5 h-5 text-gray-400 group-hover:text-white" />
                </div>
                <h3 className="text-xl font-bold text-white mb-2">CrackStation</h3>
                <p className="text-xs text-gray-300 leading-relaxed">MD5, SHA1, NTLM va boshqalar kabi hash (shifr) larni katta bazalar yordamida tezkor topish (cracking) platformasi.</p>
              </div>
              <span className="mt-6 text-xs text-amber-400 font-bold flex items-center gap-1">Saytga o'tish ➔</span>
            </a>

            {/* YANGI: WAYBACK MACHINE */}
            <a href="https://archive.org/web/" target="_blank" rel="noopener noreferrer" className="bg-[#080d1a] border border-emerald-500/30 p-6 rounded-xl hover:border-emerald-400 transition-all flex flex-col justify-between group">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <History className="w-8 h-8 text-purple-400" />
                  <ExternalLink className="w-5 h-5 text-gray-400 group-hover:text-white" />
                </div>
                <h3 className="text-xl font-bold text-white mb-2">Wayback Machine</h3>
                <p className="text-xs text-gray-300 leading-relaxed">Veb-saytlarning o'chirilgan, o'zgartirilgan va eski tarixiy versiyalarini (archive) qidirib topish vositasi (Digital OSINT).</p>
              </div>
              <span className="mt-6 text-xs text-purple-400 font-bold flex items-center gap-1">Saytga o'tish ➔</span>
            </a>

            {/* YANGI: IP LOCATION FINDER */}
            <a href="https://ip-api.com/" target="_blank" rel="noopener noreferrer" className="bg-[#080d1a] border border-emerald-500/30 p-6 rounded-xl hover:border-emerald-400 transition-all flex flex-col justify-between group">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <MapPin className="w-8 h-8 text-rose-400" />
                  <ExternalLink className="w-5 h-5 text-gray-400 group-hover:text-white" />
                </div>
                <h3 className="text-xl font-bold text-white mb-2">IP Location Finder</h3>
                <p className="text-xs text-gray-300 leading-relaxed">IP-manzil bo'yicha serverning geo-joylashuvi, ISP (provayder), shahar va tarmoq ma'lumotlarini tezkor aniqlash.</p>
              </div>
              <span className="mt-6 text-xs text-rose-400 font-bold flex items-center gap-1">Saytga o'tish ➔</span>
            </a>
          </div>
        </div>
      )}

      {/* Task Modal */}
      {activeTaskModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="bg-[#080d1a] border border-emerald-500/40 rounded-2xl w-full max-w-2xl p-6 sm:p-8 relative">
            <div className="flex items-center justify-between border-b border-emerald-500/20 pb-4 mb-6">
              <h2 className="text-xl font-extrabold text-white">{activeTaskModal.title}</h2>
              <button onClick={() => setActiveTaskModal(null)} className="p-1.5 text-gray-400 hover:text-white rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-sm text-gray-200 mb-6 bg-[#03060d] p-4 rounded-lg border border-emerald-500/10">{activeTaskModal.description}</p>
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
                    className="w-full bg-[#03060d] border border-emerald-500/30 rounded-lg px-4 py-3 text-sm text-white focus:outline-none font-mono"
                  />
                  <button
                    onClick={() => handleFlagSubmit(activeTaskModal.id, activeTaskModal.flag, activeTaskModal.points)}
                    className="px-5 py-3 bg-emerald-500 text-black hover:bg-emerald-400 font-bold rounded-lg text-sm flex items-center gap-1.5"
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
      )}

      {/* TEPAGA CHIQISH STRELKASI */}
      {showScrollTop && (
        <button
          onClick={scrollToTop}
          className="fixed bottom-6 right-6 z-50 p-3 bg-emerald-500 text-black rounded-full shadow-[0_0_20px_rgba(16,185,129,0.5)] hover:bg-emerald-400 transition-all"
        >
          <ArrowUp className="w-5 h-5 font-bold" />
        </button>
      )}

      {/* FOOTER */}
      <footer className="border-t border-emerald-500/20 py-10 text-center text-xs text-gray-400 bg-[#020408] relative z-10 w-full">
        <div className="w-full px-6 flex flex-col md:flex-row items-center justify-between gap-4 max-w-7xl mx-auto">
          <div>© 2026 NODEX SEC. Created by Mo'minov Javohir. System Level: Max.</div>
          <div className="flex items-center space-x-6 text-gray-300">
            <span>Powered by Next.js 16 & Vercel</span>
          </div>
        </div>
      </footer>
    </div>
  );
}