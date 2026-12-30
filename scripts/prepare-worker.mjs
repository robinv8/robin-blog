import { writeFileSync } from "node:fs";

// OpenNext embeds every .env* file, including variables for unrelated local
// tools. Use Worker bindings at runtime and never ship those local values.
writeFileSync(new URL("../.open-next/cloudflare/next-env.mjs", import.meta.url),
  "export const production = {}, development = {}, test = {};\n");
