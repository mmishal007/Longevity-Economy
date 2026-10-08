import "./_group.css";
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
  const initials = person.name.split(" ").map((part) => part[0]).join("").slice(0, 2).toUpperCase();
  return (
    <article className="pb-card pb-card-hover flex flex-col items-center gap-3 overflow-hidden px-5 py-7 text-center">
      {person.image ? (
        <img
          src={person.image}
          alt={person.name}
          className="h-20 w-20 flex-shrink-0 rounded-full border-[3px] border-[var(--horizon)] object-cover"
          onError={(event) => { event.currentTarget.style.display = "none"; }}
        />
      ) : (
        <div className="flex h-20 w-20 flex-shrink-0 items-center justify-center rounded-full text-xl font-extrabold" style={{ background: "var(--gradient-blue)", color: "var(--linen)" }}>
          {initials}
        </div>
      )}
      <h3 className="text-center text-base font-extrabold leading-snug">{person.name}</h3>
      {person.country && <p className="text-center text-xs font-semibold text-[var(--grey)]">{person.country}</p>}
      {person.linkedin && (
        <a href={person.linkedin} className="pb-link" aria-label={`LinkedIn for ${person.name}`}>
          <Linkedin className="h-3.5 w-3.5" />
          LinkedIn
        </a>
      )}
    </article>
  );
}

export function CurrentPeopleMobile() {
  const [activeSubTab, setActiveSubTab] = useState<"steering" | "shapers">("steering");
  const [search, setSearch] = useState("");
  const [dark, setDark] = useState(true);
  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
  }, [dark]);
  const visiblePeople = useMemo(() => people.filter((person) => {
    if (person.type !== activeSubTab) return false;
    return `${person.name} ${person.country ?? ""}`.toLowerCase().includes(search.toLowerCase());
  }), [activeSubTab, search]);

  return (
    <div className="min-h-[100dvh] bg-[hsl(var(--background))] pb-24 text-[hsl(var(--foreground))]" data-theme={dark ? "dark" : "light"}>
      <div className="fixed right-3 top-2 z-50">
        <button
          className="pb-theme-toggle"
          type="button"
          aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
          onClick={() => {
            const next = !dark;
            setDark(next);
            document.documentElement.classList.toggle("dark", next);
          }}
        >
          {dark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
        </button>
      </div>
      <header className="pb-gradient-hero pb-people-page-header">
        <div className="mx-auto max-w-5xl px-4 pb-12 pt-10">
          <p className="pb-eyebrow mb-3 text-[var(--bright-green)]">Longevity Economy Playbook</p>
          <h1 className="pb-display mb-4 text-5xl text-[var(--linen)]">People</h1>
          <p className="max-w-xl text-base text-[var(--horizon)]">Meet the steering committee and shapers driving the longevity economy.</p>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-8">
        <div className="pb-people-page space-y-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="pb-seg" role="tablist" aria-label="People categories">
              <button type="button" role="tab" aria-pressed={activeSubTab === "steering"} onClick={() => setActiveSubTab("steering")}>
                Steering Committee <span className="pb-count">3</span>
              </button>
              <button type="button" role="tab" aria-pressed={activeSubTab === "shapers"} onClick={() => setActiveSubTab("shapers")}>
                Shapers Directory <span className="pb-count">25</span>
              </button>
            </div>
            <div className="relative w-full sm:w-72">
              <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--content-link)]" />
              <input className="pb-input" type="search" aria-label="Search people" placeholder="Search people..." value={search} onChange={(event) => setSearch(event.target.value)} />
            </div>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {visiblePeople.map((person) => <PersonCard key={person.name} person={person} />)}
          </div>
        </div>
      </main>
      <nav className="pb-gradient-nav fixed inset-x-0 bottom-0 z-40 sm:hidden" aria-label="Mobile navigation">
        <div className="flex items-center justify-around px-2 pb-3 pt-2">
          {tabs.map(({ id, label, icon: Icon }) => (
            <button key={id} className="flex min-w-[68px] flex-col items-center gap-1 rounded-xl px-4 py-1.5 text-[var(--nav-muted)]" type="button" aria-current={id === "people" ? "page" : undefined}>
              <Icon className="h-5 w-5" />
              <span className="text-xs font-bold">{label}</span>
            </button>
          ))}
        </div>
      </nav>
    </div>
  );
}
