import { makeItemHandler } from "../../lib/gate.mjs";
const handler = makeItemHandler({ root: process.cwd() });
export const GET = handler;
export const OPTIONS = handler;
