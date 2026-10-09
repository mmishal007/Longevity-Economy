import { useState } from "react";
import { User, Linkedin } from "lucide-react";
import { peoplePhotoUrl } from "@/lib/people";
import { countryFlag } from "@/lib/country";

interface PersonCardProps {
  name: string;
  title: string;
  organization: string;
  country: string;
  bio: string;
  hub?: string;
  tag?: string;
  linkedin: string;
  image: string;
}

export default function PersonCard({ name, title, organization, country, bio, hub = "", tag = "", linkedin, image }: PersonCardProps) {
  const [failedImage, setFailedImage] = useState<string | null>(null);
  const photoUrl = peoplePhotoUrl(image);
  const initials = name.split(/\s+/).filter(Boolean).map((n) => n[0]).join("").slice(0, 2).toUpperCase();
  const slug = name.replace(/\s+/g, "-").toLowerCase();
  const clean = (v: string, ...junk: string[]) => {
    const x = v.trim();
    return x && ![...junk, "n/a", "na", "none", "-", "tbc"].includes(x.toLowerCase()) ? x : "";
  };
  const t = clean(title, "title", "position");
  const org = clean(organization, "organization", "organisation") || clean(hub, "hub");
  const tagText = clean(tag, "special tag", "tag");
  const place = clean(country, "country");
  const showCountry = Boolean(place);
  const flag = countryFlag(place);
  const b = clean(bio, "bio", "description", "about");
  const li = clean(linkedin, "linkedin", "linkedin url", "linkedin profile");

  return (
    <article className="ppl-card" data-testid={`card-person-${slug}`}>
      {photoUrl && failedImage !== photoUrl ? (
        <img src={photoUrl} alt={name} className="ppl-avatar" loading="lazy" decoding="async" referrerPolicy="no-referrer" onError={() => setFailedImage(photoUrl)} />
      ) : (
        <div
          className="ppl-avatar"
          aria-hidden="true"
          data-testid={`avatar-initials-${slug}`}
        >
          {initials || <User className="w-5 h-5" />}
        </div>
      )}
      <div className="ppl-body">
        <div className="ppl-card__heading">
          <h3 className="ppl-name" data-testid={`text-name-${slug}`}>{name}</h3>
          {li && (
            <a
              href={li.startsWith("http") ? li : `https://${li}`}
              target="_blank"
              rel="noopener noreferrer"
              className="pb-link ppl-link"
              aria-label={`${name} on LinkedIn`}
              title={`${name} on LinkedIn`}
              data-testid={`link-linkedin-${slug}`}
            >
              <Linkedin className="w-4 h-4" aria-hidden="true" />
            </a>
          )}
        </div>
        {tagText && <span className="pb-chip ppl-card__tag">{tagText}</span>}
        {t && <p className="ppl-role">{t}</p>}
        {org && <p className="ppl-org">{org}</p>}
        {showCountry && <p className="ppl-country">{flag && <span className="ppl-country__flag" aria-hidden="true">{flag}</span>}<span>{place}</span></p>}
        {b && <p className="ppl-bio">{b}</p>}
      </div>
    </article>
  );
}
