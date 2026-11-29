import { describe, expect, it } from "vitest";
import { isPublicPath, safeRedirectPath } from "./routes";

describe("isPublicPath", () => {
  it("laat alleen de loginpagina open", () => {
    expect(isPublicPath("/login")).toBe(true);
    expect(isPublicPath("/")).toBe(false);
    expect(isPublicPath("/projecten")).toBe(false);
    expect(isPublicPath("/loginx")).toBe(false);
  });
});

describe("safeRedirectPath", () => {
  it("accepteert interne paden", () => {
    expect(safeRedirectPath("/projecten")).toBe("/projecten");
    expect(safeRedirectPath("/projecten?x=1")).toBe("/projecten?x=1");
  });

  it("weigert externe of rare adressen", () => {
    expect(safeRedirectPath("https://evil.example")).toBe("/");
    expect(safeRedirectPath("//evil.example")).toBe("/");
    expect(safeRedirectPath("/\\evil.example")).toBe("/");
    expect(safeRedirectPath(undefined)).toBe("/");
    expect(safeRedirectPath("/login")).toBe("/");
  });
});
