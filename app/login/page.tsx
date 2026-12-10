import AuthScreen from "@/components/AuthScreen";

export default async function Login({ searchParams }: { searchParams: Promise<{ notice?: string }> }) {
  const { notice } = await searchParams;
  const message = notice === "confirmation" ? "Confirmation failed. Open the most recent link in the browser where you registered."
    : notice === "signout" ? "Sign-out failed. Try again." : undefined;
  return <AuthScreen mode="login" notice={message} />;
}
