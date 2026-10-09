import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowRight, ArrowUpRight, ChevronLeft, ChevronRight, Users, FolderOpen, ShieldCheck, BookOpen, HeartPulse, Briefcase, Network, Scale } from "lucide-react";
import PublicationFeature from "@/components/PublicationFeature";
import PopulationInfographic from "@/components/PopulationInfographic";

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

interface PrinciplesScrollState {
  index: number;
  atStart: boolean;
  atEnd: boolean;
}

export default function HomePage({ onNavigate }: HomePageProps) {
  const principlesTrack = useRef<HTMLDivElement>(null);
  const revealTimer = useRef<number | null>(null);
  const [heroDetailsVisible, setHeroDetailsVisible] = useState(false);
  const [scrollState, setScrollState] = useState<PrinciplesScrollState>({
    index: 0,
    atStart: true,
    atEnd: false,
  });

  const revealHeroDetails = useCallback(() => {
    if (revealTimer.current !== null) return;
    const delay = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 450;
    revealTimer.current = window.setTimeout(() => {
      revealTimer.current = null;
      setHeroDetailsVisible(true);
    }, delay);
  }, []);

  useEffect(() => () => {
    if (revealTimer.current !== null) window.clearTimeout(revealTimer.current);
  }, []);

  const scrollPrinciples = (direction: -1 | 1) => {
    const track = principlesTrack.current;
    const firstCard = track?.querySelector<HTMLElement>(".pb-principle-card");
    if (!track || !firstCard) return;

    const gap = Number.parseFloat(window.getComputedStyle(track).columnGap) || 16;
    const step = firstCard.getBoundingClientRect().width + gap;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    track.scrollBy({ left: direction * step, behavior: reduceMotion ? "auto" : "smooth" });
  };

  const updateActivePrinciple = () => {
    const track = principlesTrack.current;
    const firstCard = track?.querySelector<HTMLElement>(".pb-principle-card");
    if (!track || !firstCard) return;
    const gap = Number.parseFloat(window.getComputedStyle(track).columnGap) || 16;
    const step = firstCard.getBoundingClientRect().width + gap;
    const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
    const atStart = track.scrollLeft <= 1;
    const atEnd = track.scrollLeft >= maxScroll - 1;
    const index = Math.min(
      PRINCIPLES.length - 1,
      Math.max(0, Math.round((atEnd ? maxScroll : track.scrollLeft) / step)),
    );

    setScrollState((previous) =>
      previous.index === index && previous.atStart === atStart && previous.atEnd === atEnd
        ? previous
        : { index, atStart, atEnd },
    );
  };

  return (
    <div className="pb-home">
      <section className="pb-page-hero">
        <div className="relative z-10 max-w-5xl mx-auto px-4 pt-14 pb-14 sm:pt-20 sm:pb-24 min-h-[65dvh] flex flex-col justify-center gap-8 sm:gap-10">
          <div className="flex flex-col items-center text-center sm:items-start sm:text-left gap-3">
            <div className="pb-eyebrow pb-team-badge" style={{ color: "var(--home-accent)" }}>
              <span className="pb-team-icon">
                <img
                  src={`${import.meta.env.BASE_URL}longevity-economy-mark.png`}
                  alt=""
                  className="h-3 w-6 object-contain"
                />
              </span>
              <span>Longevity Economy Shapers Taskforce</span>
            </div>
          </div>
          <div className="pb-brand-panel max-w-4xl text-center sm:text-left">
            <h1 className="pb-display text-4xl sm:text-6xl lg:text-7xl mb-7">
              Do you look forward to<br className="hidden sm:block" /> living 100 years?
            </h1>
            <PopulationInfographic onComplete={revealHeroDetails} />
            {heroDetailsVisible && (
              <div className="pb-hero-followup" data-testid="home-hero-followup">
                <p className="text-xs text-center sm:text-left mb-4" style={{ color: "var(--home-muted)" }}>
                  Each figure represents 30 million people
                </p>
                <p className="font-light italic text-lg sm:text-2xl max-w-3xl mb-8 leading-relaxed" style={{ color: "var(--home-foreground)" }}>
                  Longer lives are a shared reality, but not yet a shared opportunity.
                </p>
                <div className="flex flex-col sm:flex-row justify-center sm:justify-start gap-3">
                  <button onClick={() => onNavigate("shapers")} data-testid="button-hero-meet-shapers" className="group pb-btn pb-btn-green">
                    <Users className="w-4 h-4" aria-hidden="true" />
                    Meet the Shapers
                    <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                  </button>
                  <button onClick={() => onNavigate("projects")} data-testid="button-hero-explore-projects" className="pb-btn pb-btn-ghost-light">
                    <FolderOpen className="w-4 h-4" aria-hidden="true" />
                    Explore Projects
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      <PublicationFeature />

      <section className="max-w-5xl mx-auto px-4 py-14 sm:py-24">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-5 mb-8">
          <div>
            <p className="pb-eyebrow mb-3" style={{ color: "var(--content-accent)" }}>Six principles</p>
            <h2 id="principles-heading" className="pb-display text-4xl sm:text-6xl mb-4">Longevity Economy Principles</h2>
            <p className="text-base sm:text-lg max-w-xl" style={{ color: "var(--grey)" }}>
              The six core principles guiding our work to build sustainable, equitable longevity economies worldwide.
            </p>
            <a
              href="https://www3.weforum.org/docs/WEF_Longevity_Economy_Principles_2024.pdf"
              target="_blank"
              rel="noopener noreferrer"
              className="pb-link mt-4"
              data-testid="link-home-principles-report"
            >
              <BookOpen className="w-4 h-4" aria-hidden="true" />
              Read the WEF Longevity Economy Principles report
              <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
            </a>
          </div>
          <div className="flex items-center gap-3 self-start sm:self-auto shrink-0">
            <span className="text-sm font-bold tabular-nums whitespace-nowrap" aria-live="polite" aria-atomic="true">
              {String(scrollState.index + 1).padStart(2, "0")} <span style={{ color: "var(--grey)" }}>/ 06</span>
            </span>
            <button
              type="button"
              className="pb-carousel-control"
              onClick={() => scrollPrinciples(-1)}
              disabled={scrollState.atStart}
              aria-label="Previous principle"
              aria-controls="principles-carousel"
              data-testid="button-principle-previous"
            >
              <ChevronLeft className="w-5 h-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              className="pb-carousel-control"
              onClick={() => scrollPrinciples(1)}
              disabled={scrollState.atEnd}
              aria-label="Next principle"
              aria-controls="principles-carousel"
              data-testid="button-principle-next"
            >
              <ChevronRight className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
        </div>
        <div
          id="principles-carousel"
          ref={principlesTrack}
          className="pb-principles-track flex gap-4 overflow-x-auto snap-x snap-mandatory pt-2 pb-3"
          role="region"
          aria-labelledby="principles-heading"
          aria-roledescription="carousel"
          tabIndex={0}
          data-testid="principles-carousel"
          onScroll={updateActivePrinciple}
          onKeyDown={(event) => {
            if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
              event.preventDefault();
              scrollPrinciples(event.key === "ArrowLeft" ? -1 : 1);
            }
          }}
        >
          {PRINCIPLES.map((principle, i) => {
            const Icon = principle.icon;
            return (
              <article
                key={i}
                className="pb-principle-card pb-card rounded-2xl p-6 sm:p-8 flex flex-col gap-4 shrink-0 w-[84%] md:w-[calc((100%-1rem)/2)] snap-start"
                style={{ color: "var(--home-foreground)" }}
                data-testid={`card-principle-${i + 1}`}
                aria-label={`Principle ${i + 1} of ${PRINCIPLES.length}`}
              >
                <div className="flex items-center justify-between">
                  <Icon className="w-7 h-7" style={{ color: "var(--home-accent)" }} />
                  <span className="text-4xl font-extrabold tabular-nums" style={{ letterSpacing: "-0.04em", opacity: 0.85 }}>
                    {String(i + 1).padStart(2, "0")}
                  </span>
                </div>
                <h3 className="text-xl sm:text-2xl leading-tight">{principle.title}</h3>
                <p className="text-sm leading-relaxed" style={{ color: "var(--home-muted)" }}>{principle.description}</p>
              </article>
            );
          })}
        </div>
      </section>

      <section className="px-4 pb-14 sm:pb-24">
          <div className="pb-flat-cta max-w-5xl mx-auto p-8 sm:p-14">
          <p className="pb-eyebrow mb-4" style={{ color: "var(--home-accent)" }}>Get Involved</p>
          <h2 className="pb-display text-4xl sm:text-6xl mb-4" style={{ color: "var(--home-foreground)" }}>Join the Longevity Movement</h2>
          <p className="text-base max-w-md mb-8 leading-relaxed" style={{ color: "var(--home-muted)" }}>
            Explore our global community of shapers and projects driving meaningful change in the longevity economy.
          </p>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
            <button onClick={() => onNavigate("people")} data-testid="button-cta-people" className="pb-btn pb-btn-green">
              <Users className="w-4 h-4" />
              Connect with the Taskforce
            </button>
            <div className="flex flex-col gap-3">
              <button onClick={() => onNavigate("projects")} data-testid="button-cta-projects" className="pb-btn pb-btn-ghost-light">
                <FolderOpen className="w-4 h-4" />
                View Projects
              </button>
              <button onClick={() => onNavigate("about")} data-testid="button-cta-playbook" className="pb-btn pb-btn-ghost-light">
                <BookOpen className="w-4 h-4" />
                Explore the Playbook
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
