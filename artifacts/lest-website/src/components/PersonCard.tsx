import { User, Linkedin } from "lucide-react";

interface PersonCardProps {
  name: string;
  title: string;
  organization: string;
  country: string;
  bio: string;
  linkedin: string;
  image: string;
}

export default function PersonCard({ name, country, linkedin, image }: PersonCardProps) {
  const initials = name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div
      className="liquid-glass rounded-2xl overflow-hidden flex flex-col items-center interactive group py-7 px-5 gap-3"
      data-testid={`card-person-${name.replace(/\s+/g, "-").toLowerCase()}`}
    >
      {/* Photo */}
      {image ? (
        <img
          src={image}
          alt={name}
          className="rounded-full object-cover flex-shrink-0"
          style={{
            width: "80px",
            height: "80px",
            border: "2px solid rgba(52, 211, 100, 0.25)",
          }}
          onError={(e) => {
            (e.target as HTMLImageElement).style.display = "none";
          }}
        />
      ) : (
        <div
          className="rounded-full flex items-center justify-center flex-shrink-0 text-white font-semibold text-lg"
          style={{
            width: "80px",
            height: "80px",
            background: "linear-gradient(135deg, hsl(142, 65%, 28%), hsl(160, 60%, 32%))",
            border: "2px solid rgba(52, 211, 100, 0.2)",
          }}
        >
          {initials || <User className="w-6 h-6" />}
        </div>
      )}

      {/* Name */}
      <h3
        className="font-semibold text-sm text-center leading-snug"
        style={{ color: "hsl(140, 15%, 90%)" }}
        data-testid={`text-name-${name.replace(/\s+/g, "-").toLowerCase()}`}
      >
        {name}
      </h3>

      {/* Country (if present and not placeholder) */}
      {country && country.toLowerCase() !== "country" && (
        <p className="text-xs text-center" style={{ color: "hsl(145, 12%, 50%)" }}>
          {country}
        </p>
      )}

      {/* LinkedIn */}
      {linkedin && (
        <a
          href={linkedin.startsWith("http") ? linkedin : `https://${linkedin}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-xs font-medium transition-opacity hover:opacity-70"
          style={{ color: "hsl(142, 60%, 55%)" }}
          data-testid={`link-linkedin-${name.replace(/\s+/g, "-").toLowerCase()}`}
        >
          <Linkedin className="w-3.5 h-3.5" />
          LinkedIn
        </a>
      )}
    </div>
  );
}
