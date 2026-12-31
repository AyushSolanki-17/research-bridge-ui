import Link from "next/link";
import { Icon } from "@/components/icons/Icon";
import styles from "./SourceChip.module.css";

/** Where a statement or a number comes from. `href` opens that exact place. */
export type Source =
  | { kind: "paper"; paper: string; page: number | string; href: string }
  | { kind: "run"; run: string; value: string; href: string };

export function SourceChip({ source }: { source: Source }) {
  return (
    <Link href={source.href} className={styles.chip}>
      <Icon name={source.kind === "paper" ? "fileText" : "flask"} size={12} />
      {source.kind === "paper"
        ? `${source.paper}, p. ${source.page}`
        : `${source.run}: ${source.value}`}
    </Link>
  );
}
