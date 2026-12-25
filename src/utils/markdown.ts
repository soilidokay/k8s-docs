import type { HeadingItem } from '../types/curriculum';

const WORDS_PER_MINUTE = 220;

export function slugifyHeading(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[`*_~]/g, '')
    .replace(/[^\p{L}\p{N}\s-]/gu, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

export function extractHeadings(markdown: string): HeadingItem[] {
  const headings: HeadingItem[] = [];
  const slugCounts = new Map<string, number>();
  const lines = markdown.split(/\r?\n/);
  let insideFence = false;

  for (const line of lines) {
    if (/^```/.test(line.trim())) {
      insideFence = !insideFence;
      continue;
    }

    if (insideFence) {
      continue;
    }

    const match = /^(#{2,3})\s+(.+?)\s*#*$/.exec(line);
    if (!match) {
      continue;
    }

    const level = match[1].length as 2 | 3;
    const rawText = match[2].replace(/[`*_~]/g, '').trim();
    const baseSlug = slugifyHeading(rawText);
    const seen = slugCounts.get(baseSlug) ?? 0;
    slugCounts.set(baseSlug, seen + 1);
    const id = seen === 0 ? baseSlug : `${baseSlug}-${seen}`;

    headings.push({ id, text: rawText, level });
  }

  return headings;
}

export function estimateReadingMinutes(markdown: string): number {
  const stripped = markdown.replace(/```[\s\S]*?```/g, ' ');
  const wordCount = stripped.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(wordCount / WORDS_PER_MINUTE));
}
