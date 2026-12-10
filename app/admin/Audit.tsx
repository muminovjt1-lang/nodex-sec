import { utc } from "./Telemetry";

export type Submission = { id: string; created_at: string; is_correct: boolean; ip_or_meta: { suspicious?: boolean };
  profiles: { handle: string } | null; challenges: { title: string } | null };
export type Limit = { user_id: string; window_start: string; last_seen: string; blocked_count: number;
  profiles: { handle: string } | null; challenges: { title: string } | null };
export type AdminLog = { id: string; created_at: string; actor_handle: string; action: string; entity: string; target_id: string; details: Record<string, unknown> };

export default function Audit({ submissions, limits, logs }: { submissions: Submission[]; limits: Limit[]; logs: AdminLog[] }) {
  return <>
    <h2>Flag submissions</h2>
    <div className="table-wrap panel"><table>
      <thead><tr><th scope="col">Time</th><th scope="col">Operator</th><th scope="col">Challenge</th><th scope="col">Outcome</th><th scope="col">Signal</th></tr></thead>
      <tbody>{submissions.map((row) => <tr key={row.id} className="text-xs"><td>{utc(row.created_at)}</td>
        <td>{row.profiles?.handle ?? "Deleted operator"}</td><td>{row.challenges?.title ?? "—"}</td>
        <td className={row.is_correct ? "text-emerald-300" : "text-rose-300"}>{row.is_correct ? "Accepted" : "Rejected"}</td>
        <td className="text-amber-300">{row.ip_or_meta?.suspicious ? "Repeated failures" : "—"}</td></tr>)}</tbody>
    </table>{!submissions.length && <p className="muted p-3">No submissions on this page.</p>}</div>
    <h2>Rate-limit activity</h2>
    <div className="table-wrap panel"><table>
      <thead><tr><th scope="col">Last seen</th><th scope="col">Operator</th><th scope="col">Last challenge in window</th><th scope="col">Blocked attempts</th></tr></thead>
      <tbody>{limits.map((row) => <tr key={`${row.user_id}:${row.window_start}`} className="text-xs">
        <td>{utc(row.last_seen)}</td><td>{row.profiles?.handle ?? "—"}</td><td>{row.challenges?.title ?? "—"}</td><td className="text-amber-300">{row.blocked_count}</td>
      </tr>)}</tbody>
    </table>{!limits.length && <p className="muted p-3">No rate limits on this page.</p>}</div>
    <h2>Administrator actions</h2>
    <div className="table-wrap panel"><table>
      <thead><tr><th scope="col">Time</th><th scope="col">Administrator</th><th scope="col">Action</th><th scope="col">Target</th><th scope="col">Details</th></tr></thead>
      <tbody>{logs.map((row) => <tr key={row.id} className="text-xs"><td>{utc(row.created_at)}</td><td>@{row.actor_handle}</td>
        <td>{row.entity} / {row.action.replaceAll("_", " ")}</td><td className="break-words">{String(row.details.label ?? row.target_id)}</td>
        <td className="min-w-48 max-w-lg"><dl className="grid gap-1">{Object.entries(row.details).filter(([key, value]) => key !== "label" && value !== null).map(([key, value]) =>
          <div key={key} className="break-all"><dt className="inline text-slate-400">{key.replaceAll("_", " ")} </dt><dd className="inline">{Array.isArray(value) ? value.join(", ") : String(value)}</dd></div>)}</dl></td></tr>)}</tbody>
    </table>{!logs.length && <p className="muted p-3">No administrator actions on this page.</p>}</div>
  </>;
}
