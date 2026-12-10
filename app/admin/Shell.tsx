"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Activity, ArrowUpRight, FileText, Flag, Megaphone, PanelLeftClose, PanelLeftOpen, Shield, Users, Wrench } from "lucide-react";
import { useState } from "react";
import LiveRefresh from "./LiveRefresh";

const sections = [
  ["Overview", Activity], ["Challenges", Flag], ["Write-ups", FileText], ["Tools", Wrench],
  ["Announcements", Megaphone], ["Operators", Users], ["Audit log", Shield],
] as const;

export default function Shell({ handle, children }: { handle: string; children: React.ReactNode }) {
  const requested = useSearchParams().get("tab");
  const tab = requested === "Members" ? "Operators" : sections.find(([name]) => name === requested)?.[0] ?? "Overview";
  const [collapsed, setCollapsed] = useState(false);
  const [drawer, setDrawer] = useState(false);

  return <div className={`admin-shell ${collapsed ? "admin-collapsed" : ""}`} onKeyDown={(event) => {
    if (event.key === "Escape" && drawer) {
      setDrawer(false);
      document.getElementById("admin-menu")?.focus();
    }
  }}>
    <aside id="admin-sidebar" className={`admin-sidebar ${drawer ? "admin-sidebar-open" : ""}`}>
      <Link href="/admin" className="flex items-center gap-3 font-bold text-white p-4" onClick={() => setDrawer(false)}>
        <Shield size={22} className="text-emerald-400 shrink-0" aria-hidden="true" />
        <span className="admin-link-text">NODEX<span className="text-emerald-400">_SEC</span></span>
      </Link>
      <nav aria-label="Command center" className="grid gap-1 p-3">{sections.map(([section, Icon]) => {
        const IconComponent = Icon;
        return <Link key={section} href={section === "Overview" ? "/admin" : `/admin?${new URLSearchParams({ tab: section })}`}
          title={section} aria-label={section} aria-current={tab === section ? "page" : undefined} className="admin-nav-link"
          onClick={() => setDrawer(false)}>
          <IconComponent size={17} className="shrink-0" aria-hidden="true" /><span className="admin-link-text">{section}</span>
        </Link>;
      })}</nav>
      <Link href="/" className="admin-site-link admin-nav-link" aria-label="Back to Live Site" title="Back to Live Site">
        <ArrowUpRight size={17} aria-hidden="true" /><span className="admin-link-text">Back to Live Site</span>
      </Link>
    </aside>
    <div className="admin-workspace">
      <header className="admin-topbar">
        <button type="button" className="button hidden md:inline-flex" onClick={() => setCollapsed(!collapsed)}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}>
          {collapsed ? <PanelLeftOpen size={17} /> : <PanelLeftClose size={17} />}
        </button>
        <button type="button" id="admin-menu" className="button md:hidden" aria-controls="admin-sidebar" aria-expanded={drawer}
          aria-label={drawer ? "Close navigation" : "Open navigation"} onClick={() => setDrawer(!drawer)}>
          {drawer ? <PanelLeftClose size={17} /> : <PanelLeftOpen size={17} />}
        </button>
        <span className="font-bold text-sm text-white">CTF Command Center</span>
        <div className="ml-auto flex flex-wrap items-center gap-3 text-xs">
          <span className="hidden sm:inline-flex items-center gap-1.5 text-slate-300"><span className="w-1.5 h-1.5 rounded-full bg-emerald-500" /> Admin session</span>
          {tab === "Overview" || tab === "Audit log" ? <LiveRefresh /> : null}
          <Link href="/profile" className="text-emerald-400 break-all">@{handle}</Link>
        </div>
      </header>
      {children}
    </div>
  </div>;
}
