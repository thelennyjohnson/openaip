import { fileURLToPath } from "node:url";
import { makeStatusHandler } from "../../lib/gate.mjs";
// Naming the files here makes the host upload them with this function.
export const files = [new URL("../../paid.config.json", import.meta.url), new URL("../../private/sample.txt", import.meta.url)];
const root = fileURLToPath(new URL("../../", import.meta.url));
export const GET = makeStatusHandler({ root });
