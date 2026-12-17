import "server-only";

import { extractText } from "unpdf";

export const MAX_SOURCE_CHARACTERS = 400_000;
export const CHUNK_SIZE = 1200;
export const CHUNK_OVERLAP = 150;
export const MAX_CHUNKS = 400;

export type SourceKind = "text" | "pdf" | "url";

export function normalizeWhitespace(value: string): string {
  return value
    .replace(/\r\n?/g, "\n")
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export async function extractPdfText(
  buffer: Uint8Array
): Promise<string> {
  const { text } = await extractText(buffer, { mergePages: true });
  return normalizeWhitespace(text);
}

export function htmlToText(html: string): string {
  const withoutHead = html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, " ")
    .replace(/<!--[\s\S]*?-->/g, " ");

  const titleMatch = withoutHead.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const title = titleMatch ? titleMatch[1].trim() : "";

  const body = withoutHead
    .replace(/<\/(p|div|section|article|li|h[1-6]|tr|br)>/gi, "\n")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<[^>]+>/g, " ");

  return normalizeWhitespace(`${title}\n\n${body}`);
}

export async function fetchWebsiteText(rawUrl: string): Promise<string> {
  const url = new URL(/^https?:\/\//i.test(rawUrl) ? rawUrl : `https://${rawUrl}`);
  if (url.protocol !== "http:" && url.protocol !== "https:") {
    throw new Error("Only http and https URLs can be trained.");
  }
  if (!url.hostname.includes(".")) {
    throw new Error("That website address doesn't look valid.");
  }

  const response = await fetch(url, {
    redirect: "follow",
    headers: {
      "User-Agent": "BizBotTrainer/1.0 (+https://bizbot.app)",
      Accept: "text/html,application/xhtml+xml",
    },
    signal: AbortSignal.timeout(20_000),
  });

  if (!response.ok) {
    throw new Error(`The website returned ${response.status}. Try a different page.`);
  }

  const contentType = response.headers.get("content-type") ?? "";
  if (contentType && !/text\/html|text\/plain|application\/xhtml/i.test(contentType)) {
    throw new Error("That URL isn't a web page. Paste text instead.");
  }

  const html = await response.text();
  const text = htmlToText(html);

  if (text.length < 20) {
    throw new Error(
      "We couldn't find readable text on that page. It may need JavaScript to render."
    );
  }

  return text;
}

export function chunkText(text: string): string[] {
  const clean = normalizeWhitespace(text).slice(0, MAX_SOURCE_CHARACTERS);
  if (!clean) return [];

  const paragraphs = clean.split(/\n{2,}/).map((part) => part.trim()).filter(Boolean);
  const chunks: string[] = [];
  let current = "";

  const push = (value: string) => {
    const trimmed = value.trim();
    if (trimmed.length >= 20) chunks.push(trimmed);
  };

  for (const paragraph of paragraphs) {
    if (paragraph.length > CHUNK_SIZE) {
      if (current) {
        push(current);
        current = "";
      }

      for (let start = 0; start < paragraph.length; start += CHUNK_SIZE - CHUNK_OVERLAP) {
        push(paragraph.slice(start, start + CHUNK_SIZE));
        if (chunks.length >= MAX_CHUNKS) return chunks;
      }
      continue;
    }

    if ((current ? current.length + 2 : 0) + paragraph.length > CHUNK_SIZE) {
      push(current);
      current = paragraph;
    } else {
      current = current ? `${current}\n\n${paragraph}` : paragraph;
    }

    if (chunks.length >= MAX_CHUNKS) return chunks;
  }

  push(current);
  return chunks.slice(0, MAX_CHUNKS);
}
