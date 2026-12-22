/** An example of the code style. In the product, each part is its own file in one folder. */

import { useEffect, useState } from "react";

// review.ts: types and rules, with no React or network

type Review = {
  id: string;
  title: string;
  state: "open" | "approved";
};

function openReviews(reviews: Review[]): Review[] {
  return reviews.filter((review) => review.state === "open");
}

// api.ts: an adapter. Nothing else knows the address or the error format.

async function fetchReviews(signal: AbortSignal): Promise<Review[]> {
  const response = await fetch("/api/reviews", { signal });
  if (!response.ok) {
    throw new Error(`Reviews could not be loaded (${response.status}). Try again.`);
  }
  return response.json();
}

// useReviews.ts: a hook that owns the state. The union makes "ready with an error" impossible.

type ReviewsState =
  | { status: "loading" }
  | { status: "failed"; message: string }
  | { status: "ready"; reviews: Review[] };

function useReviews(): ReviewsState {
  const [state, setState] = useState<ReviewsState>({ status: "loading" });

  useEffect(() => {
    const request = new AbortController();
    fetchReviews(request.signal)
      .then((reviews) => setState({ status: "ready", reviews }))
      .catch((error: unknown) => {
        // Leaving the page cancels the request, which is not a failure.
        if (request.signal.aborted) return;
        const message = error instanceof Error ? error.message : "Something went wrong.";
        setState({ status: "failed", message });
      });
    return () => request.abort();
  }, []);

  return state;
}

// ReviewCard.tsx: shows what it is given

function ReviewCard({ review }: { review: Review }) {
  return <li>{review.title}</li>;
}

// ReviewsPage.tsx: the other states first, then the main view

/** Lists the reviews that still need a decision. */
export function ReviewsPage() {
  const state = useReviews();
  if (state.status === "loading") return <p role="status">Loading reviews…</p>;
  if (state.status === "failed") return <p role="alert">{state.message}</p>;

  const waiting = openReviews(state.reviews);
  if (waiting.length === 0) return <p>No reviews are waiting.</p>;

  return (
    <ul>
      {waiting.map((review) => (
        <ReviewCard key={review.id} review={review} />
      ))}
    </ul>
  );
}
