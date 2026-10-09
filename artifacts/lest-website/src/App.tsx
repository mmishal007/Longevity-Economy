import { Fragment, useEffect, useRef, useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ArrowUpRight, Home, Users, FolderOpen, CircleUserRound, Gamepad2, Download } from "lucide-react";
import { Route, Switch, useLocation } from "wouter";
import { useUser } from "@clerk/react";
import { getListMyCommunityProjectsQueryKey } from "@workspace/api-client-react";
import HomePage from "@/pages/HomePage";
import PeoplePage from "@/pages/PeoplePage";
import ProjectsPage from "@/pages/ProjectsPage";
import AboutPage from "@/pages/AboutPage";
import MySpacePage, { SignInPage, SignUpPage } from "@/pages/MySpacePage";

const queryClient = new QueryClient();
const TABS = [
  { id: "home", label: "Home", icon: Home },
  { id: "people", label: "People", icon: Users },
  { id: "projects", label: "Projects", icon: FolderOpen },
  { id: "my-space", label: "My Space", icon: CircleUserRound },
];
const ROUTE_TABS = ["home", "people", "projects", "about", "my-space"] as const;
const LONGEVITY_GAME_URL = "https://life-in-2050-longevity-economy-game.vercel.app/";

function MySpaceIcon({ user, size = "desktop" }: { user: ReturnType<typeof useUser>["user"]; size?: "desktop" | "mobile" }) {
  const [imageFailed, setImageFailed] = useState(false);
  const dimension = size === "mobile" ? "h-5 w-5" : "h-4 w-4";
  if (user?.hasImage && user.imageUrl && !imageFailed) {
    return (
      <img
        src={user.imageUrl}
        alt=""
        aria-hidden="true"
        data-testid={`img-my-space-profile-${size}`}
        className={`${dimension} rounded-full object-cover`}
        onError={() => setImageFailed(true)}
      />
    );
  }
  const Icon = TABS.find((tab) => tab.id === "my-space")!.icon;
  return <Icon className={dimension} aria-hidden="true" />;
}

