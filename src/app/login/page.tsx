import { AuthPage } from "@/components/auth/auth-page";
import { SetupScreen } from "@/components/setup/setup-screen";
import { isFirebaseConfigured } from "@/lib/firebase/config";
import { safeNext } from "@/lib/safe-next";

export const metadata = {
  title: "Sign in — BizBot",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  if (!isFirebaseConfigured()) return <SetupScreen />;

  const params = await searchParams;
  const next = safeNext(params.next, "/dashboard/bots");

  return <AuthPage mode="login" next={next} />;
}