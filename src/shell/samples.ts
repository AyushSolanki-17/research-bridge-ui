/** Every screen that a project's menu can have, for the preview page. */

import type { MenuPlace } from "./menuGroups";
import { projectPlaces } from "./projectPlaces";

const HERE = "/preview/projects/menu";

export function samplePlaces(usesEpics = true): MenuPlace[] {
  const places = projectPlaces({}, usesEpics);
  return places.map((place) => ({
    ...place,
    href: place.id === "overview" ? HERE : `${HERE}#${place.id}`,
  }));
}
