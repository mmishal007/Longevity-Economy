import { ArrowRight, Leaf, Users, FolderOpen, Landmark, ArrowLeftRight, Briefcase, HeartHandshake, TrendingUp } from "lucide-react";

interface HomePageProps {
  onNavigate: (tab: string) => void;
}

const PRINCIPLES = [
  {
    icon: Landmark,
    title: "Building resilient public retirement systems",
    description: "As populations age, public retirement systems face growing challenges with regard to financial sustainability.",
  },
  {
    icon: ArrowLeftRight,
    title: "From accumulation to decumulation",
    description: "The global shift from defined benefit to defined contribution plans places greater responsibility on individuals to manage their own financial security.",
  },
  {
    icon: Briefcase,
    title: "Role of employers in financial well-being",
    description: "Supporting financial well-being is not just an investment in employees – it is an investment in organizational resilience and success.",
  },
  {
    icon: HeartHandshake,
    title: "Economics of caregiving and long-term care",
    description: "The growing demand for care services requires urgent policy and workplace solutions to support both carers and care recipients.",
  },
  {
    icon: TrendingUp,
    title: "Pathways for economic growth",
    description: "Flexible social systems are essential for enabling individuals to navigate economic transitions, which in turn allows them to continue contributing meaningfully to long-term economic growth.",
  },
];

