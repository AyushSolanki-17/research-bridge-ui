/** How a screen speaks to the frame around it: its path for the top bar. */

import { createContext } from "react";
import type { Crumb } from "./Page";

export type FrameControls = {
  setCrumbs: (crumbs: Crumb[]) => void;
};

export const FrameContext = createContext<FrameControls | null>(null);
