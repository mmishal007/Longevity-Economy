import { useState } from "react";
import {
  Clock, Zap, CheckCircle2, LifeBuoy, Users2,
  ChevronLeft, ChevronRight, CircleDot, Layers
} from "lucide-react";

const CORE_CRITERIA = [
  {
    icon: Clock,
    number: "01",
    title: "10-Year Horizon",
    question: "Does the project consider impact over a decade or more?",
    description: "Rather than just solving today's immediate needs, true LE projects plan for long-term systemic change.",
  },
  {
    icon: Zap,
    number: "02",
    title: "Capacity vs. Relief",
    question: "Does it build long-term skills and systems?",
    description: "Instead of providing one-time aid, LE projects create lasting infrastructure and capability.",
  },
  {
    icon: CheckCircle2,
    number: "03",
    title: "Principle Alignment",
    question: "Does it address one or more Longevity Economy Principles?",
    description: "Every LE project must connect directly to at least one of the Six Longevity Economy Principles.",
  },
];

const FLEXIBLE_CRITERIA = [
  {
    icon: LifeBuoy,
    title: "Life-Stage Transitions",
    description: "Does it support people navigating specific life events — entering the workforce, caregiving, or retirement?",
  },
  {
    icon: Users2,
    title: "Multigenerational Integration",
    description: "Does it intentionally connect different age groups or design for a multigenerational society?",
  },
];

const PRINCIPLES = [
  {
    number: 1,
    title: "Ensure financial resilience across key life events",
    red: "A civic engagement campaign advocating for local businesses to offer extended maternity leave so mothers have more time to bond with their newborns and manage immediate expenses during the first few months.",
    green: "A civic engagement campaign advocating for local businesses and policymakers to implement shared parental leave and caregiver pension credits, ensuring that taking a career break to have children does not disproportionately impact a parent's lifelong financial resilience and retirement savings.",
  },
  {
    number: 2,
    title: "Provide universal access to impartial financial education",
    red: "A series of workshops to young people in their last year of school teaching them digital financial literacy — how to use digital banking apps.",
    green: "A lifelong financial literacy curriculum implemented in local schools that teaches youth digital financial literacy and how to invest and plan for a 100-year life.",
  },
  {
    number: 3,
    title: "Prioritize healthy ageing as foundational for the LE",
    red: "An initiative training local volunteers to provide short-term mental health and well-being support to hospital patients recovering from acute health crises.",
    green: "An initiative training local volunteers to provide continuous, preventive mental health and well-being support to isolated older adults aging in their own homes.",
  },
  {
    number: 4,
    title: "Evolve jobs and lifelong skill-building",
    red: "Resume-writing and interview-prep workshops for recent university graduates.",
    green: "Resume-writing and interview-prep workshops for recent university graduates that incorporate an intergenerational mentorship program, pairing youth with mid-career or retired professionals — while graduates offer reverse-mentoring on digital tools, fostering lifelong skill-building across a multigenerational workforce.",
  },
  {
    number: 5,
    title: "Design systems and environments for social connection",
    red: "Building a playground for children.",
    green: "Creating a recurring \"community salon\" that intentionally connects youth with older adults to combat the loneliness epidemic.",
  },
  {
    number: 6,
    title: "Intentionally address longevity inequalities",
    red: "A legal and social support clinic that helps newly arrived migrants navigate basic housing arrangements to address their immediate settlement needs.",
    green: "A legal and social support clinic that helps newly arrived migrants navigate administrative paperwork, while simultaneously providing information on how to navigate the local healthcare system for long-term preventive medicine.",
  },
];

const COMBINATIONS = [
  {
    principles: "Principle 1 + Principle 6",
    description: "Building financial resilience specifically tailored for marginalized or vulnerable groups.",
    color: "hsl(142, 65%, 35%)",
  },
  {
    principles: "Principle 3 + Principle 5",
    description: "Promoting healthy aging driven by intentional social connection and community building.",
    color: "hsl(160, 55%, 38%)",
  },
];

