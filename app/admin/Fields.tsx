import { categories, difficulties, type Challenge } from "@/lib/data";

import MarkdownField from "./MarkdownField";

export type ChallengeOption = { id: string; title: string };
export type Writeup = { id: string; title: string; challenge_title: string; category: string; content: string; published: boolean; challenge_id?: string | null; featured?: boolean };
export type Announcement = { id: string; message: string; is_active: boolean; priority?: string };

export type Tool = { id: string; name: string; description: string; url: string; category?: string; collection: string; sort_order?: number };

function Options({ values }: { values: readonly string[] }) {
  return values.map((value) => <option key={value} value={value}>{value}</option>);
}

export function ChallengeFields({ item }: { item?: Challenge }) {
  const [description, ...snippet] = (item?.description ?? "").split("\n\nPractice artifact:\n");
  return <>
    <label>Title<input name="title" maxLength={160} defaultValue={item?.title} required /></label>
    <div className="field-grid">
      <label>Category<select name="category" defaultValue={item?.category}><Options values={categories} /></select></label>
      <label>Difficulty<select name="difficulty" defaultValue={item?.difficulty}><Options values={difficulties} /></select></label>
      <label>BAL points<input name="points" type="number" min={1} max={100000} defaultValue={item?.points ?? 100} required /></label>
    </div>
    <MarkdownField key={description} label="Description (Markdown)" name="description" maxLength={10000} initial={description} />
    <label>Artifact snippet<textarea name="snippet" rows={4} maxLength={10000} defaultValue={snippet.join("\n\nPractice artifact:\n")} /></label>
    <label>Hint<textarea name="hint" maxLength={2000} rows={2} defaultValue={item?.hint} /></label>
    <label>Artifact URL or local report path<input name="artifact_url" maxLength={2048} defaultValue={item?.artifact_url ?? ""} /></label>
    <label>{item ? "Replacement flag (leave blank to keep existing)" : "Secret flag"}
      <input name="flag" type="password" maxLength={256} autoComplete="new-password" required={!item} />
    </label>
    <label className="check"><input name="is_active" type="checkbox" defaultChecked={item?.is_active} /> Active</label>
  </>;
}

export function WriteupFields({ item, challenges }: { item?: Writeup; challenges: ChallengeOption[] }) {
  return <>
    <label>Title<input name="title" maxLength={160} defaultValue={item?.title} required /></label>
    <label>Linked challenge<select name="challenge_id" defaultValue={item?.challenge_id ?? ""}>
      <option value="">Category only</option>{challenges.map((challenge) => <option key={challenge.id} value={challenge.id}>{challenge.title}</option>)}
    </select></label>
    <input type="hidden" name="challenge_title" value={item?.challenge_title ?? ""} />
    <label>Category<select name="category" defaultValue={item?.category}><Options values={categories} /></select></label>
    <MarkdownField key={item?.content ?? ""} label="Markdown" name="content" maxLength={30000} initial={item?.content} />
    <label className="check"><input name="published" type="checkbox" defaultChecked={item?.published} /> Published</label>
    <label className="check"><input name="featured" type="checkbox" defaultChecked={item?.featured} /> Featured</label>
  </>;
}

export function AnnouncementFields({ item }: { item?: Announcement }) {
  return <>
    <label>Priority<select name="priority" defaultValue={item?.priority ?? "info"}><Options values={["info", "warning", "alert"]} /></select></label>
    <label>Message<textarea name="message" maxLength={600} rows={3} defaultValue={item?.message} required /></label>
    <label className="check"><input name="is_active" type="checkbox" defaultChecked={item?.is_active ?? true} /> Visible on homepage</label>
  </>;
}

export function ToolFields({ item }: { item?: Tool }) {
  return <>
    <label>Tool name<input name="name" defaultValue={item?.name} maxLength={120} required /></label>
    <label>Description<textarea name="description" defaultValue={item?.description} maxLength={1200} required /></label>
    <label>URL<input name="url" defaultValue={item?.url} placeholder="https://example.com or /tools/example" maxLength={2048} required /></label>
    <div className="field-grid w-full">
      <label>Collection<select name="collection" defaultValue={item?.collection}><option value="online">Online Tools</option><option value="kali">Kali Arsenal</option></select></label>
      <label>Category<input name="category" defaultValue={item?.category ?? "General"} maxLength={80} required /></label>
      <label>Sort order<input name="sort_order" type="number" min={0} max={100000} defaultValue={item?.sort_order ?? 0} required /></label>
    </div>
  </>;
}
