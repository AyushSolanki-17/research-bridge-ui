/** Where the points and the lines of a chart stand, as percentages of its box. */

export type Scale = {
  ticks: { value: number; at: number }[];
  at: (value: number) => number;
};

const STEPS = 4;

/** 1, 2 or 5 times a power of ten, the first that is not below the size. */
function roundStep(size: number): number {
  const power = 10 ** Math.floor(Math.log10(size));
  const factor = [1, 2, 5].find((candidate) => candidate * power >= size) ?? 10;
  return factor * power;
}

/** A scale around the values, with a round number at each line. */
export function scaleOf(values: number[]): Scale {
  const lowest = Math.min(...values);
  const highest = Math.max(...values);
  // One value, or equal values, still needs a box with a height.
  const spread = highest - lowest || Math.abs(highest) * 0.1 || 1;
  const step = roundStep(spread / STEPS);
  const from = Math.floor((lowest - step / 2) / step) * step;
  const count = Math.ceil((highest + step / 2 - from) / step);
  const at = (value: number) => ((value - from) / (step * count)) * 100;
  const ticks = Array.from({ length: count + 1 }, (_, index) => {
    const value = Number((from + step * index).toPrecision(10));
    return { value, at: at(value) };
  });
  return { ticks, at };
}
