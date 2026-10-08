import { useMemo, type ReactNode } from "react";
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
  const appearance = useMemo(() => ({
    theme: shadcn,
    cssLayerName: "clerk",
    options: {
      logoPlacement: "inside" as const,
      logoLinkUrl: basePath || "/",
      logoImageUrl: `${window.location.origin}${basePath}/longevity-economy-lockup.png`,
      socialButtonsVariant: "blockButton" as const,
      socialButtonsPlacement: "top" as const,
    },
    variables: {
      colorPrimary: "#004A93",
      colorForeground: "#111111",
      colorMutedForeground: "#45464C",
      colorDanger: "#9B2C2C",
      colorBackground: "#FFFFFF",
      colorInput: "#FFFFFF",
      colorInputForeground: "#111111",
      colorNeutral: "#004A93",
      fontFamily: "'Inter', 'Helvetica Neue', Helvetica, sans-serif",
      borderRadius: ".9rem",
    },
    elements: {
      rootBox: "w-full flex justify-center",
      cardBox: "bg-white rounded-2xl w-[440px] max-w-full overflow-hidden !shadow-none !border-0",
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
      logoImage: "h-auto max-h-12 w-auto max-w-48 object-contain",
      socialButtonsBlockButton: "border border-[var(--control-border)] bg-[var(--surface-control)]",
      formButtonPrimary: "!bg-[#4A90FF] !text-[#111111] !shadow-none rounded-full",
      formFieldInput: "text-[var(--content-strong)] border-[var(--control-border)]",
      footerAction: "text-[var(--grey)]",
      dividerLine: "bg-[var(--control-border)]",
      alert: "border border-[var(--control-border)]",
      otpCodeFieldInput: "text-[var(--content-strong)]",
      formFieldRow: "gap-2",
      main: "gap-5",
    },
  }), []);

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
