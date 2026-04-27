import { Leaf } from "lucide-react";

export default function Header() {
  return (
    <header className="w-full" style={{
      background: "linear-gradient(135deg, hsl(142, 71%, 28%) 0%, hsl(150, 65%, 35%) 40%, hsl(160, 60%, 40%) 100%)"
    }}>
      <div className="max-w-5xl mx-auto px-4 py-8 text-center">
        <div className="flex items-center justify-center gap-3 mb-3">
          <div className="bg-white/20 rounded-full p-2">
            <Leaf className="w-6 h-6 text-white" />
          </div>
          <span className="text-white/80 text-sm font-medium tracking-widest uppercase">
            LEST
          </span>
        </div>
        <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-white leading-tight tracking-tight" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
          Longevity Economy<br className="hidden sm:block" />
          <span className="sm:hidden"> </span>Shapers Taskforce
        </h1>
        <p className="mt-3 text-white/75 text-sm sm:text-base max-w-xl mx-auto leading-relaxed">
          A global network shaping the longevity economy through collaboration, innovation, and purpose-driven action.
        </p>
      </div>
    </header>
  );
}
