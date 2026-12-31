"use client";

import { useHome } from "../data/queries";
import { HomeView } from "./HomeView";

/** Page: the first page of the app. */
export function HomePage() {
  return <HomeView data={useHome()} />;
}
