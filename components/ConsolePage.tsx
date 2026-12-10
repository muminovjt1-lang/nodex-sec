import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function ConsolePage({ title, children }: { title: string; children: React.ReactNode }) {
  return <section className="pt-12 pb-20 px-6 max-w-7xl mx-auto">
    <div className="flex flex-wrap gap-4 items-center justify-between mb-8 pb-4 border-b border-emerald-500/20">
      <Link href="/" className="px-4 py-2 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 hover:bg-emerald-500 hover:text-black rounded-lg font-bold text-xs flex items-center gap-2 transition-all">
        <ArrowLeft className="w-4 h-4" /> Orqaga Qaytish
      </Link>
      <h1 className="text-2xl font-black text-white uppercase">{title}</h1>
    </div>
    {children}
  </section>;
}
