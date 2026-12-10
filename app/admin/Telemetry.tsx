import { categories } from "@/lib/data";

export type OverviewData = {
  operators: number; active: number; solves: number; submissions: number; success: number;
  categories: Record<string, number>;
  leaderboard: { handle: string; bal: number; solved: number }[];
  activity: { id: string; handle: string; title: string; outcome: string; created_at: string }[];
};

export function utc(value: string) {
  return new Date(value).toISOString().slice(0, 19).replace("T", " ") + " UTC";
}

export default function Telemetry({ data }: { data: OverviewData }) {
  const success = data.submissions ? Math.round(data.success * 100 / data.submissions) : 0;
  const metrics = [
    ["Registered operators", data.operators], ["Active challenges", data.active],
    ["Total solves", data.solves], ["Total submissions", data.submissions],
  ] as const;
  return <div className="grid gap-5">
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{metrics.map(([label, value]) => <article key={label} className="panel">
      <h2 className="text-sm text-slate-300">{label}</h2><p className="mt-2 text-3xl font-black text-emerald-400">{value.toLocaleString("en-US")}</p>
    </article>)}</div>
    <div className="grid gap-5 lg:grid-cols-2">
      <section className="panel space-y-3">
        <h2>Submission outcomes</h2>
        <p className="text-sm"><span className="text-emerald-300">{data.success} successful</span> · <span className="text-rose-300">{data.submissions - data.success} failed</span></p>
        {data.submissions > 0 ? <><div className="flex h-2 overflow-hidden rounded bg-rose-900" aria-hidden="true"><span className="bg-emerald-500" style={{ width: `${success}%` }} /></div>
          <p className="text-xs text-slate-400">{success}% success rate</p></> : <p className="muted text-xs">No submissions yet.</p>}
      </section>
      <section className="panel space-y-3">
        <h2>Active challenges by category</h2>
        <dl className="grid grid-cols-2 gap-2 text-xs sm:grid-cols-3">{categories.map((category) => <div key={category} className="border border-slate-800 rounded p-2">
          <dt className="text-slate-400">{category}</dt><dd className="text-emerald-300 text-base">{data.categories[category] ?? 0}</dd>
        </div>)}</dl>
      </section>
      <section className="panel space-y-3">
        <h2>Recent submissions</h2>
        {data.activity.length ? <ul className="divide-y divide-slate-800">{data.activity.map((row) => <li key={row.id} className="py-2 text-xs break-words">
          <p><span className={row.outcome === "Accepted" ? "text-emerald-300" : "text-rose-300"}>{row.outcome}</span> · @{row.handle} · {row.title}</p>
          <time className="text-slate-400" dateTime={row.created_at}>{utc(row.created_at)}</time>
        </li>)}</ul> : <p className="muted">No activity yet.</p>}
      </section>
      <section className="panel space-y-3">
        <h2>Leaderboard</h2>
        {data.leaderboard.length ? <ol className="divide-y divide-slate-800">{data.leaderboard.map((member, index) => <li key={member.handle} className="flex flex-wrap justify-between gap-2 py-2 text-xs">
          <span>{index + 1}. @{member.handle}</span><span className="text-emerald-300">{member.bal} BAL · {member.solved} solves</span>
        </li>)}</ol> : <p className="muted">No ranked operators yet.</p>}
      </section>
    </div>
  </div>;
}
