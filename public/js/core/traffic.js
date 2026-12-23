// Reads server access logs in the browser. Nothing is uploaded.
export const AGENTS = [
  ["GPTBot", "OpenAI", "training crawler"], ["OAI-SearchBot", "OpenAI", "search crawler"], ["ChatGPT-User", "OpenAI", "user-requested fetch"],
  ["ClaudeBot", "Anthropic", "training crawler"], ["Claude-SearchBot", "Anthropic", "search crawler"], ["Claude-User", "Anthropic", "user-requested fetch"],
  ["PerplexityBot", "Perplexity", "search crawler"], ["Perplexity-User", "Perplexity", "user-requested fetch"],
  ["CCBot", "Common Crawl", "dataset crawler"], ["Bytespider", "ByteDance", "crawler"], ["Amazonbot", "Amazon", "crawler"],
  ["meta-externalagent", "Meta", "crawler"], ["MistralAI-User", "Mistral", "user-requested fetch"], ["DuckAssistBot", "DuckDuckGo", "answer fetch"],
];
const REFERRERS = ["chatgpt.com", "chat.openai.com", "claude.ai", "perplexity.ai", "gemini.google.com", "copilot.microsoft.com"];

export function analyseLog(text) {
  const agents = {};
  const referrals = {};
  const pages = {};
  const records = [];
  let lines = 0;
  for (const line of String(text).split(/\r?\n/).slice(0, 50000)) {
    // Combined log format: ... [time] "GET /path HTTP/1.1" status bytes "referrer" "user agent"
    const m = line.match(/\[([^\]]+)\]\s+"[A-Z]+\s+(\S+)[^"]*"\s+(\d{3})\s+\S+\s+"([^"]*)"\s+"([^"]*)"/);
    if (!m) continue;
    lines += 1;
    const [, time, rawPath, status, referrer, ua] = m;
    const path = rawPath.split("?")[0].slice(0, 200);
    const agent = AGENTS.find(([token]) => ua.toLowerCase().includes(token.toLowerCase()));
    let host = "";
    try { host = new URL(referrer).hostname.replace(/^www\./, ""); } catch { /* "-" */ }
    const referral = !agent && REFERRERS.includes(host) ? host : "";
    if (!agent && !referral) continue;
    if (agent) {
      agents[agent[0]] = (agents[agent[0]] || 0) + 1;
      pages[path] = (pages[path] || 0) + 1;
    } else referrals[referral] = (referrals[referral] || 0) + 1;
    records.push({ time, path, status: Number(status), who: agent ? agent[0] : referral, kind: agent ? agent[2] : "referral" });
  }
  return { lines, agents, referrals, pages, records: records.slice(-100).reverse() };
}

export const SAMPLE_LOG = [
  ["GPTBot/1.2", "/blog/solar-sizing", "-"], ["ClaudeBot/1.0", "/", "-"], ["Claude-User/1.0", "/products", "-"],
  ["PerplexityBot/1.0", "/blog/solar-sizing", "-"], ["ChatGPT-User/1.0", "/products", "-"], ["Mozilla/5.0", "/products", "https://chatgpt.com/"],
  ["Mozilla/5.0", "/", "https://www.perplexity.ai/"], ["GPTBot/1.2", "/about", "-"], ["CCBot/2.0", "/", "-"],
].map(([ua, path, ref], i) => `203.0.113.${i + 1} - - [1${i % 6}/Dec/2026:10:0${i}:00 +0000] "GET ${path} HTTP/1.1" 200 5120 "${ref}" "${ua}"`).join("\n");
