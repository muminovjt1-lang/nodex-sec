import Link from "next/link";
import type { ReactNode } from "react";
import { challengeFields, requireAdmin, type Challenge } from "@/lib/data";
import Editor from "./Editor";
import { AnnouncementFields, ChallengeFields, ToolFields, WriteupFields, type Announcement, type Tool, type Writeup } from "./Fields";
import Operators, { type Operator, type OperatorSolve } from "./Operators";
import Audit, { type AdminLog, type Limit, type Submission } from "./Audit";
import Telemetry, { type OverviewData } from "./Telemetry";

const PAGE_SIZE = 25;
const tabs = ["Overview", "Challenges", "Write-ups", "Tools", "Announcements", "Operators", "Audit log"];

export default async function Admin({ searchParams }: { searchParams: Promise<{ tab?: string; page?: string; search?: string; status?: string }> }) {
  const { db, user } = await requireAdmin();
  const params = await searchParams;
  const tab = tabs.find((name) => name === params.tab) ?? (params.tab === "Members" ? "Operators" : "Overview");
  const page = /^[1-9]\d{0,4}$/.test(params.page ?? "") ? Number(params.page) : 1;
  const first = (page - 1) * PAGE_SIZE;
  const last = first + PAGE_SIZE - 1;
  const search = typeof params.search === "string" ? params.search.trim().slice(0, 120) : "";
  const status = typeof params.status === "string" && ["active", "suspended", "banned"].includes(params.status) ? params.status : "";
  const url = (index: number) => `/admin?${new URLSearchParams({ tab, page: String(index), ...(search ? { search } : {}), ...(status ? { status } : {}) })}`;
  let content: ReactNode;
  let hasNext = false;
  let failed = false;
  let empty = false;

  if (tab === "Overview") {
    const { data, error } = await db.rpc("admin_overview");
    failed = Boolean(error || !data);
    if (data) content = <Telemetry data={data as OverviewData} />;
  } else if (tab === "Challenges") {
    const { data, error, count } = await db.from("challenges").select(challengeFields, { count: "exact" }).is("deleted_at", null).order("created_at", { ascending: false }).order("id").range(first, last);
    hasNext = (count ?? 0) > last + 1;
    failed = Boolean(error);
    empty = !data?.length;
    content = <>
      <details className="panel"><summary>Create challenge</summary><Editor entity="challenges" label="Create"><ChallengeFields /></Editor></details>
      {(data as Challenge[] | null)?.map((item) => <details className="panel" key={item.id}>
        <summary>{item.title} <span className="muted">· {item.category} · {item.difficulty} · {item.points} BAL · {item.is_active ? "Active" : "Draft"}</span></summary>
        <Editor entity="challenges" id={item.id} removable challengeActive={item.is_active}><ChallengeFields item={item} /></Editor>
      </details>)}
    </>;
  } else if (tab === "Write-ups") {
    const [rows, options] = await Promise.all([
      db.from("writeups").select("*", { count: "exact" }).order("created_at", { ascending: false }).order("id").range(first, last),
      db.from("challenges").select("id,title").order("title").order("id"),
    ]);
    hasNext = (rows.count ?? 0) > last + 1;
    failed = Boolean(rows.error || options.error);
    empty = !rows.data?.length;
    const challenges = options.data ?? [];
    content = <>
      <details className="panel"><summary>Create write-up</summary><Editor entity="writeups" label="Create"><WriteupFields challenges={challenges} /></Editor></details>
      {(rows.data as Writeup[] | null)?.map((item) => <details className="panel" key={item.id}>
        <summary>{item.title} <span className="muted">· {item.published ? "Published" : "Draft"}{item.featured ? " · Featured" : ""}</span></summary>
        <Editor entity="writeups" id={item.id} removable><WriteupFields item={item} challenges={challenges} /></Editor>
      </details>)}
    </>;
  } else if (tab === "Tools") {
    const { data, error, count } = await db.from("tools").select("*", { count: "exact" }).order("collection").order("sort_order").order("name").order("id").range(first, last);
    hasNext = (count ?? 0) > last + 1;
    failed = Boolean(error);
    empty = !data?.length;
    content = <>
      <details className="panel"><summary>Add tool</summary><Editor entity="tools" label="Add"><ToolFields /></Editor></details>
      <p className="text-xs text-slate-400">Lower sort numbers appear first in each collection.</p>
      {(data as Tool[] | null)?.map((item) => <details className="panel" key={item.id}>
        <summary>{item.name} <span className="muted">· {item.collection === "kali" ? "Kali Arsenal" : "Online Tools"} · {item.category} · Order {item.sort_order}</span></summary>
        <Editor entity="tools" id={item.id} removable><ToolFields item={item} /></Editor>
      </details>)}
    </>;
  } else if (tab === "Announcements") {
    const { data, error, count } = await db.from("announcements").select("*", { count: "exact" }).order("created_at", { ascending: false }).order("id").range(first, last);
    hasNext = (count ?? 0) > last + 1;
    failed = Boolean(error);
    empty = !data?.length;
    content = <>
      <details className="panel"><summary>Create announcement</summary><Editor entity="announcements" label="Create"><AnnouncementFields /></Editor></details>
      {(data as Announcement[] | null)?.map((item) => <details className="panel" key={item.id}>
        <summary>{item.message} <span className="muted">· {item.priority ?? "info"} · {item.is_active ? "Visible" : "Hidden"}</span></summary>
        <Editor entity="announcements" id={item.id} removable><AnnouncementFields item={item} /></Editor>
      </details>)}
    </>;
  } else if (tab === "Operators") {
    const rows = await db.rpc("admin_operators", { p_search: search, p_status: status, p_offset: first });
    const all = (rows.data as Operator[] | null) ?? [];
    const operators = all.slice(0, PAGE_SIZE);
    const solves = operators.length ? await db.from("solves").select("user_id,challenge_id,challenges(title)")
      .in("user_id", operators.map(({ id }) => id)).order("solved_at", { ascending: false }) : null;
    hasNext = all.length > PAGE_SIZE;
    failed = Boolean(rows.error || solves?.error);
    empty = !operators.length;
    content = <Operators operators={operators} solves={(solves?.data as unknown as OperatorSolve[] | null) ?? []} adminId={user.id} search={search} status={status} />;
  } else {
    const [attempts, throttle, actions] = await Promise.all([
      db.from("submissions").select("id,created_at,is_correct,ip_or_meta,profiles(handle),challenges(title)", { count: "exact" })
        .order("created_at", { ascending: false }).order("id").range(first, last),
      db.from("submission_limits").select("user_id,window_start,last_seen,blocked_count,profiles(handle),challenges(title)", { count: "exact" })
        .order("last_seen", { ascending: false }).order("user_id").range(first, last),
      db.from("admin_audit_logs").select("id,created_at,actor_handle,action,entity,target_id,details", { count: "exact" })
        .order("created_at", { ascending: false }).order("id").range(first, last),
    ]);
    failed = Boolean(attempts.error || throttle.error || actions.error);
    hasNext = Math.max(attempts.count ?? 0, throttle.count ?? 0, actions.count ?? 0) > last + 1;
    content = <Audit submissions={(attempts.data as unknown as Submission[] | null) ?? []}
      limits={(throttle.data as unknown as Limit[] | null) ?? []} logs={(actions.data as AdminLog[] | null) ?? []} />;
  }

  return <section className="admin-content grid gap-4">
    <h1 className="text-3xl sm:text-4xl">{tab === "Overview" ? "Overview / Telemetry" : tab}</h1>
    {failed ? <p className="status-error" role="alert">Could not load this section. Confirm the Command Center database migration has been applied.</p> : <>
      {content}
      {empty && <p className="muted">No records on this page.</p>}
      {tab !== "Overview" && (page > 1 || hasNext) && <nav className="actions" aria-label="Admin pagination">
        {page > 1 && <Link className="button" href={url(page - 1)}>Previous</Link>}
        <span>Page {page}</span>
        {hasNext && <Link className="button" href={url(page + 1)}>Next</Link>}
      </nav>}
    </>}
  </section>;
}
