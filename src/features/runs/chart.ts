/** Where the points and the lines of a chart stand, as percentages of its box. */

export type Scale = {
  ticks: { value: number; at: number }[];
  at: (value: number) => number;
};

const STEPS = 4;

/** A scale over the values with some room on both sides, cut into even steps. */
export function scaleOf(values: number[]): Scale {
  const lowest = Math.min(...values);
  const highest = Math.max(...values);
  // One value, or equal values, still needs a box with a height.
  const room = (highest - lowest) * 0.1 || Math.abs(highest) * 0.1 || 1;
  const from = lowest - room;
  const size = highest + room - from;
  const at = (value: number) => ((value - from) / size) * 100;
  const ticks = Array.from({ length: STEPS + 1 }, (_, step) => {
    const value = Number((from + (size * step) / STEPS).toPrecision(4));
    return { value, at: at(value) };
  });
  return { ticks, at };
}
