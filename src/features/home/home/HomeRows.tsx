import Link from "next/link";
import { Row, Rows } from "@/components/data/Rows";
import { Note } from "@/components/feedback/Messages";
import { formatDay, formatMoment } from "@/core/dates";
import { type HomeItem, itemAddress } from "../data/home";
import { itemKey } from "../data/summary";

type HomeRowsProps = { items: HomeItem[]; whenEmpty: string };

/** Things from any project, each a link to where it is handled. */
export function HomeRows({ items, whenEmpty }: HomeRowsProps) {
  if (items.length === 0) return <Note>{whenEmpty}</Note>;
  return (
    <Rows>
      {items.map((item) => (
        <Row
          key={itemKey(item)}
          title={<Link href={itemAddress(item)}>{item.title}</Link>}
          detail={
            <>
              <p>{item.text}</p>
              <p>
                {item.project.name}, <ItemDate item={item} />
              </p>
            </>
          }
        />
      ))}
    </Rows>
  );
}

/** A deadline is a day. Everything else happened at a moment. */
function ItemDate({ item }: { item: HomeItem }) {
  const isDay = !item.date.includes("T");
  return <time dateTime={item.date}>{isDay ? formatDay(item.date) : formatMoment(item.date)}</time>;
}
