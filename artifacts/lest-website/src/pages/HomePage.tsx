import { ArrowRight, Leaf, MapPin, Users, FolderOpen, ShieldCheck, BookOpen, HeartPulse, Briefcase, Network, Scale } from "lucide-react";
import GlobeBackground from "@/components/GlobeBackground";
import PublicationFeature from "@/components/PublicationFeature";

interface HomePageProps {
  onNavigate: (tab: string) => void;
}

const PRINCIPLES = [
  {
    icon: ShieldCheck,
    title: "Ensure financial resilience through important life events",
    description: "Nearly 40% of people globally face financial instability after unplanned career interruptions, including breaks in their careers, illness or unexpected retirement. Public–private collaboration is crucial to support individuals navigating these challenges.",
  },
  {
    icon: BookOpen,
    title: "Provide universal access to impartial financial education",
    description: "Only 33% of the global population is deemed financially literate, contributing to wealth inequalities that are in turn strongly correlated with life expectancy inequalities. Comprehensive, impartial financial education enables individuals to make informed financial decisions.",
  },
  {
    icon: HeartPulse,
    title: "Prioritize healthy ageing as foundational for the longevity economy",
    description: "Around one-fifth of life is expected to be lived with illness, with 80% of adults in developing countries concerned about the cost of medical expenses. Equitable access to health services can facilitate well-being for both the individual and broader society.",
  },
  {
    icon: Briefcase,
    title: "Evolve jobs and lifelong skill-building for a multigenerational workforce",
    description: "Globally, up to 25% of individuals aged 55 and older wish to work in old age but face barriers in finding opportunities. Demographic shifts and technology innovations require jobs and skill-building to adapt and evolve, enabling individuals to extend their working years as desired.",
  },
  {
    icon: Network,
    title: "Design systems and environments for social connection and purpose",
    description: "Social connection is integral to healthy longevity. Socially isolated older adults have a higher risk of poor health and earlier death. Designing systems and environments for social connection can mitigate these impacts.",
  },
  {
    icon: Scale,
    title: "Address longevity inequalities, including across gender, race and class",
    description: "The benefits of longevity are not distributed equitably. Promoting pay and pension equity, as well as support for informal carers, are some of the crucial steps that could deliver necessary change in this area.",
  },
];

const BLOCKS = [
  { bg: "linear-gradient(135deg, #184093, #004A93)", fg: "#fff", sub: "#D6EAF4", icon: "var(--bright-green)" },
  { bg: "linear-gradient(135deg, #012B1B, #016A4E)", fg: "#fff", sub: "#D5EFE3", icon: "var(--bright-green)" },
  { bg: "var(--gradient-horizon)", fg: "var(--navy)", sub: "var(--navy)", icon: "var(--wef-blue)" },
  { bg: "linear-gradient(135deg, #18263F, #184093)", fg: "var(--linen)", sub: "#D6EAF4", icon: "var(--bright-green)" },
  { bg: "linear-gradient(135deg, #4FC879, #B3D7EA)", fg: "var(--deep-green)", sub: "var(--deep-green)", icon: "var(--deep-green)" },
  { bg: "linear-gradient(135deg, #012B1B, #016A4E)", fg: "var(--linen)", sub: "#D5EFE3", icon: "var(--bright-green)" },
];

