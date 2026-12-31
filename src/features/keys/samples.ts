/** Made-up keys for the preview pages. */

import { daysFrom, type NewKey, type ScriptKey } from "./keys";

export const SAMPLE_KEY: ScriptKey = {
  id: "k1",
  name: "Lab workstation",
  last_four: "x7Qa",
  made_by: "Asha",
  made_at: "2026-12-03T10:00:00Z",
  ends_on: daysFrom(new Date(), 70),
  last_used_at: "2026-12-30T16:20:00Z",
  last_used_from: "lab-workstation",
};

export const ENDING_KEY: ScriptKey = {
  ...SAMPLE_KEY,
  id: "k2",
  name: "Laptop",
  ends_on: daysFrom(new Date(), 3),
  last_used_at: null,
  last_used_from: null,
};

export const NEW_KEY: NewKey = {
  ...SAMPLE_KEY,
  id: "k3",
  name: "Colab",
  secret: "rb_example_key_not_real",
};
