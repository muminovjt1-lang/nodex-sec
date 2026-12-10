import Editor from "./Editor";

export type Operator = {
  id: string; handle: string; full_name: string; email: string | null; role: string; account_status: string; bal: number;
};
export type OperatorSolve = { user_id: string; challenge_id: string; challenges: { title: string } | null };

function Reason() {
  return <label>Reason<input name="reason" minLength={3} maxLength={500} required /></label>;
}

export default function Operators({ operators, solves, adminId, search, status }: {
  operators: Operator[]; solves: OperatorSolve[]; adminId: string; search: string; status: string;
}) {
  return <>
    <form action="/admin" className="panel field-grid">
      <input type="hidden" name="tab" value="Operators" />
      <label>Search by handle, name, or email<input type="search" name="search" defaultValue={search} maxLength={120} /></label>
      <label>Account status<select name="status" defaultValue={status}><option value="">All statuses</option><option value="active">Active</option><option value="suspended">Suspended</option><option value="banned">Banned</option></select></label>
      <button className="button self-end justify-self-start">Filter operators</button>
    </form>
    {operators.map((member) => {
      const memberSolves = solves.filter((item) => item.user_id === member.id);
      return <details className="panel" key={member.id}>
        <summary>@{member.handle} · {member.full_name} <span className="muted">· {member.role} · {member.account_status} · {member.bal} BAL</span></summary>
        <p className="text-xs text-slate-400 break-all">{member.email ?? "No email"}</p>
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          <Editor entity="operator_handle" id={member.id} label="Save handle">
            <label>Operator Handle (Nickname)<input name="value" defaultValue={member.handle} pattern="[A-Za-z0-9_]{3,24}" maxLength={24} required /></label>
          </Editor>
          <Editor entity="operator_balance" id={member.id} label="Adjust BAL">
            <label>BAL adjustment<input name="value" type="number" min={-1000000} max={1000000} placeholder="e.g., -25" required /></label><Reason />
          </Editor>
          {member.id !== adminId && <>
            <Editor entity="operator_role" id={member.id} label="Update role">
              <label>Role<select name="value" defaultValue={member.role}><option value="member">Member</option><option value="admin">Admin</option></select></label>
            </Editor>
            <Editor entity="operator_status" id={member.id} label="Update status">
              <label>Account status<select name="value" defaultValue={member.account_status}><option value="active">Active</option><option value="suspended">Suspended</option><option value="banned">Banned</option></select></label><Reason />
            </Editor>
          </>}
          {memberSolves.length > 0 && <Editor entity="operator_reset_solve" id={member.id} label="Reset solve">
            <label>Solved challenge<select name="value" required defaultValue=""><option value="" disabled>Choose challenge</option>
              {memberSolves.map((solve) => <option key={solve.challenge_id} value={solve.challenge_id}>{solve.challenges?.title ?? solve.challenge_id}</option>)}
            </select></label><Reason />
          </Editor>}
        </div>
      </details>;
    })}
  </>;
}
