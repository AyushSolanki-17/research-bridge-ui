/**
 * Decides which requests may pass to the API. The API trusts every program on this computer, so
 * the web server must not let another website or computer use it as a way in.
 */

const OWN_NAMES = new Set(["localhost", "127.0.0.1"]);
const READING_METHODS = new Set(["GET", "HEAD"]);

/** Returns why the request may not pass, or an empty string. */
export function whyRefused(method: string, host: string, origin: string | null): string {
  // Another website can point its own name at this computer. Its name is then in Host.
  if (!OWN_NAMES.has(host.replace(/:\d+$/, ""))) {
    const port = host.match(/:(\d+)$/)?.[1] ?? "3000";
    return `Open Research Bridge at http://localhost:${port} or http://127.0.0.1:${port}.`;
  }
  if (READING_METHODS.has(method) || origin === null) return "";
  if (origin !== `http://${host}`) {
    return "Another website tried to change something here, so it was refused.";
  }
  return "";
}
