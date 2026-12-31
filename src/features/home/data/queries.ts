import { useLoadedQuery } from "@/core/api/loaded";
import { fetchHome } from "./api";

export function useHome() {
  return useLoadedQuery({ queryKey: ["home"], queryFn: ({ signal }) => fetchHome(signal) });
}
