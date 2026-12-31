import Link from "next/link";
import { Icon } from "@/components/icons/Icon";
import type { Place } from "./menus";

type PlaceLinkProps = {
  place: Place;
  className: string | undefined;
  countClass: string | undefined;
  iconSize: number;
  current?: "page" | "true" | undefined;
};

/** A place of a menu: a link, or plain grey words while it has no screen. */
export function PlaceLink({ place, className, countClass, iconSize, current }: PlaceLinkProps) {
  const inside = (
    <>
      {place.icon && <Icon name={place.icon} size={iconSize} />}
      <span>{place.label}</span>
      {place.count !== undefined && <span className={countClass}>{place.count}</span>}
    </>
  );
  if (!place.href) {
    return (
      <span className={className} aria-disabled="true" title="Not built yet">
        {inside}
      </span>
    );
  }
  return (
    <Link href={place.href} className={className} aria-current={current}>
      {inside}
    </Link>
  );
}
