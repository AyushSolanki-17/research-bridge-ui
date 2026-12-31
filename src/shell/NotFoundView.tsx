"use client";

import Link from "next/link";
import { PageHeader, Section } from "@/components/layout/Page";

export function NotFoundView() {
  return (
    <>
      <PageHeader title="There is no page here" />
      <Section title="What to do" isTitleHidden>
        <p>
          The address may be wrong or old. <Link href="/projects">Open your projects</Link>.
        </p>
      </Section>
    </>
  );
}