const ISHAPE_ROWS = [
  {
    principle: "Principle 1",
    subtitle: "Ensure financial resilience across key life events",
    primary: "Inclusion",
    primarySub: "Economic inclusion",
    secondary: "Aid",
    secondarySub: "Supporting vulnerable groups",
  },
  {
    principle: "Principle 2",
    subtitle: "Provide universal access to impartial financial education",
    primary: "Skills",
    primarySub: "Reskilling and financial literacy",
    secondary: "Inclusion",
    secondarySub: "",
  },
  {
    principle: "Principle 3",
    subtitle: "Prioritize healthy ageing as foundational",
    primary: "Health",
    primarySub: "Improve health & well-being",
    secondary: "Planet",
    secondarySub: "Healthy environments",
  },
  {
    principle: "Principle 4",
    subtitle: "Evolve jobs and lifelong skill-building",
    primary: "Skills",
    primarySub: "Future of work & education",
    secondary: "Engagement",
    secondarySub: "",
  },
  {
    principle: "Principle 5",
    subtitle: "Design systems/environments for social connection & purpose",
    primary: "Engagement",
    primarySub: "Strengthen civic/community engagement",
    secondary: "Health",
    secondarySub: "Mental well-being",
  },
  {
    principle: "Principle 6",
    subtitle: "Intentionally address longevity inequalities",
    primary: "Inclusion",
    primarySub: "Gender, race, social equity",
    secondary: "Engagement",
    secondarySub: "",
  },
];

