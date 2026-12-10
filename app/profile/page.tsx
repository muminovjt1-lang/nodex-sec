import { redirect } from "next/navigation";
import ConsolePage from "@/components/ConsolePage";
import { viewer } from "@/lib/data";
import ProfileForm from "./ProfileForm";

export default async function Profile() {
  const { user, profile } = await viewer();
  if (!user) redirect("/login");
  return <ConsolePage title="Operator profile">
    <section className="panel max-w-lg">
      {profile && (!profile.account_status || profile.account_status === "active") ?
        <ProfileForm handle={profile.handle} fullName={profile.full_name} /> :
        <p role="status">Profile editing is unavailable for this account.</p>}
    </section>
  </ConsolePage>;
}
