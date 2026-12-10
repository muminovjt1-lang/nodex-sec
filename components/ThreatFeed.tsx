"use client";

import { useEffect, useState } from "react";

const regions = ["Frankfurt", "Seoul", "Tashkent", "Toronto", "Singapore"];
const vectors = ["Traffic flood", "Credential probe", "Web request anomaly"];
const initial = [
  { id: 1, source: "Frankfurt", destination: "Tashkent", vector: "Traffic flood" },
  { id: 2, source: "Singapore", destination: "Toronto", vector: "Web request anomaly" },
  { id: 3, source: "Seoul", destination: "Frankfurt", vector: "Credential probe" },
];

export default function ThreatFeed() {
  const [events, setEvents] = useState(initial);
  const [paused, setPaused] = useState<boolean | null>(null);

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let interval: number | undefined;
    const update = () => {
      window.clearInterval(interval);
      if (paused ?? motion.matches) return;
      interval = window.setInterval(() => {
        const source = Math.floor(Math.random() * regions.length);
        const destination = (source + 1 + Math.floor(Math.random() * (regions.length - 1))) % regions.length;
        const event = { id: Date.now(), source: regions[source], destination: regions[destination], vector: vectors[Math.floor(Math.random() * vectors.length)] };
        setEvents((previous) => [event, ...previous.slice(0, 3)]);
      }, 4000);
    };
    update();
    motion.addEventListener("change", update);
    return () => {
      window.clearInterval(interval);
      motion.removeEventListener("change", update);
    };
  }, [paused]);

  return (
    <section className="panel stack" aria-labelledby="threat-feed">
      <div className="section-heading">
        <h2 id="threat-feed" className="telemetry-title">SIMULATED TELEMETRY FEED</h2>
        <button type="button" className="button" onClick={() => setPaused((value) => !(value ?? window.matchMedia("(prefers-reduced-motion: reduce)").matches))}>
          {paused === null ? "Toggle feed updates" : paused ? "Resume feed" : "Pause feed"}
        </button>
      </div>
      <ul className="feed">
        {events.map((event) => <li key={event.id}><span>{event.source} → {event.destination}</span><span className="muted">{event.vector}</span></li>)}
      </ul>
    </section>
  );
}
