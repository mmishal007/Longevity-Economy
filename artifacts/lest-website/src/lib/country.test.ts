import { describe, expect, it } from "vitest";
import { countryFlag } from "./country";

describe("country flags", () => {
  it("recognizes country names and codes without case sensitivity", () => {
    expect(countryFlag("Spain")).toBe("🇪🇸");
    expect(countryFlag(" india ")).toBe("🇮🇳");
    expect(countryFlag("US")).toBe("🇺🇸");
    expect(countryFlag("United Arab Emirates")).toBe("🇦🇪");
  });
  it("recognizes common aliases and city-country locations", () => {
    expect(countryFlag("UK")).toBe("🇬🇧");
    expect(countryFlag("South Korea")).toBe("🇰🇷");
    expect(countryFlag("Madrid, Spain")).toBe("🇪🇸");
  });
  it("does not guess a flag for missing or ambiguous locations", () => {
    expect(countryFlag("")).toBeNull();
    expect(countryFlag("Global")).toBeNull();
    expect(countryFlag("Madrid")).toBeNull();
    expect(countryFlag("Spain / Portugal")).toBeNull();
  });
});
