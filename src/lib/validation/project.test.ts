import { describe, expect, it } from "vitest";
import { normalizeDomain, parseProjectForm } from "./project";

function form(values: Record<string, string>) {
  const data = new FormData();
  for (const [key, value] of Object.entries(values)) data.set(key, value);
  return data;
}

describe("normalizeDomain", () => {
  it("haalt protocol, www, pad en poort weg", () => {
    expect(normalizeDomain("https://www.Unboundmedia.nl/contact?x=1")).toBe(
      "unboundmedia.nl",
    );
    expect(normalizeDomain("  lab.unboundmedia.nl:3000 ")).toBe("lab.unboundmedia.nl");
    expect(normalizeDomain("unboundmedia.nl.")).toBe("unboundmedia.nl");
  });
});

describe("parseProjectForm", () => {
  it("accepteert een geldig project", () => {
    const result = parseProjectForm(
      form({
        name: "  Unboundmedia ",
        primaryDomain: "https://unboundmedia.nl",
        description: "",
      }),
    );
    expect(result).toEqual({
      ok: true,
      data: {
        name: "Unboundmedia",
        primaryDomain: "unboundmedia.nl",
        description: null,
        status: "actief",
      },
    });
  });

  it("geeft Nederlandse foutmeldingen per veld", () => {
    const result = parseProjectForm(
      form({ name: " ", primaryDomain: "geen domein", description: "" }),
    );
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.errors.name).toBe("Geef het project een naam.");
    expect(result.errors.primaryDomain).toMatch(/geldig domein/);
  });

  it("weigert een onbekende status", () => {
    const result = parseProjectForm(
      form({ name: "X", primaryDomain: "x.nl", description: "", status: "weg" }),
    );
    expect(result.ok).toBe(false);
  });
});
