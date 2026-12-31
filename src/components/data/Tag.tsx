import type { ReactNode } from "react";
import { cx } from "@/components/cx";
import { Icon, type IconName } from "@/components/icons/Icon";
import styles from "./Tag.module.css";

export type Tone =
  "plain" | "blue" | "green" | "orange" | "red" | "waiting" | "solid" | "uncertain";

/** The icon a state word gets wherever it is shown. */
const WORD_ICONS: Record<string, IconName> = {
  Accepted: "circleCheck",
  Approved: "circleCheck",
  "Asks a question": "chatQuestion",
  Backlog: "circle",
  Blocked: "octagonAlert",
  Chosen: "check",
  Completed: "circleCheck",
  Connected: "circleCheck",
  Done: "circleCheck",
  Draft: "pullDraft",
  Failed: "circleX",
  "In progress": "circleDot",
  "In review": "eye",
  Merged: "merge",
  "No news": "unplug",
  "Possible duplicate": "copy",
  Problem: "circleX",
  "1 day late": "clock",
  "Not updated": "warning",
  Open: "pullRequest",
  Passed: "check",
  Proposed: "circleDashed",
  Queued: "clock",
  Ready: "circlePlay",
  Replaced: "repeat",
  Review: "eye",
  Running: "loader",
  "Sent back": "undo",
  Started: "circleDot",
  Stopped: "circleStop",
  "To do": "circle",
  Waiting: "hourglass",
  "Waiting for me": "chatQuestion",
  Working: "loader",
};

type TagProps = { tone?: Tone; icon?: IconName; children: ReactNode };

/** A status in words. Colour and icon only repeat what the words say. */
export function Tag({ tone = "plain", icon, children }: TagProps) {
  const shown = icon ?? (typeof children === "string" ? WORD_ICONS[children] : undefined);
  return (
    <span className={cx(styles.tag, styles[tone])}>
      {shown && <Icon name={shown} />}
      {children}
    </span>
  );
}
