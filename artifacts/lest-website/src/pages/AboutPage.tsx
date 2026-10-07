import { useState } from "react";
import {
  Clock, Zap, CheckCircle2, LifeBuoy, Users2,
  ChevronLeft, ChevronRight, CircleDot, Layers, XCircle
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
    color: "var(--content-link)",
  },
  {
    principles: "Principle 3 + Principle 5",
    description: "Promoting healthy aging driven by intentional social connection and community building.",
    color: "var(--content-accent)",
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

function SectionHead({ eyebrow, title, sub, icon }: { eyebrow: string; title: string; sub?: string; icon?: React.ReactNode }) {
  return (
    <div className="mb-6 sm:mb-8">
      <p className="pb-eyebrow mb-2 inline-flex items-center gap-2" style={{ color: "var(--content-accent)" }}>{icon}{eyebrow}</p>
      <h3 className="pb-display text-3xl sm:text-5xl">{title}</h3>
      {sub && <p className="text-sm sm:text-base mt-3 max-w-2xl" style={{ color: "var(--grey)" }}>{sub}</p>}
    </div>
  );
}

export default function AboutPage() {
  const [activeSlide, setActiveSlide] = useState(0);
  const prev = () => setActiveSlide((i) => (i === 0 ? PRINCIPLES.length - 1 : i - 1));
  const next = () => setActiveSlide((i) => (i === PRINCIPLES.length - 1 ? 0 : i + 1));
  const principle = PRINCIPLES[activeSlide];

  return (
    <div className="space-y-14 sm:space-y-20 pb-4">
      <div className="pb-gradient-block rounded-3xl p-6 sm:p-12" style={{ background: "var(--definition-background)" }}>
        <p className="pb-eyebrow mb-3" style={{ color: "var(--content-link)" }}>Definition</p>
        <h2 className="pb-display text-3xl sm:text-5xl mb-5" style={{ color: "var(--definition-text)" }}>
          What counts as a Longevity Economy project?
        </h2>
        <p className="text-base sm:text-lg leading-relaxed max-w-3xl" style={{ color: "var(--definition-text)" }}>
          A Longevity Economy (LE) project is not restricted to serving older populations — it is designed to
          empower <strong>all generations</strong>. Whether helping gig-economy
          workers build long-term savings or designing urban spaces that foster community connection, the defining
          factor is that the project creates{" "}
          <strong>capacity-building for longer lives</strong>.
        </p>
      </div>

      <div>
        <SectionHead eyebrow="Required" title="3 Core Criteria" sub="All three must be met to qualify as a true LE project." />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {CORE_CRITERIA.map((c, idx) => {
            const Icon = c.icon;
            const bg = ["var(--gradient-blue)", "var(--gradient-green)", "linear-gradient(135deg, #18263F, #184093)"][idx];
            return (
              <div key={c.number} className="pb-gradient-block rounded-2xl p-6 flex flex-col gap-3" style={{ background: bg, color: "var(--linen)" }}>
                <div className="flex items-center justify-between">
                  <Icon className="w-6 h-6" style={{ color: "var(--bright-green)" }} />
                  <span className="text-4xl font-extrabold tabular-nums" style={{ letterSpacing: "-0.04em" }}>{c.number}</span>
                </div>
                <h4 className="text-xl">{c.title}</h4>
                <p className="text-sm font-semibold italic leading-relaxed" style={{ color: "var(--horizon)" }}>"{c.question}"</p>
                <p className="text-sm leading-relaxed mt-auto" style={{ color: "#E6EEF4" }}>{c.description}</p>
              </div>
            );
          })}
        </div>
      </div>

      <div>
        <SectionHead eyebrow="Recommended" title="Flexible Criteria" sub="Strong LE projects incorporate at least one of these." />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {FLEXIBLE_CRITERIA.map((c) => {
            const Icon = c.icon;
            return (
              <div key={c.title} className="pb-card p-5 sm:p-6 flex gap-4 items-start">
                <div className="rounded-lg p-2.5 flex-shrink-0" style={{ background: "var(--vitality)" }}>
                  <Icon className="w-5 h-5" style={{ color: "var(--deep-green)" }} />
                </div>
                <div>
                  <h4 className="font-extrabold text-base mb-1">{c.title}</h4>
                  <p className="text-sm leading-relaxed" style={{ color: "var(--grey)" }}>{c.description}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div>
        <SectionHead eyebrow="Examples" title="Green Light vs. Red Light" sub="How community projects differ from true Longevity Economy projects." />
        <div className="flex gap-2 overflow-x-auto pb-2 flex-nowrap sm:flex-wrap mb-5" role="group" aria-label="Select principle">
          {PRINCIPLES.map((p, i) => (
            <button
              key={p.number}
              onClick={() => setActiveSlide(i)}
              aria-pressed={activeSlide === i}
              className="flex-shrink-0 px-4 py-2 rounded-lg text-sm font-bold transition-colors"
              style={{
                background: activeSlide === i ? "var(--wef-blue)" : "var(--surface-control)",
                color: activeSlide === i ? "#fff" : "var(--content-strong)",
                border: "1.5px solid " + (activeSlide === i ? "var(--wef-blue)" : "hsl(24 18% 72%)"),
              }}
            >
              P{p.number}
            </button>
          ))}
        </div>

        <div className="pb-card p-5 sm:p-8" aria-live="polite">
          <p className="pb-eyebrow mb-1" style={{ color: "var(--content-accent)" }}>Principle {principle.number}</p>
          <h4 className="text-xl sm:text-2xl mb-6">{principle.title}</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-xl p-5 flex flex-col gap-2" style={{ background: "var(--red-surface)", border: "2px solid var(--error-color)" }}>
              <div className="flex items-center gap-2">
                <XCircle className="w-5 h-5" style={{ color: "var(--error-color)" }} />
                <span className="text-sm font-extrabold" style={{ color: "var(--red-text)" }}>Red Light</span>
              </div>
              <p className="text-sm leading-relaxed" style={{ color: "var(--content-strong)" }}>{principle.red}</p>
            </div>
            <div className="rounded-xl p-5 flex flex-col gap-2" style={{ background: "var(--green-surface)", border: "2px solid var(--green-text)" }}>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5" style={{ color: "var(--green-text)" }} />
                <span className="text-sm font-extrabold" style={{ color: "var(--green-text)" }}>Green Light</span>
              </div>
              <p className="text-sm leading-relaxed" style={{ color: "var(--content-strong)" }}>{principle.green}</p>
            </div>
          </div>

          <div className="flex items-center justify-between mt-6">
            <button onClick={prev} className="pb-btn pb-btn-ghost" style={{ padding: ".5rem .9rem" }}>
              <ChevronLeft className="w-4 h-4" /> Prev
            </button>
            <div className="flex gap-1.5">
              {PRINCIPLES.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setActiveSlide(i)}
                  aria-label={`Go to principle ${i + 1}`}
                  className="rounded-full transition-all duration-200"
                  style={{ width: activeSlide === i ? 22 : 8, height: 8, background: activeSlide === i ? "var(--wef-blue)" : "var(--horizon)" }}
                />
              ))}
            </div>
            <button onClick={next} className="pb-btn pb-btn-ghost" style={{ padding: ".5rem .9rem" }}>
              Next <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      <div>
        <SectionHead eyebrow="Multiply your impact" icon={<Layers className="w-4 h-4" />} title="Combining Principles" sub="Strong projects often hit multiple principles simultaneously — maximizing systemic impact." />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {COMBINATIONS.map((c) => (
            <div key={c.principles} className="pb-card p-5 sm:p-6 flex flex-col gap-3">
              <div className="flex items-center gap-2">
                <CircleDot className="w-4 h-4 flex-shrink-0" style={{ color: c.color }} />
                <span className="text-sm font-extrabold" style={{ color: c.color }}>{c.principles}</span>
              </div>
              <p className="text-base leading-relaxed">{c.description}</p>
            </div>
          ))}
        </div>
      </div>

      <div>
        <SectionHead eyebrow="Framework" title="Mapping to I-SHAPE" sub="LE Projects fulfill both the LE Principles and GSC's project criteria within I-SHAPE Impact Areas (Inclusion, Skills, Health, Aid, Planet, Engagement)." />
        <div className="pb-card overflow-hidden">
          <div className="grid grid-cols-[1.3fr_1fr_1fr] gap-3 pb-eyebrow px-3 sm:px-5 py-3" style={{ background: "var(--navy)", color: "var(--linen)" }}>
            <span>Longevity Principle</span>
            <span>Primary I-SHAPE</span>
            <span>Secondary I-SHAPE</span>
          </div>
          {ISHAPE_ROWS.map((row, i) => (
            <div
              key={row.principle}
              className="grid grid-cols-[1.3fr_1fr_1fr] gap-3 px-3 sm:px-5 py-4 border-t items-start"
              style={{ background: i % 2 === 0 ? "var(--table-row)" : "var(--table-row-alt)" }}
            >
              <div className="min-w-0">
                <p className="text-sm font-extrabold" style={{ color: "var(--content-link)" }}>{row.principle}</p>
                <p className="text-xs leading-snug mt-0.5 break-words" style={{ color: "var(--grey)" }}>{row.subtitle}</p>
              </div>
              <div className="min-w-0">
                <span className="inline-block px-2.5 py-0.5 rounded-full text-xs font-bold mb-1" style={{ background: "var(--wef-blue)", color: "#fff" }}>{row.primary}</span>
                {row.primarySub && <p className="text-xs break-words" style={{ color: "var(--grey)" }}>{row.primarySub}</p>}
              </div>
              <div className="min-w-0">
                <span className="inline-block px-2.5 py-0.5 rounded-full text-xs font-bold mb-1" style={{ background: "var(--horizon)", color: "var(--navy)" }}>{row.secondary}</span>
                {row.secondarySub && <p className="text-xs break-words" style={{ color: "var(--grey)" }}>{row.secondarySub}</p>}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
