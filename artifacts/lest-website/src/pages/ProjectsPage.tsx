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
  const [search, setSearch] = useState("");
  const { data, loading, error, available } = useGoogleSheetData(PROJECTS_GID);

  if (!loading && !available) {
    return <EmptySheet />;
  }

  const filtered = data
    .filter((row) => {
      const title = row["project name"] || row["title"] || row["project"] || row["name"] || "";
      if (!title.trim()) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          title.toLowerCase().includes(q) ||
          (row["description"] || row["summary"] || "").toLowerCase().includes(q) ||
          (row["category"] || row["type"] || "").toLowerCase().includes(q) ||
          (row["lead"] || row["lead person"] || row["owner"] || "").toLowerCase().includes(q) ||
          (row["status"] || "").toLowerCase().includes(q)
        );
      }
      return true;
    })
    .map((row) => ({
      title: row["project name"] || row["title"] || row["project"] || row["name"] || "",
      description: row["description"] || row["summary"] || row["details"] || "",
      status: row["status"] || row["stage"] || "",
      lead: row["shaper hub"] || row["lead"] || row["lead person"] || row["owner"] || row["contact"] || "",
      category: row["category"] || row["type"] || row["theme"] || "",
      link: row["link"] || row["url"] || row["website"] || "",
    }));

  return (
    <div className="space-y-6">
      {/* Search — centered */}
      <div className="flex justify-center">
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
              {search && (
                <button
                  onClick={() => setSearch("")}
                  className="mt-2 text-xs underline underline-offset-2"
                  style={{ color: "hsl(142, 50%, 45%)" }}
                  data-testid="button-clear-search"
                >
                  Clear search
                </button>
              )}
            </div>
          ) : (
            <>
              <p className="text-xs text-center" style={{ color: "hsl(145, 12%, 45%)" }} data-testid="text-count-projects">
                Showing <strong style={{ color: "hsl(142, 55%, 55%)" }}>{filtered.length}</strong>{" "}
                project{filtered.length !== 1 ? "s" : ""}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {filtered.map((project, i) => (
                  <ProjectCard key={`${project.title}-${i}`} {...project} />
                ))}
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
}