export default function HomePage({ onNavigate }: HomePageProps) {
  return (
    <div className="relative overflow-hidden">

      {/* Hero Section */}
      <section className="relative z-10 pt-12 sm:pt-24 pb-10 sm:pb-20 px-4 text-center max-w-5xl mx-auto">
        <div className="liquid-glass-strong px-5 py-10 sm:px-14 sm:py-16 mx-auto max-w-3xl">
          {/* Badge */}
          <div
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full mb-6 sm:mb-8 text-xs font-semibold tracking-widest uppercase"
            style={{
              background: "rgba(52, 211, 100, 0.12)",
              color: "hsl(142, 65%, 60%)",
            }}
          >
            <Leaf className="w-3 h-3 flex-shrink-0" />
            <span>Longevity Economy Shapers Taskforce</span>
          </div>

          {/* Headline */}
          <h1
            className="text-3xl sm:text-5xl md:text-6xl lg:text-7xl font-bold leading-tight mb-4 sm:mb-6"
            style={{ fontFamily: "'Space Grotesk', sans-serif", letterSpacing: "-1px" }}
          >
            <span className="text-gradient-green">Shaping the Future</span>
            <br />
            <span className="text-white">of Longevity</span>
          </h1>

          {/* Subheadline */}
          <p
            className="text-sm sm:text-lg md:text-xl max-w-2xl mx-auto mb-8 sm:mb-10 leading-relaxed"
            style={{ color: "hsl(145, 15%, 72%)" }}
          >
            A global taskforce of leaders, innovators, and changemakers collaborating to build equitable,
            inclusive, and thriving longevity economies worldwide.
          </p>

          {/* CTAs */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4">
            <button
              onClick={() => onNavigate("people")}
              data-testid="button-hero-explore-people"
              className="group w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-full text-sm font-semibold interactive glow-green"
              style={{
                background: "linear-gradient(135deg, hsl(142, 65%, 38%) 0%, hsl(160, 60%, 40%) 100%)",
                color: "white",
                boxShadow: "inset 0px 1px 0px rgba(255,255,255,0.2), 0 4px 24px rgba(52, 211, 100, 0.3)",
              }}
            >
              <Users className="w-4 h-4" />
              Meet the Shapers
              <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5" />
            </button>

            <button
              onClick={() => onNavigate("projects")}
              data-testid="button-hero-explore-projects"
              className="liquid-glass-strong w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-full text-sm font-semibold interactive"
              style={{ color: "hsl(142, 60%, 65%)" }}
            >
              <FolderOpen className="w-4 h-4" />
              Explore Projects
            </button>
          </div>
        </div>
      </section>

      {/* Longevity Economy Principles */}
      <section className="relative z-10 max-w-5xl mx-auto px-4 pb-8 sm:pb-24">
        <div className="text-center mb-8 sm:mb-12">
          <h2
            className="text-xl sm:text-3xl md:text-4xl font-bold mb-3"
            style={{ color: "hsl(140, 15%, 92%)" }}
          >
            Longevity Economy Principles
          </h2>
          <p className="text-xs sm:text-base max-w-xl mx-auto px-2" style={{ color: "hsl(145, 12%, 60%)" }}>
            The five core principles guiding our work to build sustainable, equitable longevity economies worldwide.
          </p>
        </div>

        <div className="flex flex-col gap-2.5 sm:gap-3">
          {PRINCIPLES.map((principle, i) => {
            const Icon = principle.icon;
            return (
              <div
                key={i}
                className="liquid-glass p-4 sm:p-6 flex gap-4 sm:gap-5 items-start interactive"
                data-testid={`card-principle-${i + 1}`}
              >
                {/* Icon + number column */}
                <div className="flex flex-col items-center gap-1.5 flex-shrink-0">
                  <div
                    className="rounded-xl p-2 sm:p-2.5"
                    style={{
                      background: "linear-gradient(135deg, hsl(142, 65%, 18%) 0%, hsl(160, 60%, 20%) 100%)",
                    }}
                  >
                    <Icon className="w-4 h-4 sm:w-5 sm:h-5" style={{ color: "hsl(142, 65%, 60%)" }} />
                  </div>
                  <span
                    className="text-xs font-bold tabular-nums"
                    style={{ color: "hsl(142, 50%, 38%)" }}
                  >
                    {String(i + 1).padStart(2, "0")}
                  </span>
                </div>

                {/* Content */}
                <div className="min-w-0">
                  <h3
                    className="font-semibold text-sm sm:text-lg mb-1 sm:mb-1.5 leading-snug"
                    style={{ color: "hsl(140, 15%, 92%)" }}
                  >
                    {principle.title}
                  </h3>
                  <p className="text-xs sm:text-sm leading-relaxed" style={{ color: "hsl(145, 12%, 58%)" }}>
                    {principle.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Bottom CTA band */}
      <section className="relative z-10 max-w-5xl mx-auto px-4 pb-10 sm:pb-24">
        <div className="liquid-glass-strong p-6 sm:p-12 text-center">
          <p
            className="text-xs font-semibold tracking-widest uppercase mb-3 sm:mb-4"
            style={{ color: "hsl(142, 55%, 55%)" }}
          >
            Get Involved
          </p>
          <h2
            className="text-xl sm:text-3xl md:text-4xl font-bold mb-3 sm:mb-4"
            style={{ fontFamily: "'Space Grotesk', sans-serif", color: "white" }}
          >
            Join the Longevity Movement
          </h2>
          <p
            className="text-xs sm:text-base max-w-md mx-auto mb-6 sm:mb-8 leading-relaxed"
            style={{ color: "hsl(145, 12%, 62%)" }}
          >
            Explore our global community of shapers and projects driving meaningful change in the longevity economy.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4">
            <button
              onClick={() => onNavigate("people")}
              data-testid="button-cta-people"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full text-sm font-semibold interactive"
              style={{
                background: "linear-gradient(135deg, hsl(142, 65%, 38%), hsl(160, 60%, 40%))",
                color: "white",
                boxShadow: "inset 0px 1px 0px rgba(255,255,255,0.2), 0 4px 20px rgba(52, 211, 100, 0.25)",
              }}
            >
              <Users className="w-4 h-4" />
              View People
            </button>
            <button
              onClick={() => onNavigate("projects")}
              data-testid="button-cta-projects"
              className="liquid-glass w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full text-sm font-semibold interactive"
              style={{ color: "hsl(140, 15%, 85%)" }}
            >
              <FolderOpen className="w-4 h-4" />
              View Projects
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
