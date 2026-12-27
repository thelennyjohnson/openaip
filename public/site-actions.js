// The OpenAIP console's operations, exposed to the agents in openaip.hocon.
import { page } from "./js/console.js";

const text = (description, maxLength) => ({ type: "string", minLength: 1, maxLength, description });
const schema = (properties = {}, required = Object.keys(properties)) => ({ type: "object", additionalProperties: false, properties, required });

export function registerActions(actions) {
  actions.register({ name: "get_site_state", effect: "read", description: "Read the scanned site's readiness score, checks, resources, rights and file names. Call before answering about the visitor's site.", inputSchema: schema(), execute: () => page.getState() });
  actions.register({ name: "scan_website", effect: "irreversible", description: "Scan a public website and show the result on this page. Call only when the visitor asks to scan or register a domain. Returns the new state, or ok false with a reason.", inputSchema: schema({ domain: text("Domain the visitor gave, such as example.com", 300) }), execute: ({ domain }) => page.scan(domain) });
  actions.register({ name: "read_file", effect: "read", description: "Read one generated file, such as license.xml or INSTALL.txt. File names come from get_site_state.", inputSchema: schema({ name: text("Exact file name", 120) }), execute: ({ name }) => page.readFile(name) });
  const bool = (description) => ({ type: "boolean", description });
  actions.register({ name: "update_rights", effect: "write", description: "Change the rights the visitor asks to change, leaving the rest. The visitor can undo this on the Rights tab.", inputSchema: schema({ search: bool("Allow search"), "ai-input": bool("Allow use in AI answers"), "ai-index": bool("Allow AI indexing"), "ai-train": bool("Allow AI training"), payment: { type: "string", enum: ["free", "attribution", "crawl", "use", "subscription"], description: "Payment terms" }, amount: { type: "string", maxLength: 12, description: "USD amount for paid terms" }, credit: { type: "string", maxLength: 120, description: "Name to credit" } }, []), execute: (args) => page.updateRights(args) });
  actions.register({ name: "sign_usage_receipt", effect: "irreversible", description: "Sign a receipt recording a use the visitor reports. url must be a resource from get_site_state. No money moves.", inputSchema: schema({ url: text("Resource address", 500), agent: text("Who used it", 80), purpose: text("Why it was used", 120) }), execute: (args) => page.signUsage(args) });
}
