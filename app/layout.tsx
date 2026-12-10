import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import PublicCanvas from "@/components/PublicCanvas";
import { viewer } from "@/lib/data";
import "./globals.css";

export const metadata: Metadata = {
  title: "Nodex Sec | Cyber Hub",
  description: "Cybersecurity training, CTF challenges, and club write-ups.",
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const { profile } = await viewer();
  return (
    <html lang="en">
      <body className="min-h-screen bg-[#03060d] text-gray-100 font-mono selection:bg-emerald-500 selection:text-black">
        <a className="skip-link" href="#main-content">Skip to content</a>
        <PublicCanvas />
        <Navbar profile={profile && profile.account_status && profile.account_status !== "active" ? { ...profile, role: "member" } : profile} />
        <main id="main-content" className="site-main relative z-10 flex-1 w-full pt-28">{children}</main>
        <footer className="club-footer border-t border-emerald-500/20 py-10 text-center text-xs text-gray-400 bg-[#020408] relative z-10 w-full">
          <div className="w-full px-6 flex flex-col md:flex-row items-center justify-between gap-4 max-w-7xl mx-auto">
            <span>© 2026 NODEX SEC. Created by Mo&apos;minov Javohir.</span>
            <span className="text-gray-300">Powered by Next.js 16 &amp; Vercel</span>
          </div>
        </footer>
      </body>
    </html>
  );
}