function App() {
  const [location, setLocation] = useLocation();
  const { isLoaded, user } = useUser();
  const previousUser = useRef<string | null | undefined>(undefined);
  useEffect(() => {
    if (!isLoaded) return;
    const userId = user?.id ?? null;
    if (previousUser.current !== undefined && previousUser.current !== userId) {
      void queryClient.cancelQueries({ queryKey: getListMyCommunityProjectsQueryKey() });
      queryClient.removeQueries({ queryKey: getListMyCommunityProjectsQueryKey() });
    }
    previousUser.current = userId;
  }, [isLoaded, user?.id]);
  const activeTab = location.startsWith("/sign-in") || location.startsWith("/sign-up")
    ? "my-space"
    : ROUTE_TABS.find((tab) => location === `/${tab}`)?.toString() || "home";
  const [peopleTab, setPeopleTab] = useState<"steering" | "shapers">("shapers");
  const isInnerPage = activeTab !== "home";
  const go = (t: string) => {
    const tab = t === "shapers" ? "people" : t;
    setLocation(tab === "home" ? "/" : `/${tab}`);
    setPeopleTab(t === "steering" ? "steering" : "shapers");
    window.scrollTo({ top: 0 });
  };
  const TITLES: Record<string, [string, string]> = {
    people: ["People", "Meet the global team shaping a more inclusive longevity economy."],
    projects: ["Projects", "Explore the projects shaping the future of longevity."],
    about: ["About", "Turning longer lives into opportunity for all generations."],
    "my-space": ["My Space", "Your place in the Longevity Economy community."],
  };
  return (
    <QueryClientProvider client={queryClient}>
      <div className="relative min-h-[100dvh] flex flex-col">
        <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:z-[200] focus:p-3 focus:bg-white">Skip to content</a>
        <header className="pb-site-nav hidden sm:block sticky top-0 z-50 w-full">
          <nav className="max-w-5xl mx-auto px-4 flex items-center justify-between h-16" aria-label="Main navigation">
            <button onClick={() => go("home")} data-testid="button-logo" className="flex items-center gap-2.5">
              <img
                src={`${import.meta.env.BASE_URL}longevity-economy-lockup.png`}
                alt="Longevity Economy"
                className="h-10 w-auto max-w-[11rem] object-contain"
              />
            </button>
            <div className="flex items-center gap-1">
              {TABS.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <Fragment key={tab.id}>
                    {tab.id === "my-space" && (
                      <a
                        href={LONGEVITY_GAME_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="Game: open Life in 2050 in a new tab"
                        data-testid="link-tab-game"
                        className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-bold transition-colors"
                        style={{ color: "var(--nav-muted)" }}
                      >
                        <Gamepad2 className="w-4 h-4" aria-hidden="true" />
                        <span>Game</span>
                        <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </a>
                    )}
                    <button
                      onClick={() => go(tab.id)}
                      data-testid={`button-tab-${tab.id}`}
                      aria-current={isActive ? "page" : undefined}
                      className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-bold transition-colors"
                      style={{ background: isActive ? "var(--nav-active-background)" : "transparent", color: isActive ? "var(--nav-active-text)" : "var(--nav-muted)" }}
                    >
                      {tab.id === "my-space" ? <MySpaceIcon user={user} /> : <Icon className="w-4 h-4" aria-hidden="true" />}
                      <span>{tab.label}</span>
                    </button>
                  </Fragment>
                );
              })}
            </div>
          </nav>
        </header>

        <main id="main" className="flex-1 pb-24 sm:pb-0">
          {activeTab === "home" && <HomePage onNavigate={go} />}
          {isInnerPage && (
            <div key={activeTab} className="animate-fade-in">
              <div className={`pb-page-hero${activeTab === "people" ? " pb-people-page-header" : ""}`}>
                <div className={`max-w-5xl mx-auto px-4 pt-10 pb-12 sm:pt-16 sm:pb-16${activeTab === "my-space" ? " pb-my-space-hero-content" : ""}`}>
                  {activeTab === "my-space" && (
                    <a href="#playbook-library" data-testid="link-my-space-playbook-library" className="pb-my-space-library-link">
                      <Download className="w-4 h-4" aria-hidden="true" />
                      Browse playbook assets
                    </a>
                  )}
                  <p className="pb-eyebrow mb-3" style={{ color: "var(--le-wef-navy)" }}>Longevity Economy Playbook</p>
                  <h2 className="pb-display text-5xl sm:text-7xl mb-4" style={{ color: "var(--le-ink)" }}>{TITLES[activeTab][0]}</h2>
                  <p className="text-base sm:text-lg max-w-xl" style={{ color: "var(--le-graphite)" }}>{TITLES[activeTab][1]}</p>
                </div>
              </div>
              <div className="max-w-5xl mx-auto px-4 py-8 sm:py-12">
                {activeTab === "people" && <PeoplePage key={peopleTab} initialTab={peopleTab} />}
                {activeTab === "projects" && <ProjectsPage />}
                {activeTab === "about" && <AboutPage />}
                {activeTab === "my-space" && (
                  <Switch>
                    <Route path="/sign-in/*?" component={SignInPage} />
                    <Route path="/sign-up/*?" component={SignUpPage} />
                    <Route component={MySpacePage} />
                  </Switch>
                )}
              </div>
            </div>
          )}
        </main>

        <footer className="pb-site-footer hidden sm:block">
          <div className="max-w-5xl mx-auto px-4 py-10 flex items-end justify-between gap-6">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <img
                  src={`${import.meta.env.BASE_URL}longevity-economy-lockup.png`}
                  alt="Longevity Economy"
                  className="h-10 w-auto max-w-[11rem] object-contain"
                />
              </div>
              <p className="text-xs font-semibold" style={{ color: "var(--le-graphite)" }}>Global Shapers Taskforce</p>
              <p className="text-sm">Shaping the future of longevity together</p>
            </div>
            <p className="text-xs">&copy; {new Date().getFullYear()} Longevity Economy Shapers Taskforce</p>
          </div>
        </footer>
      </div>

      <nav
        className="pb-site-nav sm:hidden fixed bottom-0 left-0 right-0 z-[100]"
        aria-label="Mobile navigation"
        style={{ borderTop: "1px solid var(--nav-border)" }}
      >
        <div className="flex items-center justify-around px-2 py-2" style={{ paddingBottom: "max(.75rem, env(safe-area-inset-bottom))" }}>
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <Fragment key={tab.id}>
                {tab.id === "my-space" && (
                  <a
                    href={LONGEVITY_GAME_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Game: open Life in 2050 in a new tab"
                    data-testid="link-tab-mobile-game"
                    className="flex flex-1 min-w-0 flex-col items-center gap-1 px-1 py-1.5 rounded-xl transition-colors"
                    style={{ color: "var(--nav-muted)" }}
                  >
                    <Gamepad2 className="w-5 h-5" aria-hidden="true" />
                    <span className="text-[.65rem] font-bold">Game</span>
                  </a>
                )}
                <button
                  onClick={() => go(tab.id)}
                  data-testid={`button-tab-mobile-${tab.id}`}
                  aria-current={isActive ? "page" : undefined}
                  className="flex flex-1 min-w-0 flex-col items-center gap-1 px-1 py-1.5 rounded-xl transition-colors"
                  style={{ background: isActive ? "var(--nav-active-background)" : "transparent", color: isActive ? "var(--nav-active-text)" : "var(--nav-muted)" }}
                >
                  {tab.id === "my-space" ? <MySpaceIcon user={user} size="mobile" /> : <Icon className="w-5 h-5" aria-hidden="true" />}
                  <span className="text-[.65rem] font-bold">{tab.label}</span>
                </button>
              </Fragment>
            );
          })}
        </div>
      </nav>
    </QueryClientProvider>
  );
}

export default App;
