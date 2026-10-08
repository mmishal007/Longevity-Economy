import { useState } from "react";
import {
  Clock, Zap, CheckCircle2, LifeBuoy, Users2,
  ChevronLeft, ChevronRight, ChevronDown, XCircle, BookOpen, ArrowUpRight
} from "lucide-react";

const PLAYBOOK_URL = "https://reports.weforum.org/docs/WEF_The_Longevity_Economy_Playbook_Designing_the_Future_for_an_Ageing_World_2026.pdf";
const PRINCIPLES_REPORT_URL = "https://www3.weforum.org/docs/WEF_Longevity_Economy_Principles_2024.pdf";
const RELATED_RESOURCES = [
  {
    title: "Longevity Economy Taskforce",
    description: "Meet the Global Shapers working on longevity.",
    href: "https://www.globalshapers.org/longevityeconomytaskforce",
  },
  {
    title: "Financial Resilience for Every Generation",
    description: "Explore the World Economic Forum initiative.",
    href: "https://initiatives.weforum.org/financial-resilience-for-every-generation/home",
  },
  {
    title: "Life in 2050",
    description: "Step into an interactive experience about a future shaped by longer lives.",
    href: "https://life-in-2050-longevity-economy-game.vercel.app/",
    testId: "link-about-life-2050-game",
  },
];

const CORE_CRITERIA = [
  {
    icon: Clock,
    number: "01",
    title: "10-Year Horizon",
    question: "Does the project consider impact over a decade or more?",
    description: "Plan for lasting resilience, not only today's immediate needs.",
  },
  {
    icon: Zap,
    number: "02",
    title: "Capacity vs. Relief",
    question: "Does it build long-term skills and systems?",
    description: "Build skills, tools and systems that remain useful beyond one-time support.",
  },
  {
    icon: CheckCircle2,
    number: "03",
    title: "Principle Alignment",
    question: "Does it address one or more Longevity Economy Principles?",
    description: "Connect local action to at least one of the six principles.",
  },
];

const FLEXIBLE_CRITERIA = [
  {
    icon: LifeBuoy,
    title: "Life-Stage Transitions",
    description: "Support transitions such as starting work, caregiving or retirement.",
  },
  {
    icon: Users2,
    title: "Multigenerational Integration",
    description: "Bring generations together to learn, work and support each other.",
  },
];

const PRINCIPLES = [
  {
    number: 1,
    title: "Ensure financial resilience across key life events",
    summary: "Help people stay financially secure through changing careers, health needs, caregiving and retirement.",
    red: "Offer one-time help with immediate expenses.",
    green: "Protect lifelong savings through shared parental leave and caregiver pension credits.",
  },
  {
    number: 2,
    title: "Provide universal access to impartial financial education",
    summary: "Make trusted financial guidance available throughout life, so people can plan for longer, less predictable futures.",
    red: "Teach people to use a banking app in a single workshop.",
    green: "Build a continuing financial education programme covering digital tools, saving and long-term planning.",
  },
  {
    number: 3,
    title: "Prioritize healthy ageing",
    summary: "Support physical and mental well-being across life, with prevention and fair access to care.",
    red: "Provide support only after an acute health crisis.",
    green: "Train volunteers to offer ongoing, preventive well-being support to isolated older adults.",
  },
  {
    number: 4,
    title: "Evolve jobs and lifelong skill-building",
    summary: "Help people keep learning and contributing through multiple career transitions in a multigenerational workforce.",
    red: "Run a one-off CV workshop for recent graduates.",
    green: "Pair graduates and experienced professionals for ongoing mentorship and shared learning.",
  },
  {
    number: 5,
    title: "Design systems and environments for social connection and purpose",
    summary: "Create places and relationships that help people belong, contribute and stay connected at every age.",
    red: "Build a space for only one age group.",
    green: "Create recurring gatherings that connect younger and older neighbours.",
  },
  {
    number: 6,
    title: "Intentionally address longevity inequalities",
    summary: "Address the barriers that shape who can live longer with health, security and dignity, including gender, race and class.",
    red: "Help newcomers with immediate housing paperwork only.",
    green: "Combine settlement support with access to preventive healthcare and long-term financial guidance.",
  },
];

