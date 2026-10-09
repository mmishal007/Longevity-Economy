import { SignIn, SignUp, useClerk, useUser, UserButton } from "@clerk/react";
import { useState, type ReactNode } from "react";
import { Link, useLocation, useSearch } from "wouter";
import { ArrowRight, LogOut, ShieldCheck } from "lucide-react";
import LoadingState from "@/components/LoadingState";
import PosterStudio from "@/components/poster/PosterStudio";
import { getPosterIdentity } from "@/lib/poster/model";
import { basePath } from "@/components/AuthProvider";
import MyProjects from "@/components/projects/MyProjects";
import PlaybookAssetsLibrary from "@/components/playbook-assets/PlaybookAssetsLibrary";

const isEmbedded = window.self !== window.top;

function AuthScreen({ children, mode }: { children: ReactNode; mode: "sign-in" | "sign-up" }) {
  const [location] = useLocation();
  const search = useSearch();
  const projectIntent = new URLSearchParams(search).get("intent") === "project";
  const isCallback = location.includes("/sso-callback");
  if (isEmbedded && !isCallback) {
    return (
      <section className="pb-card max-w-xl mx-auto p-6 sm:p-10 text-center">
        <ShieldCheck className="w-10 h-10 mx-auto mb-4" style={{ color: "var(--content-accent)" }} />
        <h3 className="pb-display text-3xl">Continue securely in your browser</h3>
        <p className="text-sm leading-relaxed mt-4" style={{ color: "var(--grey)" }}>
          Open this page outside the embedded preview to complete sign-in. You’ll return to {projectIntent ? "Projects to add your project" : "My Space"} once you’re signed in.
        </p>
        <a href={`${window.location.origin}${basePath}/${mode}${projectIntent ? "?intent=project" : ""}`} target="_blank" rel="noopener noreferrer" className="pb-btn pb-btn-primary justify-center mx-auto mt-6" data-testid="button-open-auth-browser">
          Continue in browser <ArrowRight className="w-4 h-4" />
        </a>
      </section>
    );
  }
  return (
    <div className="flex flex-col items-center gap-4 py-2">
      {isCallback && <LoadingState message="Completing sign-in..." />}
      {children}
    </div>
  );
}

export function SignInPage() {
  const search = useSearch();
  const projectIntent = new URLSearchParams(search).get("intent") === "project";
  return (
    <>
      <AuthScreen mode="sign-in">
        <SignIn routing="path" path={`${basePath}/sign-in`} signUpUrl={`${basePath}/sign-up${projectIntent ? "?intent=project" : ""}`} fallbackRedirectUrl={`${basePath}/my-space`} forceRedirectUrl={projectIntent ? `${basePath}/projects?add=1` : undefined} oauthFlow="redirect" />
      </AuthScreen>
      <PlaybookAssetsLibrary />
    </>
  );
}

export function SignUpPage() {
  const search = useSearch();
  const projectIntent = new URLSearchParams(search).get("intent") === "project";
  return (
    <>
      <AuthScreen mode="sign-up">
        <SignUp routing="path" path={`${basePath}/sign-up`} signInUrl={`${basePath}/sign-in${projectIntent ? "?intent=project" : ""}`} fallbackRedirectUrl={`${basePath}/my-space`} forceRedirectUrl={projectIntent ? `${basePath}/projects?add=1` : undefined} oauthFlow="redirect" />
      </AuthScreen>
      <PlaybookAssetsLibrary />
    </>
  );
}

export default function MySpacePage() {
  const { isLoaded, isSignedIn, user } = useUser();
  const { signOut } = useClerk();
  const [manualMode, setManualMode] = useState(false);
  if (!isLoaded) return <><LoadingState message="Loading your account..." /><PlaybookAssetsLibrary /></>;

  if (!isSignedIn) {
    if (manualMode) return (
      <>
        <div className="space-y-6">
          <button type="button" className="pb-btn pb-btn-ghost" onClick={() => setManualMode(false)} data-testid="button-my-space-back-to-sign-in">Back to sign-in options</button>
          <PosterStudio mode="manual" identity={{ fullName: "", initials: "LE", profileImageUrl: null, nameUsesFallback: true }} />
        </div>
        <PlaybookAssetsLibrary />
      </>
    );
    return (
      <>
        <section className="pb-card max-w-xl mx-auto p-6 sm:p-10 text-center" data-testid="my-space-signed-out">
          <div className="w-16 h-16 rounded-full mx-auto flex items-center justify-center mb-5" style={{ background: "var(--green-surface)", color: "var(--green-text)" }}>
            <ShieldCheck className="w-8 h-8" />
          </div>
          <h3 className="pb-display text-3xl sm:text-4xl">Generate your personalized longevity badge</h3>
          <p className="text-sm sm:text-base mt-4 leading-relaxed" style={{ color: "var(--grey)" }}>
            Sign in to use your account name and photo, with your badge details saved across devices. Or create without an account by entering your name and choosing a photo.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-3 mt-7">
            <Link href="/sign-up" target={isEmbedded ? "_blank" : undefined} rel={isEmbedded ? "noopener noreferrer" : undefined} className="pb-btn pb-btn-primary justify-center" data-testid="button-my-space-sign-up">Create an account <ArrowRight className="w-4 h-4" /></Link>
            <Link href="/sign-in" target={isEmbedded ? "_blank" : undefined} rel={isEmbedded ? "noopener noreferrer" : undefined} className="pb-btn pb-btn-ghost justify-center" data-testid="button-my-space-sign-in">Sign in</Link>
          </div>
          <button type="button" className="pb-btn pb-btn-ghost justify-center mx-auto mt-4" data-testid="button-my-space-manual" onClick={() => setManualMode(true)}>
            Create your poster manually <ArrowRight className="w-4 h-4" />
          </button>
        </section>
        <PlaybookAssetsLibrary />
      </>
    );
  }

  const identity = getPosterIdentity({
    isSignedIn: true, fullName: user.fullName, firstName: user.firstName,
    lastName: user.lastName, hasImage: user.hasImage, imageUrl: user.imageUrl,
  });
  return (
    <div className="space-y-8">
      <section className="pb-card max-w-xl mx-auto p-6 sm:p-10 text-center" data-testid="my-space-signed-in">
      <div className="flex justify-center mb-5"><UserButton /></div>
      <p className="pb-eyebrow mb-3" style={{ color: "var(--content-accent)" }}>Welcome to your space</p>
      <h3 className="pb-display text-3xl sm:text-4xl break-words" data-testid="user-name-display">{user.fullName || user.firstName || "Welcome"}</h3>
      {user.primaryEmailAddress && <p className="text-sm mt-3 break-words" style={{ color: "var(--grey)" }} data-testid="user-email-display">{user.primaryEmailAddress.emailAddress}</p>}
      <button type="button" onClick={() => signOut({ redirectUrl: basePath || "/" })} className="pb-btn pb-btn-ghost mx-auto mt-6" data-testid="button-sign-out">
        <LogOut className="w-4 h-4" /> Sign out
      </button>
      </section>
      <MyProjects key={`projects-${user.id}`} userId={user.id} />
      {identity && <PosterStudio key={user.id} identity={identity} />}
      <PlaybookAssetsLibrary />
    </div>
  );
}
