import { FolderOpen, ExternalLink, User, Tag } from "lucide-react";

interface ProjectCardProps {
  title: string;
  description: string;
  status: string;
  lead: string;
  category: string;
  link: string;
}

function StatusBadge({ status }: { status: string }) {
  const s = (status || "").toLowerCase();
  let bg = "rgba(255,255,255,0.06)";
  let color = "hsl(145, 12%, 50%)";
  let border = "rgba(255,255,255,0.08)";

  if (s.includes("active") || s.includes("ongoing")) {
    bg = "rgba(52, 211, 100, 0.1)";
    color = "hsl(142, 65%, 58%)";
    border = "rgba(52, 211, 100, 0.2)";
  } else if (s.includes("complete") || s.includes("done")) {
    bg = "rgba(52, 211, 100, 0.15)";
    color = "hsl(142, 65%, 62%)";
    border = "rgba(52, 211, 100, 0.25)";
  } else if (s.includes("plan") || s.includes("proposed")) {
    bg = "rgba(250, 204, 21, 0.1)";
    color = "hsl(45, 80%, 60%)";
    border = "rgba(250, 204, 21, 0.2)";
  }

  return (
    <span
      className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium"
      style={{ background: bg, color, border: `1px solid ${border}` }}
    >
      {status}
    </span>
  );
}

export default function ProjectCard({ title, description, status, lead, category, link }: ProjectCardProps) {
  return (
    <div
      className="glass-card rounded-2xl overflow-hidden flex flex-col transition-all duration-200"
      style={{ borderColor: "rgba(52, 211, 100, 0.1)" }}
      data-testid={`card-project-${title.replace(/\s+/g, "-").toLowerCase()}`}
    >
      <div
        className="h-1 w-full"
        style={{
          background: "linear-gradient(90deg, hsl(160, 60%, 38%), hsl(142, 65%, 38%))",
        }}
      />
      <div className="p-5 flex flex-col gap-3 flex-1">
        <div className="flex items-start gap-3">
          <div
            className="rounded-xl p-2.5 flex-shrink-0"
            style={{
              background: "rgba(52, 211, 100, 0.1)",
              border: "1px solid rgba(52, 211, 100, 0.15)",
            }}
          >
            <FolderOpen className="w-4 h-4" style={{ color: "hsl(142, 65%, 55%)" }} />
          </div>
          <div className="min-w-0 flex-1">
            <h3
              className="font-semibold text-sm leading-snug"
              style={{ color: "hsl(140, 15%, 90%)" }}
              data-testid={`text-title-${title.replace(/\s+/g, "-").toLowerCase()}`}
            >
              {title}
            </h3>
            {status && (
              <div className="mt-1.5">
                <StatusBadge status={status} />
              </div>
            )}
          </div>
        </div>

        {description && (
          <p
            className="text-xs leading-relaxed line-clamp-4 flex-1"
            style={{ color: "hsl(145, 10%, 50%)" }}
          >
            {description}
          </p>
        )}

        <div className="flex flex-col gap-1.5 pt-1">
          {lead && (
            <div className="flex items-center gap-1.5 text-xs" style={{ color: "hsl(145, 12%, 48%)" }}>
              <User className="w-3.5 h-3.5 flex-shrink-0" style={{ color: "hsl(142, 50%, 45%)" }} />
              <span className="truncate">{lead}</span>
            </div>
          )}
          {category && (
            <div className="flex items-center gap-1.5 text-xs" style={{ color: "hsl(145, 12%, 48%)" }}>
              <Tag className="w-3.5 h-3.5 flex-shrink-0" style={{ color: "hsl(142, 50%, 45%)" }} />
              <span className="truncate">{category}</span>
            </div>
          )}
        </div>

        {link && (
          <a
            href={link.startsWith("http") ? link : `https://${link}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-medium mt-auto transition-opacity hover:opacity-70"
            style={{ color: "hsl(142, 60%, 55%)" }}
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
