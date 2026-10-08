import { SignIn, SignUp, useClerk, useUser, UserButton } from "@clerk/react";
import { Link } from "wouter";
import { ArrowRight, CheckCircle2, LogOut, ShieldCheck } from "lucide-react";
import LoadingState from "@/components/LoadingState";
import { basePath } from "@/components/AuthProvider";

export function SignInPage() {
  return (
    <div className="flex justify-center py-2">
      <SignIn routing="path" path={`${basePath}/sign-in`} signUpUrl={`${basePath}/sign-up`} forceRedirectUrl={`${basePath}/my-space`} />
    </div>
  );
}

export function SignUpPage() {
  return (
    <div className="flex justify-center py-2">
      <SignUp routing="path" path={`${basePath}/sign-up`} signInUrl={`${basePath}/sign-in`} forceRedirectUrl={`${basePath}/my-space`} />
    </div>
  );
}

export default function MySpacePage() {
  const { isLoaded, isSignedIn, user } = useUser();
  const { signOut } = useClerk();
  if (!isLoaded) return <LoadingState message="Loading your account..." />;

  if (!isSignedIn) {
    return (
      <section className="pb-card max-w-xl mx-auto p-6 sm:p-10 text-center" data-testid="my-space-signed-out">
        <div className="w-16 h-16 rounded-full mx-auto flex items-center justify-center mb-5" style={{ background: "var(--green-surface)", color: "var(--green-text)" }}>
          <ShieldCheck className="w-8 h-8" />
        </div>
        <h3 className="pb-display text-3xl sm:text-4xl">Make this your space</h3>
        <p className="text-sm sm:text-base mt-4 leading-relaxed" style={{ color: "var(--grey)" }}>
          Create an account or sign in to join the Longevity Economy community.
        </p>
        <div className="flex flex-col sm:flex-row justify-center gap-3 mt-7">
          <Link href="/sign-up" className="pb-btn pb-btn-primary justify-center" data-testid="button-my-space-sign-up">Create an account <ArrowRight className="w-4 h-4" /></Link>
          <Link href="/sign-in" className="pb-btn pb-btn-ghost justify-center" data-testid="button-my-space-sign-in">Sign in</Link>
        </div>
      </section>
    );
  }

  return (
    <section className="pb-card max-w-xl mx-auto p-6 sm:p-10 text-center" data-testid="my-space-signed-in">
      <div className="flex justify-center mb-5"><UserButton /></div>
      <p className="pb-eyebrow mb-3" style={{ color: "var(--content-accent)" }}>Welcome to your space</p>
      <h3 className="pb-display text-3xl sm:text-4xl break-words" data-testid="user-name-display">{user.fullName || user.firstName || "Welcome"}</h3>
      {user.primaryEmailAddress && <p className="text-sm mt-3 break-words" style={{ color: "var(--grey)" }} data-testid="user-email-display">{user.primaryEmailAddress.emailAddress}</p>}
      <div className="rounded-xl p-4 mt-6" style={{ background: "var(--green-surface)", color: "var(--green-text)" }}>
        <p className="font-bold inline-flex items-center gap-2"><CheckCircle2 className="w-4 h-4" /> Your account is ready</p>
        <p className="text-sm mt-2">You’re signed in to the Longevity Economy community.</p>
      </div>
      <button type="button" onClick={() => signOut({ redirectUrl: basePath || "/" })} className="pb-btn pb-btn-ghost mx-auto mt-6" data-testid="button-sign-out">
        <LogOut className="w-4 h-4" /> Sign out
      </button>
    </section>
  );
}
