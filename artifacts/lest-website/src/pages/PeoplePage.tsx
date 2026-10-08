import { useState } from "react";
import { Search } from "lucide-react";
import { useGoogleSheetData, PEOPLE_GID } from "@/hooks/useGoogleSheetData";
import "@/styles/people.css";
import PersonCard from "@/components/PersonCard";
import LoadingState from "@/components/LoadingState";
import ErrorState from "@/components/ErrorState";
import { compareShapers } from "@/lib/people";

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

  const query = search.trim().toLowerCase();

  const filtered = data
    .filter((row) => {
      const name = row["full name"] || row["name"] || row["fullname"] || "";
      const type = row["type"] || row["category"] || row["role"] || "";
      if (!name.trim()) return false;
      if (!matchesType(type, activeSubTab)) return false;
      if (query) {
        const q = query;
        return (
          name.toLowerCase().includes(q) ||
          (row["organization"] || row["org"] || row["company"] || "").toLowerCase().includes(q) ||
          (row["title"] || row["position"] || "").toLowerCase().includes(q) ||
          (row["country"] || row["location"] || "").toLowerCase().includes(q) ||
          (row["hub"] || "").toLowerCase().includes(q) ||
          (row["special tag"] || "").toLowerCase().includes(q)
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
      hub: row["hub"] || "",
      tag: row["special tag"] || row["tag"] || "",
      bio: row["bio"] || row["description"] || row["about"] || "",
      linkedin: row["linkedin"] || row["linkedin url"] || row["linkedin profile"] || "",
      image: row["photo url"] || row["image"] || row["photo"] || row["picture"] || row["image url"] || "",
    }))
    .sort((a, b) =>
      activeSubTab === "shapers"
        ? compareShapers(a, b)
        : 0
    );

  return (
    <div className="ppl">
      <div className="ppl-toolbar">
        <div className="ppl-tabs" data-testid="tabs-people-subtab">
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
        <div className="ppl-search">
          <Search aria-hidden="true" />
          <input
            type="search"
            placeholder="Search people..."
            aria-label="Search people"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            data-testid="input-search-people"
          />
        </div>
      </div>

      {loading && <LoadingState message="Loading people..." />}
      {error && !loading && <ErrorState message={error} />}

      {!loading && !error && (
        filtered.length === 0 ? (
          <div className="ppl-empty" role="status">
            <Search className="w-8 h-8 mx-auto mb-3" aria-hidden="true" style={{ color: "var(--content-link)" }} />
            <p className="text-base font-extrabold">
              {query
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
          <div className="ppl-grid">
            {filtered.map((person, i) => (
              <PersonCard key={`${person.name}-${i}`} {...person} />
            ))}
          </div>
        )
      )}
    </div>
  );
}
