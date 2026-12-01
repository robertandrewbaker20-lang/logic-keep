import { describe, expect, it } from "vitest";
import {
  caperLossMessage,
  caperStars,
  dealCaper,
  judgeAccusation,
  readSpot,
  type KitchenSpot,
} from "./engine";

const oven: KitchenSpot = {
  id: "oven",
  label: "Brick oven",
  x: 18,
  y: 38,
  flavor: "Hot air and a few burnt crumbs. Nobody waited here long.",
  clue: {
    id: "thread",
    text: "A ruby thread is snagged in the wood grain. Not a whole scarf — just a hint of color.",
    match: (suspect) => suspect.scarf === "ruby",
  },
};

const windowSpot: KitchenSpot = {
  id: "window",
  label: "Moon window",
  x: 58,
  y: 16,
  flavor: "Just moonlight and a smudge of flour. No story there.",
  clue: null,
};

describe("Cookie Caper", () => {
  it("scores three stars with three peeks left, two with one, and one with none", () => {
    expect(caperStars(5)).toBe(3);
    expect(caperStars(3)).toBe(3);
    expect(caperStars(2)).toBe(2);
    expect(caperStars(1)).toBe(2);
    expect(caperStars(0)).toBe(1);
  });

  it("tells the player when a spot was already checked, is out of peeks, or holds a clue", () => {
    expect(readSpot(oven, ["oven"], 4)).toEqual({
      status: "already",
      line: "You already checked that.",
    });
    expect(readSpot(oven, [], 0)).toEqual({
      status: "no-peeks",
      line: "No peeks left. Accuse someone, or the thief walks.",
    });
    expect(readSpot(oven, [], 5)).toEqual({
      status: "clue",
      line: "Found something by the brick oven.",
      clue: oven.clue,
    });
    expect(readSpot(windowSpot, [], 5)).toEqual({
      status: "nothing",
      line: windowSpot.flavor,
    });
  });

  it("spends a peek on a wrong accusation and loses once none remain", () => {
    expect(judgeAccusation("otter", "otter", 0)).toEqual({ verdict: "won" });
    expect(judgeAccusation("otter", "otter", 5)).toEqual({ verdict: "won" });
    expect(judgeAccusation("otter", "bear", 2)).toEqual({
      verdict: "wrong",
      line: "Not that baker. That cost a peek.",
      peeksLeft: 1,
    });
    expect(judgeAccusation("otter", "bunny", 1)).toEqual({
      verdict: "wrong",
      line: "Not that baker. That cost a peek.",
      peeksLeft: 0,
    });
    expect(judgeAccusation("otter", "owl", 0)).toEqual({
      verdict: "lost",
      line: "Not that baker. No peeks left.",
    });
  });

  it("deals a mystery whose clues all fit the thief", () => {
    const scarves = ["ruby", "teal", "gold"] as const;
    const treats = ["cookie", "pie", "cupcake"] as const;

    for (let attempt = 0; attempt < 30; attempt++) {
      const deal = dealCaper();
      expect(deal.searches).toBe(5);
      expect(deal.spots).toHaveLength(8);
      expect(deal.suspects).toHaveLength(6);
      expect(new Set(deal.suspects.map((suspect) => suspect.id)).size).toBe(6);
      expect(deal.suspects.some((suspect) => suspect.id === deal.thief.id)).toBe(
        true,
      );

      for (const color of scarves) {
        expect(deal.suspects.filter((suspect) => suspect.scarf === color)).toHaveLength(
          2,
        );
      }
      for (const treat of treats) {
        expect(deal.suspects.filter((suspect) => suspect.treat === treat)).toHaveLength(
          2,
        );
      }

      const clues = deal.spots.flatMap((spot) => (spot.clue ? [spot.clue] : []));
      expect(clues).toHaveLength(3);
      expect(clues.every((clue) => clue.text.length > 0)).toBe(true);
      expect(clues.every((clue) => clue.match(deal.thief))).toBe(true);
      const fitting = deal.suspects.filter((suspect) =>
        clues.every((clue) => clue.match(suspect)),
      );
      expect(fitting.map((suspect) => suspect.id)).toEqual([deal.thief.id]);

      const clueSpot = deal.spots.find((spot) => spot.clue);
      const emptySpot = deal.spots.find((spot) => !spot.clue);
      expect(clueSpot).toBeDefined();
      expect(emptySpot).toBeDefined();
      const found = readSpot(clueSpot!, [], deal.searches);
      expect(found.status).toBe("clue");
      if (found.status === "clue") expect(found.clue.match(deal.thief)).toBe(true);
      expect(readSpot(emptySpot!, [], deal.searches)).toEqual({
        status: "nothing",
        line: emptySpot!.flavor,
      });

      const other = deal.suspects.find((suspect) => suspect.id !== deal.thief.id);
      expect(other).toBeDefined();
      expect(judgeAccusation(deal.thief.id, deal.thief.id, deal.searches).verdict).toBe(
        "won",
      );
      expect(judgeAccusation(deal.thief.id, other!.id, 1)).toEqual({
        verdict: "wrong",
        line: "Not that baker. That cost a peek.",
        peeksLeft: 0,
      });
      expect(judgeAccusation(deal.thief.id, other!.id, 0)).toEqual({
        verdict: "lost",
        line: "Not that baker. No peeks left.",
      });
    }
  });

  it("names the thief and the lost peeks when the night ends", () => {
    expect(
      caperLossMessage({ name: "Otto", animalLabel: "otter", treat: "pie" }),
    ).toBe("Otto the otter was the thief. You ran out of peeks, and the pie is gone.");
    expect(
      caperLossMessage({ name: "Cinder", animalLabel: "cat", treat: "cupcake" }),
    ).toBe(
      "Cinder the cat was the thief. You ran out of peeks, and the cupcake is gone.",
    );
    expect(
      caperLossMessage({ name: "Olive", animalLabel: "owl", treat: "cookie" }),
    ).toBe("Olive the owl was the thief. You ran out of peeks, and the cookie is gone.");
  });

  it("leaves exactly one baker, the thief, after a thousand deals", () => {
    const notebooks = new Set<string>();
    for (let attempt = 0; attempt < 1000; attempt++) {
      const deal = dealCaper();
      const clues = deal.spots.flatMap((spot) => (spot.clue ? [spot.clue] : []));
      expect(clues).toHaveLength(3);
      const fitting = deal.suspects.filter((suspect) =>
        clues.every((clue) => clue.match(suspect)),
      );
      expect(fitting.map((suspect) => suspect.id)).toEqual([deal.thief.id]);
      notebooks.add(clues.map((clue) => clue.text).sort().join("\n"));
    }
    expect(notebooks.size).toBeGreaterThan(1);
  });
});
