import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useUser } from "@clerk/react";
import ProjectsPage from "@/pages/ProjectsPage";
import ProjectContributor from "@/components/projects/ProjectContributor";
import ProjectCard from "@/components/ProjectCard";
import { playbookProjectImage } from "./featuredProjects";

vi.mock("@clerk/react", () => ({ useUser: vi.fn() }));
vi.mock("wouter", () => ({
  useSearch: () => "",
  Link: ({ href, children, ...props }: { href: string; children: unknown }) => createElement("a", { href, ...props }, children as string),
}));
vi.mock("@/hooks/useGoogleSheetData", () => ({
  PROJECTS_GID: "projects",
  useGoogleSheetData: () => ({ data: [], loading: false, available: true }),
}));
vi.mock("@workspace/api-client-react", () => ({
  getListCommunityProjectsQueryKey: () => ["projects"],
  getListMyCommunityProjectsQueryKey: () => ["my-projects"],
  useListCommunityProjects: () => ({ data: [], isLoading: false }),
  useCreateCommunityProject: () => ({ isPending: false, reset: vi.fn(), mutate: vi.fn() }),
  requestProjectImageUpload: vi.fn(),
}));

function page() {
  return renderToStaticMarkup(createElement(QueryClientProvider, { client: new QueryClient() }, createElement(ProjectsPage)));
}

describe("authenticated project submission", () => {
  beforeEach(() => vi.mocked(useUser).mockReturnValue({ isLoaded: true, isSignedIn: false, user: null }));

  it("requires sign-up or sign-in and does not expose an anonymous form", () => {
    const markup = page();
    expect(markup).toContain('href="/sign-up?intent=project"');
    expect(markup).toContain('href="/sign-in?intent=project"');
    expect(markup).not.toContain('data-testid="button-toggle-project-form"');
    expect(markup).not.toContain('id="project-submission-form"');
    expect(markup).not.toContain("Anonymous submissions");
  });

  it("offers the project form only after sign-in", () => {
    vi.mocked(useUser).mockReturnValue({ isLoaded: true, isSignedIn: true, user: { fullName: "Project Contributor" } } as ReturnType<typeof useUser>);
    const markup = page();
    expect(markup).toContain('data-testid="button-toggle-project-form"');
    expect(markup).not.toContain('data-testid="project-auth-prompt"');
    expect(markup).not.toContain("Sign up or sign in to add a project.");
  });

  it("shows an account's captured name and available profile photo", () => {
    const markup = renderToStaticMarkup(createElement(ProjectContributor, { name: "Alex Example", imageUrl: "https://example.com/avatar.png" }));
    expect(markup).toContain("Shared by");
    expect(markup).toContain("Alex Example");
    expect(markup).toContain('src="https://example.com/avatar.png"');
  });

  it("uses initials when an account has no profile picture", () => {
    const markup = renderToStaticMarkup(createElement(ProjectContributor, { name: "Alex Example", imageUrl: null }));
    expect(markup).toContain(">AE</span>");
    expect(markup).not.toContain("<img");
  });

  it("assigns the supplied illustrations only to the four original playbook projects", () => {
    expect(playbookProjectImage("PR001")).toContain("intergen.png");
    expect(playbookProjectImage("PR002")).toContain("shred-the-debt.png");
    expect(playbookProjectImage("PR003")).toContain("golden-grit.png");
    expect(playbookProjectImage("PR004")).toContain("stem-up.png");
    expect(playbookProjectImage("PR005")).toBeNull();
    expect(playbookProjectImage("community-1")).toBeNull();
  });

  it("shows the playbook pill only when explicitly featured and renders the project photo", () => {
    const props = { title: "InterGen", description: "", impact: "", lead: "", category: "", status: "", link: "", imageUrl: "/project-images/intergen.png" };
    const featured = renderToStaticMarkup(createElement(ProjectCard, { ...props, featured: true }));
    expect(featured).toContain("Featured on the playbook");
    expect(featured).toContain('src="/project-images/intergen.png"');
    expect(renderToStaticMarkup(createElement(ProjectCard, props))).not.toContain("Featured on the playbook");
  });
});
