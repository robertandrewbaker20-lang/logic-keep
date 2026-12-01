import { describe, expect, it } from "vitest";
import { starsForGetaway } from "../progress";
import {
  applyLegalMove,
  hintMove,
  isWon,
  parseGrid,
  pathIsClear,
  slideRange,
  solve,
  type Vehicle,
} from "./engine";
import { GETAWAY_LEVELS } from "./levels";

function openGate() {
  const level = GETAWAY_LEVELS.find((item) => item.id === "s1");
  if (!level) throw new Error("missing Open Gate");
  return parseGrid(level.grid);
}

function vehicle(board: Vehicle[], id: string) {
  const found = board.find((item) => item.id === id);
  if (!found) throw new Error(`missing ${id}`);
  return found;
}

function onBoardCells(board: Vehicle[]) {
  const spots: string[] = [];
  for (const item of board) {
    for (let i = 0; i < item.length; i++) {
      const row = item.orientation === "h" ? item.row : item.row + i;
      const col = item.orientation === "h" ? item.col + i : item.col;
      if (row >= 0 && row < 6 && col >= 0 && col < 6) spots.push(`${row},${col}`);
    }
  }
  return spots;
}

describe("Golden Getaway", () => {
  it("rejects a slide through another vehicle, off the lot, or of zero cells", () => {
    const start = openGate();
    const before = start.map((item) => ({ ...item }));

    expect(slideRange(vehicle(start, "X"), start)).toEqual({ min: 0, max: 1 });
    expect(applyLegalMove(start, { id: "X", delta: 2 })).toBeNull();
    expect(applyLegalMove(start, { id: "X", delta: -1 })).toBeNull();
    expect(applyLegalMove(start, { id: "X", delta: 0 })).toBeNull();
    expect(applyLegalMove(start, { id: "A", delta: 3 })).toBeNull();
    expect(applyLegalMove(start, { id: "missing", delta: 1 })).toBeNull();
    expect(start).toEqual(before);
  });

  it("lets the blocker slide up so the gold Tesla can leave the gate", () => {
    const start = openGate();
    expect(isWon(start)).toBe(false);
    expect(pathIsClear(start)).toBe(false);
    expect(hintMove(start)).toEqual({ id: "A", delta: -2 });

    const cleared = applyLegalMove(start, { id: "A", delta: -2 });
    expect(cleared).not.toBeNull();
    expect(vehicle(cleared!, "A")).toMatchObject({ row: 0, col: 3 });
    expect(pathIsClear(cleared!)).toBe(true);
    expect(isWon(cleared!)).toBe(false);

    const left = applyLegalMove(cleared!, { id: "X", delta: 5 });
    expect(vehicle(left!, "X")).toMatchObject({ row: 2, col: 5, length: 2 });
    expect(isWon(left!)).toBe(true);
    expect(start.map((item) => item.col)).toEqual([0, 3]);
  });

  it("scores three stars at par, two within three extra slides, then one", () => {
    expect(starsForGetaway(3, 3)).toBe(3);
    expect(starsForGetaway(6, 3)).toBe(2);
    expect(starsForGetaway(7, 3)).toBe(1);
  });

  it.each(GETAWAY_LEVELS)(
    "$name ($id) has a solution that meets par",
    (level) => {
      const start = parseGrid(level.grid);
      const hero = vehicle(start, "X");
      expect(hero.hero).toBe(true);
      expect(hero.orientation).toBe("h");
      expect(hero.row).toBe(2);
      expect(isWon(start)).toBe(false);

      const path = solve(start);
      expect(path).not.toBeNull();
      expect(path!.length).toBeGreaterThan(0);
      expect(path!.length).toBeLessThanOrEqual(level.par);

      let board = start;
      for (const move of path!) {
        const next = applyLegalMove(board, move);
        expect(next, `${level.id} ${move.id} ${move.delta}`).not.toBeNull();
        board = next!;
        const cells = onBoardCells(board);
        expect(new Set(cells).size).toBe(cells.length);
      }
      expect(isWon(board)).toBe(true);
    },
  );
});
