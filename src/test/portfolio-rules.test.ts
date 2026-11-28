import { describe, it, expect } from "vitest";
import { initialPortfolio, publicProjects, isSafeUrl } from "@/lib/portfolio/model";
describe("Portfolio publication rules", () => {
  it("shows only published projects", () => {
    const poke = initialPortfolio.projects[0];
    if (!poke) throw new Error("Missing PokeCode");
    expect(
      publicProjects([
        poke,
        { ...poke, id: "private", name: "Private draft", published: false },
      ]).map((p) => p.name),
    ).toEqual(["PokeCode"]);
  });
  it("starts with PokeCode as the only project", () => {
    expect(initialPortfolio.projects.map((p) => p.name)).toEqual(["PokeCode"]);
  });
  it("does not invent project links", () => {
    const project = initialPortfolio.projects[0];
    expect(project?.marketplace_url).toBe("");
    expect(project?.github_url).toBe("");
  });
  it("orders published projects by owner selection", () => {
    const poke = initialPortfolio.projects[0];
    if (!poke) throw new Error("Missing PokeCode");
    expect(
      publicProjects([
        { ...poke, id: "later", sort_order: 2 },
        { ...poke, id: "first", sort_order: 0 },
      ]).map((p) => p.id),
    ).toEqual(["first", "later"]);
  });
  it("rejects executable URLs", () => {
    expect(isSafeUrl("javascript:alert(1)")).toBe(false);
    expect(isSafeUrl("https://github.com/")).toBe(true);
  });
});
