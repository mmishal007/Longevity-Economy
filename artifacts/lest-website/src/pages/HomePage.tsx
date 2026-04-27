import { ArrowRight, Leaf, Users, FolderOpen, Globe, TrendingUp, Shield, Zap } from "lucide-react";

interface HomePageProps {
  onNavigate: (tab: string) => void;
}

const STATS = [
  { value: "24+", label: "Member Countries" },
  { value: "2", label: "Steering Committee" },
  { value: "22+", label: "Shapers" },
  { value: "1", label: "Taskforce" },
];

const PILLARS = [
  {
    icon: Globe,
    title: "Global Network",
    description: "Connecting longevity economy leaders across continents to share knowledge and drive systemic change.",
  },
  {
    icon: TrendingUp,
    title: "Economic Impact",
    description: "Shaping policies and practices that harness the full potential of the longevity economy worldwide.",
  },
  {
    icon: Shield,
    title: "Inclusive Futures",
    description: "Ensuring the benefits of longevity are equitably distributed across all communities and generations.",
  },
  {
    icon: Zap,
    title: "Innovation-Driven",
    description: "Accelerating breakthrough solutions in health, finance, work, and social systems for longer lives.",
  },
];

export default function HomePage({ onNavigate }: HomePageProps) {
  return (
    <div className="relative overflow-hidden">
      {/* Background glow orbs */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div
          className="absolute -top-40 -left-40 w-[600px] h-[600px] rounded-full opacity-20"
          style={{
            background: "radial-gradient(circle, hsl(142, 70%, 35%) 0%, transparent 70%)",
            filter: "blur(60px)",
          }}
        />
        <div
          className="absolute top-1/3 -right-32 w-[500px] h-[500px] rounded-full opacity-15"
          style={{
            background: "radial-gradient(circle, hsl(160, 65%, 38%) 0%, transparent 70%)",
            filter: "blur(80px)",
          }}
        />
        <div
          className="absolute bottom-0 left-1/3 w-[400px] h-[400px] rounded-full opacity-10"
          style={{
            background: "radial-gradient(circle, hsl(120, 55%, 30%) 0%, transparent 70%)",
            filter: "blur(100px)",
          }}
        />
      </div>

      {/* Hero Section */}
      <section className="relative z-10 pt-24 pb-20 px-4 text-center max-w-5xl mx-auto">
        {/* Badge */}
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full mb-8 text-xs font-semibold tracking-widest uppercase"
          style={{
            background: "rgba(52, 211, 100, 0.1)",
            border: "1px solid rgba(52, 211, 100, 0.25)",
            color: "hsl(142, 65%, 60%)",
          }}
        >
          <Leaf className="w-3 h-3" />
          Longevity Economy Shapers Taskforce
        </div>

        {/* Headline */}
        <h1
          className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold leading-tight mb-6"
          style={{ fontFamily: "'Space Grotesk', sans-serif", letterSpacing: "-1.5px" }}
        >
          <span className="text-gradient-green">Shaping the Future</span>
          <br />
          <span className="text-white">of Longevity</span>
        </h1>

        {/* Subheadline */}
        <p
          className="text-base sm:text-lg md:text-xl max-w-2xl mx-auto mb-10 leading-relaxed"
          style={{ color: "hsl(145, 15%, 60%)", letterSpacing: "-0.3px" }}
        >
          A global taskforce of leaders, innovators, and changemakers collaborating to build equitable,
          inclusive, and thriving longevity economies worldwide.
        </p>

        {/* CTAs */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <button
            onClick={() => onNavigate("people")}
            data-testid="button-hero-explore-people"
            className="group inline-flex items-center gap-2.5 px-7 py-3.5 rounded-2xl text-sm font-semibold transition-all duration-200 hover:scale-[1.03] glow-green"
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
            className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-2xl text-sm font-semibold transition-all duration-200 hover:scale-[1.02]"
            style={{
              background: "rgba(52, 211, 100, 0.08)",
              border: "1px solid rgba(52, 211, 100, 0.2)",
              color: "hsl(142, 60%, 65%)",
              boxShadow: "inset 0px 1px 0px rgba(52, 211, 100, 0.1)",
            }}
          >
            <FolderOpen className="w-4 h-4" />
            Explore Projects
          </button>
        </div>
      </section>

      {/* Stats row */}
      <section className="relative z-10 max-w-4xl mx-auto px-4 pb-20">
        <div
          className="grid grid-cols-2 md:grid-cols-4 gap-px rounded-2xl overflow-hidden"
          style={{ background: "rgba(52, 211, 100, 0.08)", border: "1px solid rgba(52, 211, 100, 0.12)" }}
        >
          {STATS.map((stat, i) => (
            <div
              key={i}
              className="flex flex-col items-center justify-center py-7 px-4 text-center"
              style={{ background: "hsl(150, 20%, 7%)" }}
              data-testid={`stat-${stat.label.replace(/\s+/g, "-").toLowerCase()}`}
            >
              <span
                className="text-3xl font-bold mb-1"
                style={{ color: "hsl(142, 65%, 55%)", fontFamily: "'Space Grotesk', sans-serif" }}
              >
                {stat.value}
              </span>
              <span className="text-xs font-medium" style={{ color: "hsl(145, 12%, 50%)" }}>
                {stat.label}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Pillars Section */}
      <section className="relative z-10 max-w-5xl mx-auto px-4 pb-24">
        <div className="text-center mb-12">
          <h2
            className="text-2xl sm:text-3xl md:text-4xl font-bold mb-4"
            style={{ fontFamily: "'Space Grotesk', sans-serif", color: "hsl(140, 15%, 90%)" }}
          >
            Our Focus Areas
          </h2>
          <p className="text-sm sm:text-base max-w-xl mx-auto" style={{ color: "hsl(145, 12%, 52%)" }}>
            The LEST Taskforce operates across four key pillars to shape the longevity economy.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {PILLARS.map((pillar, i) => {
            const Icon = pillar.icon;
            return (
              <div
                key={i}
                className="glass-card rounded-2xl p-6 flex gap-4 group hover:border-green-800 transition-all duration-200"
                data-testid={`card-pillar-${pillar.title.replace(/\s+/g, "-").toLowerCase()}`}
              >
                <div
                  className="rounded-xl p-2.5 h-fit flex-shrink-0 mt-0.5"
                  style={{
                    background: "rgba(52, 211, 100, 0.1)",
                    border: "1px solid rgba(52, 211, 100, 0.2)",
                  }}
                >
                  <Icon className="w-5 h-5" style={{ color: "hsl(142, 65%, 55%)" }} />
                </div>
                <div>
                  <h3
                    className="font-semibold text-base mb-2"
                    style={{ color: "hsl(140, 15%, 90%)" }}
                  >
                    {pillar.title}
                  </h3>
                  <p className="text-sm leading-relaxed" style={{ color: "hsl(145, 12%, 52%)" }}>
                    {pillar.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Bottom CTA band */}
      <section className="relative z-10 max-w-5xl mx-auto px-4 pb-24">
        <div
          className="rounded-3xl p-8 sm:p-12 text-center overflow-hidden relative"
          style={{
            background: "linear-gradient(135deg, hsl(145, 30%, 10%) 0%, hsl(155, 25%, 12%) 100%)",
            border: "1px solid rgba(52, 211, 100, 0.15)",
          }}
        >
          <div
            className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-32 opacity-30"
            style={{
              background: "radial-gradient(ellipse, hsl(142, 65%, 35%) 0%, transparent 70%)",
              filter: "blur(30px)",
            }}
          />
          <p
            className="text-xs font-semibold tracking-widest uppercase mb-4"
            style={{ color: "hsl(142, 55%, 55%)" }}
          >
            Get Involved
          </p>
          <h2
            className="text-2xl sm:text-3xl md:text-4xl font-bold mb-4"
            style={{ fontFamily: "'Space Grotesk', sans-serif", color: "white" }}
          >
            Join the Longevity Movement
          </h2>
          <p
            className="text-sm sm:text-base max-w-md mx-auto mb-8 leading-relaxed"
            style={{ color: "hsl(145, 12%, 58%)" }}
          >
            Explore our global community of shapers and projects driving meaningful change in the longevity economy.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <button
              onClick={() => onNavigate("people")}
              data-testid="button-cta-people"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold transition-all duration-200 hover:scale-[1.02]"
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
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold transition-all duration-200 hover:scale-[1.02]"
              style={{
                background: "rgba(255,255,255,0.05)",
                border: "1px solid rgba(255,255,255,0.1)",
                color: "hsl(140, 15%, 85%)",
              }}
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
