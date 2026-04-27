import { useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Home, Users, FolderOpen, Leaf } from "lucide-react";
import HomePage from "@/pages/HomePage";
import PeoplePage from "@/pages/PeoplePage";
import ProjectsPage from "@/pages/ProjectsPage";

const queryClient = new QueryClient();

const TABS = [
  { id: "home", label: "Home", icon: Home },
  { id: "people", label: "People", icon: Users },
  { id: "projects", label: "Projects", icon: FolderOpen },
];

function App() {
  const [activeTab, setActiveTab] = useState("home");

  return (
    <QueryClientProvider client={queryClient}>
      <div className="min-h-screen bg-background text-foreground">

        {/* Glass Navbar */}
        <div className="sticky top-0 z-50 w-full">
          <div className="glass-nav">
            <nav className="max-w-5xl mx-auto px-4 flex items-center justify-between h-14" aria-label="Main navigation">
              {/* Logo */}
              <button
                onClick={() => setActiveTab("home")}
                data-testid="button-logo"
                className="flex items-center gap-2.5 group"
              >
                <div
                  className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0"
                  style={{ background: "linear-gradient(135deg, hsl(142, 65%, 35%), hsl(160, 60%, 40%))" }}
                >
                  <Leaf className="w-3.5 h-3.5 text-white" />
                </div>
                <span
                  className="text-sm font-semibold hidden sm:block"
                  style={{ color: "hsl(140, 15%, 85%)" }}
                >
                  LEST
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
                      className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-medium transition-all duration-150"
                      style={{
                        background: isActive ? "rgba(52, 211, 100, 0.12)" : "transparent",
                        color: isActive ? "hsl(142, 65%, 60%)" : "hsl(145, 12%, 55%)",
                        border: isActive ? "1px solid rgba(52, 211, 100, 0.2)" : "1px solid transparent",
                      }}
                      aria-selected={isActive}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">{tab.label}</span>
                    </button>
                  );
                })}
              </div>
            </nav>
          </div>
        </div>

        {/* Main content */}
        <main>
          {activeTab === "home" && <HomePage onNavigate={setActiveTab} />}

          {activeTab !== "home" && (
            <div className="max-w-5xl mx-auto px-4 py-8">
              {/* Page header */}
              <div className="mb-8">
                <h2
                  className="text-2xl sm:text-3xl font-bold mb-2"
                  style={{ fontFamily: "'Space Grotesk', sans-serif", color: "hsl(140, 15%, 90%)" }}
                >
                  {activeTab === "people" ? "People" : "Projects"}
                </h2>
                <p className="text-sm" style={{ color: "hsl(145, 12%, 50%)" }}>
                  {activeTab === "people"
                    ? "Meet the steering committee and shapers driving the longevity economy."
                    : "Explore the projects shaping the future of longevity."}
                </p>
              </div>

              {activeTab === "people" && <PeoplePage />}
              {activeTab === "projects" && <ProjectsPage />}
            </div>
          )}
        </main>

        {/* Footer */}
        <footer
          className="mt-8 py-8 text-center text-xs border-t"
          style={{ borderColor: "hsl(145, 15%, 14%)", color: "hsl(145, 12%, 40%)" }}
        >
          <div className="flex items-center justify-center gap-2 mb-2">
            <div
              className="w-5 h-5 rounded-md flex items-center justify-center"
              style={{ background: "linear-gradient(135deg, hsl(142, 65%, 30%), hsl(160, 60%, 35%))" }}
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
    </QueryClientProvider>
  );
}

export default App;
