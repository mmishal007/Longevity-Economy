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
  let bg = "bg-gray-100 text-gray-600";
  if (s.includes("active") || s.includes("ongoing")) bg = "bg-green-100 text-green-700";
  else if (s.includes("complete") || s.includes("done")) bg = "bg-emerald-100 text-emerald-700";
  else if (s.includes("plan") || s.includes("proposed")) bg = "bg-yellow-50 text-yellow-700";
  else if (s.includes("pause") || s.includes("hold")) bg = "bg-orange-50 text-orange-700";

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${bg}`}>
      {status}
    </span>
  );
}

export default function ProjectCard({ title, description, status, lead, category, link }: ProjectCardProps) {
  return (
    <div
      className="bg-white rounded-2xl border border-green-100 shadow-sm hover:shadow-md transition-all duration-200 overflow-hidden flex flex-col"
      data-testid={`card-project-${title.replace(/\s+/g, "-").toLowerCase()}`}
    >
      <div
        className="h-2 w-full"
        style={{
          background: "linear-gradient(90deg, hsl(160, 60%, 38%), hsl(142, 71%, 35%))",
        }}
      />
      <div className="p-5 flex flex-col gap-3 flex-1">
        <div className="flex items-start gap-3">
          <div
            className="rounded-xl p-2.5 flex-shrink-0"
            style={{ background: "linear-gradient(135deg, hsl(142, 71%, 35%), hsl(160, 60%, 42%))" }}
          >
            <FolderOpen className="w-4 h-4 text-white" />
          </div>
          <div className="min-w-0 flex-1">
            <h3
              className="font-semibold text-green-900 text-base leading-snug"
              data-testid={`text-title-${title.replace(/\s+/g, "-").toLowerCase()}`}
            >
              {title}
            </h3>
            {status && (
              <div className="mt-1">
                <StatusBadge status={status} />
              </div>
            )}
          </div>
        </div>

        {description && (
          <p className="text-gray-600 text-sm leading-relaxed line-clamp-4 flex-1">
            {description}
          </p>
        )}

        <div className="flex flex-col gap-1.5 pt-1">
          {lead && (
            <div className="flex items-center gap-1.5 text-xs text-green-600">
              <User className="w-3.5 h-3.5 flex-shrink-0" />
              <span className="truncate">{lead}</span>
            </div>
          )}
          {category && (
            <div className="flex items-center gap-1.5 text-xs text-green-600">
              <Tag className="w-3.5 h-3.5 flex-shrink-0" />
              <span className="truncate">{category}</span>
            </div>
          )}
        </div>

        {link && (
          <a
            href={link.startsWith("http") ? link : `https://${link}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-medium mt-auto pt-1"
            style={{ color: "hsl(142, 71%, 30%)" }}
            data-testid={`link-project-${title.replace(/\s+/g, "-").toLowerCase()}`}
          >
            <ExternalLink className="w-3.5 h-3.5" />
            Learn more
          </a>
        )}
      </div>
    </div>
  );
}
