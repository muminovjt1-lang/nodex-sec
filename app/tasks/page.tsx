import ChallengeCard from "@/components/ChallengeCard";
import { challengeFields, viewer, type Challenge } from "@/lib/data";

export default async function Tasks() {
  const { db, user } = await viewer();
  const [challenges, solves] = db ? await Promise.all([
    db.from("challenges").select(challengeFields).eq("is_active", true).is("deleted_at", null).order("created_at").order("id"),
    user ? db.from("solves").select("challenge_id").eq("user_id", user.id) : null,
  ]) : [null, null];
  const completed = new Set(solves?.data?.map(({ challenge_id }) => challenge_id));
  return (
    <section className="page">
      <h1>CTF challenges</h1>
      <p className="muted">Pick a challenge, find its flag, and earn BAL for your first solve.</p>
      {!db || challenges?.error || solves?.error ? <p role="status">Challenge data is currently unavailable.</p>
        : !challenges?.data?.length ? <p>No active challenges.</p>
        : <div className="card-grid">
          {(challenges.data as Challenge[]).map((item) => <ChallengeCard key={item.id} challenge={item} solved={completed.has(item.id)} signedIn={Boolean(user)} />)}
        </div>}
    </section>
  );
}
