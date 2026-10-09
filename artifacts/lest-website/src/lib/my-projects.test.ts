import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Router } from "wouter";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { CommunityProject } from "@workspace/api-client-react";
import MyProjects from "@/components/projects/MyProjects";

const state = vi.hoisted(() => ({
  data: [] as CommunityProject[] | undefined,
  isLoading: false,
  isError: false,
  error: { status: 500 },
  list: vi.fn(),
}));

vi.mock("@workspace/api-client-react", () => ({
  getListCommunityProjectsQueryKey: () => ["/api/projects/community"],
  getListMyCommunityProjectsQueryKey: () => ["/api/projects/community/mine"],
  useListMyCommunityProjects: (options: unknown) => {
    state.list(options);
    return { ...state, refetch: vi.fn() };
  },
  useUpdateCommunityProject: () => ({ isPending: false, error: null }),
  useDeleteCommunityProject: () => ({ isPending: false, error: null }),
}));

function render(userId = "owner-a") {
  return renderToStaticMarkup(createElement(Router, { ssrPath: "/my-space", children: createElement(QueryClientProvider, {
    client: new QueryClient(),
    children: createElement(MyProjects, { userId }),
  }) }));
}

describe("My Space project management", () => {
  beforeEach(() => {
    state.data = [];
    state.isLoading = false;
    state.isError = false;
    state.error = { status: 500 };
    state.list.mockClear();
  });

  it("explains that anonymous and spreadsheet submissions cannot be claimed", () => {
    const markup = render();
    expect(markup).toContain("My projects");
    expect(markup).toContain("cannot be claimed here");
    expect(markup).toContain("You haven’t submitted any projects");
    expect(markup).toContain('href="/projects"');
  });

  it("scopes cached results to the account and refreshes external changes", () => {
    render("owner-a");
    render("owner-b");
    const queries = state.list.mock.calls.map(([options]) => options.query);
    expect(queries[0].queryKey).toEqual(["/api/projects/community/mine", "owner-a"]);
    expect(queries[1].queryKey).toEqual(["/api/projects/community/mine", "owner-b"]);
    expect(queries[0].staleTime).toBe(0);
    expect(queries[0].refetchInterval).toBe(60_000);
  });

  it("renders edit and removal controls for records returned by the owned endpoint", () => {
    state.data = [{
      id: 12, title: "Owned longevity project", description: "A longer project description for the community.",
      lead: "Test Hub", category: "Education", link: null,
      status: "Community", impact: "", createdAt: "2026-10-09T00:00:00Z",
    }];
    const markup = render();
    expect(markup).toContain('data-testid="owned-project-12"');
    expect(markup).toContain("Edit project");
    expect(markup).toContain("Remove project");
    expect(markup).not.toContain("Yes, remove project");
  });

  it("shows a loading state instead of inventing an empty list", () => {
    state.data = undefined;
    state.isLoading = true;
    const markup = render();
    expect(markup).toContain("Loading your projects");
    expect(markup).not.toContain("You haven’t submitted");
  });

  it("offers retry on load failure and explains an expired session", () => {
    state.isError = true;
    expect(render()).toContain("Your projects could not be loaded");
    state.error = { status: 401 };
    const markup = render();
    expect(markup).toContain("Sign in again");
    expect(markup).toContain("Try again");
    expect(markup).not.toContain("You haven’t submitted");
  });
});
