import { describe, expect, it } from "vitest";
import { isDrawPossible, pairsWithin } from "./exclusions";

describe("isDrawPossible", () => {
  it("allows any draw of three or more without pairs", () => {
    expect(isDrawPossible([1, 2, 3], [])).toBe(true);
  });

  it("rejects three people when two of them are a pair", () => {
    expect(isDrawPossible([1, 2, 3], [[1, 2]])).toBe(false);
  });

  it("accepts two couples among four people", () => {
    expect(isDrawPossible([1, 2, 3, 4], [[1, 2], [3, 4]])).toBe(true);
  });

  it("rejects someone paired with everyone else", () => {
    expect(isDrawPossible([1, 2, 3, 4], [[1, 2], [1, 3], [1, 4]])).toBe(false);
  });

  it("ignores pairs of people who were removed", () => {
    expect(isDrawPossible([1, 2, 3], [[4, 5]])).toBe(true);
  });
});

describe("pairsWithin", () => {
  it("drops duplicates, self pairs and missing people", () => {
    expect(pairsWithin([1, 2, 3], [[1, 2], [2, 1], [3, 3], [1, 9]])).toEqual([[1, 2]]);
  });
});
