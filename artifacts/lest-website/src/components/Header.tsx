export default function Header() {
  return (
    <header className="pb-page-hero w-full">
      <div className="max-w-5xl mx-auto px-4 py-10">
        <span className="pb-eyebrow" style={{ color: "var(--le-wef-navy)" }}>LEST</span>
        <h1 className="pb-display text-3xl sm:text-5xl mt-3" style={{ color: "var(--le-ink)" }}>
          Longevity Economy<br />Shapers Taskforce
        </h1>
        <p className="mt-4 text-sm sm:text-base max-w-xl" style={{ color: "var(--le-graphite)" }}>
          A global network shaping the longevity economy through collaboration, innovation, and purpose-driven action.
        </p>
      </div>
    </header>
  );
}
