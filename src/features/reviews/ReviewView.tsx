"use client";

import { ButtonLink } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { LoadedView } from "@/components/ui/LoadedView";
import { PageHeader, Split } from "@/components/ui/Page";
import { StepPath } from "@/components/ui/StepPath";
import { Tag } from "@/components/ui/Tag";
import { DecisionStrip, WhyStrip } from "@/components/ui/Trail";
import type { Loaded } from "@/lib/useLoaded";
import { DecisionPanel } from "./DecisionPanel";
import { Changes, ChecksAndRuns, Commits, Told } from "./ReviewMain";
import type { Decision, ReviewData, ReviewPlaces } from "./reviews";

type ReviewViewProps = {
  data: Loaded<ReviewData>;
  places: ReviewPlaces;
  onReview: (decision: Decision) => void;
};

/** What was asked beside what the agent did, and the person's decision. */
export function ReviewView({ data, places, onReview }: ReviewViewProps) {
  return (
    <LoadedView data={data} label="Loading the review…">
      {(review) => <Review review={review} places={places} onReview={onReview} />}
    </LoadedView>
  );
}

type ReviewProps = Omit<ReviewViewProps, "data"> & { review: ReviewData };

function steps(places: ReviewPlaces) {
  const links = [places.sprint, places.newTask, places.queue, places.review, places.code];
  return ["Sprint", "Queue", "Follow", "Review", "Code"].map((label, index) => {
    const href = links[index];
    return href ? { label, href } : { label };
  });
}

function Review({ review, places, onReview }: ReviewProps) {
  const { ticket, attempt } = review;
  const pullRequest = attempt.pull_requests[0];
  return (
    <>
      <PageHeader
        title={`Review: ${ticket.title}`}
        crumbs={[{ label: ticket.project }, { label: ticket.key }]}
        way={
          <>
            <StepPath label="Hand out work" steps={steps(places)} current={3} />
            <DecisionStrip {...review.position} />
          </>
        }
        meta={
          <>
            <b>{ticket.key}</b>
            <Tag tone="waiting">Review</Tag>
          </>
        }
        actions={
          pullRequest && (
            <ButtonLink href={pullRequest.href}>
              <Icon name="pullRequest" size={15} />
              Open the pull request
            </ButtonLink>
          )
        }
      />
      <WhyStrip links={review.why} />
      <Split aside={<DecisionPanel review={review} places={places} onReview={onReview} />}>
        <Told review={review} />
        <Changes attempt={attempt} places={places} />
        <Commits commits={attempt.commits} />
        <ChecksAndRuns attempt={attempt} />
      </Split>
    </>
  );
}
