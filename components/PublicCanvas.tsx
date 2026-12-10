"use client";
import { usePathname } from "next/navigation";
import BirdFlockCanvas from "./BirdFlockCanvas";

export default function PublicCanvas() {
  const path = usePathname();
  return path === "/admin" || path.startsWith("/admin/") ? null : <BirdFlockCanvas />;
}
