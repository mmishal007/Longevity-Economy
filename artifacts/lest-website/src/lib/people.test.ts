import { describe, expect, it } from "vitest";
import { compareShapers, isCoreCollaborator } from "./people";

describe("Shapers directory priority", () => {
  it("recognises the sheet's core collaborator tag despite case and spacing", () => {
    expect(isCoreCollaborator(" Core Collaborator ")).toBe(true);
    expect(isCoreCollaborator("core   collaborators")).toBe(true);
    expect(isCoreCollaborator("Core-Collaborator")).toBe(true);
    expect(isCoreCollaborator("Special Tag")).toBe(false);
    expect(isCoreCollaborator()).toBe(false);
  });

  it("puts core collaborators first and sorts both groups alphabetically", () => {
    const people = [
      { name: "Adam", tag: "" },
      { name: "Zara", tag: "Core Collaborator" },
      { name: "Charlie", tag: "" },
      { name: "Bella", tag: "core collaborator" },
    ];
    expect(people.sort(compareShapers).map((person) => person.name))
      .toEqual(["Bella", "Zara", "Adam", "Charlie"]);
  });

  it("uses alphabetical ordering when priority is equal or absent", () => {
    expect(compareShapers({ name: "Aisha" }, { name: "Zara" })).toBeLessThan(0);
    expect(compareShapers({ name: "Zara", tag: "Core Collaborator" }, { name: "Aisha", tag: "Core Collaborator" })).toBeGreaterThan(0);
  });
});
