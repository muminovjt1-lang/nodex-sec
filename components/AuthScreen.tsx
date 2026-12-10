import Link from "next/link";
import { ArrowLeft, FileText, Layers, Shield, Terminal, Trophy } from "lucide-react";
import AuthForm from "./AuthForm";

const features = [
  { icon: Layers, title: "Hands-on CTF Challenges", detail: "Practice with self-contained labs and earn BAL for each first solve." },
  { icon: Terminal, title: "Interactive Cyber Shell", detail: "Explore the Nodex training terminal in your browser." },
  { icon: Trophy, title: "Live Rankings & BAL", detail: "Track your progress and compare scores with the club." },
  { icon: FileText, title: "Curated Write-ups & Tools", detail: "Read lab notes and find utilities for your next challenge." },
];

export default function AuthScreen({ mode, notice }: { mode: "login" | "register"; notice?: string }) {
  const register = mode === "register";
  return (
    <section className="auth-split min-h-dvh bg-[#03060d] p-4 sm:p-6 lg:grid lg:grid-cols-[1.05fr_1fr] lg:gap-8 lg:p-8">
      <aside className="rounded-3xl border border-emerald-500/20 bg-[radial-gradient(ellipse_at_18%_10%,#062016_0%,#03060d_74%)] p-6 sm:p-10 lg:p-12 flex flex-col justify-between gap-12">
        <Link href="/" className="inline-flex items-center gap-3 font-bold tracking-wider self-start">
          <span className="rounded-lg bg-emerald-500/10 border border-emerald-500/30 p-2 text-emerald-400"><Shield size={23} aria-hidden="true" /></span>
          <span>NODEX<span className="text-emerald-400">_SEC</span></span>
        </Link>
        <div className="hidden lg:block">
          <h2 className="font-sans text-4xl xl:text-6xl font-black tracking-tight text-white max-w-[15ch]">Sharpen your offensive &amp; defensive cyber skills.</h2>
          <p className="text-slate-300 text-sm mt-5 max-w-[48ch] leading-relaxed">The cybersecurity training platform for Al-Khwarizmi IT School&apos;s Nodex Security Club.</p>
          <ul className="mt-10 space-y-5">{features.map(({ icon: Icon, title, detail }) => <li key={title} className="flex items-start gap-4">
            <span className="p-2 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400"><Icon size={19} aria-hidden="true" /></span>
            <div><p className="font-bold text-sm text-white">{title}</p><p className="text-xs text-slate-400 mt-1">{detail}</p></div>
          </li>)}</ul>
        </div>
        <Link href="/" className="hidden lg:inline-flex items-center gap-2 text-xs text-slate-400 hover:text-emerald-400 self-start"><ArrowLeft size={15} /> Back to Nodex</Link>
      </aside>
      <div className="flex items-center justify-center py-8 sm:px-4">
        <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-[#0b0f17] p-5 sm:p-8">
          <div className="text-center mb-6">
            <div className="w-12 h-12 mx-auto mb-4 rounded-full border border-emerald-500/30 bg-emerald-500/10 text-emerald-400 grid place-items-center"><Shield size={22} aria-hidden="true" /></div>
            <h1 className="font-sans text-3xl font-bold tracking-tight text-white">{register ? "Create your account" : "Sign in to Nodex"}</h1>
            <p className="text-xs text-slate-400 mt-2">{register ? "Join the club to start solving challenges." : "Access your challenges, solves, and BAL."}</p>
          </div>
          {notice && <p className="status-error mb-3" role="alert">{notice}</p>}
          <AuthForm mode={mode} />
          <p className="text-xs text-slate-400 text-center mt-5">{register ? "By creating an account, you agree to use the training platform only for authorized practice." : "Use the platform only for authorized practice."}</p>
          <p className="text-xs text-slate-300 text-center mt-5 pt-5 border-t border-slate-800">{register ? "Already have an account? " : "New operator? "}
            <Link className="font-bold text-emerald-400 hover:underline" href={register ? "/login" : "/register"}>{register ? "Sign In" : "Create account"}</Link>
          </p>
        </div>
      </div>
    </section>
  );
}
