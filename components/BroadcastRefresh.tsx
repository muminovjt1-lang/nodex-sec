"use client";

import { createClient } from "@supabase/supabase-js";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { supabaseConfig } from "@/lib/supabase/config";

export default function BroadcastRefresh() {
  const router = useRouter();
  useEffect(() => {
    const config = supabaseConfig();
    if (!config) return;
    const client = createClient(config.url, config.key, {
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    });
    const refresh = () => { if (document.visibilityState === "visible") router.refresh(); };
    const channel = client.channel("nodex-announcements").on("broadcast", { event: "changed" }, refresh).subscribe();
    document.addEventListener("visibilitychange", refresh);
    const timer = window.setInterval(refresh, 15000);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
      void client.removeChannel(channel);
    };
  }, [router]);
  return null;
}
