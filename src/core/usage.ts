/** What agents reported that a piece of work used. A missing number is never zero. */

/** A sum, and whether every part of it was reported. */
export type Sum = { value: number | null; is_complete: boolean };

export type Usage = {
  minutes: Sum;
  tokens: Sum;
  /** Money paid with the person's own key, one for each currency. */
  costs: { amount: number; currency: string }[];
  is_cost_complete: boolean;
  /** Some of the work was paid through a subscription, which is never turned into money. */
  has_subscription: boolean;
};

function sumWords({ value, is_complete }: Sum, unit: string): string {
  if (value === null) return "Not reported";
  const amount = `${value.toLocaleString("en")}${unit}`;
  return is_complete ? amount : `at least ${amount}`;
}

function costWords(usage: Usage): string {
  const amounts = usage.costs.map(({ amount, currency }) =>
    amount.toLocaleString("en", { style: "currency", currency }),
  );
  const paid = amounts.join(" and ");
  const money = paid && !usage.is_cost_complete ? `at least ${paid}` : paid;
  const parts = [money, usage.has_subscription ? "Subscription" : ""].filter(Boolean);
  return parts.length > 0 ? parts.join(", and ") : "Not reported";
}

/** Time, tokens and cost as words, for a list of facts. */
export function usageFacts(usage: Usage): { name: string; value: string }[] {
  return [
    { name: "Time", value: sumWords(usage.minutes, " min") },
    { name: "Tokens", value: sumWords(usage.tokens, "") },
    { name: "Cost", value: costWords(usage) },
  ];
}
