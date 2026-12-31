import { LoadedView } from "@/components/feedback/LoadedView";
import { PageHeader, Section, Split } from "@/components/layout/Page";
import type { Loaded } from "@/core/api/loaded";
import { formatDay } from "@/core/dates";
import type { Home } from "../data/home";
import { describeWaiting, greeting } from "../data/summary";
import { HomeRows } from "./HomeRows";

/** View: what needs the person today, across all projects. */
export function HomeView({ data }: { data: Loaded<Home> }) {
  return (
    <LoadedView data={data} label="Loading today…" errorTitle="We could not load your day">
      {(home) => <Today home={home} />}
    </LoadedView>
  );
}

function Today({ home }: { home: Home }) {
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
