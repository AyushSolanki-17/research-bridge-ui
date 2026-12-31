/** How a screen speaks to the frame around it: its path for the top bar. */

import { createContext } from "react";
import type { FrameData } from "@/components/shell/AppFrame";
import type { Crumb } from "./Page";

export type FrameControls = {
  setCrumbs: (crumbs: Crumb[]) => void;
  /** Lets a preview page show the frame of the screen it previews. Null gives the app's own back. */
  setOverride: (frame: FrameData | null) => void;
};

export const FrameContext = createContext<FrameControls | null>(null);
