import Link from "next/link";
import { type Column, DataTable } from "@/components/ui/DataTable";
import { Note } from "@/components/ui/Messages";
import { StateTag } from "@/components/ui/StateTag";
import screen from "@/components/ui/screen.module.css";
import { Tag } from "@/components/ui/Tag";
import { CODE_STATE_WORDS, checkWords, type PullRequest } from "./code";

const COLUMNS: Column<PullRequest>[] = [
  {
    heading: "Pull request",
    cell: (pull) => (
      <span className={screen.stacked}>
        <Link href={pull.href}>{`${pull.number} · ${pull.title}`}</Link>
        <small>
          <code>{pull.branch}</code> into <code>{pull.into}</code>
        </small>
      </span>
    ),
  },
  {
    heading: "Ticket",
    cell: ({ ticket }) => (ticket ? <Link href={ticket.href}>{ticket.key}</Link> : "No ticket"),
  },
  {
    heading: "Checks",
    cell: ({ checks }) => <StateTag kind="test" state={checks.state} label={checkWords(checks)} />,
  },
  {
    heading: "Code state",
    cell: (pull) => (
      <Tag tone={pull.code_state === "merged" ? "solid" : "plain"}>
        {CODE_STATE_WORDS[pull.code_state]}
      </Tag>
    ),
  },
  {
    heading: "Ticket state",
    cell: ({ ticket }) => (ticket ? <StateTag kind="ticket" state={ticket.state} /> : "No ticket"),
  },
];

export function PullTable({ pulls }: { pulls: PullRequest[] }) {
  if (pulls.length === 0) return <Note>There is no pull request yet.</Note>;
  return (
    <DataTable label="Pull requests" items={pulls} columns={COLUMNS} keyOf={(pull) => pull.id} />
  );
}
