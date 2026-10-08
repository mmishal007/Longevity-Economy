import { useEffect, useRef, useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Home, Users, FolderOpen, Leaf, Info, CircleUserRound } from "lucide-react";
import { Route, Switch, useLocation } from "wouter";
import { useUser } from "@clerk/react";
import ThemeToggle from "@/components/ThemeToggle";
import HomePage from "@/pages/HomePage";
import PeoplePage from "@/pages/PeoplePage";
import ProjectsPage from "@/pages/ProjectsPage";
import AboutPage from "@/pages/AboutPage";
import MySpacePage, { SignInPage, SignUpPage } from "@/pages/MySpacePage";

const queryClient = new QueryClient();
const THEME_PREFERENCE_KEY = "lest-color-mode-choice";

const TABS = [
  { id: "home", label: "Home", icon: Home },
  { id: "people", label: "People", icon: Users },
  { id: "projects", label: "Projects", icon: FolderOpen },
  { id: "about", label: "About", icon: Info },
  { id: "my-space", label: "My Space", icon: CircleUserRound },
];

function App() {
  const [location, setLocation] = useLocation();
  const { isLoaded, isSignedIn } = useUser();
  const initialLocation = useRef(location);
  const hasExplicitlyNavigated = useRef(false);
  const initialHomeRedirectHandled = useRef(false);
  const activeTab = location.startsWith("/sign-in") || location.startsWith("/sign-up")
    ? "my-space"
    : TABS.find((tab) => location === `/${tab.id}`)?.id || "home";
  const [peopleTab, setPeopleTab] = useState<"steering" | "shapers">("shapers");
  const [isDarkMode, setIsDarkMode] = useState(
    () => document.documentElement.classList.contains("dark"),
  );
  const isInnerPage = activeTab !== "home";
  const go = (t: string) => {
    hasExplicitlyNavigated.current = true;
    const tab = t === "shapers" ? "people" : t;
    setLocation(tab === "home" ? "/" : `/${tab}`);
    setPeopleTab(t === "steering" ? "steering" : "shapers");
    window.scrollTo({ top: 0 });
  };
  useEffect(() => {
    if (!isLoaded || initialHomeRedirectHandled.current) return;
    initialHomeRedirectHandled.current = true;
    if (initialLocation.current === "/" && location === "/" && isSignedIn && !hasExplicitlyNavigated.current) {
      setLocation("/my-space", { replace: true });
    }
  }, [isLoaded, isSignedIn, location, setLocation]);
  const toggleTheme = () => setIsDarkMode((dark) => {
    const nextMode = !dark;
    try {
      localStorage.setItem(THEME_PREFERENCE_KEY, nextMode ? "dark" : "light");
    } catch {
      // Theme switching still works when browser storage is unavailable.
    }
    return nextMode;
  });

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("dark", isDarkMode);
    root.style.colorScheme = isDarkMode ? "dark" : "light";
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", isDarkMode ? "#0B1425" : "#FFFFFF");
  }, [isDarkMode]);
  const TITLES: Record<string, [string, string]> = {
    people: ["People", "Meet the global team shaping a more inclusive longevity economy."],
    projects: ["Projects", "Explore the projects shaping the future of longevity."],
    about: ["About", "Turning longer lives into opportunity for all generations."],
    "my-space": ["My Space", "Your place in the Longevity Economy community."],
  };
  return (
    <QueryClientProvider client={queryClient}>
      <div
        className="sm:hidden fixed z-[110]"
        style={{ top: "max(.5rem, env(safe-area-inset-top))", right: "max(.75rem, env(safe-area-inset-right))" }}
      >
        <ThemeToggle isDark={isDarkMode} onToggle={toggleTheme} testId="button-theme-toggle-mobile" />
      </div>
      <div className="relative min-h-[100dvh] flex flex-col">
        <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:z-[200] focus:p-3 focus:bg-white">Skip to content</a>
        <header className="pb-gradient-nav hidden sm:block sticky top-0 z-50 w-full">
          <nav className="max-w-5xl mx-auto px-4 flex items-center justify-between h-16" aria-label="Main navigation">
            <button onClick={() => go("home")} data-testid="button-logo" className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: "var(--vitality)" }}>
                <Leaf className="w-4 h-4" style={{ color: "var(--deep-green)" }} />
              </span>
              <span className="hidden md:inline text-base font-extrabold" style={{ color: "var(--nav-text)", letterSpacing: "-0.02em" }}>Longevity Economy</span>
            </button>
            <div className="flex items-center gap-1">
              {TABS.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => go(tab.id)}
                    data-testid={`button-tab-${tab.id}`}
                    aria-current={isActive ? "page" : undefined}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-bold transition-colors"
                    style={{ background: isActive ? "var(--nav-active-background)" : "transparent", color: isActive ? "var(--nav-active-text)" : "var(--nav-muted)" }}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
              <ThemeToggle isDark={isDarkMode} onToggle={toggleTheme} testId="button-theme-toggle-desktop" />
            </div>
          </nav>
        </header>

        <main id="main" className="flex-1 pb-24 sm:pb-0">
          {activeTab === "home" && <HomePage onNavigate={go} />}
          {isInnerPage && (
            <div key={activeTab} className="animate-fade-in">
              <div className={`pb-gradient-hero${activeTab === "people" ? " pb-people-page-header" : ""}`}>
                <div className={`max-w-5xl mx-auto px-4 pt-10 pb-12 sm:pt-16 sm:pb-16${activeTab === "my-space" ? " pb-my-space-hero-content" : ""}`}>
                  <p className="pb-eyebrow mb-3" style={{ color: "var(--bright-green)" }}>Longevity Economy Playbook</p>
                  <h2 className="pb-display text-5xl sm:text-7xl mb-4" style={{ color: "var(--linen)" }}>{TITLES[activeTab][0]}</h2>
                  <p className="text-base sm:text-lg max-w-xl" style={{ color: "var(--horizon)" }}>{TITLES[activeTab][1]}</p>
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

        <footer className="hidden sm:block" style={{ background: "var(--gradient-blue)", color: "var(--horizon)" }}>
          <div className="max-w-5xl mx-auto px-4 py-10 flex items-end justify-between gap-6">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Leaf className="w-4 h-4" style={{ color: "var(--bright-green)" }} />
                <span className="font-extrabold" style={{ color: "var(--linen)" }}>Longevity Economy Shapers Taskforce</span>
              </div>
              <p className="text-sm">Shaping the future of longevity together</p>
            </div>
            <p className="text-xs">&copy; {new Date().getFullYear()} Longevity Economy Shapers Taskforce</p>
          </div>
        </footer>
      </div>

      <nav
        className="pb-gradient-nav sm:hidden fixed bottom-0 left-0 right-0 z-[100]"
        aria-label="Mobile navigation"
        style={{ borderTop: "1px solid var(--nav-border)" }}
      >
        <div className="flex items-center justify-around px-2 py-2" style={{ paddingBottom: "max(.75rem, env(safe-area-inset-bottom))" }}>
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => go(tab.id)}
                data-testid={`button-tab-mobile-${tab.id}`}
                aria-current={isActive ? "page" : undefined}
                className="flex flex-1 min-w-0 flex-col items-center gap-1 px-1 py-1.5 rounded-xl transition-colors"
                style={{ background: isActive ? "var(--nav-active-background)" : "transparent", color: isActive ? "var(--nav-active-text)" : "var(--nav-muted)" }}
              >
                <Icon className="w-5 h-5" />
                <span className="text-[.65rem] font-bold">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </QueryClientProvider>
  );
}

export default App;
