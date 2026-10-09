import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const auth = vi.hoisted(() => ({
  isLoaded: true, isSignedIn: false,
  user: null as null | { id: string; hasImage: boolean; imageUrl: string },
}));
vi.mock("@clerk/react", () => ({ useUser: () => auth }));
vi.mock("wouter", () => ({
  useLocation: () => ["/", () => {}],
  Route: () => null, Switch: () => null,
}));
vi.mock("@/pages/HomePage", () => ({ default: () => null }));
vi.mock("@/pages/PeoplePage", () => ({ default: () => null }));
vi.mock("@/pages/ProjectsPage", () => ({ default: () => null }));
vi.mock("@/pages/AboutPage", () => ({ default: () => null }));
vi.mock("@/pages/MySpacePage", () => ({
  default: () => null, SignInPage: () => null, SignUpPage: () => null,
}));
import App from "@/App";

describe("My Space navigation photo", () => {
  beforeEach(() => {
    auth.isLoaded = true;
    auth.isSignedIn = false;
    auth.user = null;
  });

  it("uses the signed-in member's photo in both navigation layouts", () => {
    auth.isSignedIn = true;
    auth.user = { id: "test-user", hasImage: true, imageUrl: "https://example.com/avatar.png" };
    const html = renderToStaticMarkup(createElement(App));
    expect(html).toContain('data-testid="img-my-space-profile-desktop"');
    expect(html).toContain('data-testid="img-my-space-profile-mobile"');
    expect(html.match(/src="https:\/\/example.com\/avatar.png"/g)).toHaveLength(2);
  });

  it("does not show a previous account's photo when signed out or loading", () => {
    auth.user = { id: "test-user", hasImage: true, imageUrl: "https://example.com/avatar.png" };
    expect(renderToStaticMarkup(createElement(App))).not.toContain("img-my-space-profile");
    auth.isSignedIn = true;
    auth.isLoaded = false;
    expect(renderToStaticMarkup(createElement(App))).not.toContain("img-my-space-profile");
  });

  it("keeps the existing icon for an account without a picture", () => {
    auth.isSignedIn = true;
    auth.user = { id: "test-user", hasImage: false, imageUrl: "https://example.com/default.png" };
    expect(renderToStaticMarkup(createElement(App))).not.toContain("img-my-space-profile");
  });
});
