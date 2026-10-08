import { useState } from "react";
import { Search } from "lucide-react";
import { useGoogleSheetData, PEOPLE_GID } from "@/hooks/useGoogleSheetData";
import PersonCard from "@/components/PersonCard";
import LoadingState from "@/components/LoadingState";
import ErrorState from "@/components/ErrorState";

const SUB_TAB_IDS = [
  { id: "shapers", label: "Shapers Taskforce" },
  { id: "steering", label: "Steering Committee" },
] as const;

function matchesType(type: string, subTab: string): boolean {
  const t = (type || "").toLowerCase().trim();
  if (subTab === "steering") return t.includes("steering");
  if (subTab === "shapers") return t.includes("shaper") || (!t.includes("steering") && t.length > 0);
  return true;
}

export default function PeoplePage({ initialTab = "shapers" }: { initialTab?: "steering" | "shapers" }) {
  const [activeSubTab, setActiveSubTab] = useState(initialTab);
  const [search, setSearch] = useState("");
  const { data, loading, error } = useGoogleSheetData(PEOPLE_GID);

  const tabCounts = SUB_TAB_IDS.reduce<Record<string, number>>((acc, tab) => {
    acc[tab.id] = data.filter((row) => {
      const name = row["full name"] || row["name"] || row["fullname"] || "";
      const type = row["type"] || row["category"] || row["role"] || "";
      return name.trim() && matchesType(type, tab.id);
    }).length;
    return acc;
  }, {});

  const filtered = data
    .filter((row) => {
      const name = row["full name"] || row["name"] || row["fullname"] || "";
      const type = row["type"] || row["category"] || row["role"] || "";
      if (!name.trim()) return false;
      if (!matchesType(type, activeSubTab)) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          name.toLowerCase().includes(q) ||
          (row["organization"] || row["org"] || row["company"] || "").toLowerCase().includes(q) ||
          (row["title"] || row["position"] || "").toLowerCase().includes(q) ||
          (row["country"] || row["location"] || "").toLowerCase().includes(q)
        );
      }
      return true;
    })
    .map((row) => ({
      name: (row["full name"] || row["name"] || row["fullname"] || "").trim(),
      title: row["title"] || row["position"] || "",
      organization: row["organization"] || row["org"] || row["company"] || "",
      type: row["type"] || row["category"] || "",
      country: row["country"] || row["location"] || "",
      bio: row["bio"] || row["description"] || row["about"] || "",
      linkedin: row["linkedin"] || row["linkedin url"] || row["linkedin profile"] || "",
      image: row["photo url"] || row["image"] || row["photo"] || row["picture"] || row["image url"] || "",
    }))
    .sort((a, b) =>
      activeSubTab === "shapers"
        ? a.name.localeCompare(b.name, "en", { sensitivity: "base" }) ||
          a.name.localeCompare(b.name, "en")
        : 0
    );

  return (
    <div className="space-y-6 pb-people-page">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="pb-seg" data-testid="tabs-people-subtab">
          {SUB_TAB_IDS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => { setActiveSubTab(tab.id); setSearch(""); }}
              data-testid={`button-subtab-${tab.id}`}
              aria-pressed={activeSubTab === tab.id}
            >
              {tab.label}
              {!loading && tabCounts[tab.id] > 0 && <span className="pb-count">{tabCounts[tab.id]}</span>}
            </button>
          ))}
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: "var(--content-link)" }} />
          <input
            type="search"
            placeholder="Search people..."
            aria-label="Search people"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            data-testid="input-search-people"
            className="pb-input"
          />
        </div>
      </div>

      {loading && <LoadingState message="Loading people..." />}
      {error && !loading && <ErrorState message={error} />}

      {!loading && !error && (
        filtered.length === 0 ? (
          <div className="pb-card text-center py-14 px-6">
            <Search className="w-8 h-8 mx-auto mb-3" style={{ color: "var(--content-link)" }} />
            <p className="text-base font-extrabold">
              {search
                ? "No results found for your search."
                : `No ${activeSubTab === "steering" ? "Steering Committee" : "Shapers Taskforce"} members found.`}
            </p>
            {search && (
              <button onClick={() => setSearch("")} className="pb-link mt-3" data-testid="button-clear-search">
                Clear search
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map((person, i) => (
              <PersonCard key={`${person.name}-${i}`} {...person} />
            ))}
          </div>
        )
      )}
    </div>
  );
}
