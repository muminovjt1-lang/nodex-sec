import { Suspense } from "react";
import { requireAdmin } from "@/lib/data";
import Shell from "./Shell";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const { profile } = await requireAdmin();
  return <Suspense><Shell handle={profile.handle}>{children}</Shell></Suspense>;
}
