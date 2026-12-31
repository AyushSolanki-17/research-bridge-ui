import { ButtonLink } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { LinkedRecords } from "@/components/ui/LinkedRecords";
import { LoadedView } from "@/components/ui/LoadedView";
import { PageHeader, Split } from "@/components/ui/Page";
import { StateTag } from "@/components/ui/StateTag";
import { formatMoment } from "@/lib/dates";
import type { Loaded } from "@/lib/useLoaded";
import { type ClaimStepLinks, ClaimSteps } from "./ClaimSteps";
import { RunFiles, ScriptLog, ToRepeatIt } from "./RunDetails";
import { RunNumbers } from "./RunNumbers";
import { type Correction, MarkNotValid, Recounted, RunHistory } from "./RunSide";
import { RunState } from "./RunStatus";
import {
  type ClaimUse,
  hasOpenRecount,
  isCorrected,
  isNotRepeatable,
  type Run,
  type RunPageData,
  WARNING_WORDS,
} from "./runs";
import styles from "./runs.module.css";

export type RunLinksTo = {
  /** Opens the screen that records another run. */
  repeat: string;
  /** Opens the files of the experiment. */
  files: string;
  /** Left out when the run has no experiment. */
  conclude?: string;
  flaggedClaims: string;
  /** Where the steps from decision to paper lead. */
  steps?: ClaimStepLinks;
};

type RunViewProps = {
  data: Loaded<RunPageData>;
  links: RunLinksTo;
  onCorrect: (correction: Correction) => void;
  onInvalidate: (reason: string) => void;
};

/** One run: its numbers and where they came from, how to repeat it, and what rests on it. */
export function RunView({ data, links, ...actions }: RunViewProps) {
  if (data.status !== "ready") {
    return (
      <>
        <PageHeader title="Run" />
        <LoadedView data={data} label="Loading the run…">
          {() => null}
        </LoadedView>
      </>
    );
  }
  return <RunPage data={data.value} links={links} {...actions} />;
}

type RunPageProps = Omit<RunViewProps, "data"> & { data: RunPageData };

function RunPage({ data, links, onCorrect, onInvalidate }: RunPageProps) {
  const { run, events, repeated, claims, reports, comparison } = data;
  const canInvalidate = run.state !== "not_valid" && run.state !== "running";
  return (
    <>
      <PageHeader
        title={`Run ${run.number}`}
        meta={<RunState run={run} />}
        summary={
          <span className={styles.wrap}>
            {run.experiment?.title ?? "Not part of an experiment"} · Last signal{" "}
            {formatMoment(run.last_signal_at)}
          </span>
        }
        actions={
          <>
            <ButtonLink href={links.repeat}>
              <Icon name="refresh" />
              Record a repeat
            </ButtonLink>
            {links.conclude && (
              <ButtonLink href={links.conclude} variant="primary">
                Conclude the experiment
              </ButtonLink>
            )}
          </>
        }
      />
      <ClaimSteps current="result" links={links.steps ?? {}} />
      <CorrectedNote run={run} claims={claims} href={links.flaggedClaims} />
      <WarningNote run={run} />
      <Split
        aside={
          <>
            <Recounted
              run={run}
              repeated={repeated}
              onCorrect={onCorrect}
              onInvalidate={onInvalidate}
            />
            <RunHistory run={run} />
            {canInvalidate && !hasOpenRecount(run) && (
              <div className={styles.sources}>
                <MarkNotValid onInvalidate={onInvalidate} />
              </div>
            )}
          </>
        }
      >
        <RunNumbers run={run} />
        <ScriptLog events={events} />
        <ToRepeatIt run={run} />
        <RunFiles run={run} filesHref={links.files} />
        <LinkedRecords
          title="Used by"
          groups={[
            { kind: "Claims that use this run", records: claims.map(claimRecord) },
            { kind: "Reports made from it", records: reports },
            {
              kind: "Comparison table",
              records: comparison
                ? [
                    {
                      ...comparison,
                      detail: `${comparison.rows} ${comparison.rows === 1 ? "row" : "rows"}`,
                    },
                  ]
                : [],
            },
          ]}
        />
      </Split>
    </>
  );
}

function claimRecord(claim: ClaimUse) {
  return {
    id: claim.id,
    title: claim.title,
    href: claim.href,
    end: claim.has_changed ? (
      <StateTag kind="claimFlag" state="result_changed" />
    ) : (
      <StateTag kind="proof" state={claim.meaning} />
    ),
  };
}

type CorrectedNoteProps = { run: Run; claims: ClaimUse[]; href: string };

function CorrectedNote({ run, claims, href }: CorrectedNoteProps) {
  if (!isCorrected(run)) return null;
  const flagged = claims.filter((claim) => claim.has_changed).length;
  return (
    <div className={`${styles.note} ${styles.done}`}>
      <span className={styles.noteTitle}>Run {run.number} is corrected</span>
      <span>
        {flagged > 0 &&
          `${flagged} ${flagged === 1 ? "claim uses" : "claims use"} this value and ${
            flagged === 1 ? "is" : "are"
          } now flagged. `}
        The old value stays in the history.
      </span>
      {flagged > 0 && (
        <ButtonLink href={href} variant="primary" size="small">
          See flagged claims
        </ButtonLink>
      )}
    </div>
  );
}

const STATE_NOTES: Partial<Record<Run["state"], string>> = {
  running: "The run is going. Numbers can still change.",
  failed: "The run failed.",
  not_valid: "This run is not valid. It is left out of every average.",
};

/** Says why a run looks different: its state, or what nobody can repeat it without. */
function WarningNote({ run }: { run: Run }) {
  const stateNote = STATE_NOTES[run.state];
  // A single run is already said beside each number.
  const warnings = run.warnings.filter((warning) => warning !== "only_one_run");
  if (!stateNote && warnings.length === 0) return null;
  return (
    <div className={styles.note}>
      {isNotRepeatable(run) && (
        <span className={styles.noteTitle}>Nobody can repeat this run yet</span>
      )}
      {stateNote && <span>{stateNote}</span>}
      {warnings.map((warning) => (
        <span key={warning}>{WARNING_WORDS[warning]}</span>
      ))}
    </div>
  );
}
