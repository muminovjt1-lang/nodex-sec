import { categories, difficulties, type Challenge } from "@/lib/data";

export type Writeup = { id: string; title: string; challenge_title: string; category: string; content: string; published: boolean };
export type Announcement = { id: string; message: string; is_active: boolean };

function Options({ values }: { values: readonly string[] }) {
  return values.map((value) => <option key={value} value={value}>{value}</option>);
}

export function ChallengeFields({ item }: { item?: Challenge }) {
  return <>
    <label>Title<input name="title" maxLength={160} defaultValue={item?.title} required /></label>
    <div className="field-grid">
      <label>Category<select name="category" defaultValue={item?.category}><Options values={categories} /></select></label>
      <label>Difficulty<select name="difficulty" defaultValue={item?.difficulty}><Options values={difficulties} /></select></label>
      <label>Points<input name="points" type="number" min={1} max={100000} defaultValue={item?.points ?? 100} required /></label>
    </div>
    <label>Description<textarea name="description" maxLength={10000} rows={3} defaultValue={item?.description} required /></label>
    <label>Hint<textarea name="hint" maxLength={2000} rows={2} defaultValue={item?.hint} /></label>
    <label>Artifact URL or local report path<input name="artifact_url" maxLength={2048} defaultValue={item?.artifact_url ?? ""} /></label>
    <label>{item ? "Replacement flag (leave blank to keep existing)" : "Secret flag"}
      <input name="flag" type="password" maxLength={256} autoComplete="new-password" required={!item} />
    </label>
    <label className="check"><input name="is_active" type="checkbox" defaultChecked={item?.is_active} /> Active</label>
  </>;
}

export function WriteupFields({ item }: { item?: Writeup }) {
  return <>
    <label>Title<input name="title" maxLength={160} defaultValue={item?.title} required /></label>
    <label>Challenge title<input name="challenge_title" maxLength={160} defaultValue={item?.challenge_title} required /></label>
    <label>Category<select name="category" defaultValue={item?.category}><Options values={categories} /></select></label>
    <label>Markdown<textarea name="content" maxLength={30000} rows={7} defaultValue={item?.content} required /></label>
    <label className="check"><input name="published" type="checkbox" defaultChecked={item?.published} /> Published</label>
  </>;
}

export function AnnouncementFields({ item }: { item?: Announcement }) {
  return <>
    <label>Message<textarea name="message" maxLength={600} rows={3} defaultValue={item?.message} required /></label>
    <label className="check"><input name="is_active" type="checkbox" defaultChecked={item?.is_active ?? true} /> Visible on homepage</label>
  </>;
}
