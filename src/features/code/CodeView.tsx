import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { LoadedView } from "@/components/ui/LoadedView";
import { PageHeader, Section } from "@/components/ui/Page";
import { type PathStep, StepPath } from "@/components/ui/StepPath";
import screen from "@/components/ui/screen.module.css";
import type { Loaded } from "@/lib/useLoaded";
import { CommitList, RepositoryList } from "./CodeLists";
import { answerAge, type CodeData } from "./code";
import { PullTable } from "./PullTable";

type CodeViewProps = {
  data: Loaded<CodeData>;
  /** The way from a sprint to the code. This screen is its last step. */
  steps: PathStep[];
  onRefresh: () => void;
  onConnect: () => void;
  now?: Date;
};

/** Pull requests with their checks, the repositories, and the runs of each commit. */
export function CodeView({ data, steps, onRefresh, onConnect, now = new Date() }: CodeViewProps) {
  return (
    <>
      <PageHeader
        title="Code and pull requests"
        way={<StepPath label="Hand out work" steps={steps} current={4} />}
        summary={data.status === "ready" && answerAge(data.value.answered_at, now)}
        actions={
          <>
            <Button onClick={onRefresh}>
              <Icon name="refresh" size={15} />
              Update now
            </Button>
            <Button onClick={onConnect}>
              <Icon name="plus" size={15} />
              Connect a repository
            </Button>
          </>
        }
      />
      <LoadedView data={data} label="Loading the code…">
        {(code) => (
          <>
            {code.is_stale && (
              <p role="status" className={`${screen.note} ${screen.warn}`}>
                <strong>GitHub is not answering.</strong> {answerAge(code.answered_at, now)}. What
                is below may have changed since.
              </p>
            )}
            <Section title="Pull requests">
              <PullTable pulls={code.pulls} />
              <p className={screen.small}>
                “Merged” means the code is in. “Done” means a person approved the ticket.
              </p>
            </Section>
            <CommitList commits={code.commits} />
            <RepositoryList repositories={code.repositories} />
          </>
        )}
      </LoadedView>
    </>
  );
}
