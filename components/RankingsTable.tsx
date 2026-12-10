import { Award } from "lucide-react";
import { viewer } from "@/lib/data";

type Ranking = { handle: string; bal: number; solved: number };

export default async function RankingsTable() {
  const { db } = await viewer();
  const result = await db?.rpc("leaderboard");
  const rows = result?.data as Ranking[] | null | undefined;
  return (
    <div className="bg-[#070b14] border border-emerald-500/20 rounded-2xl p-4 sm:p-8 shadow-[0_0_40px_rgba(0,0,0,0.8)]">
      <div className="flex items-center gap-3 mb-8">
        <Award className="w-8 h-8 shrink-0 text-amber-400" />
        <div><h2 className="text-2xl font-bold text-white">NODEX TOP RANKINGS</h2>
          <p className="text-xs text-gray-400">Live points leaderboard from internal CTF competitions</p></div>
      </div>
      {!result || result.error ? <p role="status">Rankings are currently unavailable.</p> : !rows?.length ? <p>No ranked members yet.</p> :
        <div className="overflow-x-auto"><table className="w-full text-left text-sm">
          <thead><tr className="border-b border-emerald-500/20 text-xs text-emerald-400 uppercase">
            <th scope="col" className="py-3 px-4">Rank</th><th scope="col" className="py-3 px-4">Hacker Alias</th>
            <th scope="col" className="py-3 px-4">Challenges Solved</th><th scope="col" className="py-3 px-4 text-right">Total Score</th>
          </tr></thead>
          <tbody className="divide-y divide-emerald-500/10">{rows.map((row, index) => <tr key={row.handle} className="hover:bg-emerald-950/25">
            <td className="py-4 px-4 font-bold text-amber-400">#{index + 1}</td><th scope="row" className="py-4 px-4 font-bold text-white">{row.handle}</th>
            <td className="py-4 px-4 text-xs text-emerald-400">{row.solved} flags</td><td className="py-4 px-4 text-right font-black text-emerald-400">{row.bal} PTS</td>
          </tr>)}</tbody>
        </table></div>}
    </div>
  );
}
