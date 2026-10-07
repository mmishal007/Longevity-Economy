import { ArrowUpRight, BookOpen } from "lucide-react";

const PLAYBOOK_URL =
  "https://reports.weforum.org/docs/WEF_The_Longevity_Economy_Playbook_Designing_the_Future_for_an_Ageing_World_2026.pdf";

export default function PublicationFeature() {
  return (
    <section
      className="max-w-5xl mx-auto px-4 pt-14 sm:pt-20"
      aria-labelledby="publication-title"
    >
      <div className="pb-gradient-hero rounded-3xl">
        <div className="pb-glass-hero-panel grid grid-cols-1 md:grid-cols-[240px_minmax(0,1fr)] gap-8 sm:gap-12 items-center">
          <a
            href={PLAYBOOK_URL}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Read The Longevity Economy Playbook PDF (opens in a new tab)"
            className="block w-full max-w-[240px] mx-auto transition-transform duration-200 hover:-translate-y-1"
            data-testid="link-playbook-cover"
          >
            <img
              src={`${import.meta.env.BASE_URL}playbook-cover.webp`}
              alt="Cover of The Longevity Economy Playbook: Designing the Future for an Ageing World, World Economic Forum, October 2026"
              width={714}
              height={1024}
              loading="lazy"
              decoding="async"
              className="w-full h-auto rounded-xl shadow-2xl border border-white/25"
            />
          </a>

          <div>
            <span
              className="pb-eyebrow inline-flex items-center gap-2 rounded-full px-3 py-2 mb-5 border border-white/20 bg-white/10"
              style={{ color: "var(--home-accent)" }}
            >
              <BookOpen className="w-4 h-4" aria-hidden="true" />
              Newly released
            </span>
            <h2
              id="publication-title"
              className="pb-display text-3xl sm:text-4xl lg:text-5xl mb-4"
              style={{ color: "var(--home-foreground)" }}
            >
              The Longevity Economy Playbook
            </h2>
            <p
              className="text-lg sm:text-xl leading-snug mb-5"
              style={{ color: "var(--home-muted)" }}
            >
              Designing the Future for an Ageing World
            </p>
            <p
              className="text-sm leading-relaxed mb-7"
              style={{ color: "var(--home-muted)" }}
            >
              World Economic Forum · Community Paper · October 2026
            </p>
            <a
              href={PLAYBOOK_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="pb-btn pb-btn-green"
              data-testid="link-read-playbook"
              aria-label="Read the playbook PDF (opens in a new tab)"
            >
              Read the Playbook
              <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
            </a>
            <p className="text-xs mt-3" style={{ color: "var(--home-muted)" }}>
              PDF · Opens in a new tab
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}