/** The groups of a project's menu. They are the same, in the same order, for every kind. */

import type { Part } from "@/features/projects/data/project";
import type { Place } from "./menus";

const GROUPS = ["Plan", "Research", "Engineering", "Project"] as const;

export type GroupName = (typeof GROUPS)[number];
export type MenuPlace = Place & { group: GroupName };
export type MenuGroup = { name: GroupName; places: MenuPlace[] };

/** Leaves out the halves that the project does not have, and every group without a screen. */
export function menuGroups(places: MenuPlace[], parts: Part[]): MenuGroup[] {
  const isShown: Record<GroupName, boolean> = {
    Plan: true,
    Research: parts.includes("research"),
    Engineering: parts.includes("engineering"),
    Project: true,
  };
  return GROUPS.filter((name) => isShown[name])
    .map((name) => ({ name, places: places.filter((place) => place.group === name) }))
    .filter((group) => group.places.length > 0);
}
