import Link from "next/link";
import { challengeFields, requireAdmin, type Challenge } from "@/lib/data";
import Editor from "./Editor";
import { AnnouncementFields, ChallengeFields, WriteupFields, type Announcement, type Writeup } from "./Fields";

const PAGE_SIZE = 25;

export default async function Admin({ searchParams }: { searchParams: Promise<{ tab?: string; page?: string }> }) {
  const { db, user } = await requireAdmin();
  const params = await searchParams;
  const tabs = ["Challenges", "Write-ups", "Announcements", "Members", "Audit log"];
  const tab = tabs.find((name) => name === params.tab) ?? tabs[0];
  const page = /^[1-9]\d{0,4}$/.test(params.page ?? "") ? Number(params.page) : 1;
  const first = (page - 1) * PAGE_SIZE;
  const last = first + PAGE_SIZE;
  const url = (name: string, index = 1) => `/admin?${new URLSearchParams({ tab: name, page: String(index) })}`;

  let content;
  let total = 0;
  let failed = false;

  if (tab === "Challenges") {
    const { data, error, count } = await db.from("challenges").select(challengeFields, { count: "exact" }).is("deleted_at", null).order("created_at", { ascending: false }).order("id").range(first, last - 1);
    total = count ?? 0;
    failed = Boolean(error);
    content = <>
      <details className="panel"><summary>Create challenge</summary><Editor entity="challenges" label="Create"><ChallengeFields /></Editor></details>
      {(data as Challenge[] | null)?.map((item) => <details className="panel" key={item.id}>
        <summary>{item.title} <span className="muted">· {item.is_active ? "Active" : "Hidden"}</span></summary>
        <Editor entity="challenges" id={item.id} removable><ChallengeFields item={item} /></Editor>
      </details>)}
    </>;
  } else if (tab === "Write-ups") {
    const { data, error, count } = await db.from("writeups").select("id,title,challenge_title,category,content,published", { count: "exact" }).order("created_at", { ascending: false }).order("id").range(first, last - 1);
    total = count ?? 0;
    failed = Boolean(error);
    content = <>
      <details className="panel"><summary>Create write-up</summary><Editor entity="writeups" label="Create"><WriteupFields /></Editor></details>
      {(data as Writeup[] | null)?.map((item) => <details className="panel" key={item.id}>
        <summary>{item.title} <span className="muted">· {item.published ? "Published" : "Draft"}</span></summary>
        <Editor entity="writeups" id={item.id} removable><WriteupFields item={item} /></Editor>
      </details>)}
    </>;
  } else if (tab === "Announcements") {
    const { data, error, count } = await db.from("announcements").select("id,message,is_active", { count: "exact" }).order("created_at", { ascending: false }).order("id").range(first, last - 1);
    total = count ?? 0;
    failed = Boolean(error);
    content = <>
      <details className="panel"><summary>Create announcement</summary><Editor entity="announcements" label="Create"><AnnouncementFields /></Editor></details>
      {(data as Announcement[] | null)?.map((item) => <details className="panel" key={item.id}>
        <summary>{item.message} <span className="muted">· {item.is_active ? "Visible" : "Hidden"}</span></summary>
        <Editor entity="announcements" id={item.id} removable><AnnouncementFields item={item} /></Editor>
      </details>)}
    </>;
  } else if (tab === "Members") {
    const { data, error, count } = await db.from("profiles").select("id,handle,full_name,role,bal", { count: "exact" }).order("handle").range(first, last - 1);
    total = count ?? 0;
    failed = Boolean(error);
    content = data?.map((member) => <details className="panel" key={member.id}>
      <summary>@{member.handle} · {member.full_name} <span className="muted">· {member.role} · {member.bal} BAL</span></summary>
      <div className="field-grid">
        {member.id !== user.id && <Editor entity="roles" id={member.id} label="Update role">
          <label>Role<select name="role" defaultValue={member.role}><option value="member">Member</option><option value="admin">Admin</option></select></label>
        </Editor>}
        <Editor entity="balances" id={member.id} label="Adjust BAL">
          <label>BAL adjustment<input name="delta" type="number" min={-1000000} max={1000000} required /></label>
        </Editor>
      </div>
    </details>);
  } else {
    const { data, error, count } = await db.from("submissions")
      .select("id,created_at,submitted_flag,ip_or_meta,profiles(handle),challenges(title)", { count: "exact" })
      .eq("is_correct", false).order("created_at", { ascending: false }).order("id").range(first, last - 1);
    total = count ?? 0;
    failed = Boolean(error);
    const rows = data as unknown as { id: string; created_at: string; submitted_flag: string; ip_or_meta: { source?: string };
      profiles: { handle: string } | null; challenges: { title: string } | null }[] | null;
    content = rows?.length ? <div className="table-wrap panel"><table>
      <thead><tr><th scope="col">Time (UTC)</th><th scope="col">Member</th><th scope="col">Challenge</th><th scope="col">Rejected flag</th><th scope="col">Source</th></tr></thead>
      <tbody>{rows.map((entry) => <tr key={entry.id}>
        <td>{new Date(entry.created_at).toISOString().slice(0, 19).replace("T", " ")}</td>
        <td>{entry.profiles?.handle ?? "Deleted member"}</td><td>{entry.challenges?.title ?? "—"}</td>
        <td className="audit-flag"><code>{entry.submitted_flag}</code></td><td>{entry.ip_or_meta?.source ?? "—"}</td>
      </tr>)}</tbody>
    </table></div> : null;
  }

  return (
    <section className="page max-w-7xl mx-auto px-6">
      <h1>Admin dashboard</h1>
      <nav aria-label="Admin sections" className="actions">
        {tabs.map((name) => <Link key={name} className="button" aria-current={name === tab ? "page" : undefined} href={url(name)}>{name}</Link>)}
      </nav>
      <h2>{tab}</h2>
      {failed ? <p className="status-error" role="alert">Could not load this section.</p> : <>
        {content}
        {total === 0 && <p className="muted">No records yet.</p>}
        {page > 1 && first >= total && <p>No records on this page.</p>}
        {(page > 1 || total > last) && <nav className="actions" aria-label="Admin pagination">
          {page > 1 && <Link className="button" href={url(tab, page - 1)}>Previous</Link>}
          <span>Page {page}</span>
          {total > last && <Link className="button" href={url(tab, page + 1)}>Next</Link>}
        </nav>}
      </>}
    </section>
  );
}
