import ConsolePage from "@/components/ConsolePage";
import ChallengeCard from "@/components/ChallengeCard";
import { challengeFields, viewer, type Challenge } from "@/lib/data";

export default async function Tasks() {
  const { db, user, profile } = await viewer();
  const [challenges, solves] = db ? await Promise.all([
    db.from("challenges").select(challengeFields).eq("is_active", true).is("deleted_at", null).order("created_at").order("id"),
    user ? db.from("solves").select("challenge_id").eq("user_id", user.id) : null,
  ]) : [null, null];
  const completed = new Set(solves?.data?.map(({ challenge_id }) => challenge_id));
  return (
    <ConsolePage title="CTF Mashqlar va Laboratoriyalar">
      <p className="text-gray-300 text-sm mb-6">Pick a challenge, find its flag, and earn BAL for your first solve.</p>
      {!db || challenges?.error || solves?.error ? <p role="status">Challenge data is currently unavailable.</p>
        : !challenges?.data?.length ? <p>No active challenges.</p>
        : <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {(challenges.data as Challenge[]).map((item) => <ChallengeCard key={item.id} challenge={item} solved={completed.has(item.id)} signedIn={Boolean(user)} restricted={Boolean(profile?.account_status && profile.account_status !== "active")} />)}
        </div>}
    </ConsolePage>
  );
}
