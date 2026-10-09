import { useEffect, useRef, useState, type FormEvent } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useUser } from "@clerk/react";
import { Link, useSearch } from "wouter";
import {
  getListCommunityProjectsQueryKey,
  getListMyCommunityProjectsQueryKey,
  useCreateCommunityProject,
  useListCommunityProjects,
  type CommunityProjectList,
} from "@workspace/api-client-react";
import { ArrowUpRight, CheckCircle2, Plus, Search, X } from "lucide-react";
import { useGoogleSheetData, PROJECTS_GID } from "@/hooks/useGoogleSheetData";
import ProjectCard from "@/components/ProjectCard";
import LoadingState from "@/components/LoadingState";
import ProjectContributor from "@/components/projects/ProjectContributor";
import ProjectImagePicker, { type ProjectImageState } from "@/components/projects/ProjectImagePicker";
import { playbookProjectImage } from "@/lib/projects/featuredProjects";


export default function ProjectsPage() {
  const { isLoaded, isSignedIn, user } = useUser();
  const searchParams = useSearch();
  const [activeStatus, setActiveStatus] = useState("all");
  const [search, setSearch] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [justPublished, setJustPublished] = useState(false);
  const [imagePath, setImagePath] = useState<string | null>(null);
  const [imageStatus, setImageStatus] = useState<ProjectImageState>("empty");
  const formRef = useRef<HTMLFormElement>(null);
  const queryClient = useQueryClient();
  useEffect(() => {
    if (isSignedIn && new URLSearchParams(searchParams).get("add") === "1") setFormOpen(true);
  }, [isSignedIn, searchParams]);
  const { data, loading: sheetLoading, error: sheetError, available } = useGoogleSheetData(PROJECTS_GID);
  const {
    data: communityData,
    isLoading: communityLoading,
    isError: communityError,
    refetch: refetchCommunityProjects,
  } = useListCommunityProjects({ query: { queryKey: getListCommunityProjectsQueryKey(), staleTime: 0, refetchInterval: 60_000 } });
  const publishProject = useCreateCommunityProject({
    mutation: {
      onSuccess: (project) => {
        queryClient.setQueryData<CommunityProjectList>(
          getListCommunityProjectsQueryKey(),
          (current = []) => [project, ...current.filter((item) => item.id !== project.id)],
        );
        void queryClient.invalidateQueries({ queryKey: getListCommunityProjectsQueryKey() });
        void queryClient.invalidateQueries({ queryKey: getListMyCommunityProjectsQueryKey() });
        formRef.current?.reset();
        setActiveStatus("all");
        setSearch("");
        setFormOpen(false);
        setImagePath(null);
        setImageStatus("empty");
        setJustPublished(true);
      },
    },
  });

  const spreadsheetProjects = (available ? data : [])
    .filter((row) => {
      const title = row["project name"] || row["title"] || row["project"] || row["name"] || "";
      return title.trim().length > 0;
    })
    .map((row) => ({
      id: row["project id"] || "",
      title: row["project name"] || row["title"] || row["project"] || row["name"] || "",
      description: row["what it does"] || row["description"] || row["summary"] || row["details"] || "",
      impact: row["headline impact"] || row["impact"] || row["results"] || "",
      status: row["status"] || row["stage"] || "",
      lead: row["hub location"] || row["shaper hub"] || row["lead"] || row["lead person"] || row["owner"] || row["contact"] || "",
      category: row["principles"] || row["category"] || row["type"] || row["theme"] || "",
      link: row["link"] || row["url"] || row["website"] || "",
      imageUrl: playbookProjectImage(row["project id"] || ""),
      featured: Boolean(playbookProjectImage(row["project id"] || "")),
      authorName: null,
      authorImageUrl: null,
    }));

  const communityProjects = (communityData ?? []).map((project) => ({
    id: `community-${project.id}`,
    title: project.title,
    description: project.description,
    impact: project.impact,
    status: project.status,
    lead: project.lead,
    category: project.category,
    link: project.link ?? "",
    authorName: project.authorName,
    authorImageUrl: project.authorImageUrl,
    imageUrl: project.imageUrl,
    featured: false,
  }));

  const allProjects = [...communityProjects, ...spreadsheetProjects];
  const loading = sheetLoading || communityLoading;

  const uniqueStatuses = Array.from(
    new Set(allProjects.map((p) => p.status).filter(Boolean))
  ).sort();

  const statusTabs = uniqueStatuses.map((s) => ({ id: s.toLowerCase(), label: s }));

  const tabCounts = statusTabs.reduce<Record<string, number>>((acc, tab) => {
    acc[tab.id] = allProjects.filter((p) => p.status.toLowerCase() === tab.id).length;
    return acc;
  }, {});

  const filtered = allProjects.filter((project) => {
    if (activeStatus !== "all" && project.status.toLowerCase() !== activeStatus) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        project.title.toLowerCase().includes(q) ||
        project.description.toLowerCase().includes(q) ||
        project.impact.toLowerCase().includes(q) ||
        project.status.toLowerCase().includes(q) ||
        project.lead.toLowerCase().includes(q) ||
        project.category.toLowerCase().includes(q)
      );
    }
    return true;
  });

  function handleProjectSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (publishProject.isPending || imageStatus === "uploading" || imageStatus === "error") return;
    if (!isLoaded || !isSignedIn || !user) return;
    setJustPublished(false);

    const values = new FormData(event.currentTarget);
    const link = String(values.get("link") ?? "").trim();
    publishProject.mutate({
      data: {
        title: String(values.get("title") ?? "").trim(),
        description: String(values.get("description") ?? "").trim(),
        lead: String(values.get("lead") ?? "").trim(),
        category: String(values.get("category") ?? "").trim(),
        ...(link ? { link } : {}),
        ...(imagePath ? { imagePath } : {}),
      },
    });
  }

  const publishError = publishProject.error?.status === 429
    ? "Many projects were just submitted. Please wait a minute and try again."
    : publishProject.error?.data?.error
      ?? "We couldn't publish this project right now. Please check the details and try again.";

  return (
    <div className="space-y-6">
      <section
        className="pb-card p-5 sm:p-6"
        style={{ background: "var(--le-sky)" }}
        aria-labelledby="share-project-title"
        data-testid="section-share-project"
      >
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="max-w-2xl">
            <h2 id="share-project-title" className="text-xl sm:text-2xl font-extrabold" style={{ color: "var(--le-ink)" }}>
              Are you working on a longevity project?
            </h2>
            <p className="mt-2 text-sm leading-relaxed" style={{ color: "var(--le-graphite)" }}>
              Share it with the community. New projects appear in this list immediately.
            </p>
            <p id="project-submission-privacy" className="mt-1 text-xs leading-relaxed" style={{ color: "var(--le-graphite)" }}>
              {!isSignedIn && "Sign up or sign in to add a project. "}
              Your account name and profile picture are included automatically. Everything you submit is public, so only share details you’re comfortable publishing.
              {isSignedIn && " You can edit or remove your project in My Space."}
            </p>
          </div>
          {!isLoaded ? <p className="text-sm" role="status">Loading your account…</p> : !isSignedIn ? (
            <div className="flex flex-wrap gap-2 shrink-0" data-testid="project-auth-prompt">
              <Link href="/sign-up?intent=project" className="pb-btn pb-btn-primary justify-center px-5" data-testid="button-project-sign-up">Sign up</Link>
              <Link href="/sign-in?intent=project" className="pb-btn pb-btn-ghost justify-center px-5" data-testid="button-project-sign-in">Sign in</Link>
            </div>
          ) : <button
            type="button"
            onClick={() => {
              setFormOpen((open) => !open);
              setImagePath(null);
              setImageStatus("empty");
              setJustPublished(false);
              publishProject.reset();
            }}
            aria-expanded={formOpen}
            aria-controls="project-submission-form"
            disabled={publishProject.isPending || imageStatus === "uploading"}
            className="pb-btn pb-btn-primary flex shrink-0 items-center justify-center gap-2 px-5"
            data-testid="button-toggle-project-form"
          >
            {formOpen ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
            {formOpen ? "Close form" : "Add a project"}
          </button>}
        </div>

        {justPublished && (
          <p className="mt-4 flex items-center gap-2 text-sm font-semibold" role="status" aria-live="polite" data-testid="text-project-published">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            Your project is published and now appears in the list below.
          </p>
        )}

        {formOpen && isSignedIn && user && (
          <form
            ref={formRef}
            id="project-submission-form"
            onSubmit={handleProjectSubmit}
            aria-busy={publishProject.isPending}
            aria-describedby="project-submission-privacy"
            className="mt-6 grid grid-cols-1 gap-4 border-t pt-5 sm:grid-cols-2"
            style={{ borderColor: "var(--le-hairline)" }}
          >
            <div className="sm:col-span-2 rounded-xl border p-3" style={{ borderColor: "var(--le-hairline)", background: "var(--le-paper)" }}>
              <ProjectContributor name={user.fullName || user.username || "Community member"} imageUrl={user.hasImage ? user.imageUrl : null} label="Submitting as" />
              <p className="mt-2 text-xs" style={{ color: "var(--grey)" }}>Your name and profile picture will appear with this project.</p>
            </div>
            <label className="flex flex-col gap-1.5 text-sm font-bold sm:col-span-2" htmlFor="project-title">
              Project name <span className="sr-only">(required)</span>
              <input
                id="project-title"
                name="title"
                className="pb-input pb-form-control"
                placeholder="Name your project"
                maxLength={140}
                required
                autoComplete="off"
              />
            </label>
            <label className="flex flex-col gap-1.5 text-sm font-bold sm:col-span-2" htmlFor="project-description">
              What does it do?
              <textarea
                id="project-description"
                name="description"
                className="pb-input pb-form-control resize-y"
                placeholder="Add a short, clear description of the project and who it supports."
                minLength={20}
                maxLength={1200}
                rows={4}
                required
              />
              <span className="text-xs font-normal" style={{ color: "var(--le-graphite)" }}>
                At least 20 characters. This description will be public.
              </span>
            </label>
            <label className="flex flex-col gap-1.5 text-sm font-bold" htmlFor="project-lead">
              Project lead, team, or hub
              <input
                id="project-lead"
                name="lead"
                defaultValue={user.fullName || user.username || ""}
                className="pb-input pb-form-control"
                placeholder="e.g. Madrid Hub"
                maxLength={120}
                required
                autoComplete="organization"
              />
            </label>
            <label className="flex flex-col gap-1.5 text-sm font-bold" htmlFor="project-category">
              Principle or theme <span className="font-normal">(optional)</span>
              <input
                id="project-category"
                name="category"
                className="pb-input pb-form-control"
                placeholder="e.g. Financial resilience"
                maxLength={120}
              />
            </label>
            <label className="flex flex-col gap-1.5 text-sm font-bold sm:col-span-2" htmlFor="project-link">
              Project website <span className="font-normal">(optional)</span>
              <input
                id="project-link"
                name="link"
                type="url"
                className="pb-input pb-form-control"
                placeholder="https://"
                maxLength={500}
              />
            </label>

            <ProjectImagePicker onChange={setImagePath} onStatus={setImageStatus} disabled={publishProject.isPending} />

            {publishProject.isError && (
              <p className="text-sm font-semibold" role="alert" data-testid="text-project-submit-error">
                {publishError}
              </p>
            )}
            <div className="flex flex-col-reverse gap-3 sm:col-span-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                className="pb-btn pb-btn-ghost justify-center px-5"
                disabled={publishProject.isPending || imageStatus === "uploading"}
                onClick={() => {
                  setFormOpen(false);
                  publishProject.reset();
                }}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="pb-btn pb-btn-primary flex items-center justify-center gap-2 px-5 disabled:cursor-wait disabled:opacity-60"
                disabled={publishProject.isPending || !isLoaded || !isSignedIn || imageStatus === "uploading" || imageStatus === "error"}
                data-testid="button-submit-project"
              >
                {publishProject.isPending ? "Publishing…" : "Publish project"}
                {!publishProject.isPending && <ArrowUpRight className="h-4 w-4" />}
              </button>
            </div>
          </form>
        )}
      </section>

      {communityError && (
        <p className="text-sm" role="alert" style={{ color: "var(--error-color)" }} data-testid="text-community-project-error">
          Community projects could not be loaded. You can still browse projects from the spreadsheet.
          <button type="button" className="pb-link ml-2" onClick={() => void refetchCommunityProjects()}>
            Try again
          </button>
        </p>
      )}

      {!sheetLoading && (sheetError || !available) && (
        <p className="text-sm" role="alert" style={{ color: "var(--error-color)" }}>
          Spreadsheet listings are currently unavailable. Community projects remain available below.
        </p>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        {!loading && statusTabs.length > 0 ? (
          <div className="pb-seg" data-testid="tabs-projects-status">
            <button onClick={() => { setActiveStatus("all"); setSearch(""); }} aria-pressed={activeStatus === "all"} data-testid="button-status-all">
              All <span className="pb-count">{allProjects.length}</span>
            </button>
            {statusTabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => { setActiveStatus(tab.id); setSearch(""); }}
                data-testid={`button-status-${tab.id}`}
                aria-pressed={activeStatus === tab.id}
              >
                {tab.label}
                {tabCounts[tab.id] > 0 && <span className="pb-count">{tabCounts[tab.id]}</span>}
              </button>
            ))}
          </div>
        ) : <span className="text-sm font-bold" style={{ color: "var(--grey)" }} data-testid="text-project-count">{!loading ? `${allProjects.length} projects` : ""}</span>}
        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: "var(--content-link)" }} />
          <input
            type="search"
            placeholder="Search projects..."
            aria-label="Search projects"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            data-testid="input-search-projects"
            className="pb-input"
          />
        </div>
      </div>

      {loading && allProjects.length === 0 && <LoadingState message="Loading projects..." />}

      {(!loading || allProjects.length > 0) && (
        allProjects.length === 0 ? (
          <div className="pb-card text-center py-14 px-6">
            <p className="text-base font-extrabold">
              {communityError ? "Projects are temporarily unavailable." : "No projects have been added yet."}
            </p>
            <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed" style={{ color: "var(--grey)" }}>
              {communityError
                ? "Please try again shortly, or use the form above to share a project."
                : "Be the first to share a project with the Longevity Economy community."}
            </p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="pb-card text-center py-14 px-6">
            <Search className="w-8 h-8 mx-auto mb-3" style={{ color: "var(--content-link)" }} />
            <p className="text-base font-extrabold">
              {search ? "No projects match your search." : "No projects found."}
            </p>
            {(search || activeStatus !== "all") && (
              <button onClick={() => { setSearch(""); setActiveStatus("all"); }} className="pb-link mt-3" data-testid="button-clear-search">
                Clear filters
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map((project, i) => (
              <ProjectCard
                key={project.id || `${project.title}-${i}`}
                title={project.title}
                description={project.description}
                impact={project.impact}
                status={project.status}
                lead={project.lead}
                category={project.category}
                link={project.link}
                imageUrl={project.imageUrl}
                featured={project.featured}
                authorName={project.authorName}
                authorImageUrl={project.authorImageUrl}
              />
            ))}
          </div>
        )
      )}
    </div>
  );
}
