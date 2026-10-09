import assert from "node:assert/strict";
import { test } from "node:test";

const { matchPathFilter } = await import(
  new URL("./path-filter.js", import.meta.resolve("http-proxy-middleware"))
);

test("proxy retains plain, multiple, and custom path filters", () => {
  assert.equal(matchPathFilter("/", "/v1/client", {}), true);
  assert.equal(matchPathFilter("/api", "/api/client?x=1", {}), true);
  assert.equal(matchPathFilter(["/api", "/assets"], "/assets/a.js", {}), true);
  assert.equal(matchPathFilter("/api", "/other", {}), false);
  const req = { method: "POST" };
  assert.equal(matchPathFilter((path, request) =>
    path === "/v1/client" && request === req, "/v1/client?x=1", req), true);
});

test("proxy matches braces, extglobs, globstars and query-free URL paths", () => {
  assert.equal(matchPathFilter("/api/**", "/api/a/b?token=x", {}), true);
  assert.equal(matchPathFilter("/api/{client,environment}", "/api/client", {}), true);
  assert.equal(matchPathFilter("/api/@(client|environment)", "/api/environment", {}), true);
  assert.equal(matchPathFilter("/api/*.json", "/api/a.txt", {}), false);
});

test("proxy retains ordered exclusions, reinclusion and negative-only filters", () => {
  const excluded = ["/api/**", "!**/*.html"];
  assert.equal(matchPathFilter(excluded, "/api/client", {}), true);
  assert.equal(matchPathFilter(excluded, "/api/a.html", {}), false);
  assert.equal(matchPathFilter([...excluded, "/api/a.*"], "/api/a.html", {}), true);
  assert.equal(matchPathFilter(["!**/*.html"], "/api/client", {}), true);
  assert.equal(matchPathFilter(["!**/*.html"], "/api/a.html", {}), false);
  assert.equal(matchPathFilter([], "/api/client", {}), false);
});

test("proxy still rejects mixed plain/glob path filters", () => {
  assert.throws(() => matchPathFilter(["/api", "/assets/**"], "/api", {}));
});

test("deeply nested brace input cannot cause recursive AST stack exhaustion", () => {
  const pattern = "/api/" + "{".repeat(5000) + "a,b" + "}".repeat(5000);
  assert.doesNotThrow(() => matchPathFilter(pattern, "/api/client", {}));
});
