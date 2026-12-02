import { describe, expect, it } from "vitest";
import { aggregate } from "./route";

describe("ratings aggregate", () => {
  it("averages valid votes and ignores junk values in the store", () => {
    const agg = aggregate([
      ["v1", "5"],
      ["v2", "3"],
      ["v3", "9"],
      ["v4", "abc"],
    ]);
    expect(agg).toEqual({ count: 2, average: 4 });
  });

  it("returns an empty aggregate when there are no votes", () => {
    expect(aggregate([])).toEqual({ count: 0, average: null });
  });
});
