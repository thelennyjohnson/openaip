import { chatHandler } from "../../lib/chat.mjs";
export default chatHandler;
export const config = { path: ["/api/v1/chat/completions", "/api/v1/models"] };
