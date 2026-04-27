import { useState } from "react";
import { Search } from "lucide-react";
import { useGoogleSheetData, PEOPLE_GID } from "@/hooks/useGoogleSheetData";
import PersonCard from "@/components/PersonCard";
import LoadingState from "@/components/LoadingState";
import ErrorState from "@/components/ErrorState";

const SUB_TAB_IDS = [
  { id: "steering", label: "Steering Committee" },
  { id: "shapers", label: "Shapers Directory" },
];

function matchesType(type: string, subTab: string): boolean {
  const t = (type || "").toLowerCase().trim();
  if (subTab === "steering") return t.includes("steering");
  if (subTab === "shapers") return t.includes("shaper") || (!t.includes("steering") && t.length > 0);
  return true;
}

export default function PeoplePage() {
  const [activeSubTab, setActiveSubTab] = useState("steering");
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
          (row["country"] || "").toLowerCase().includes(q)
        );
      }
      return true;
    })
    .map((row) => ({
      name: row["full name"] || row["name"] || row["fullname"] || "",
      title: row["title"] || row["position"] || "",
      organization: row["organization"] || row["org"] || row["company"] || "",
      type: row["type"] || row["category"] || "",
      country: row["country"] || row["location"] || "",
      bio: row["bio"] || row["description"] || row["about"] || "",
      linkedin: row["linkedin"] || row["linkedin url"] || row["linkedin profile"] || "",
      image: row["photo url"] || row["image"] || row["photo"] || row["picture"] || row["image url"] || "",
    }));

  return (
    <div className="space-y-6">
      {/* Controls — centered */}
      <div className="flex flex-col items-center gap-3">
        {/* Sub-tabs */}
        <div
          className="inline-flex rounded-xl p-1 gap-1"
          style={{ background: "rgba(52, 211, 100, 0.06)", border: "1px solid rgba(52, 211, 100, 0.1)" }}
          data-testid="tabs-people-subtab"
        >
          {SUB_TAB_IDS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => { setActiveSubTab(tab.id); setSearch(""); }}
              data-testid={`button-subtab-${tab.id}`}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold transition-all duration-150 whitespace-nowrap"
              style={{
                background: activeSubTab === tab.id ? "rgba(52, 211, 100, 0.15)" : "transparent",
                color: activeSubTab === tab.id ? "hsl(142, 65%, 60%)" : "hsl(145, 12%, 48%)",
                border: activeSubTab === tab.id ? "1px solid rgba(52, 211, 100, 0.2)" : "1px solid transparent",
              }}
            >
              {tab.label}
              {!loading && tabCounts[tab.id] > 0 && (
                <span
                  className="inline-flex items-center justify-center rounded-full text-xs min-w-[18px] h-[18px] px-1 font-bold"
                  style={{
                    background: activeSubTab === tab.id ? "rgba(52,211,100,0.25)" : "rgba(52,211,100,0.08)",
                    color: activeSubTab === tab.id ? "hsl(142,65%,62%)" : "hsl(142,40%,48%)",
                  }}
                >
                  {tabCounts[tab.id]}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="relative w-full sm:w-64">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5" style={{ color: "hsl(142, 50%, 40%)" }} />
          <input
            type="search"
            placeholder="Search people..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            data-testid="input-search-people"
            className="w-full pl-9 pr-4 py-2 rounded-xl text-sm focus:outline-none placeholder:text-sm"
            style={{
              background: "rgba(52, 211, 100, 0.05)",
              border: "1px solid rgba(52, 211, 100, 0.12)",
              color: "hsl(140, 15%, 85%)",
            }}
          />
        </div>
      </div>

      {loading && <LoadingState message="Loading people..." />}
      {error && !loading && <ErrorState message={error} />}

      {!loading && !error && (
        <>
          {filtered.length === 0 ? (
            <div className="text-center py-16">
              <p className="text-sm font-medium" style={{ color: "hsl(142, 40%, 45%)" }}>
                {search
                  ? "No results found for your search."
                  : `No ${activeSubTab === "steering" ? "Steering Committee" : "Shapers Directory"} members found.`}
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
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {filtered.map((person, i) => (
                  <PersonCard key={`${person.name}-${i}`} {...person} />
                ))}
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
}