export default function HomePage({ onNavigate }: HomePageProps) {
  return (
    <div className="animate-fade-in">
      <section className="pb-gradient-hero pb-globe-hero">
        <GlobeBackground />
        <div className="relative z-10 max-w-5xl mx-auto px-4 pt-14 pb-14 sm:pt-20 sm:pb-24 min-h-[65dvh] flex flex-col justify-center gap-8 sm:gap-10">
          <div className="pb-eyebrow inline-flex items-center gap-2" style={{ color: "var(--bright-green)" }}>
            <Leaf className="w-4 h-4" />
            <span>Longevity Economy Shapers Taskforce</span>
          </div>
          <div className="pb-glass-hero-panel max-w-4xl">
            <h1 className="pb-display pb-gradient-title text-4xl sm:text-6xl lg:text-7xl mb-7">
              Do you look forward to<br className="hidden sm:block" /> living 100 years?
            </h1>
            <div className="flex flex-col sm:flex-row sm:items-end gap-1 sm:gap-4 mb-6">
              <span className="pb-display text-5xl sm:text-7xl leading-none" style={{ color: "var(--bright-green)" }}>
                2.1 billion
              </span>
              <span className="pb-eyebrow pb-1" style={{ color: "var(--horizon)" }}>
                people aged 60+ by 2050
              </span>
            </div>
            <p className="font-serif italic text-lg sm:text-2xl max-w-3xl mb-8 leading-relaxed" style={{ color: "var(--linen)" }}>
              Longer lives are a shared reality, but not yet a shared opportunity.
            </p>
            <div className="flex flex-col sm:flex-row gap-3">
              <button onClick={() => onNavigate("regions")} data-testid="button-hero-explore-region" className="group pb-btn pb-btn-green">
                <MapPin className="w-4 h-4" aria-hidden="true" />
                Explore your region
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
              </button>
              <button onClick={() => onNavigate("about")} data-testid="button-hero-start-project" className="pb-btn pb-btn-ghost-light">
                Start a project
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </section>

      <PublicationFeature />

      <section className="max-w-5xl mx-auto px-4 py-14 sm:py-24">
        <p className="pb-eyebrow mb-3" style={{ color: "var(--forest)" }}>Six principles</p>
        <h2 className="pb-display text-4xl sm:text-6xl mb-4">Longevity Economy Principles</h2>
        <p className="text-base sm:text-lg max-w-xl mb-10" style={{ color: "var(--grey)" }}>
          The six core principles guiding our work to build sustainable, equitable longevity economies worldwide.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {PRINCIPLES.map((principle, i) => {
            const Icon = principle.icon;
            const b = BLOCKS[i];
            return (
              <div
                key={i}
                className="pb-gradient-block rounded-2xl p-6 sm:p-8 flex flex-col gap-4 transition-transform duration-200 hover:-translate-y-1"
                style={{ background: b.bg, color: b.fg }}
                data-testid={`card-principle-${i + 1}`}
              >
                <div className="flex items-center justify-between">
                  <Icon className="w-7 h-7" style={{ color: b.icon }} />
                  <span className="text-4xl font-extrabold tabular-nums" style={{ letterSpacing: "-0.04em", opacity: 0.85 }}>
                    {String(i + 1).padStart(2, "0")}
                  </span>
                </div>
                <h3 className="text-xl sm:text-2xl leading-tight">{principle.title}</h3>
                <p className="text-sm leading-relaxed" style={{ color: b.sub }}>{principle.description}</p>
              </div>
            );
          })}
        </div>
      </section>

      <section className="px-4 pb-14 sm:pb-24">
        <div className="pb-gradient-cta max-w-5xl mx-auto rounded-3xl p-8 sm:p-14">
          <p className="pb-eyebrow mb-4" style={{ color: "var(--bright-green)" }}>Get Involved</p>
          <h2 className="pb-display text-4xl sm:text-6xl mb-4" style={{ color: "var(--linen)" }}>Join the Longevity Movement</h2>
          <p className="text-base max-w-md mb-8 leading-relaxed" style={{ color: "#CDE3D8" }}>
            Explore our global community of shapers and projects driving meaningful change in the longevity economy.
          </p>
          <div className="flex flex-col sm:flex-row gap-3">
            <button onClick={() => onNavigate("people")} data-testid="button-cta-people" className="pb-btn pb-btn-green">
              <Users className="w-4 h-4" />
              View People
            </button>
            <button onClick={() => onNavigate("projects")} data-testid="button-cta-projects" className="pb-btn pb-btn-ghost-light">
              <FolderOpen className="w-4 h-4" />
              View Projects
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
