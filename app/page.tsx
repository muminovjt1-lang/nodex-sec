import Link from "next/link";
import CyberTerminal from "@/components/CyberTerminal";
import ThreatFeed from "@/components/ThreatFeed";
import { viewer } from "@/lib/data";

export default async function Home() {
  const { db } = await viewer();
  const { data: announcements } = db
    ? await db.from("announcements").select("id,message").eq("is_active", true).order("created_at", { ascending: false }).limit(3)
    : { data: null };

  return (
    <div className="home">
      {announcements?.map(({ id, message }) => <aside key={id} className="announcement">{message}</aside>)}
      <section className="hero">
        <p className="eyebrow">Al-Khwarizmi IT School</p>
        <h1>Train with Nodex Security Club.</h1>
        <p>Build practical cybersecurity skills through CTF challenges, club write-ups, and hands-on practice.</p>
        <div className="actions">
          <Link className="button primary" href="/tasks">Explore challenges</Link>
          <Link className="button" href="/tools">Browse tools</Link>
        </div>
      </section>
      <div className="home-grid">
        <section aria-label="Interactive terminal"><CyberTerminal /></section>
        <ThreatFeed />
      </div>
      <section className="panel stack" aria-labelledby="club-team">
        <h2 id="club-team">Club team</h2>
        <ul className="feed">
          <li><span>Qahramon Choriyev</span><span className="muted">Club lead · Red Team Specialist / Mentor</span></li>
          <li><span>Mo’minov Javohir</span><span className="muted">Club member · Red Team Operator</span></li>
        </ul>
      </section>
    </div>
  );
}
