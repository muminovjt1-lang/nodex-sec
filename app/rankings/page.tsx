import { viewer } from "@/lib/data";

type Ranking = { handle: string; bal: number; solved: number };

export default async function Rankings() {
  const { db } = await viewer();
  const result = await db?.rpc("leaderboard");
  const rows = result?.data as Ranking[] | null | undefined;
  return (
    <section className="page">
      <h1>Rankings</h1>
      <p className="muted">Top 100 members by BAL.</p>
      {!result || result.error ? <p role="status">Rankings are currently unavailable.</p>
        : !rows?.length ? <p>No ranked members yet.</p>
        : <div className="table-wrap panel"><table>
          <thead><tr><th scope="col">Rank</th><th scope="col">Handle</th><th scope="col">BAL</th><th scope="col">Solves</th></tr></thead>
          <tbody>{rows.map((row, index) => <tr key={row.handle}><td>{index + 1}</td><th scope="row">@{row.handle}</th><td>{row.bal}</td><td>{row.solved}</td></tr>)}</tbody>
        </table></div>}
    </section>
  );
}
