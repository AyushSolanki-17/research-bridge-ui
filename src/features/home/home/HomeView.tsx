"use client";

import { ErrorMessage, Loading } from "@/components/feedback/Messages";
import { PageHeader, Section, Split } from "@/components/layout/Page";
import { useLoaded } from "@/core/api/useLoaded";
import { formatDay } from "@/core/dates";
import { fetchHome } from "../data/api";
import { describeWaiting, greeting } from "../data/summary";
import { HomeRows } from "./HomeRows";

/** What needs the person today, across all projects. */
export function HomeView() {
  const { state } = useLoaded(fetchHome);
  if (state.status === "loading") return <Loading>Loading today…</Loading>;
  if (state.status === "failed") return <ErrorMessage error={state.error} />;
  const home = state.value;
  const now = new Date();
  const today = formatDay(now.toLocaleDateString("sv-SE"));
  const waiting = home.needs_decision;
  return (
    <>
      <PageHeader title={greeting(now)} summary={`${today} · ${describeWaiting(waiting.length)}`} />
      <Split
        aside={
          <Section title="Recent changes">
            <HomeRows
              items={home.recent}
              whenEmpty="No ticket has changed yet. Open a project and add one."
            />
          </Section>
        }
      >
        <Section
          title="Needs a decision"
          count={waiting.length}
          tone={waiting.length > 0 ? "needs" : "plain"}
        >
          <HomeRows items={waiting} whenEmpty="Nothing waits for you." />
        </Section>
        <Section title="Blocked" count={home.blocked.length}>
          <HomeRows items={home.blocked} whenEmpty="Nothing is blocked." />
        </Section>
        <Section title="Due" count={home.due.length}>
          <HomeRows items={home.due} whenEmpty="No deadline is near." />
        </Section>
      </Split>
    </>
  );
}
