import { describe, expect, it } from "vitest";
import {
  GEMS,
  VAULT_DIFFICULTY,
  canTryLock,
  judgeGuess,
  lockOpens,
  randomCode,
  scoreGuess,
  vaultStars,
  type GemId,
  type VaultDifficulty,
} from "./engine";

const code: GemId[] = ["ruby", "sapphire", "emerald", "ruby"];

describe("Color Vault", () => {
  it("shows a gold key for every gem in the right place, or no matches", () => {
    expect(scoreGuess(code, ["ruby", "sapphire", "emerald", "ruby"])).toEqual({
      exact: 4,
      near: 0,
    });
    expect(lockOpens(code, ["ruby", "sapphire", "emerald", "ruby"])).toBe(true);
    expect(scoreGuess(code, ["citrine", "citrine", "topaz", "amethyst"])).toEqual({
      exact: 0,
      near: 0,
    });
    expect(lockOpens(code, ["citrine", "citrine", "topaz", "amethyst"])).toBe(false);
  });

  it("shows silver keys for the right gems in the wrong places", () => {
    expect(
      scoreGuess(
        ["ruby", "sapphire", "emerald"],
        ["sapphire", "emerald", "ruby"],
      ),
    ).toEqual({ exact: 0, near: 3 });
    expect(
      scoreGuess(
        ["ruby", "sapphire", "emerald"],
        ["ruby", "emerald", "citrine"],
      ),
    ).toEqual({ exact: 1, near: 1 });
  });

  it("does not count a gem twice when the code repeats it", () => {
    expect(
      scoreGuess(["ruby", "ruby", "sapphire"], ["ruby", "sapphire", "ruby"]),
    ).toEqual({ exact: 1, near: 2 });
    expect(
      scoreGuess(["ruby", "sapphire", "ruby"], ["sapphire", "ruby", "sapphire"]),
    ).toEqual({ exact: 0, near: 2 });
    expect(scoreGuess(["ruby", "ruby"], ["ruby", "ruby"])).toEqual({
      exact: 2,
      near: 0,
    });
  });

  it("refuses a guess that is shorter or longer than the lock", () => {
    expect(canTryLock(["ruby", "sapphire", "emerald"], 3)).toBe(true);
    expect(canTryLock(["ruby", "sapphire"], 3)).toBe(false);
    expect(canTryLock(["ruby", "sapphire", "emerald", "topaz"], 3)).toBe(false);
    expect(lockOpens(["ruby", "sapphire", "emerald"], ["ruby", "sapphire"])).toBe(
      false,
    );
  });

  it("opens on the last try when the code matches, and locks when it does not", () => {
    const secret: GemId[] = ["ruby", "sapphire", "emerald"];
    const tries = VAULT_DIFFICULTY.spark.tries;
    expect(judgeGuess(secret, ["topaz", "topaz", "topaz"], 0, tries)).toEqual({
      exact: 0,
      near: 0,
      status: "continue",
    });
    expect(judgeGuess(secret, ["ruby", "emerald", "topaz"], 1, tries)).toEqual({
      exact: 1,
      near: 1,
      status: "continue",
    });
    expect(judgeGuess(secret, secret, tries - 1, tries)).toMatchObject({
      exact: 3,
      near: 0,
      status: "open",
    });
    expect(
      judgeGuess(secret, ["emerald", "sapphire", "ruby"], tries - 1, tries).status,
    ).toBe("locked");
  });

  it("gives three stars at half the tries still left, two from two left, else one", () => {
    expect(vaultStars(4, VAULT_DIFFICULTY.spark.tries)).toBe(3);
    expect(vaultStars(3, VAULT_DIFFICULTY.spark.tries)).toBe(2);
    expect(vaultStars(2, VAULT_DIFFICULTY.spark.tries)).toBe(2);
    expect(vaultStars(1, VAULT_DIFFICULTY.spark.tries)).toBe(1);
    expect(vaultStars(0, VAULT_DIFFICULTY.spark.tries)).toBe(1);
    expect(vaultStars(5, VAULT_DIFFICULTY.glow.tries)).toBe(3);
    expect(vaultStars(4, VAULT_DIFFICULTY.glow.tries)).toBe(2);
    expect(vaultStars(6, VAULT_DIFFICULTY.blaze.tries)).toBe(3);
    expect(vaultStars(5, VAULT_DIFFICULTY.blaze.tries)).toBe(2);
  });

  it.each(Object.keys(VAULT_DIFFICULTY) as VaultDifficulty[])(
    "%s lock has a code that opens when it is guessed",
    (id) => {
      const config = VAULT_DIFFICULTY[id];
      const allowed = new Set(GEMS.slice(0, config.gemCount).map((gem) => gem.id));
      expect(config.gemCount).toBeLessThanOrEqual(GEMS.length);
      expect(config.tries).toBeGreaterThan(0);

      for (let attempt = 0; attempt < 12; attempt++) {
        const secret = randomCode(config.length, config.gemCount);
        expect(secret).toHaveLength(config.length);
        for (const gem of secret) expect(allowed.has(gem)).toBe(true);
        expect(scoreGuess(secret, secret)).toEqual({
          exact: config.length,
          near: 0,
        });
        expect(lockOpens(secret, secret)).toBe(true);

        const other = [...allowed].find((gem) => gem !== secret[0]);
        expect(other).toBeDefined();
        const wrong = [other!, ...secret.slice(1)];
        expect(canTryLock(wrong, config.length)).toBe(true);
        expect(lockOpens(secret, wrong)).toBe(false);
        expect(scoreGuess(secret, wrong).exact).toBeLessThan(config.length);
      }
    },
  );
});
