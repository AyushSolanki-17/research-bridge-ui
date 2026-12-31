import { request } from "@/core/api/request";
import type { Home } from "./home";

export function fetchHome(signal: AbortSignal): Promise<Home> {
  return request("/home", { signal });
}
