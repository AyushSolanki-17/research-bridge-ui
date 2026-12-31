import Link from "next/link";
import { Section } from "@/components/layout/Page";

export function RecordsSide({ researchHref }: { researchHref: string }) {
  return (
    <>
      <Section title="Write one when">
        <ul>
          <li>It is costly to change later</li>
          <li>Someone will ask “why?”</li>
          <li>You refused a good option</li>
        </ul>
        <p>Small choices belong in the pull request, not here.</p>
      </Section>
      <Section title="Where they live">
        <p>
          In <code>docs/decisions</code> of your repository, in the common MADR format. They stay
          yours if you leave.
        </p>
      </Section>
      <Section title="Research decisions">
        <p>Choices about papers and data have their own page.</p>
        <Link href={researchHref}>Questions and decisions</Link>
      </Section>
    </>
  );
}
