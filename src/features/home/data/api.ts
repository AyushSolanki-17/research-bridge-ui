import { request } from "@/core/api/request";
import { type Home, homeSchema } from "./home";

export function fetchHome(signal: AbortSignal): Promise<Home> {
  return request("/home", { schema: homeSchema, signal });
}
