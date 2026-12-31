import { z } from "zod";

const WEB = new Set(["http:", "https:"]);

/** A link to another website. An address such as `javascript:` would run code, so it is refused. */
export const webLink = z.string().refine((text) => {
  const address = URL.parse(text);
  return address !== null && WEB.has(address.protocol);
}, "This is not a web address.");

/** A link from outside that is not worth losing the whole record for. A bad one becomes null. */
export const webLinkOrNull = webLink.nullable().catch(null);
