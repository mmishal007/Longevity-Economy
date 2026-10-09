import { useState } from "react";
import { BookOpen, FolderOpen, ExternalLink, MapPin, Tag } from "lucide-react";
import ProjectContributor from "@/components/projects/ProjectContributor";

interface ProjectCardProps {
  title: string;
  description: string;
  impact: string;
  status: string;
  lead: string;
  category: string;
  link: string;
  authorName?: string | null;
  authorImageUrl?: string | null;
  imageUrl?: string | null;
  featured?: boolean;
}

function StatusBadge({ status }: { status: string }) {
  const s = (status || "").toLowerCase();
  let bg = "var(--horizon)";
  let color = "var(--navy)";
  if (s.includes("active") || s.includes("ongoing")) { bg = "var(--vitality)"; color = "var(--deep-green)"; }
  else if (s.includes("complete") || s.includes("done")) { bg = "var(--forest)"; color = "#fff"; }
  else if (s.includes("plan") || s.includes("proposed")) { bg = "#DDD7FF"; color = "var(--navy)"; }
  return (
    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold" style={{ background: bg, color }}>
      {status}
    </span>
  );
}

export default function ProjectCard({ title, description, impact, status, lead, category, link, authorName, authorImageUrl, imageUrl, featured = false }: ProjectCardProps) {
  const [failedImage, setFailedImage] = useState<string | null>(null);
  return (
    <div
      className="pb-card pb-card-hover overflow-hidden flex flex-col"
      data-testid={`card-project-${title.replace(/\s+/g, "-").toLowerCase()}`}
    >
      <div className="h-2 w-full" style={{ background: "var(--le-signal-blue)" }} />
      {imageUrl && failedImage !== imageUrl && (
        <div className="aspect-[4/3] overflow-hidden bg-[#f5f5f5]">
          <img src={imageUrl} alt={`${title} project illustration`} className="h-full w-full object-contain"
            loading="lazy" onError={() => setFailedImage(imageUrl)} />
        </div>
      )}
      <div className="p-5 flex flex-col gap-3 flex-1">
        <div className="flex items-start gap-3">
          <div className="rounded-lg p-2.5 flex-shrink-0" style={{ background: "var(--horizon)" }}>
            <FolderOpen className="w-4 h-4" style={{ color: "var(--wef-blue)" }} />
          </div>
          <div className="min-w-0 flex-1">
            <h3 className="font-extrabold text-base leading-snug" data-testid={`text-title-${title.replace(/\s+/g, "-").toLowerCase()}`}>
              {title}
            </h3>
            {status && <div className="mt-1.5"><StatusBadge status={status} /></div>}
          </div>
        </div>
        {featured && (
          <span className="inline-flex items-center gap-1.5 self-start rounded-full px-3 py-1 text-[11px] font-bold"
            style={{ background: "var(--horizon)", color: "var(--wef-blue)" }} data-testid="badge-featured-playbook">
            <BookOpen className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            Featured on the playbook
          </span>
        )}
        {description && (
          <p className="text-sm leading-relaxed" style={{ color: "var(--grey)" }}>{description}</p>
        )}
        {impact && (
            <div className="rounded-xl p-3.5" style={{ background: "var(--green-surface)", color: "var(--green-text)" }} data-testid={`text-impact-${title.replace(/\s+/g, "-").toLowerCase()}`}>
            <p className="pb-eyebrow mb-2">Headline impact</p>
            <p className="text-sm leading-relaxed">{impact}</p>
          </div>
        )}
        <div className="flex flex-col gap-1.5 pt-1">
          {lead && (
            <div className="flex items-start gap-1.5 text-xs font-semibold leading-relaxed" style={{ color: "var(--grey)" }}>
              <MapPin className="w-3.5 h-3.5 mt-0.5 flex-shrink-0" style={{ color: "var(--content-accent)" }} />
              <span className="min-w-0 break-words">{lead}</span>
            </div>
          )}
          {category && (
            <div className="flex items-start gap-1.5 text-xs font-semibold leading-relaxed" style={{ color: "var(--grey)" }}>
              <Tag className="w-3.5 h-3.5 mt-0.5 flex-shrink-0" style={{ color: "var(--content-accent)" }} />
              <span className="min-w-0 break-words">{category}</span>
            </div>
          )}
        </div>
        {authorName && (
          <div className="border-t pt-3 mt-1" style={{ borderColor: "var(--le-hairline)" }}>
            <ProjectContributor name={authorName} imageUrl={authorImageUrl} />
          </div>
        )}
        {link && (
          <a
            href={link.startsWith("http") ? link : `https://${link}`}
            target="_blank"
            rel="noopener noreferrer"
            className="pb-link mt-auto"
            data-testid={`link-project-${title.replace(/\s+/g, "-").toLowerCase()}`}
          >
            <ExternalLink className="w-3 h-3" />
            Learn more
          </a>
        )}
      </div>
    </div>
  );
}
