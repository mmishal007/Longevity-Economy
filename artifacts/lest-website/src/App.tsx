import { useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Home, Users, FolderOpen, Leaf, Info } from "lucide-react";
import HomePage from "@/pages/HomePage";
import PeoplePage from "@/pages/PeoplePage";
import ProjectsPage from "@/pages/ProjectsPage";
import AboutPage from "@/pages/AboutPage";

const queryClient = new QueryClient();

const TABS = [
  { id: "home", label: "Home", icon: Home },
  { id: "people", label: "People", icon: Users },
  { id: "projects", label: "Projects", icon: FolderOpen },
  { id: "about", label: "About", icon: Info },
];

const VIDEO_URL =
  "https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260315_073750_51473149-4350-4920-ae24-c8214286f323.mp4";

function App() {
  const [activeTab, setActiveTab] = useState("home");
  const isInnerPage = activeTab !== "home";

  return (
    <QueryClientProvider client={queryClient}>
      {/* ── Video background ───────────────────────────────────── */}
      <video
        autoPlay
        loop
        muted
        playsInline
        style={{
          position: "fixed",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
          zIndex: 0,
        }}
      >
        <source src={VIDEO_URL} type="video/mp4" />
      </video>

      {/* ── Dark overlay (always) ─────────────────────────────── */}
      <div
        style={{
          position: "fixed",
          inset: 0,
          background: "rgba(0, 0, 0, 0.45)",
          zIndex: 5,
          pointerEvents: "none",
        }}
      />

      {/* ── Dark gradient overlay for People / Projects ────────── */}
      {isInnerPage && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background:
              "linear-gradient(160deg, hsl(150,22%,4%) 0%, hsl(148,18%,7%) 50%, hsl(155,15%,5%) 100%)",
            zIndex: 6,
            pointerEvents: "none",
          }}
        />
      )}

      {/* ── App shell ─────────────────────────────────────────── */}
      <div
        className="relative min-h-screen text-foreground animate-fade-in"
        style={{ zIndex: 10 }}
      >
        {/* ── Desktop top navbar (hidden on mobile) ────────────── */}
        <div className="hidden sm:block sticky top-0 z-50 w-full">
          <div className="liquid-glass" style={{ borderRadius: 0 }}>
            <nav
              className="max-w-5xl mx-auto px-4 flex items-center justify-between h-14"
              aria-label="Main navigation"
            >
              {/* Logo */}
              <button
                onClick={() => setActiveTab("home")}
                data-testid="button-logo"
                className="flex items-center gap-2.5 interactive"
              >
                <div
                  className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0"
                  style={{
                    background:
                      "linear-gradient(135deg, hsl(142, 65%, 35%), hsl(160, 60%, 40%))",
                  }}
                >
                  <Leaf className="w-3.5 h-3.5 text-white" />
                </div>
                <span
                  className="text-sm font-semibold"
                  style={{ color: "hsl(140, 15%, 85%)" }}
                >
                  Longevity Economy
                </span>
              </button>

              {/* Nav links */}
              <div className="flex items-center gap-1">
                {TABS.map((tab) => {
                  const Icon = tab.icon;
                  const isActive = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      data-testid={`button-tab-${tab.id}`}
                      className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-medium interactive"
                      style={{
                        background: isActive
                          ? "rgba(52, 211, 100, 0.15)"
                          : "transparent",
                        color: isActive
                          ? "hsl(142, 65%, 60%)"
                          : "hsl(145, 12%, 55%)",
                        boxShadow: isActive
                          ? "inset 0 1px 1px rgba(255,255,255,0.08)"
                          : "none",
                        transition:
                          "background 0.15s ease, color 0.15s ease, transform 0.2s ease",
                      }}
                      aria-selected={isActive}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>
            </nav>
          </div>
        </div>

        {/* ── Main content ──────────────────────────────────────── */}
        {/* pb-24 on mobile leaves room for the bottom nav bar */}
        <main className="pb-24 sm:pb-0">
          {activeTab === "home" && <HomePage onNavigate={setActiveTab} />}

          {isInnerPage && (
            <div className="max-w-5xl mx-auto px-4 py-8 sm:py-10">
              {/* Page header — centered */}
              <div className="text-center mb-8">
                <h2
                  className="text-2xl sm:text-3xl font-bold mb-2"
                  style={{
                    fontFamily: "'Space Grotesk', sans-serif",
                    color: "hsl(140, 15%, 90%)",
                  }}
                >
                  {activeTab === "people" ? "People" : activeTab === "projects" ? "Projects" : "About"}
                </h2>
                <p className="text-sm" style={{ color: "hsl(145, 12%, 50%)" }}>
                  {activeTab === "people"
                    ? "Meet the steering committee and shapers driving the longevity economy."
                    : activeTab === "projects"
                    ? "Explore the projects shaping the future of longevity."
                    : "What counts as a Longevity Economy project, and how to build one."}
                </p>
              </div>

              {activeTab === "people" && <PeoplePage />}
              {activeTab === "projects" && <ProjectsPage />}
              {activeTab === "about" && <AboutPage />}
            </div>
          )}
        </main>

        {/* ── Footer (desktop only) ─────────────────────────────── */}
        <footer
          className="hidden sm:block mt-8 py-8 text-center text-xs border-t"
          style={{
            borderColor: "rgba(100, 200, 120, 0.1)",
            color: "hsl(145, 12%, 40%)",
          }}
        >
          <div className="flex items-center justify-center gap-2 mb-2">
            <div
              className="w-5 h-5 rounded-md flex items-center justify-center"
              style={{
                background:
                  "linear-gradient(135deg, hsl(142, 65%, 30%), hsl(160, 60%, 35%))",
              }}
            >
              <Leaf className="w-2.5 h-2.5 text-white" />
            </div>
            <span style={{ color: "hsl(145, 12%, 45%)" }}>
              &copy; {new Date().getFullYear()} Longevity Economy Shapers Taskforce
            </span>
          </div>
          <p style={{ color: "hsl(145, 10%, 30%)" }}>
            Shaping the future of longevity together
          </p>
        </footer>

      </div>

      {/* ── Mobile bottom nav — outside animated container so position:fixed works ── */}
      <nav
        className="sm:hidden"
        aria-label="Mobile navigation"
        style={{
          position: "fixed",
          bottom: 0,
          left: 0,
          right: 0,
          zIndex: 100,
          background: "rgba(6, 14, 9, 0.82)",
          backdropFilter: "blur(24px)",
          WebkitBackdropFilter: "blur(24px)",
          borderTop: "1px solid rgba(100, 200, 120, 0.12)",
          boxShadow: "0 -4px 24px rgba(0,0,0,0.35)",
        }}
      >
        <div className="flex items-center justify-around px-2 py-2 pb-3">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                data-testid={`button-tab-mobile-${tab.id}`}
                className="flex flex-col items-center gap-1 px-5 py-1.5 rounded-2xl interactive"
                style={{
                  background: isActive ? "rgba(52, 211, 100, 0.12)" : "transparent",
                  color: isActive ? "hsl(142, 65%, 60%)" : "hsl(145, 12%, 48%)",
                  minWidth: "64px",
                }}
                aria-selected={isActive}
              >
                <Icon className="w-5 h-5" />
                <span className="text-xs font-medium">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </QueryClientProvider>
  );
}

export default App;
