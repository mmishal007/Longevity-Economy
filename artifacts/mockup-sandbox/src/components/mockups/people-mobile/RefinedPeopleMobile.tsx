import "./_group.css";
import "./_refined.css";
import { useEffect, useMemo, useState } from "react";
import { FolderOpen, Home, Info, Linkedin, Moon, Search, Sun, Users } from "lucide-react";

type Person = { name: string; type: "steering" | "shapers"; country?: string; linkedin?: string; image?: string };

const people: Person[] = [
  { name: "Haleh Nazeri", type: "steering", linkedin: "https://www.linkedin.com", image: "https://broken-preview.invalid/haleh.jpg" },
  { name: "Isabela Bartczak", type: "steering", linkedin: "https://www.linkedin.com", image: "https://broken-preview.invalid/isabela.jpg" },
  { name: "Tobias Lindström Battle", type: "steering", linkedin: "https://www.linkedin.com" },
  { name: "Amina Rahman", type: "shapers", country: "United Arab Emirates", linkedin: "https://www.linkedin.com" },
  { name: "Daniel Okafor", type: "shapers", country: "United Kingdom", linkedin: "https://www.linkedin.com" },
  { name: "Sofia Alvarez", type: "shapers", country: "Spain", linkedin: "https://www.linkedin.com" },
];

const tabs = [
  { id: "home", label: "Home", icon: Home },
  { id: "people", label: "People", icon: Users },
  { id: "projects", label: "Projects", icon: FolderOpen },
  { id: "about", label: "About", icon: Info },
] as const;

function PersonCard({ person }: { person: Person }) {
  const [portraitFailed, setPortraitFailed] = useState(false);
  const initials = person.name.split(" ").map((part) => part[0]).join("").slice(0, 2).toUpperCase();

  return (
    <article className="pb-card pb-card-hover rpm-card animate-fade-in flex flex-col items-center text-center">
      <div className="rpm-avatar" aria-label={`${person.name} portrait`}>
        {person.image && !portraitFailed ? (
          <img src={person.image} alt={person.name} onError={() => setPortraitFailed(true)} />
        ) : initials}
      </div>
      <h2 className="rpm-name">{person.name}</h2>
      {person.country && <p className="rpm-country">{person.country}</p>}
      {person.linkedin && (
        <a href={person.linkedin} className="pb-link rpm-link" aria-label={`LinkedIn for ${person.name}`} target="_blank" rel="noreferrer">
          <Linkedin className="h-3.5 w-3.5" />
          LinkedIn
        </a>
      )}
    </article>
  );
}

export function RefinedPeopleMobile() {
  const [activeSubTab, setActiveSubTab] = useState<"steering" | "shapers">("shapers");
  const [search, setSearch] = useState("");
  const [dark, setDark] = useState(true);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
  }, [dark]);

  const visiblePeople = useMemo(() => people.filter((person) => {
    if (person.type !== activeSubTab) return false;
    return `${person.name} ${person.country ?? ""}`.toLowerCase().includes(search.trim().toLowerCase());
  }), [activeSubTab, search]);

  return (
    <div className="rpm-page" data-theme={dark ? "dark" : "light"}>
      <div className="rpm-theme-wrap fixed z-50">
        <button
          className="pb-theme-toggle rpm-theme-toggle"
          type="button"
          aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
          onClick={() => setDark((current) => !current)}
        >
          {dark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
        </button>
      </div>

      <header className="pb-gradient-hero pb-people-page-header rpm-hero">
        <div className="rpm-hero-inner mx-auto flex max-w-5xl flex-col items-center text-center">
          <p className="pb-eyebrow">Longevity Economy Playbook</p>
          <h1 className="pb-display rpm-title">People</h1>
          <p className="rpm-intro">Meet the global team shaping a more inclusive longevity economy.</p>
        </div>
      </header>

      <main className="rpm-main mx-auto max-w-5xl">
        <div className="pb-people-page rpm-controls flex flex-col items-center">
          <div className="pb-seg rpm-switch" role="tablist" aria-label="People categories">
            <button
              type="button"
              role="tab"
              aria-pressed={activeSubTab === "shapers"}
              onClick={() => setActiveSubTab("shapers")}
            >
              Shapers Taskforce <span className="pb-count">25</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-pressed={activeSubTab === "steering"}
              onClick={() => setActiveSubTab("steering")}
            >
              Steering Committee <span className="pb-count">3</span>
            </button>
          </div>

          <div className="rpm-search relative">
            <Search aria-hidden="true" className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--content-link)]" />
            <input
              className="pb-input"
              type="search"
              aria-label="Search people"
              placeholder="Search people..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          <p className="rpm-results-meta" aria-live="polite">
            {activeSubTab === "shapers" ? "Shapers Taskforce" : "Steering Committee"}
          </p>

          {visiblePeople.length > 0 ? (
            <div className="rpm-grid grid w-full grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
              {visiblePeople.map((person) => <PersonCard key={person.name} person={person} />)}
            </div>
          ) : (
            <div className="rpm-empty w-full" role="status">
              <strong>No people found</strong>
              Try another name or clear your search.
            </div>
          )}
        </div>
      </main>

      <nav className="pb-gradient-nav rpm-nav fixed inset-x-0 bottom-0 z-40 sm:hidden" aria-label="Mobile navigation">
        <div className="rpm-nav-inner flex items-center justify-around pt-2">
          {tabs.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              className="flex flex-col items-center gap-1 rounded-xl px-3 py-1.5"
              type="button"
              aria-current={id === "people" ? "page" : undefined}
              aria-label={label}
            >
              <Icon className="h-5 w-5" />
              <span className="text-xs font-bold">{label}</span>
            </button>
          ))}
        </div>
      </nav>
    </div>
  );
}
