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
      className="bg-white rounded-2xl border border-green-100 shadow-sm hover:shadow-md transition-all duration-200 overflow-hidden flex flex-col"
      data-testid={`card-person-${name.replace(/\s+/g, "-").toLowerCase()}`}
    >
      <div
        className="h-2 w-full"
        style={{
          background: "linear-gradient(90deg, hsl(142, 71%, 35%), hsl(160, 60%, 42%))",
        }}
      />
      <div className="p-5 flex flex-col gap-3 flex-1">
        <div className="flex items-start gap-4">
          {image ? (
            <img
              src={image}
              alt={name}
              className="w-14 h-14 rounded-full object-cover border-2 border-green-100 flex-shrink-0"
              onError={(e) => {
                (e.target as HTMLImageElement).style.display = "none";
              }}
            />
          ) : (
            <div
              className="w-14 h-14 rounded-full flex items-center justify-center flex-shrink-0 text-white font-semibold text-lg"
              style={{
                background: "linear-gradient(135deg, hsl(142, 71%, 35%), hsl(160, 60%, 42%))",
              }}
            >
              {initials || <User className="w-6 h-6" />}
            </div>
          )}
          <div className="min-w-0 flex-1">
            <h3
              className="font-semibold text-green-900 text-base leading-snug truncate"
              data-testid={`text-name-${name.replace(/\s+/g, "-").toLowerCase()}`}
            >
              {name}
            </h3>
            {title && (
              <p className="text-green-700 text-sm mt-0.5 line-clamp-2 leading-snug">
                {title}
              </p>
            )}
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          {organization && (
            <div className="flex items-center gap-1.5 text-xs text-green-600">
              <Building2 className="w-3.5 h-3.5 flex-shrink-0" />
              <span className="truncate">{organization}</span>
            </div>
          )}
          {country && (
            <div className="flex items-center gap-1.5 text-xs text-green-600">
              <Globe className="w-3.5 h-3.5 flex-shrink-0" />
              <span className="truncate">{country}</span>
            </div>
          )}
        </div>

        {bio && (
          <p className="text-gray-600 text-sm leading-relaxed line-clamp-3 flex-1">
            {bio}
          </p>
        )}

        {linkedin && (
          <a
            href={linkedin.startsWith("http") ? linkedin : `https://${linkedin}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-medium mt-auto pt-1"
            style={{ color: "hsl(142, 71%, 30%)" }}
            data-testid={`link-linkedin-${name.replace(/\s+/g, "-").toLowerCase()}`}
          >
            <ExternalLink className="w-3.5 h-3.5" />
            LinkedIn
          </a>
        )}
      </div>
    </div>
  );
}
