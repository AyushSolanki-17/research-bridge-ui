"use client";

import { Tag } from "@/components/data/Tag";
import { LoadedView } from "@/components/feedback/LoadedView";
import { PageHeader, Split } from "@/components/layout/Page";
import { AgentBlock } from "@/components/records/AgentBlock";
import { DecisionStrip, WhyStrip } from "@/components/records/Trail";
import type { Loaded } from "@/core/api/useLoaded";
import { AnswerSection } from "./AnswerSection";
import type { AgentPlaces } from "./agents";
import { QuestionSide } from "./QuestionSide";
import type { QuestionDetail } from "./task";

export type QuestionActions = {
  onAnswer: (questionId: string, answer: string) => void;
  onTakeBack: (questionId: string) => void;
};

type QuestionViewProps = QuestionActions & {
  data: Loaded<QuestionDetail>;
  places: AgentPlaces;
  /** The answer was saved. */
  isAnswered?: boolean;
  now?: Date;
};

/** One question that stops an agent, with the answers it suggests and what it tried. */
export function QuestionView({ data, ...rest }: QuestionViewProps) {
  return (
    <LoadedView data={data} label="Loading the question…">
      {(detail) => <Asked detail={detail} {...rest} />}
    </LoadedView>
  );
}

type AskedProps = Omit<QuestionViewProps, "data"> & { detail: QuestionDetail };

function Asked({ detail, places, isAnswered, now = new Date(), ...actions }: AskedProps) {
  return (
    <>
      <PageHeader
        title={detail.question.text}
        crumbs={[{ label: "Agents", href: places.queue }, { label: detail.ticket_key }]}
        way={<DecisionStrip {...detail.position} />}
        meta={
          <AgentBlock name={detail.agent} model={detail.model}>
            <Tag tone="waiting">Waiting for me</Tag>
          </AgentBlock>
        }
      />
      <WhyStrip links={detail.why} />
      <Split aside={<QuestionSide detail={detail} />}>
        <AnswerSection
          detail={detail}
          places={places}
          isAnswered={isAnswered ?? false}
          now={now}
          {...actions}
        />
      </Split>
    </>
  );
}
