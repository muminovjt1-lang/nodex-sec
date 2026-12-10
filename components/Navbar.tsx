"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { FileText, Globe, Layers, Lock, Menu, Shield, Terminal, Trophy, UserCheck, Wrench, X } from "lucide-react";
import { useRef, useState } from "react";
import { signOut } from "@/app/auth/actions";

const links = [
  { href: "/tools", label: "Online Toolar", icon: Wrench, color: "text-emerald-400" },
  { href: "/tasks", label: "CTF Mashqlar", icon: Layers, color: "text-emerald-400" },
  { href: "/writeups", label: "Write-uplar", icon: FileText, color: "text-emerald-400" },
  { href: "/#terminal", label: "TERMINAL", icon: Terminal, color: "text-emerald-400" },
  { href: "/#threat-map", label: "THREAT MAP", icon: Globe, color: "text-cyan-400" },
  { href: "/#kali-tools", label: "KALI TOOLS", icon: Terminal, color: "text-amber-400" },
  { href: "/#team", label: "TEAM", icon: UserCheck, color: "text-emerald-400" },
  { href: "/rankings", label: "RANKINGS", icon: Trophy, color: "text-amber-400" },
];
const action = "px-3 py-2 bg-emerald-500/10 border border-emerald-500/40 text-emerald-400 hover:bg-emerald-500 hover:text-black transition-all rounded-lg font-bold text-xs tracking-wider flex items-center gap-1.5 whitespace-nowrap";
type Profile = { handle: string; role: string; bal: number };

export default function Navbar({ profile }: { profile: Profile | null }) {
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const pathname = usePathname();
  const close = () => setOpen(false);
  if (pathname === "/login" || pathname === "/register" || pathname === "/admin" || pathname.startsWith("/admin/")) return null;

  const navigation = links.map(({ href, label, icon: Icon, color }) => (
    <Link key={href} href={href} aria-current={pathname === href ? "page" : undefined} onClick={close}
      className="hover:text-emerald-400 transition-colors flex items-center gap-1.5 text-gray-300 whitespace-nowrap">
      <Icon className={`w-4 h-4 shrink-0 ${color}`} aria-hidden="true" /> {label}
    </Link>
  ));
  const account = profile ? <>
    <Link href="/profile" onClick={close} className="text-xs text-gray-300 truncate max-w-24 hover:text-emerald-400" title={profile.handle}>@{profile.handle}</Link>
    {profile.role === "admin" && <Link className={action} href="/admin" onClick={close}><Lock size={14} /> ADMIN</Link>}
    <form action={signOut} onSubmit={close}><button className="text-xs text-gray-300 hover:text-emerald-400 whitespace-nowrap">Sign Out</button></form>
  </> : <>
    <Link className="text-xs text-gray-300 hover:text-emerald-400 whitespace-nowrap" href="/login" onClick={close}>Sign In</Link>
    <Link className={action} href="/register" onClick={close}>Join Club</Link>
  </>;

  return <header className="fixed top-0 inset-x-0 z-50 border-b border-emerald-500/20 bg-[#03060d]/95 backdrop-blur-xl navbar-shell" onKeyDown={(event) => {
    if (event.key === "Escape" && open) { close(); toggle.current?.focus(); }
  }}>
    <div className="w-full px-3 sm:px-6 h-20 flex items-center justify-between gap-2 max-w-7xl mx-auto">
      <Link href="/" onClick={close} className="flex items-center gap-2 sm:gap-3 shrink-0">
        <span className="p-2 bg-emerald-500/10 border border-emerald-500/30 rounded-lg shadow-[0_0_15px_rgba(16,185,129,0.2)]">
          <Shield className="w-5 h-5 sm:w-7 sm:h-7 text-emerald-400 animate-pulse" aria-hidden="true" />
        </span>
        <span className="min-w-0">
          <span className="font-extrabold text-base sm:text-xl tracking-wider text-white">NODEX<span className="text-emerald-400">_SEC</span></span>
          <span className="hidden sm:block text-[10px] text-gray-400 tracking-widest uppercase">Cybersecurity Club Platform</span>
        </span>
      </Link>
      <nav className="hidden xl:flex items-center gap-2 min-[1400px]:gap-3 text-[10px] min-[1400px]:text-xs font-semibold" aria-label="Main">{navigation}</nav>
      <div className="flex items-center gap-2 shrink-0">
        {profile && <span className="flex items-center gap-1.5 bg-emerald-950/40 border border-emerald-500/30 px-1.5 sm:px-2 py-1.5 rounded-lg text-[10px] sm:text-xs whitespace-nowrap">
          <Trophy className="w-4 h-4 text-amber-400 hidden sm:block" aria-hidden="true" /> BAL: <strong className="text-emerald-400">{profile.bal.toLocaleString("en-US")} PTS</strong>
        </span>}
        <div className="hidden xl:flex items-center gap-2">{account}</div>
        <button ref={toggle} type="button" className={`${action} xl:hidden`} aria-expanded={open} aria-controls="mobile-menu"
          aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpen(!open)}>{open ? <X size={18} /> : <Menu size={18} />}</button>
      </div>
    </div>
    <nav id="mobile-menu" aria-label="Mobile" hidden={!open} className="xl:hidden px-6 pb-4 space-y-3 max-h-[calc(100dvh-5rem)] overflow-y-auto">
      {navigation}<div className="flex flex-wrap items-center gap-3 pt-3 border-t border-emerald-500/20">{account}</div>
    </nav>
  </header>;
}
