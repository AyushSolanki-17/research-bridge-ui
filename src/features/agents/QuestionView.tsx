"use client";

import { LoadedView } from "@/components/ui/LoadedView";
import { MadeBy } from "@/components/ui/MadeBy";
import { PageHeader, Split } from "@/components/ui/Page";
import { Tag } from "@/components/ui/Tag";
import { DecisionStrip, WhyStrip } from "@/components/ui/Trail";
import type { Loaded } from "@/lib/useLoaded";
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
          <>
            <MadeBy maker={{ by: "agent", name: detail.agent, model: detail.model }} />
            <Tag tone="waiting">Waiting for me</Tag>
          </>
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
