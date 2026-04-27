import { useState } from "react";
import { Search, FolderOpen } from "lucide-react";
import { useGoogleSheetData, PROJECTS_GID } from "@/hooks/useGoogleSheetData";
import ProjectCard from "@/components/ProjectCard";
import LoadingState from "@/components/LoadingState";
import ErrorState from "@/components/ErrorState";

function EmptySheet() {
  return (
    <div className="flex flex-col items-center justify-center py-20 gap-4">
      <div
        className="rounded-full p-5"
        style={{
          background: "rgba(52, 211, 100, 0.07)",
          border: "1px solid rgba(52, 211, 100, 0.15)",
        }}
      >
        <FolderOpen className="w-9 h-9" style={{ color: "hsl(142, 55%, 45%)" }} />
      </div>
      <div className="text-center max-w-sm">
        <p className="font-semibold text-base mb-2" style={{ color: "hsl(140, 15%, 80%)" }}>
          Projects coming soon
        </p>
        <p className="text-sm leading-relaxed" style={{ color: "hsl(145, 10%, 45%)" }}>
          Project information will appear here once the Projects sheet is added to the Google Spreadsheet.
        </p>
      </div>
    </div>
  );
}

export default function ProjectsPage() {
  const [activeStatus, setActiveStatus] = useState("all");
  const [search, setSearch] = useState("");
  const { data, loading, error, available } = useGoogleSheetData(PROJECTS_GID);

  if (!loading && !available) {
    return <EmptySheet />;
  }

  const allProjects = data
    .filter((row) => {
      const title = row["project name"] || row["title"] || row["project"] || row["name"] || "";
      return title.trim().length > 0;
    })
    .map((row) => ({
      title: row["project name"] || row["title"] || row["project"] || row["name"] || "",
      description: row["description"] || row["summary"] || row["details"] || "",
      status: row["status"] || row["stage"] || "",
      lead: row["shaper hub"] || row["lead"] || row["lead person"] || row["owner"] || row["contact"] || "",
      category: row["category"] || row["type"] || row["theme"] || "",
      link: row["link"] || row["url"] || row["website"] || "",
    }));

  const uniqueStatuses = Array.from(
    new Set(allProjects.map((p) => p.status).filter(Boolean))
  ).sort();

  const statusTabs = [
    { id: "all", label: "All" },
    ...uniqueStatuses.map((s) => ({ id: s.toLowerCase(), label: s })),
  ];

  const tabCounts = statusTabs.reduce<Record<string, number>>((acc, tab) => {
    acc[tab.id] =
      tab.id === "all"
        ? allProjects.length
        : allProjects.filter((p) => p.status.toLowerCase() === tab.id).length;
    return acc;
  }, {});

  const filtered = allProjects.filter((project) => {
    if (activeStatus !== "all" && project.status.toLowerCase() !== activeStatus) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        project.title.toLowerCase().includes(q) ||
        project.description.toLowerCase().includes(q) ||
        project.status.toLowerCase().includes(q) ||
        project.lead.toLowerCase().includes(q) ||
        project.category.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Controls — centered */}
      <div className="flex flex-col items-center gap-3">
        {/* Status sub-tabs */}
        {!loading && statusTabs.length > 1 && (
          <div
            className="inline-flex rounded-xl p-1 gap-1 flex-wrap justify-center"
            style={{ background: "rgba(52, 211, 100, 0.06)", border: "1px solid rgba(52, 211, 100, 0.1)" }}
            data-testid="tabs-projects-status"
          >
            {statusTabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => { setActiveStatus(tab.id); setSearch(""); }}
                data-testid={`button-status-${tab.id}`}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold transition-all duration-150 whitespace-nowrap"
                style={{
                  background: activeStatus === tab.id ? "rgba(52, 211, 100, 0.15)" : "transparent",
                  color: activeStatus === tab.id ? "hsl(142, 65%, 60%)" : "hsl(145, 12%, 48%)",
                  border: activeStatus === tab.id ? "1px solid rgba(52, 211, 100, 0.2)" : "1px solid transparent",
                }}
              >
                {tab.label}
                {tabCounts[tab.id] > 0 && (
                  <span
                    className="inline-flex items-center justify-center rounded-full text-xs min-w-[18px] h-[18px] px-1 font-bold"
                    style={{
                      background: activeStatus === tab.id ? "rgba(52,211,100,0.25)" : "rgba(52,211,100,0.08)",
                      color: activeStatus === tab.id ? "hsl(142,65%,62%)" : "hsl(142,40%,48%)",
                    }}
                  >
                    {tabCounts[tab.id]}
                  </span>
                )}
              </button>
            ))}
          </div>
        )}

        {/* Search */}
        <div className="relative w-full sm:w-64">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5" style={{ color: "hsl(142, 50%, 40%)" }} />
          <input
            type="search"
            placeholder="Search projects..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            data-testid="input-search-projects"
            className="w-full pl-9 pr-4 py-2 rounded-xl text-sm focus:outline-none placeholder:text-sm"
            style={{
              background: "rgba(52, 211, 100, 0.05)",
              border: "1px solid rgba(52, 211, 100, 0.12)",
              color: "hsl(140, 15%, 85%)",
            }}
          />
        </div>
      </div>

      {loading && <LoadingState message="Loading projects..." />}
      {error && !loading && <ErrorState message={error} />}

      {!loading && !error && available && (
        <>
          {filtered.length === 0 ? (
            <div className="text-center py-16">
              <p className="text-sm font-medium" style={{ color: "hsl(142, 40%, 45%)" }}>
                {search ? "No projects match your search." : "No projects found."}
              </p>
              {(search || activeStatus !== "all") && (
                <button
                  onClick={() => { setSearch(""); setActiveStatus("all"); }}
                  className="mt-2 text-xs underline underline-offset-2"
                  style={{ color: "hsl(142, 50%, 45%)" }}
                  data-testid="button-clear-search"
                >
                  Clear filters
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filtered.map((project, i) => (
                <ProjectCard key={`${project.title}-${i}`} {...project} />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
