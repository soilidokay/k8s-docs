export type PartId = 'overview' | 'components' | 'practice';

export interface PartMeta {
  id: PartId;
  order: number;
  label: string;
  title: string;
  description: string;
  badgeClass: string;
  barClass: string;
}

export interface LessonMeta {
  id: string;
  slug: string;
  partId: PartId;
  order: number;
  title: string;
  summary: string;
  docPath: string;
}

export interface HeadingItem {
  id: string;
  text: string;
  level: 2 | 3;
}

export interface LoadedLesson extends LessonMeta {
  content: string;
  headings: HeadingItem[];
  readingMinutes: number;
}

export interface ProgressSummary {
  completed: number;
  total: number;
  percent: number;
}
