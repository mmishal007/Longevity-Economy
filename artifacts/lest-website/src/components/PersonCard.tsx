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
  const initials = name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase();

  return (
    <div
      className="pb-card pb-card-hover overflow-hidden flex flex-col items-center py-7 px-5 gap-3"
      data-testid={`card-person-${name.replace(/\s+/g, "-").toLowerCase()}`}
    >
      {image ? (
        <img
          src={image}
          alt={name}
          className="rounded-full object-cover flex-shrink-0"
          style={{ width: 80, height: 80, border: "3px solid var(--horizon)" }}
          onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
        />
      ) : (
        <div
          className="rounded-full flex items-center justify-center flex-shrink-0 font-extrabold text-xl"
          style={{ width: 80, height: 80, background: "var(--gradient-blue)", color: "var(--linen)" }}
        >
          {initials || <User className="w-6 h-6" />}
        </div>
      )}
      <h3
        className="font-extrabold text-base text-center leading-snug"
        data-testid={`text-name-${name.replace(/\s+/g, "-").toLowerCase()}`}
      >
        {name}
      </h3>
      {country && country.toLowerCase() !== "country" && (
        <p className="text-xs font-semibold text-center" style={{ color: "var(--grey)" }}>{country}</p>
      )}
      {linkedin && (
        <a
          href={linkedin.startsWith("http") ? linkedin : `https://${linkedin}`}
          target="_blank"
          rel="noopener noreferrer"
          className="pb-link"
          data-testid={`link-linkedin-${name.replace(/\s+/g, "-").toLowerCase()}`}
        >
          <Linkedin className="w-3.5 h-3.5" />
          LinkedIn
        </a>
      )}
    </div>
  );
}
