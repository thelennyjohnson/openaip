import { makeStatusHandler } from "../../lib/gate.mjs";
export const GET = makeStatusHandler({ root: process.cwd() });
