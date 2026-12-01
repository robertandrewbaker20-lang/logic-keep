import { describe, expect, it } from "vitest";
import {
  RANKS,
  SUITS,
  dealBoard,
  findTrios,
  fullDeck,
  isTrio,
  replaceTrio,
  type Rank,
  type Suit,
  type TrioCard,
} from "./engine";

function card(rank: Rank, suit: Suit): TrioCard {
  const found = fullDeck().find((item) => item.rank === rank && item.suit === suit);
  if (!found) throw new Error(`missing ${rank} of ${suit}`);
  return found;
}

describe("Trio Sight", () => {
  it("builds one 52-card deck, thirteen ranks in each suit", () => {
    const deck = fullDeck();
    expect(deck).toHaveLength(52);
    expect(new Set(deck.map((item) => item.id)).size).toBe(52);
    for (const suit of SUITS) {
      expect(deck.filter((item) => item.suit === suit)).toHaveLength(13);
    }
    for (const rank of RANKS) {
      expect(deck.filter((item) => item.rank === rank)).toHaveLength(4);
    }
  });

  it("accepts every three of a kind in the deck", () => {
    for (const rank of RANKS) {
      const cards = SUITS.map((suit) => card(rank, suit));
      for (let skip = 0; skip < cards.length; skip++) {
        const trio = cards.filter((_, index) => index !== skip);
        expect(isTrio(trio[0], trio[1], trio[2])).toBe(true);
        expect(isTrio(trio[2], trio[0], trio[1])).toBe(true);
      }
    }
  });

  it("accepts every same-suit run, with an ace low or high", () => {
    for (const suit of SUITS) {
      const cards = RANKS.map((rank) => card(rank, suit));
      for (let index = 0; index <= 10; index++) {
        expect(isTrio(cards[index], cards[index + 1], cards[index + 2])).toBe(true);
      }
      expect(isTrio(card("Q", suit), card("K", suit), card("A", suit))).toBe(true);
    }
  });

  it("rejects a mixed-suit run, a gap, a pair, and king-ace-two", () => {
    expect(isTrio(card("5", "hearts"), card("6", "hearts"), card("7", "diamonds"))).toBe(
      false,
    );
    expect(isTrio(card("5", "hearts"), card("6", "hearts"), card("8", "hearts"))).toBe(
      false,
    );
    expect(isTrio(card("Q", "hearts"), card("Q", "diamonds"), card("K", "spades"))).toBe(
      false,
    );
    expect(isTrio(card("K", "spades"), card("A", "spades"), card("2", "spades"))).toBe(
      false,
    );
  });

  it("lists the trios on the table, and an empty list when none are there", () => {
    const table = [
      card("7", "hearts"),
      card("7", "diamonds"),
      card("7", "spades"),
      card("5", "hearts"),
      card("6", "hearts"),
      card("9", "clubs"),
    ];
    const found = findTrios(table).map((trio) => trio.map((item) => item.id).sort());
    expect(found).toEqual([
      ["7-diamonds", "7-hearts", "7-spades"],
      ["5-hearts", "6-hearts", "7-hearts"],
    ]);

    const bare = [
      card("A", "hearts"),
      card("3", "hearts"),
      card("5", "hearts"),
      card("7", "hearts"),
      card("9", "hearts"),
      card("J", "hearts"),
      card("K", "hearts"),
      card("2", "diamonds"),
      card("4", "clubs"),
      card("6", "spades"),
      card("8", "diamonds"),
      card("10", "clubs"),
    ];
    expect(findTrios(bare)).toEqual([]);
  });

  it("replaces a taken trio with the next cards from the deck", () => {
    const deck = fullDeck();
    const board = deck.slice(0, 12);
    const rest = deck.slice(12);
    expect(findTrios(board)[0].map((item) => item.id)).toEqual([
      "A-hearts",
      "2-hearts",
      "3-hearts",
    ]);

    const next = replaceTrio(board, ["A-hearts", "2-hearts", "3-hearts"], rest);
    expect(next.board.map((item) => item.id)).toEqual([
      "4-hearts",
      "5-hearts",
      "6-hearts",
      "7-hearts",
      "8-hearts",
      "9-hearts",
      "10-hearts",
      "J-hearts",
      "Q-hearts",
      "K-hearts",
      "A-diamonds",
      "2-diamonds",
    ]);
    expect(next.deck[0].id).toBe("3-diamonds");
    expect(next.deck).toHaveLength(rest.length - 3);
  });

  it("leaves the table short when the deck has no cards left to deal", () => {
    const board = fullDeck().slice(0, 12);
    const next = replaceTrio(board, ["A-hearts", "2-hearts", "3-hearts"], []);
    expect(next.board).toHaveLength(9);
    expect(next.deck).toEqual([]);
    expect(next.board.some((item) => item.id === "A-hearts")).toBe(false);
  });

  it("deals a 12-card table that already contains a trio", () => {
    for (let attempt = 0; attempt < 20; attempt++) {
      const { board, deck } = dealBoard();
      expect(board).toHaveLength(12);
      const ids = [...board, ...deck].map((item) => item.id);
      expect(new Set(ids).size).toBe(52);
      expect(ids).toHaveLength(52);
      expect(findTrios(board).length).toBeGreaterThan(0);
    }
  });
});
