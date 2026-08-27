"use client";

import React, { useState, useRef, useEffect } from "react";
import { Terminal as TerminalIcon, ShieldAlert, CheckCircle2, CornerDownLeft } from "lucide-react";

interface LogEntry {
  id: string;
  type: "input" | "output" | "error" | "success";
  text: string;
}

export default function CyberTerminal() {
  const [input, setInput] = useState("");
  const [logs, setLogs] = useState<LogEntry[]>([
    { id: "1", type: "output", text: "NODEX OS v4.0.9 [Cyber Defense Framework]" },
    { id: "2", type: "output", text: "Type 'help' to list available security commands." },
  ]);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [logs]);

  const handleCommand = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    const cmd = input.trim().toLowerCase();
    const newLogs: LogEntry[] = [...logs, { id: Date.now().toString(), type: "input", text: input }];

    switch (cmd) {
      case "help":
        newLogs.push({
          id: (Date.now() + 1).toString(),
          type: "output",
          text: "Available commands:\n  help        - Display system commands\n  status      - Check Nodex Node Status\n  modules     - List active training modules\n  join        - Display application instructions\n  clear       - Clear terminal screen\n  sudo        - Root access check",
        });
        break;
      case "status":
        newLogs.push({
          id: (Date.now() + 1).toString(),
          type: "success",
          text: "[+] ALL NODEX DEFENSE NODES ONLINE. FIREWALL: ACTIVE (0 VULNERABILITIES DETECTED)",
        });
        break;
      case "modules":
        newLogs.push({
          id: (Date.now() + 1).toString(),
          type: "output",
          text: "Active Modules:\n  1. Web Security & Exploitation (SQLi, XSS, CSRF)\n  2. Network Forensics & Wireshark Analysis\n  3. Cryptography & Reverse Engineering\n  4. Red Team Operations & Penetration Testing",
        });
        break;
      case "join":
        newLogs.push({
          id: (Date.now() + 1).toString(),
          type: "success",
          text: "[!] Applications open for 9th-11th grade students. Contact Nodex Admins or visit Al-Khwarizmi IT School Cyber Lab.",
        });
        break;
      case "sudo":
        newLogs.push({
          id: (Date.now() + 1).toString(),
          type: "error",
          text: "[ACCESS DENIED] Permission root level required. Incident logged to Nodex Security Operations Center (SOC).",
        });
        break;
      case "clear":
        setLogs([]);
        setInput("");
        return;
      default:
        newLogs.push({
          id: (Date.now() + 1).toString(),
          type: "error",
          text: `Command not recognized: '${cmd}'. Type 'help' for available commands.`,
        });
    }

    setLogs(newLogs);
    setInput("");
  };

  return (
    <div className="w-full max-w-4xl mx-auto bg-[#0a0d14] border border-emerald-500/30 rounded-xl overflow-hidden shadow-[0_0_50px_rgba(16,185,129,0.15)] font-mono text-sm">
      {/* Top Bar */}
      <div className="bg-[#111622] px-4 py-3 border-b border-emerald-500/20 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <div className="w-3 h-3 rounded-full bg-red-500/80 cursor-pointer hover:opacity-80" />
          <div className="w-3 h-3 rounded-full bg-yellow-500/80 cursor-pointer hover:opacity-80" />
          <div className="w-3 h-3 rounded-full bg-green-500/80 cursor-pointer hover:opacity-80" />
          <span className="text-xs text-gray-400 font-semibold ml-3 flex items-center gap-2">
            <TerminalIcon className="w-3.5 h-3.5 text-emerald-400" /> nodex-interactive-shell
          </span>
        </div>
        <div className="text-xs text-emerald-400/70 bg-emerald-950/40 px-2.5 py-1 rounded border border-emerald-500/20">
          STATUS: ENCRYPTED
        </div>
      </div>

      {/* Console Window */}
      <div className="p-6 h-80 overflow-y-auto space-y-3 bg-[#05070c]/90">
        {logs.map((log) => (
          <div key={log.id} className="leading-relaxed">
            {log.type === "input" && (
              <div className="flex items-center space-x-2 text-emerald-400">
                <span>guest@nodex-sec:~$</span>
                <span className="text-white">{log.text}</span>
              </div>
            )}
            {log.type === "output" && <div className="text-gray-300 whitespace-pre-wrap pl-4 border-l-2 border-emerald-500/20">{log.text}</div>}
            {log.type === "success" && (
              <div className="text-emerald-400 whitespace-pre-wrap pl-4 border-l-2 border-emerald-500 flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{log.text}</span>
              </div>
            )}
            {log.type === "error" && (
              <div className="text-rose-400 whitespace-pre-wrap pl-4 border-l-2 border-rose-500 flex items-start gap-2">
                <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{log.text}</span>
              </div>
            )}
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      {/* Input Line */}
      <form onSubmit={handleCommand} className="bg-[#0c101a] px-4 py-3 border-t border-emerald-500/20 flex items-center space-x-2">
        <span className="text-emerald-400 font-bold shrink-0">guest@nodex-sec:~$</span>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Enter command (e.g., 'help', 'status', 'modules')..."
          className="w-full bg-transparent text-white focus:outline-none placeholder-gray-600 font-mono"
        />
        <button type="submit" className="text-emerald-400 hover:text-emerald-300 p-1">
          <CornerDownLeft className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
}