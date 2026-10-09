import { useState, type FormEvent } from "react";
import { Link } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import {
  getListCommunityProjectsQueryKey, getListMyCommunityProjectsQueryKey,
  useListMyCommunityProjects, useUpdateCommunityProject, useDeleteCommunityProject,
  type CommunityProject, type CommunityProjectList,
} from "@workspace/api-client-react";
import LoadingState from "@/components/LoadingState";

function OwnedProject({ project, onChanged }: { project: CommunityProject; onChanged: (project: CommunityProject, removed?: boolean) => void }) {
  const [editing, setEditing] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const update = useUpdateCommunityProject({
    mutation: { onSuccess: (saved) => { onChanged(saved); setEditing(false); } },
  });
  const remove = useDeleteCommunityProject({
    mutation: { onSuccess: () => { onChanged(project, true); setConfirming(false); } },
  });
  const pending = update.isPending || remove.isPending;
  const error = update.error || remove.error;
  const errorMessage = error?.status === 401
    ? "Your session has ended. Sign in again to manage your projects."
    : error?.data?.error ?? "We couldn’t save this change. Please try again.";

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const fields = new FormData(event.currentTarget);
    update.mutate({
      id: project.id,
      data: {
        title: String(fields.get("title") ?? "").trim(),
        description: String(fields.get("description") ?? "").trim(),
        lead: String(fields.get("lead") ?? "").trim(),
        category: String(fields.get("category") ?? "").trim(),
        link: String(fields.get("link") ?? "").trim() || null,
      },
    });
  }

  return (
    <article className="pb-card p-5 sm:p-6 space-y-4" data-testid={`owned-project-${project.id}`}>
      <h3 className="text-xl font-extrabold break-words">{project.title}</h3>
      {editing ? (
        <form onSubmit={submit} className="grid sm:grid-cols-2 gap-4" aria-label={`Edit ${project.title}`} aria-busy={pending}>
          <label className="flex flex-col gap-2 text-sm font-bold sm:col-span-2">
            Project name
            <input name="title" defaultValue={project.title} required maxLength={140} className="pb-input pb-form-control" />
          </label>
          <label className="flex flex-col gap-2 text-sm font-bold sm:col-span-2">
            What does it do?
            <textarea name="description" defaultValue={project.description} required minLength={20} maxLength={1200} rows={4} className="pb-input pb-form-control resize-y" />
          </label>
          <label className="flex flex-col gap-2 text-sm font-bold">
            Project lead, team, or hub
            <input name="lead" defaultValue={project.lead} required maxLength={120} className="pb-input pb-form-control" />
          </label>
          <label className="flex flex-col gap-2 text-sm font-bold">
            Category
            <input name="category" defaultValue={project.category} maxLength={120} className="pb-input pb-form-control" />
          </label>
          <label className="flex flex-col gap-2 text-sm font-bold sm:col-span-2">
            Project link (optional)
            <input name="link" defaultValue={project.link ?? ""} type="url" maxLength={500} className="pb-input pb-form-control" />
          </label>
          <p className="text-xs sm:col-span-2" style={{ color: "var(--grey)" }}>Saved changes are public immediately. Clear the link or category to remove it.</p>
          <div className="flex flex-wrap gap-3 sm:col-span-2">
            <button type="submit" disabled={pending} className="pb-btn pb-btn-primary">{update.isPending ? "Saving…" : "Save changes"}</button>
            <button type="button" disabled={pending} className="pb-btn pb-btn-ghost" onClick={() => { setEditing(false); update.reset(); }}>Cancel</button>
          </div>
        </form>
      ) : (
        <>
          <p className="text-sm whitespace-pre-line break-words">{project.description}</p>
          <p className="text-xs" style={{ color: "var(--grey)" }}>{project.lead}{project.category ? ` · ${project.category}` : ""}</p>
          {!confirming && (
            <div className="flex flex-wrap gap-3">
              <button type="button" className="pb-btn pb-btn-ghost" onClick={() => { update.reset(); remove.reset(); setEditing(true); }}>Edit project</button>
              <button type="button" className="pb-btn pb-btn-ghost" onClick={() => { update.reset(); remove.reset(); setConfirming(true); }}>Remove project</button>
            </div>
          )}
        </>
      )}
      {confirming && (
        <div role="group" aria-label={`Confirm removal of ${project.title}`} className="border-t pt-4 space-y-3">
          <p className="text-sm">Remove “{project.title}” permanently? It will disappear from the public list. This cannot be undone.</p>
          <div className="flex flex-wrap gap-3">
            <button type="button" disabled={pending} className="pb-btn pb-btn-primary" onClick={() => remove.mutate({ id: project.id })}>{remove.isPending ? "Removing…" : "Yes, remove project"}</button>
            <button type="button" disabled={pending} className="pb-btn pb-btn-ghost" onClick={() => { setConfirming(false); remove.reset(); }}>Keep project</button>
          </div>
        </div>
      )}
      {error && <p role="alert" className="text-sm" style={{ color: "var(--error-color)" }}>{errorMessage}</p>}
    </article>
  );
}

export default function MyProjects({ userId }: { userId: string }) {
  const queryClient = useQueryClient();
  const [notice, setNotice] = useState("");
  const ownKey = [...getListMyCommunityProjectsQueryKey(), userId];
  const projects = useListMyCommunityProjects({
    query: { queryKey: ownKey, staleTime: 0, refetchInterval: 60_000 },
  });

  function changed(project: CommunityProject, removed = false) {
    for (const queryKey of [ownKey, getListCommunityProjectsQueryKey()]) {
      queryClient.setQueryData<CommunityProjectList>(queryKey, (current) =>
        current?.flatMap((item) => item.id === project.id ? (removed ? [] : [project]) : [item]));
    }
    void queryClient.invalidateQueries({ queryKey: getListMyCommunityProjectsQueryKey() });
    void queryClient.invalidateQueries({ queryKey: getListCommunityProjectsQueryKey() });
    setNotice(removed ? "Project removed from the public list." : "Project updated in the public list.");
  }

  return (
    <section className="max-w-3xl mx-auto space-y-4" aria-labelledby="my-projects-title" data-testid="section-my-projects">
      <div>
        <h2 id="my-projects-title" className="pb-display text-3xl">My projects</h2>
        <p className="mt-2 text-sm" style={{ color: "var(--grey)" }}>Manage projects submitted while signed in to this account. Anonymous submissions and spreadsheet listings are managed by the Taskforce and cannot be claimed here.</p>
        <Link href="/projects" className="pb-link inline-block mt-3">Share a new project</Link>
      </div>
      {notice && <p role="status" className="text-sm" style={{ color: "var(--green-text)" }}>{notice}</p>}
      {projects.isLoading && <LoadingState message="Loading your projects..." />}
      {projects.isError ? (
        <p role="alert" className="text-sm" style={{ color: "var(--error-color)" }}>
          {projects.error.status === 401 ? "Sign in again to load your projects." : "Your projects could not be loaded."}
          <button type="button" className="pb-link ml-2" onClick={() => void projects.refetch()}>Try again</button>
        </p>
      ) : projects.data?.length === 0 ? (
        <p className="pb-card p-5 text-sm">You haven’t submitted any projects while signed in yet. Share a project to manage it here.</p>
      ) : projects.data?.map((project) => <OwnedProject key={project.id} project={project} onChanged={changed} />)}
    </section>
  );
}
