export const ROUTES = {
  HOME: '/',
  DOCS_PATTERN: '/docs/:slug',
  CLI: '/cli',
} as const;

export function buildLessonPath(slug: string): string {
  return `/docs/${slug}`;
}
