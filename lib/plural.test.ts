import { describe, expect, it } from "vitest";
import { pluralize } from "./plural";

describe("pluralize", () => {
  it("says one mystery, and mysteries, puzzles, stars, and cases for every other count", () => {
    expect(pluralize(1, "mystery")).toBe("1 mystery");
    expect(pluralize(2, "mystery")).toBe("2 mysteries");
    expect(pluralize(0, "mystery")).toBe("0 mysteries");
    expect(pluralize(1, "puzzle")).toBe("1 puzzle");
    expect(pluralize(3, "puzzle")).toBe("3 puzzles");
    expect(pluralize(1, "star")).toBe("1 star");
    expect(pluralize(3, "star")).toBe("3 stars");
    expect(pluralize(1, "case")).toBe("1 case");
    expect(pluralize(2, "case")).toBe("2 cases");
    expect(pluralize(1, "try")).toBe("1 try");
    expect(pluralize(5, "try")).toBe("5 tries");
  });
});
