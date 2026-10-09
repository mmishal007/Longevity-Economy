import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useUser } from "@clerk/react";
import ProjectsPage from "@/pages/ProjectsPage";
import ProjectContributor from "@/components/projects/ProjectContributor";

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
});
