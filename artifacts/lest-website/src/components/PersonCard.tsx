import { User, ExternalLink, Building2, Globe } from "lucide-react";

interface PersonCardProps {
  name: string;
  title: string;
  organization: string;
  country: string;
  bio: string;
  linkedin: string;
  image: string;
}

export default function PersonCard({ name, title, organization, country, bio, linkedin, image }: PersonCardProps) {
  const initials = name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div
      className="glass-card rounded-2xl overflow-hidden flex flex-col hover:border-green-900 transition-all duration-200 group"
      style={{ borderColor: "rgba(52, 211, 100, 0.1)" }}
      data-testid={`card-person-${name.replace(/\s+/g, "-").toLowerCase()}`}
    >
      <div
        className="h-1 w-full"
        style={{
          background: "linear-gradient(90deg, hsl(142, 65%, 38%), hsl(160, 60%, 42%))",
        }}
      />
      <div className="p-5 flex flex-col gap-3 flex-1">
        <div className="flex items-start gap-4">
          {image ? (
            <img
              src={image}
              alt={name}
              className="w-13 h-13 rounded-full object-cover flex-shrink-0"
              style={{ border: "2px solid rgba(52, 211, 100, 0.2)", width: "52px", height: "52px" }}
              onError={(e) => {
                (e.target as HTMLImageElement).style.display = "none";
              }}
            />
          ) : (
            <div
              className="rounded-full flex items-center justify-center flex-shrink-0 text-white font-semibold text-base"
              style={{
                width: "52px",
                height: "52px",
                background: "linear-gradient(135deg, hsl(142, 65%, 28%), hsl(160, 60%, 32%))",
                border: "2px solid rgba(52, 211, 100, 0.15)",
              }}
            >
              {initials || <User className="w-5 h-5" />}
            </div>
          )}
          <div className="min-w-0 flex-1">
            <h3
              className="font-semibold text-sm leading-snug truncate"
              style={{ color: "hsl(140, 15%, 90%)" }}
              data-testid={`text-name-${name.replace(/\s+/g, "-").toLowerCase()}`}
            >
              {name}
            </h3>
            {title && (
              <p
                className="text-xs mt-0.5 line-clamp-2 leading-snug"
                style={{ color: "hsl(142, 50%, 55%)" }}
              >
                {title}
              </p>
            )}
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          {organization && (
            <div className="flex items-center gap-1.5 text-xs" style={{ color: "hsl(145, 12%, 48%)" }}>
              <Building2 className="w-3.5 h-3.5 flex-shrink-0" style={{ color: "hsl(142, 50%, 45%)" }} />
              <span className="truncate">{organization}</span>
            </div>
          )}
          {country && country.toLowerCase() !== "country" && (
            <div className="flex items-center gap-1.5 text-xs" style={{ color: "hsl(145, 12%, 48%)" }}>
              <Globe className="w-3.5 h-3.5 flex-shrink-0" style={{ color: "hsl(142, 50%, 45%)" }} />
              <span className="truncate">{country}</span>
            </div>
          )}
        </div>

        {bio && (
          <p
            className="text-xs leading-relaxed line-clamp-3 flex-1"
            style={{ color: "hsl(145, 10%, 50%)" }}
          >
            {bio}
          </p>
        )}

        {linkedin && (
          <a
            href={linkedin.startsWith("http") ? linkedin : `https://${linkedin}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-medium mt-auto pt-1 transition-opacity hover:opacity-70"
            style={{ color: "hsl(142, 60%, 55%)" }}
            data-testid={`link-linkedin-${name.replace(/\s+/g, "-").toLowerCase()}`}
          >
            <ExternalLink className="w-3 h-3" />
            LinkedIn
          </a>
        )}
      </div>
    </div>
  );
}