export default function AboutPage() {
  const [activeSlide, setActiveSlide] = useState(0);

  const prev = () => setActiveSlide((i) => (i === 0 ? PRINCIPLES.length - 1 : i - 1));
  const next = () => setActiveSlide((i) => (i === PRINCIPLES.length - 1 ? 0 : i + 1));

  const principle = PRINCIPLES[activeSlide];

  return (
    <div className="space-y-12 sm:space-y-16 pb-4">

      {/* ── Intro ──────────────────────────────────────────────── */}
      <div className="liquid-glass-strong p-6 sm:p-10 text-center">
        <p className="text-xs font-semibold tracking-widest uppercase mb-3" style={{ color: "hsl(142, 55%, 55%)" }}>
          Definition
        </p>
        <h2 className="text-xl sm:text-2xl font-bold mb-4" style={{ color: "hsl(140, 15%, 92%)" }}>
          What counts as a Longevity Economy project?
        </h2>
        <p className="text-sm sm:text-base leading-relaxed max-w-2xl mx-auto" style={{ color: "hsl(145, 12%, 62%)" }}>
          A Longevity Economy (LE) project is not restricted to serving older populations — it is designed to
          empower <strong style={{ color: "hsl(140, 15%, 82%)" }}>all generations</strong>. Whether helping gig-economy
          workers build long-term savings or designing urban spaces that foster community connection, the defining
          factor is that the project creates{" "}
          <strong style={{ color: "hsl(140, 15%, 82%)" }}>capacity-building for longer lives</strong>.
        </p>
      </div>

      {/* ── Core criteria ──────────────────────────────────────── */}
      <div>
        <div className="text-center mb-6">
          <p className="text-xs font-semibold tracking-widest uppercase mb-2" style={{ color: "hsl(142, 55%, 55%)" }}>
            Required
          </p>
          <h3 className="text-lg sm:text-2xl font-bold" style={{ color: "hsl(140, 15%, 92%)" }}>
            3 Core Criteria
          </h3>
          <p className="text-xs sm:text-sm mt-1" style={{ color: "hsl(145, 12%, 55%)" }}>
            All three must be met to qualify as a true LE project.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {CORE_CRITERIA.map((c) => {
            const Icon = c.icon;
            return (
              <div
                key={c.number}
                className="liquid-glass rounded-2xl p-5 sm:p-6 flex flex-col gap-3"
              >
                <div className="flex items-center gap-3">
                  <div
                    className="rounded-xl p-2.5 flex-shrink-0"
                    style={{ background: "linear-gradient(135deg, hsl(142,65%,18%), hsl(160,60%,20%))" }}
                  >
                    <Icon className="w-4 h-4" style={{ color: "hsl(142, 65%, 60%)" }} />
                  </div>
                  <span className="text-2xl font-black tabular-nums" style={{ color: "hsl(142, 40%, 28%)" }}>
                    {c.number}
                  </span>
                </div>
                <h4 className="font-bold text-sm sm:text-base" style={{ color: "hsl(140, 15%, 90%)" }}>
                  {c.title}
                </h4>
                <p className="text-xs italic leading-relaxed" style={{ color: "hsl(142, 50%, 55%)" }}>
                  "{c.question}"
                </p>
                <p className="text-xs leading-relaxed mt-auto" style={{ color: "hsl(145, 10%, 55%)" }}>
                  {c.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* ── Flexible criteria ──────────────────────────────────── */}
      <div>
        <div className="text-center mb-6">
          <p className="text-xs font-semibold tracking-widest uppercase mb-2" style={{ color: "hsl(160, 50%, 48%)" }}>
            Recommended
          </p>
          <h3 className="text-lg sm:text-2xl font-bold" style={{ color: "hsl(140, 15%, 92%)" }}>
            Flexible Criteria
          </h3>
          <p className="text-xs sm:text-sm mt-1" style={{ color: "hsl(145, 12%, 55%)" }}>
            Strong LE projects incorporate at least one of these.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-2xl mx-auto">
          {FLEXIBLE_CRITERIA.map((c) => {
            const Icon = c.icon;
            return (
              <div
                key={c.title}
                className="liquid-glass rounded-2xl p-5 flex gap-4 items-start"
              >
                <div
                  className="rounded-xl p-2.5 flex-shrink-0"
                  style={{ background: "rgba(52, 211, 100, 0.08)", border: "1px solid rgba(52,211,100,0.15)" }}
                >
                  <Icon className="w-4 h-4" style={{ color: "hsl(142, 60%, 58%)" }} />
                </div>
                <div>
                  <h4 className="font-semibold text-sm mb-1" style={{ color: "hsl(140, 15%, 90%)" }}>
                    {c.title}
                  </h4>
                  <p className="text-xs leading-relaxed" style={{ color: "hsl(145, 10%, 55%)" }}>
                    {c.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ── Green / Red carousel ───────────────────────────────── */}
      <div>
        <div className="text-center mb-6">
          <p className="text-xs font-semibold tracking-widest uppercase mb-2" style={{ color: "hsl(142, 55%, 55%)" }}>
            Examples
          </p>
          <h3 className="text-lg sm:text-2xl font-bold" style={{ color: "hsl(140, 15%, 92%)" }}>
            Green Light vs. Red Light
          </h3>
          <p className="text-xs sm:text-sm mt-1" style={{ color: "hsl(145, 12%, 55%)" }}>
            How community projects differ from true Longevity Economy projects.
          </p>
        </div>

        {/* Principle selector pills */}
        <div className="flex gap-2 overflow-x-auto pb-2 justify-center flex-nowrap sm:flex-wrap mb-5 px-1">
          {PRINCIPLES.map((p, i) => (
            <button
              key={p.number}
              onClick={() => setActiveSlide(i)}
              className="flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold transition-all duration-150 interactive"
              style={{
                background: activeSlide === i ? "rgba(52,211,100,0.18)" : "rgba(52,211,100,0.06)",
                color: activeSlide === i ? "hsl(142,65%,62%)" : "hsl(145,12%,48%)",
                border: activeSlide === i ? "1px solid rgba(52,211,100,0.3)" : "1px solid rgba(52,211,100,0.1)",
              }}
            >
              P{p.number}
            </button>
          ))}
        </div>

        {/* Slide */}
        <div className="liquid-glass-strong p-5 sm:p-8 relative">
          {/* Principle label */}
          <p className="text-xs font-semibold tracking-wider uppercase mb-1" style={{ color: "hsl(142, 55%, 50%)" }}>
            Principle {principle.number}
          </p>
          <h4 className="font-bold text-sm sm:text-base mb-5 sm:mb-6" style={{ color: "hsl(140, 15%, 88%)" }}>
            {principle.title}
          </h4>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Red */}
            <div
              className="rounded-xl p-4 flex flex-col gap-2"
              style={{ background: "rgba(220, 60, 60, 0.07)", border: "1px solid rgba(220,60,60,0.18)" }}
            >
              <div className="flex items-center gap-2 mb-1">
                <span className="text-base">🔴</span>
                <span className="text-xs font-bold" style={{ color: "hsl(0, 70%, 60%)" }}>Red Light</span>
              </div>
              <p className="text-xs leading-relaxed" style={{ color: "hsl(0, 10%, 72%)" }}>
                {principle.red}
              </p>
            </div>

            {/* Green */}
            <div
              className="rounded-xl p-4 flex flex-col gap-2"
              style={{ background: "rgba(52, 211, 100, 0.07)", border: "1px solid rgba(52,211,100,0.2)" }}
            >
              <div className="flex items-center gap-2 mb-1">
                <span className="text-base">🟢</span>
                <span className="text-xs font-bold" style={{ color: "hsl(142, 65%, 58%)" }}>Green Light</span>
              </div>
              <p className="text-xs leading-relaxed" style={{ color: "hsl(140, 10%, 72%)" }}>
                {principle.green}
              </p>
            </div>
          </div>

          {/* Carousel nav */}
          <div className="flex items-center justify-between mt-5">
            <button
              onClick={prev}
              className="interactive flex items-center gap-1 text-xs font-medium px-3 py-1.5 rounded-lg"
              style={{ color: "hsl(145, 12%, 50%)", background: "rgba(52,211,100,0.06)" }}
            >
              <ChevronLeft className="w-4 h-4" /> Prev
            </button>

            {/* Dots */}
            <div className="flex gap-1.5">
              {PRINCIPLES.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setActiveSlide(i)}
                  className="rounded-full transition-all duration-200"
                  style={{
                    width: activeSlide === i ? "18px" : "6px",
                    height: "6px",
                    background: activeSlide === i ? "hsl(142,65%,55%)" : "rgba(52,211,100,0.2)",
                  }}
                />
              ))}
            </div>

            <button
              onClick={next}
              className="interactive flex items-center gap-1 text-xs font-medium px-3 py-1.5 rounded-lg"
              style={{ color: "hsl(145, 12%, 50%)", background: "rgba(52,211,100,0.06)" }}
            >
              Next <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* ── Multi-principle combos ─────────────────────────────── */}
      <div>
        <div className="text-center mb-6">
          <div className="inline-flex items-center gap-2 mb-2">
            <Layers className="w-4 h-4" style={{ color: "hsl(142, 55%, 55%)" }} />
            <p className="text-xs font-semibold tracking-widest uppercase" style={{ color: "hsl(142, 55%, 55%)" }}>
              Multiply your impact
            </p>
          </div>
          <h3 className="text-lg sm:text-2xl font-bold" style={{ color: "hsl(140, 15%, 92%)" }}>
            Combining Principles
          </h3>
          <p className="text-xs sm:text-sm mt-1 max-w-md mx-auto" style={{ color: "hsl(145, 12%, 55%)" }}>
            Strong projects often hit multiple principles simultaneously — maximizing systemic impact.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-2xl mx-auto">
          {COMBINATIONS.map((c) => (
            <div
              key={c.principles}
              className="liquid-glass rounded-2xl p-5 flex flex-col gap-3"
            >
              <div className="flex items-center gap-2">
                <CircleDot className="w-4 h-4 flex-shrink-0" style={{ color: c.color }} />
                <span className="text-xs font-bold" style={{ color: c.color }}>{c.principles}</span>
              </div>
              <p className="text-sm leading-relaxed" style={{ color: "hsl(145, 10%, 62%)" }}>
                {c.description}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* ── I-SHAPE matrix ────────────────────────────────────── */}
      <div>
        <div className="text-center mb-6">
          <p className="text-xs font-semibold tracking-widest uppercase mb-2" style={{ color: "hsl(142, 55%, 55%)" }}>
            Framework
          </p>
          <h3 className="text-lg sm:text-2xl font-bold" style={{ color: "hsl(140, 15%, 92%)" }}>
            Mapping to I-SHAPE
          </h3>
          <p className="text-xs sm:text-sm mt-1 max-w-xl mx-auto" style={{ color: "hsl(145, 12%, 55%)" }}>
            LE Projects fulfill both the LE Principles and GSC's project criteria within I-SHAPE Impact Areas
            (Inclusion, Skills, Health, Aid, Planet, Engagement).
          </p>
        </div>

        <div className="liquid-glass rounded-2xl overflow-hidden">
          {/* Header */}
          <div
            className="grid grid-cols-3 gap-px text-xs font-bold uppercase tracking-wider px-4 py-3"
            style={{ background: "rgba(52,211,100,0.1)", color: "hsl(142, 55%, 55%)" }}
          >
            <span>Longevity Principle</span>
            <span className="text-center">Primary I-SHAPE</span>
            <span className="text-center">Secondary I-SHAPE</span>
          </div>

          {ISHAPE_ROWS.map((row, i) => (
            <div
              key={row.principle}
              className="grid grid-cols-3 gap-px px-4 py-4 border-t"
              style={{ borderColor: "rgba(52,211,100,0.06)", background: i % 2 === 0 ? "transparent" : "rgba(52,211,100,0.02)" }}
            >
              <div className="pr-3">
                <p className="text-xs font-semibold" style={{ color: "hsl(142, 55%, 58%)" }}>{row.principle}</p>
                <p className="text-xs leading-snug mt-0.5" style={{ color: "hsl(145, 10%, 52%)" }}>{row.subtitle}</p>
              </div>
              <div className="text-center px-2">
                <span
                  className="inline-block px-2 py-0.5 rounded-full text-xs font-semibold mb-0.5"
                  style={{ background: "rgba(52,211,100,0.12)", color: "hsl(142, 65%, 60%)" }}
                >
                  {row.primary}
                </span>
                {row.primarySub && (
                  <p className="text-xs" style={{ color: "hsl(145, 10%, 48%)" }}>{row.primarySub}</p>
                )}
              </div>
              <div className="text-center px-2">
                <span
                  className="inline-block px-2 py-0.5 rounded-full text-xs font-semibold mb-0.5"
                  style={{ background: "rgba(52,211,100,0.07)", color: "hsl(142, 50%, 52%)" }}
                >
                  {row.secondary}
                </span>
                {row.secondarySub && (
                  <p className="text-xs" style={{ color: "hsl(145, 10%, 48%)" }}>{row.secondarySub}</p>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}
