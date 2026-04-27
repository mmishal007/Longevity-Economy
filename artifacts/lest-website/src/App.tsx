import { useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Users, FolderOpen } from "lucide-react";
import Header from "@/components/Header";
import PeoplePage from "@/pages/PeoplePage";
import ProjectsPage from "@/pages/ProjectsPage";

const queryClient = new QueryClient();

const TABS = [
  { id: "people", label: "People", icon: Users },
  { id: "projects", label: "Projects", icon: FolderOpen },
];

function App() {
  const [activeTab, setActiveTab] = useState("people");

  return (
    <QueryClientProvider client={queryClient}>
      <div className="min-h-screen" style={{ background: "hsl(138, 30%, 97%)" }}>
        <Header />

        <div
          className="sticky top-0 z-10 w-full border-b border-green-100"
          style={{ background: "rgba(255,255,255,0.92)", backdropFilter: "blur(12px)" }}
        >
          <nav className="max-w-5xl mx-auto px-4" aria-label="Main navigation">
            <div className="flex gap-1">
              {TABS.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    data-testid={`button-tab-${tab.id}`}
                    className={`flex items-center gap-2 px-4 py-3.5 text-sm font-medium border-b-2 transition-all duration-150 ${
                      isActive
                        ? "border-green-600 text-green-700"
                        : "border-transparent text-gray-500 hover:text-green-600 hover:border-green-300"
                    }`}
                    aria-selected={isActive}
                  >
                    <Icon className="w-4 h-4" />
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </nav>
        </div>

        <main className="max-w-5xl mx-auto px-4 py-8">
          {activeTab === "people" && <PeoplePage />}
          {activeTab === "projects" && <ProjectsPage />}
        </main>

        <footer
          className="mt-16 py-8 text-center text-sm border-t border-green-100"
          style={{ color: "hsl(142, 30%, 50%)" }}
        >
          <p>
            &copy; {new Date().getFullYear()} Longevity Economy Shapers Taskforce
          </p>
          <p className="mt-1 text-xs" style={{ color: "hsl(142, 20%, 60%)" }}>
            Shaping the future of longevity together
          </p>
        </footer>
      </div>
    </QueryClientProvider>
  );
}

export default App;
