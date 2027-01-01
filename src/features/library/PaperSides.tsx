import Link from "next/link";
import { useState } from "react";
import { KeyFacts } from "@/components/data/Rows";
import { ErrorPanel } from "@/components/feedback/ErrorPanel";
import { SelectField } from "@/components/forms/Form";
import { Section } from "@/components/layout/Page";
import { licenceOf, type Paper } from "./library";

type PaperSidesProps = {
  paper: Paper;
  questions: { id: string; text: string; href: string }[];
  onLinkQuestion: (questionId: string | null) => void | Promise<void>;
};

/** What is known about the paper, and the question it is read for. */
export function PaperSides({ paper, questions, onLinkQuestion }: PaperSidesProps) {
  const [error, setError] = useState<Error>();

  const linked = questions.find((question) => question.id === paper.question_id);

  function link(questionId: string) {
    setError(undefined);
    Promise.resolve()
      .then(() => onLinkQuestion(questionId || null))
      .then(undefined, (failure: unknown) => {
        setError(failure instanceof Error ? failure : new Error("We could not link the question."));
      });
  }

  return (
    <Section title="The paper">
      <KeyFacts
        facts={[
          { name: "Authors", value: paper.authors.join(", ") || "Not known" },
          { name: "Year", value: paper.year ?? "Not known" },
          { name: "Venue", value: paper.venue ?? "Not known" },
          { name: "Licence", value: licenceOf(paper) },
          { name: "DOI", value: <a href={`https://doi.org/${paper.doi}`}>{paper.doi}</a> },
          ...(linked
            ? [{ name: "Linked question", value: <Link href={linked.href}>{linked.text}</Link> }]
            : []),
        ]}
      />
      <SelectField
        label="Research question"
        value={paper.question_id ?? ""}
        onChange={(event) => link(event.target.value)}
      >
        <option value="">No question</option>
        {questions.map((question) => (
          <option key={question.id} value={question.id}>
            {question.text}
          </option>
        ))}
      </SelectField>
      {error && <ErrorPanel error={error} />}
    </Section>
  );
}