const PROJECT_STAGES = [
  { title: "Awareness & exploration", description: "Listen to your community and join existing work before designing something new.", question: "What already exists that we could join instead of duplicating?" },
  { title: "Pilot", description: "Test a small programme, gather feedback and focus on the long-term need behind the immediate problem.", question: "Are we treating a symptom or testing a lasting solution?" },
  { title: "Project", description: "Run a project for six months or more, ideally with partners and an intergenerational focus.", question: "What lasting change would remain six months after the project ended?" },
  { title: "Model project", description: "Make your approach adaptable so other teams and hubs can build their own versions.", question: "Can another community adapt this without starting from scratch?" },
  { title: "Systemic change", description: "Use evidence and partnerships to bring successful approaches into policy, funding or existing systems.", question: "Do we have evidence that can convince decision-makers?" },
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
  const [activeStage, setActiveStage] = useState(0);
  const prev = () => setActiveSlide((i) => (i === 0 ? PRINCIPLES.length - 1 : i - 1));
  const next = () => setActiveSlide((i) => (i === PRINCIPLES.length - 1 ? 0 : i + 1));
  const principle = PRINCIPLES[activeSlide];

  return (
    <div className="space-y-8 sm:space-y-12 pb-4" data-testid="about-page">
      <div className="pb-flat-block rounded-3xl p-5 sm:p-8" style={{ background: "var(--definition-background)" }}>
        <p className="pb-eyebrow mb-3" style={{ color: "var(--content-link)" }}>Longer lives, better systems</p>
        <h2 className="pb-display text-3xl sm:text-5xl mb-5" style={{ color: "var(--definition-text)" }}>
          What is the longevity economy?
        </h2>
        <p className="text-base sm:text-lg leading-relaxed max-w-3xl" style={{ color: "var(--definition-text)" }}>
          It is about living better, not just longer: building the systems, skills and support that help
          <strong> all generations</strong> live with resilience, well-being, dignity and purpose.
        </p>
        <p className="text-sm leading-relaxed mt-4" style={{ color: "var(--definition-text)" }}>
          Created by the Longevity Economy Global Shapers Taskforce, the playbook connects the World Economic
          Forum’s Longevity Economy Initiative with the Global Shapers Community to turn global principles into local action.
        </p>
        <p className="text-xs leading-relaxed mt-4" style={{ color: "var(--definition-text)" }}>
          Grounded in insights from more than 67 hubs across 57 countries and a review of 237 community projects.
        </p>
        <a href={PLAYBOOK_URL} target="_blank" rel="noopener noreferrer" className="pb-link mt-5" data-testid="link-about-playbook">
          <BookOpen className="w-4 h-4" /> Read the October 2026 playbook <ArrowUpRight className="w-4 h-4" />
        </a>
      </div>

      <section aria-labelledby="related-initiatives-title">
        <h3 id="related-initiatives-title" className="pb-eyebrow mb-3">Explore related work</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {RELATED_RESOURCES.map((initiative) => (
            <a
              key={initiative.href}
              href={initiative.href}
              target="_blank"
              rel="noopener noreferrer"
              className="pb-card p-4 sm:p-5 flex items-start justify-between gap-4 no-underline transition-colors hover:bg-[var(--le-mist)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
              data-testid={"testId" in initiative ? initiative.testId : undefined}
            >
              <span className="min-w-0">
                <span className="block font-bold leading-snug" style={{ color: "var(--content-strong)" }}>{initiative.title}</span>
                <span className="block mt-1 text-sm leading-relaxed" style={{ color: "var(--grey)" }}>{initiative.description}</span>
              </span>
              <ArrowUpRight className="w-4 h-4 shrink-0 mt-0.5" style={{ color: "var(--content-link)" }} aria-hidden="true" />
            </a>
          ))}
        </div>
      </section>

      <div>
        <SectionHead eyebrow="Build for longer lives" title="What makes a longevity project?" sub="Three essentials. Tap each to explore." />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {CORE_CRITERIA.map((c) => {
            const Icon = c.icon;
            return (
              <details key={c.number} className="pb-card pb-about-disclosure p-5" data-testid={`disclosure-criterion-${c.number}`}>
                <summary className="flex items-center gap-3 font-extrabold">
                  <Icon className="w-5 h-5 shrink-0" style={{ color: "var(--content-accent)" }} />
                  <span className="flex-1">{c.title}</span>
                  <ChevronDown className="pb-disclosure-chevron w-4 h-4 shrink-0 transition-transform" />
                </summary>
                <p className="text-sm font-semibold leading-relaxed mt-4">{c.question}</p>
                <p className="text-sm leading-relaxed mt-2" style={{ color: "var(--grey)" }}>{c.description}</p>
              </details>
            );
          })}
        </div>
      </div>

      <details className="pb-card pb-about-disclosure p-5">
        <summary className="flex items-center justify-between gap-3 font-extrabold">
          Make it stronger: connect life stages and generations
          <ChevronDown className="pb-disclosure-chevron w-4 h-4 shrink-0 transition-transform" />
        </summary>
        <p className="text-sm mt-3 mb-4" style={{ color: "var(--grey)" }}>The playbook recommends including at least one of these.</p>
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
      </details>

      <div>
        <SectionHead eyebrow="Shared principles, local action" title="Explore the six principles" sub="Select a principle to see what it means in practice." />
        <a
          href={PRINCIPLES_REPORT_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="pb-link mb-4"
          data-testid="link-wef-principles-report"
        >
          <BookOpen className="w-4 h-4" />
          Read the WEF Longevity Economy Principles report
          <ArrowUpRight className="w-4 h-4" />
        </a>
        <div className="pb-principles-track flex gap-2 overflow-x-auto pb-2 flex-nowrap sm:flex-wrap mb-5" role="group" aria-label="Select principle">
          {PRINCIPLES.map((p, i) => (
            <button
              key={p.number}
              onClick={() => setActiveSlide(i)}
              aria-pressed={activeSlide === i}
              aria-label={`Principle ${p.number}: ${p.title}`}
              data-testid={`button-about-principle-${p.number}`}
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
          <h4 className="text-xl sm:text-2xl mb-3">{principle.title}</h4>
          <p className="text-sm sm:text-base leading-relaxed" style={{ color: "var(--grey)" }}>{principle.summary}</p>
          <details key={principle.number} className="pb-about-disclosure mt-5">
            <summary className="flex items-center justify-between gap-3 text-sm font-bold" style={{ color: "var(--content-link)" }}>
              Compare project approaches <ChevronDown className="pb-disclosure-chevron w-4 h-4 transition-transform" />
            </summary>
            <p className="text-xs mt-3 mb-4" style={{ color: "var(--grey)" }}>Illustrative ideas applying the playbook’s criteria.</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-xl p-5 flex flex-col gap-2" style={{ background: "var(--red-surface)", border: "2px solid var(--error-color)" }}>
              <div className="flex items-center gap-2">
                <XCircle className="w-5 h-5" style={{ color: "var(--error-color)" }} />
                <span className="text-sm font-extrabold" style={{ color: "var(--red-text)" }}>Immediate support</span>
              </div>
              <p className="text-sm leading-relaxed" style={{ color: "var(--content-strong)" }}>{principle.red}</p>
            </div>
            <div className="rounded-xl p-5 flex flex-col gap-2" style={{ background: "var(--green-surface)", border: "2px solid var(--green-text)" }}>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5" style={{ color: "var(--green-text)" }} />
                <span className="text-sm font-extrabold" style={{ color: "var(--green-text)" }}>Lasting resilience</span>
              </div>
              <p className="text-sm leading-relaxed" style={{ color: "var(--content-strong)" }}>{principle.green}</p>
            </div>
          </div>

          </details>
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

      <section>
        <SectionHead eyebrow="Your next step" title="From an idea to lasting change" sub="Explore the playbook’s five-stage project-building model." />
        <div className="grid grid-cols-5 gap-2 mb-4" role="group" aria-label="Project-building stages">
          {PROJECT_STAGES.map((stage, index) => (
            <button key={stage.title} onClick={() => setActiveStage(index)} aria-pressed={activeStage === index}
              aria-label={`Stage ${index + 1}: ${stage.title}`} data-testid={`button-about-stage-${index + 1}`}
              className="pb-btn justify-center rounded-xl min-h-11"
              style={{ background: activeStage === index ? "var(--le-wef-navy)" : "var(--surface-control)", color: activeStage === index ? "#fff" : "var(--content-strong)", border: "1px solid var(--control-border)", padding: ".6rem" }}>
              {index + 1}
            </button>
          ))}
        </div>
        <div className="pb-card p-5 sm:p-6" aria-live="polite">
          <p className="pb-eyebrow mb-2" style={{ color: "var(--content-accent)" }}>Stage {activeStage + 1} of 5</p>
          <h4 className="text-xl font-extrabold">{PROJECT_STAGES[activeStage].title}</h4>
          <p className="text-sm leading-relaxed mt-3" style={{ color: "var(--grey)" }}>{PROJECT_STAGES[activeStage].description}</p>
          <p className="text-sm font-semibold italic leading-relaxed mt-4">{PROJECT_STAGES[activeStage].question}</p>
        </div>
      </section>

      <details className="pb-card pb-about-disclosure p-5">
        <summary className="flex items-center justify-between gap-3 font-extrabold">
          Community framework: mapping to I-SHAPE
          <ChevronDown className="pb-disclosure-chevron w-4 h-4 shrink-0 transition-transform" />
        </summary>
        <p className="text-sm mt-3 mb-4" style={{ color: "var(--grey)" }}>Connect your project to the Global Shapers impact areas: Inclusion, Skills, Health, Aid, Planet and Engagement.</p>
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
      </details>
      <p className="text-xs leading-relaxed" style={{ color: "var(--grey)" }}>
        Adapted from <a href={PLAYBOOK_URL} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">The Longevity Economy Playbook: Designing the Future for an Ageing World</a>, October 2026, pages 4, 6–7 and 20–23. Local project comparisons are illustrative; the I-SHAPE mapping is the community framework.
      </p>
    </div>
  );
}
