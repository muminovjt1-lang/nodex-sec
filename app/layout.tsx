import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import { viewer } from "@/lib/data";
import "./globals.css";

export const metadata: Metadata = {
  title: "Nodex Sec | Security Club",
  description: "Cybersecurity training, CTF challenges, and club write-ups.",
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const { profile } = await viewer();
  return (
    <html lang="en">
      <body>
        <a className="skip-link" href="#main-content">Skip to content</a>
        <Navbar profile={profile} />
        <main id="main-content" className="container">{children}</main>
        <footer className="site-footer">Nodex Security Club · Al-Khwarizmi IT School</footer>
      </body>
    </html>
  );
}
