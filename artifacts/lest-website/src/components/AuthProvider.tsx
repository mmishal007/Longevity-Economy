import { useEffect, useMemo, useState, type ReactNode } from "react";
import { ClerkProvider } from "@clerk/react";
import { publishableKeyFromHost } from "@clerk/react/internal";
import { shadcn } from "@clerk/themes";
import { Router as WouterRouter, useLocation } from "wouter";

const clerkPubKey = publishableKeyFromHost(
  window.location.hostname,
  import.meta.env.VITE_CLERK_PUBLISHABLE_KEY,
);
const clerkProxyUrl = import.meta.env.VITE_CLERK_PROXY_URL;
export const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");

function stripBase(path: string): string {
  return basePath && path.startsWith(basePath)
    ? path.slice(basePath.length) || "/"
    : path;
}

function ClerkProviderWithRoutes({ children }: { children: ReactNode }) {
  const [, setLocation] = useLocation();
  const [dark, setDark] = useState(() => document.documentElement.classList.contains("dark"));

  useEffect(() => {
    const observer = new MutationObserver(() => setDark(document.documentElement.classList.contains("dark")));
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    return () => observer.disconnect();
  }, []);

  const appearance = useMemo(() => ({
    theme: shadcn,
    cssLayerName: "clerk",
    options: {
      logoPlacement: "inside" as const,
      logoLinkUrl: basePath || "/",
      logoImageUrl: `${window.location.origin}${basePath}/logo.svg`,
      socialButtonsVariant: "blockButton" as const,
      socialButtonsPlacement: "top" as const,
    },
    variables: {
      colorPrimary: dark ? "#73D6A3" : "#004A93",
      colorForeground: dark ? "#ECF3FC" : "#18263F",
      colorMutedForeground: dark ? "#B7C6D8" : "#54565B",
      colorDanger: dark ? "#FF9F9F" : "#9B2C2C",
      colorBackground: dark ? "#121F35" : "#FFFFFF",
      colorInput: dark ? "#18283F" : "#F4F8FB",
      colorInputForeground: dark ? "#ECF3FC" : "#18263F",
      colorNeutral: dark ? "#B3D7EA" : "#18263F",
      fontFamily: "'Archivo', 'Helvetica Neue', Helvetica, sans-serif",
      borderRadius: ".9rem",
    },
    elements: {
      rootBox: "w-full flex justify-center",
      cardBox: `${dark ? "bg-[#121F35]" : "bg-white"} rounded-2xl w-[440px] max-w-full overflow-hidden border border-[var(--surface-border)]`,
      card: "!shadow-none !border-0 !bg-transparent !rounded-none",
      footer: "!shadow-none !border-0 !bg-transparent !rounded-none",
      headerTitle: "text-[var(--content-strong)]",
      headerSubtitle: "text-[var(--grey)]",
      socialButtonsBlockButtonText: "text-[var(--content-strong)]",
      formFieldLabel: "text-[var(--content-strong)]",
      footerActionLink: "text-[var(--content-link)]",
      footerActionText: "text-[var(--grey)]",
      dividerText: "text-[var(--grey)]",
      identityPreviewEditButton: "text-[var(--content-link)]",
      formFieldSuccessText: "text-[var(--content-accent)]",
      alertText: "text-[var(--content-strong)]",
      logoBox: "justify-center",
      logoImage: "w-12 h-12",
      socialButtonsBlockButton: "border border-[var(--control-border)] bg-[var(--surface-control)]",
      formButtonPrimary: dark ? "bg-[#73D6A3] text-[#18263F]" : "bg-[#004A93] text-white",
      formFieldInput: "text-[var(--content-strong)] border-[var(--control-border)]",
      footerAction: "text-[var(--grey)]",
      dividerLine: "bg-[var(--control-border)]",
      alert: "border border-[var(--control-border)]",
      otpCodeFieldInput: "text-[var(--content-strong)]",
      formFieldRow: "gap-2",
      main: "gap-5",
    },
  }), [dark]);

  return (
    <ClerkProvider
      publishableKey={clerkPubKey}
      proxyUrl={clerkProxyUrl}
      appearance={appearance}
      signInUrl={`${basePath}/sign-in`}
      signUpUrl={`${basePath}/sign-up`}
      afterSignOutUrl={basePath || "/"}
      localization={{
        signIn: { start: { title: "Welcome back", subtitle: "Sign in to your Longevity Economy space" } },
        signUp: { start: { title: "Create your account", subtitle: "Join the Longevity Economy community" } },
      }}
      routerPush={(to) => setLocation(stripBase(to))}
      routerReplace={(to) => setLocation(stripBase(to), { replace: true })}
    >
      {children}
    </ClerkProvider>
  );
}

export default function AuthProvider({ children }: { children: ReactNode }) {
  return (
    <WouterRouter base={basePath}>
      <ClerkProviderWithRoutes>{children}</ClerkProviderWithRoutes>
    </WouterRouter>
  );
}
