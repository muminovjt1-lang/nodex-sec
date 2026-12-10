"use client";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function LiveRefresh() {
  const router = useRouter();
  useEffect(() => {
    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") router.refresh();
    }, 10000);
    return () => window.clearInterval(timer);
  }, [router]);
  return <button type="button" onClick={() => router.refresh()} className="text-emerald-300 hover:underline" title="Refreshes every 10 seconds">Refresh telemetry</button>;
}
