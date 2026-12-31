import { type ReactNode, useEffect, useRef } from "react";
import { LoadedView } from "@/components/feedback/LoadedView";
import type { Loaded } from "@/core/api/useLoaded";
import styles from "./accounts.module.css";

type SignedOutFrameProps<Value> = {
  title: string;
  data: Loaded<Value>;
  loadingLabel: string;
  children: (value: Value) => ReactNode;
};

/** The page of someone who is not signed in: the name of the app and one card. */
export function SignedOutFrame<Value>(props: SignedOutFrameProps<Value>) {
  const { title, data, loadingLabel, children } = props;
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    document.title = `${title} - Research Bridge`;
    heading.current?.focus();
  }, [title]);
  return (
    <div className={styles.page}>
      <p className={styles.brand}>
        <span className={styles.mark} aria-hidden="true">
          RB
        </span>
        Research Bridge
      </p>
      <section className={styles.card} aria-label={title}>
        <h1 ref={heading} tabIndex={-1}>
          {title}
        </h1>
        <LoadedView data={data} label={loadingLabel}>
          {children}
        </LoadedView>
      </section>
    </div>
  );
}
