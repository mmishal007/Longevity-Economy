export default function Header() {
  return (
    <header className="w-full" style={{ background: "var(--cover-blue)" }}>
      <div className="max-w-5xl mx-auto px-4 py-10">
        <span className="pb-eyebrow" style={{ color: "var(--horizon)" }}>LEST</span>
        <h1 className="pb-display text-3xl sm:text-5xl mt-3" style={{ color: "var(--linen)" }}>
          Longevity Economy<br />Shapers Taskforce
        </h1>
        <p className="mt-4 text-sm sm:text-base max-w-xl" style={{ color: "var(--horizon)" }}>
          A global network shaping the longevity economy through collaboration, innovation, and purpose-driven action.
        </p>
      </div>
    </header>
  );
}
