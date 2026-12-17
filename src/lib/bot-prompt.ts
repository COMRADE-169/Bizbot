export const MAX_PROMPT_LENGTH = 600;
export const PENDING_PROMPT_KEY = "bizbot:pending-prompt";

export type BotDraft = {
  name: string;
  instructions: string;
  welcomeMessage: string;
};

function titleCase(value: string): string {
  return value
    .toLowerCase()
    .replace(/\b([a-z])/g, (match) => match.toUpperCase());
}

function normalizePrompt(prompt: string): string {
  return prompt.replace(/\s+/g, " ").trim().slice(0, MAX_PROMPT_LENGTH);
}

function stripIntroduction(value: string): string {
  return value
    .replace(
      /^(?:please\s+)?(?:i(?:'d| would)?\s+(?:like|want|need)\s+(?:a|an|the)?\s*|create|build|make|design|start|set up)\s*/i,
      ""
    )
    .replace(/^(?:a|an|the)\s+/i, "")
    .trim();
}

function deriveName(prompt: string): string {
  const firstClause = prompt.split(/[.!?\n]/)[0]?.trim() || prompt;
  const subject = stripIntroduction(firstClause).split(
    /\s+(?:for|that|which|to|about|using|so)\s+/i
  )[0];

  const words = (subject || "")
    .split(/\s+/)
    .filter(Boolean)
    .filter((word) => !/^(?:ai|chat)?bots?$/i.test(word))
    .slice(0, 5);

  let name = titleCase(words.join(" ")).slice(0, 50).trim();
  if (!name) name = "My Assistant";
  if (!/bot$/i.test(name)) name = `${name} Bot`;

  return name.slice(0, 60);
}

function derivePurpose(prompt: string): string {
  const firstClause = prompt.split(/[.!?\n]/)[0]?.trim() || prompt;
  let purpose = stripIntroduction(firstClause)
    .replace(/\bmy\b/gi, "your")
    .replace(/[.!?]+$/g, "")
    .trim();

  const forMatch = purpose.match(/^(.*?)\s+for\s+(.+)$/i);

  if (forMatch) {
    const what = forMatch[1]
      .replace(/\b(?:ai|chat)?bots?\b/gi, "")
      .replace(/\s+/g, " ")
      .trim();
    purpose = `${what || "help"} for ${forMatch[2].trim()}`;
  } else {
    purpose = purpose.replace(/\b(?:ai|chat)?bots?\b/gi, "").replace(/\s+/g, " ").trim();
  }

  purpose = purpose.slice(0, 120).trim();
  if (purpose.length < 3) purpose = "your customers";

  return purpose.charAt(0).toLowerCase() + purpose.slice(1);
}

export function deriveBotDraft(rawPrompt: string): BotDraft {
  const prompt = normalizePrompt(rawPrompt);
  const name = deriveName(prompt);
  const purpose = derivePurpose(prompt);

  const instructions = [
    `You are ${name}, the AI assistant for this business.`,
    "",
    "What you help with:",
    prompt,
    "",
    "Guidelines:",
    "- Answer using the business's own content. Never invent prices, policies, or availability.",
    "- Be warm, concise, and specific.",
    "- If you are unsure, say so and offer to connect the visitor with the team.",
  ].join("\n");

  const welcomeMessage = `Hi! I'm ${name}. I can help with ${purpose}. What would you like to know?`;

  return {
    name,
    instructions: instructions.slice(0, 5000),
    welcomeMessage: welcomeMessage.slice(0, 300),
  };
}

export function savePendingPrompt(prompt: string): void {
  if (typeof window === "undefined") return;

  try {
    window.localStorage.setItem(PENDING_PROMPT_KEY, normalizePrompt(prompt));
  } catch {
    // Storage can be unavailable in private or sandboxed contexts.
  }
}

export function readPendingPrompt(): string | null {
  if (typeof window === "undefined") return null;

  try {
    const value = window.localStorage.getItem(PENDING_PROMPT_KEY);
    return value ? normalizePrompt(value) : null;
  } catch {
    return null;
  }
}

export function clearPendingPrompt(): void {
  if (typeof window === "undefined") return;

  try {
    window.localStorage.removeItem(PENDING_PROMPT_KEY);
  } catch {
    // Ignore unavailable storage.
  }
}