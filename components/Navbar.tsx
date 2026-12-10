"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, Shield, X } from "lucide-react";
import { useState } from "react";
import { signOut } from "@/app/auth/actions";

const links = [
  ["/tasks", "Challenges"], ["/writeups", "Write-ups"], ["/tools", "Tools"], ["/rankings", "Rankings"],
];

type Profile = { handle: string; role: string; bal: number };

export default function Navbar({ profile }: { profile: Profile | null }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const navigation = links.map(([href, label]) => (
    <Link key={href} href={href} aria-current={pathname === href ? "page" : undefined} onClick={() => setOpen(false)}>{label}</Link>
  ));
  const account = profile ? <>
    <span className="handle" title={profile.handle}>@{profile.handle}</span>
    {profile.role === "admin" && <Link href="/admin" onClick={() => setOpen(false)}>ADMIN</Link>}
    <form action={signOut} onSubmit={() => setOpen(false)}><button className="text-link">Sign Out</button></form>
  </> : <>
    <Link href="/login" onClick={() => setOpen(false)}>Sign In</Link>
    <Link className="button primary" href="/register" onClick={() => setOpen(false)}>Join Club</Link>
  </>;

  return (
    <header className="site-header" onKeyDown={(event) => {
      if (event.key === "Escape" && open) {
        setOpen(false);
        document.getElementById("menu-toggle")?.focus();
      }
    }}>
      <div className="nav-inner">
        <Link href="/" className="brand" onClick={() => setOpen(false)}><Shield size={22} aria-hidden="true" /> NODEX<span>_SEC</span></Link>
        <nav className="desktop-nav" aria-label="Main">{navigation}</nav>
        <div className="account">
          {profile && <span className="balance" aria-label={`Balance: ${profile.bal} points`}>BAL {profile.bal.toLocaleString("en-US")}</span>}
          <div className="desktop-nav">{account}</div>
          <button type="button" id="menu-toggle" className="button menu-toggle" aria-expanded={open} aria-controls="mobile-menu" aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpen(!open)}>
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>
      <nav id="mobile-menu" className="mobile-menu" aria-label="Mobile" hidden={!open}>{navigation}<div className="mobile-account">{account}</div></nav>
    </header>
  );
}
