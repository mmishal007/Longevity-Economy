import { useState } from "react";
import { Search, FolderOpen } from "lucide-react";
import { useGoogleSheetData, PROJECTS_GID } from "@/hooks/useGoogleSheetData";
import ProjectCard from "@/components/ProjectCard";
import LoadingState from "@/components/LoadingState";
import ErrorState from "@/components/ErrorState";

function EmptySheet() {
  return (
    <div className="pb-card flex flex-col items-center justify-center py-16 px-6 gap-4 text-center">
      <div className="rounded-xl p-4" style={{ background: "var(--horizon)" }}>
        <FolderOpen className="w-8 h-8" style={{ color: "var(--content-link)" }} />
      </div>
      <div className="max-w-sm">
        <p className="font-extrabold text-xl mb-2">Projects coming soon</p>
        <p className="text-sm leading-relaxed" style={{ color: "var(--grey)" }}>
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
      id: row["project id"] || "",
      title: row["project name"] || row["title"] || row["project"] || row["name"] || "",
      description: row["what it does"] || row["description"] || row["summary"] || row["details"] || "",
      impact: row["headline impact"] || row["impact"] || row["results"] || "",
      status: row["status"] || row["stage"] || "",
      lead: row["hub location"] || row["shaper hub"] || row["lead"] || row["lead person"] || row["owner"] || row["contact"] || "",
      category: row["principles"] || row["category"] || row["type"] || row["theme"] || "",
      link: row["link"] || row["url"] || row["website"] || "",
    }));

  const uniqueStatuses = Array.from(
    new Set(allProjects.map((p) => p.status).filter(Boolean))
  ).sort();

  const statusTabs = uniqueStatuses.map((s) => ({ id: s.toLowerCase(), label: s }));

  const tabCounts = statusTabs.reduce<Record<string, number>>((acc, tab) => {
    acc[tab.id] = allProjects.filter((p) => p.status.toLowerCase() === tab.id).length;
    return acc;
  }, {});

  const filtered = allProjects.filter((project) => {
    if (activeStatus !== "all" && project.status.toLowerCase() !== activeStatus) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        project.title.toLowerCase().includes(q) ||
        project.description.toLowerCase().includes(q) ||
        project.impact.toLowerCase().includes(q) ||
        project.status.toLowerCase().includes(q) ||
        project.lead.toLowerCase().includes(q) ||
        project.category.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        {!loading && statusTabs.length > 1 ? (
          <div className="pb-seg" data-testid="tabs-projects-status">
            <button onClick={() => { setActiveStatus("all"); setSearch(""); }} aria-pressed={activeStatus === "all"} data-testid="button-status-all">
              All <span className="pb-count">{allProjects.length}</span>
            </button>
            {statusTabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => { setActiveStatus(tab.id); setSearch(""); }}
                data-testid={`button-status-${tab.id}`}
                aria-pressed={activeStatus === tab.id}
              >
                {tab.label}
                {tabCounts[tab.id] > 0 && <span className="pb-count">{tabCounts[tab.id]}</span>}
              </button>
            ))}
          </div>
        ) : <span className="text-sm font-bold" style={{ color: "var(--grey)" }} data-testid="text-project-count">{!loading && !error ? `${allProjects.length} projects` : ""}</span>}
        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: "var(--content-link)" }} />
          <input
            type="search"
            placeholder="Search projects..."
            aria-label="Search projects"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            data-testid="input-search-projects"
            className="pb-input"
          />
        </div>
      </div>

      {loading && <LoadingState message="Loading projects..." />}
      {error && !loading && <ErrorState message={error} />}

      {!loading && !error && available && (
        filtered.length === 0 ? (
          <div className="pb-card text-center py-14 px-6">
            <Search className="w-8 h-8 mx-auto mb-3" style={{ color: "var(--content-link)" }} />
            <p className="text-base font-extrabold">
              {search ? "No projects match your search." : "No projects found."}
            </p>
            {(search || activeStatus !== "all") && (
              <button onClick={() => { setSearch(""); setActiveStatus("all"); }} className="pb-link mt-3" data-testid="button-clear-search">
                Clear filters
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map((project, i) => (
              <ProjectCard
                key={project.id || `${project.title}-${i}`}
                title={project.title}
                description={project.description}
                impact={project.impact}
                status={project.status}
                lead={project.lead}
                category={project.category}
                link={project.link}
              />
            ))}
          </div>
        )
      )}
    </div>
  );
}
