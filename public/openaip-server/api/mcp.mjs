import { fileURLToPath } from "node:url";
import { makeMcpHandler } from "../lib/site.mjs";
// Naming the files here makes the host upload them with this function.
export const files = [new URL("../access.json", import.meta.url), new URL("../owner/access.json", import.meta.url)];
const handler = makeMcpHandler({ root: fileURLToPath(new URL("../", import.meta.url)) });
export const POST = handler;
export const OPTIONS = handler;
