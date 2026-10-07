import { useEffect, useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Home, Users, FolderOpen, Leaf, Info } from "lucide-react";
import ThemeToggle from "@/components/ThemeToggle";
import HomePage from "@/pages/HomePage";
import PeoplePage from "@/pages/PeoplePage";
import ProjectsPage from "@/pages/ProjectsPage";
import AboutPage from "@/pages/AboutPage";

const queryClient = new QueryClient();
const THEME_PREFERENCE_KEY = "lest-color-mode-choice";

const TABS = [
  { id: "home", label: "Home", icon: Home },
  { id: "people", label: "People", icon: Users },
  { id: "projects", label: "Projects", icon: FolderOpen },
  { id: "about", label: "About", icon: Info },
];

function App() {
  const [activeTab, setActiveTab] = useState("home");
  const [peopleTab, setPeopleTab] = useState<"steering" | "shapers">("steering");
  const [isDarkMode, setIsDarkMode] = useState(
    () => document.documentElement.classList.contains("dark"),
  );
  const isInnerPage = activeTab !== "home";
  const go = (t: string) => {
    setActiveTab(t === "shapers" ? "people" : t);
    setPeopleTab(t === "shapers" ? "shapers" : "steering");
    window.scrollTo({ top: 0 });
  };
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
    people: ["People", "Meet the steering committee and shapers driving the longevity economy."],
    projects: ["Projects", "Explore the projects shaping the future of longevity."],
    about: ["About", "What counts as a Longevity Economy project, and how to build one."],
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
                <div className="max-w-5xl mx-auto px-4 pt-10 pb-12 sm:pt-16 sm:pb-16">
                  <p className="pb-eyebrow mb-3" style={{ color: "var(--bright-green)" }}>Longevity Economy Playbook</p>
                  <h2 className="pb-display text-5xl sm:text-7xl mb-4" style={{ color: "var(--linen)" }}>{TITLES[activeTab][0]}</h2>
                  <p className="text-base sm:text-lg max-w-xl" style={{ color: "var(--horizon)" }}>{TITLES[activeTab][1]}</p>
                </div>
              </div>
              <div className="max-w-5xl mx-auto px-4 py-8 sm:py-12">
                {activeTab === "people" && <PeoplePage key={peopleTab} initialTab={peopleTab} />}
                {activeTab === "projects" && <ProjectsPage />}
                {activeTab === "about" && <AboutPage />}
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
        <div className="flex items-center justify-around px-2 py-2 pb-3">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => go(tab.id)}
                data-testid={`button-tab-mobile-${tab.id}`}
                aria-current={isActive ? "page" : undefined}
                className="flex flex-col items-center gap-1 px-4 py-1.5 rounded-xl transition-colors"
                style={{ background: isActive ? "var(--nav-active-background)" : "transparent", color: isActive ? "var(--nav-active-text)" : "var(--nav-muted)", minWidth: 68 }}
              >
                <Icon className="w-5 h-5" />
                <span className="text-xs font-bold">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </QueryClientProvider>
  );
}

export default App;
