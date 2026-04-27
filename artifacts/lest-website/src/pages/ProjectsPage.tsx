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
        style={{ background: "linear-gradient(135deg, hsl(140, 30%, 92%), hsl(160, 30%, 90%))" }}
      >
        <FolderOpen className="w-10 h-10" style={{ color: "hsl(142, 60%, 40%)" }} />
      </div>
      <div className="text-center max-w-sm">
        <p className="text-green-800 font-semibold text-lg">Projects coming soon</p>
        <p className="text-gray-500 text-sm mt-2 leading-relaxed">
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
      const title = row["title"] || row["project"] || row["project name"] || row["name"] || "";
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
      title: row["title"] || row["project"] || row["project name"] || row["name"] || "",
      description: row["description"] || row["summary"] || row["details"] || "",
      status: row["status"] || row["stage"] || "",
      lead: row["lead"] || row["lead person"] || row["owner"] || row["contact"] || "",
      category: row["category"] || row["type"] || row["theme"] || "",
      link: row["link"] || row["url"] || row["website"] || "",
    }));

  return (
    <div className="space-y-6">
      <div className="flex justify-end">
        <div className="relative w-full sm:w-64">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-green-400" />
          <input
            type="search"
            placeholder="Search projects..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            data-testid="input-search-projects"
            className="w-full pl-9 pr-4 py-2 rounded-xl border border-green-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-green-400/50 focus:border-green-400 placeholder:text-gray-400"
          />
        </div>
      </div>

      {loading && <LoadingState message="Loading projects..." />}
      {error && !loading && <ErrorState message={error} />}

      {!loading && !error && available && (
        <>
          {filtered.length === 0 ? (
            <div className="text-center py-16">
              <p className="text-green-600 font-medium">
                {search ? "No projects match your search." : "No projects found."}
              </p>
              {search && (
                <button
                  onClick={() => setSearch("")}
                  className="mt-2 text-sm text-green-500 underline underline-offset-2"
                  data-testid="button-clear-search"
                >
                  Clear search
                </button>
              )}
            </div>
          ) : (
            <>
              <p className="text-sm text-green-600" data-testid="text-count-projects">
                Showing <strong>{filtered.length}</strong> project{filtered.length !== 1 ? "s" : ""}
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
