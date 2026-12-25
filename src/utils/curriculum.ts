import { LESSON_CATALOG, PARTS } from '../constants/curriculum';
import type {
  LoadedLesson,
  PartId,
  PartMeta,
  ProgressSummary,
} from '../types/curriculum';
import { estimateReadingMinutes, extractHeadings } from './markdown';

const RAW_DOCS = import.meta.glob<string>('/docs/**/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
});

export const ALL_LESSONS: readonly LoadedLesson[] = LESSON_CATALOG.map((meta) => {
  const content =
    RAW_DOCS[meta.docPath] ??
    `# ${meta.title}\n\n> Documentation file not found at \`${meta.docPath}\`.`;

  return {
    ...meta,
    content,
    headings: extractHeadings(content),
    readingMinutes: estimateReadingMinutes(content),
  };
});

export function findPartById(partId: PartId): PartMeta {
  return PARTS.find((part) => part.id === partId) ?? PARTS[0];
}

export function findLessonBySlug(slug: string | undefined): LoadedLesson | undefined {
  if (!slug) {
    return undefined;
  }
  return ALL_LESSONS.find((lesson) => lesson.slug === slug);
}

export function getLessonsByPart(partId: PartId): LoadedLesson[] {
  return ALL_LESSONS.filter((lesson) => lesson.partId === partId);
}

export function getAdjacentLessons(slug: string): {
  previous: LoadedLesson | undefined;
  next: LoadedLesson | undefined;
} {
  const index = ALL_LESSONS.findIndex((lesson) => lesson.slug === slug);
  if (index === -1) {
    return { previous: undefined, next: undefined };
  }
  return {
    previous: index > 0 ? ALL_LESSONS[index - 1] : undefined,
    next: index < ALL_LESSONS.length - 1 ? ALL_LESSONS[index + 1] : undefined,
  };
}

export function calculateProgress(
  lessons: readonly { id: string }[],
  completedIds: ReadonlySet<string>,
): ProgressSummary {
  const total = lessons.length;
  if (total === 0) {
    return { completed: 0, total: 0, percent: 0 };
  }
  const completed = lessons.filter((lesson) => completedIds.has(lesson.id)).length;
  return {
    completed,
    total,
    percent: Math.round((completed / total) * 100),
  };
}

export function findNextIncompleteLesson(
  completedIds: ReadonlySet<string>,
): LoadedLesson {
  return (
    ALL_LESSONS.find((lesson) => !completedIds.has(lesson.id)) ?? ALL_LESSONS[0]
  );
}
