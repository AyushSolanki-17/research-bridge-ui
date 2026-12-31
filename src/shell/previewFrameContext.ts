import { createContext } from "react";
import type { FrameData } from "./AppFrame";

/** Lets a preview page show the frame of the screen it previews. Null gives the app's own back. */
export const PreviewFrameContext = createContext<((frame: FrameData | null) => void) | null>(null);
