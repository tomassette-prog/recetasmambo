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

  it("handles Upstash flat HGETALL results ([field, value, ...])", () => {
    expect(aggregate(["v1", "5", "v2", "3"])).toEqual({ count: 2, average: 4 });
  });

  it("ignores a trailing orphan value in a flat result", () => {
    expect(aggregate(["v1", "5", "v2"])).toEqual({ count: 1, average: 5 });
  });
});
