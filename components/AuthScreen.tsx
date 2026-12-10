import Link from "next/link";
import { Shield, Terminal } from "lucide-react";
import AuthForm from "./AuthForm";

export default function AuthScreen({ mode, notice }: { mode: "login" | "register"; notice?: string }) {
  const register = mode === "register";
  return (
    <section className="auth-shell">
      <aside className="auth-intro">
        <Shield className="icon-large" aria-hidden="true" />
        <p className="eyebrow">Nodex Security Club</p>
        <h1>{register ? "Join the club" : "Welcome back"}</h1>
        <p>Practice cybersecurity, compare your progress, and learn from other club members.</p>
        <ul>
          <li>Hands-on CTF challenges</li>
          <li>Club write-ups and security tools</li>
          <li>A shared leaderboard and persistent BAL</li>
        </ul>
        <div className="terminal-tag"><Terminal size={17} aria-hidden="true" /> nodex-interactive-shell</div>
      </aside>
      <div className="auth-card">
        <h2>{register ? "Create your account" : "Sign in to Nodex"}</h2>
        {notice && <p className="status-error" role="alert">{notice}</p>}
        <AuthForm mode={mode} />
        <p className="muted">{register ? "Already a member? " : "New to Nodex? "}
          <Link className="text-link" href={register ? "/login" : "/register"}>{register ? "Sign In" : "Join Club"}</Link>
        </p>
      </div>
    </section>
  );
}
