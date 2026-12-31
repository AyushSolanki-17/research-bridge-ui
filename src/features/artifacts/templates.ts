/** The forms that people and agents write in, and the short rules they follow. */

export type Template = {
  id: string;
  name: string;
  kind: string;
  text: string;
  must_have: string[];
  used: number;
  /** The file in the repository, when that is the original. */
  lives_in: string | null;
};

export type Guideline = { id: string; name: string; text: string; given_when: string };

export type TemplatesData = { templates: Template[]; guidelines: Guideline[] };
