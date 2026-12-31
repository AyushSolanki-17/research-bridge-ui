import "server-only";
import { z } from "zod";

const envSchema = z.object({
  /** Where the Python server listens. */
  API_URL: z.url({ protocol: /^https?$/ }).default("http://127.0.0.1:8000"),
});

/** The settings of the web server. A wrong one stops the start and names itself. */
export const env = envSchema.parse({ API_URL: process.env.API_URL });
