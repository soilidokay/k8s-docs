import { ArrowLeft, Clock } from 'lucide-react';
import { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { LessonFooter } from '../components/docs/LessonFooter';
import { MarkdownRenderer } from '../components/docs/MarkdownRenderer';
import { PartBadge } from '../components/docs/PartBadge';
import { Sidebar } from '../components/layout/Sidebar';
import { TableOfContents } from '../components/layout/TableOfContents';
import { ROUTES } from '../constants/routes';
import type { PartId, ProgressSummary } from '../types/curriculum';
import {
  findLessonBySlug,
  findPartById,
  getAdjacentLessons,
} from '../utils/curriculum';

interface LessonPageProps {
  isCompleted: (lessonId: string) => boolean;
  onToggleLesson: (lessonId: string) => void;
  getPartProgress: (partId: PartId) => ProgressSummary;
  isSidebarOpen: boolean;
  onCloseSidebar: () => void;
}

export function LessonPage({
  isCompleted,
  onToggleLesson,
  getPartProgress,
  isSidebarOpen,
  onCloseSidebar,
}: LessonPageProps) {
  const { slug } = useParams<{ slug: string }>();
  const lesson = findLessonBySlug(slug);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [slug]);

  if (!lesson) {
    return (
      <main className="mx-auto max-w-2xl px-4 py-20 text-center">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
          Lesson Not Found
        </h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
          The requested documentation page does not exist in the current curriculum.
        </p>
        <Link
          to={ROUTES.HOME}
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-k8s-500 px-5 py-2.5 text-sm font-semibold text-white hover:bg-k8s-600"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Roadmap</span>
        </Link>
      </main>
    );
  }

  const part = findPartById(lesson.partId);
  const { previous, next } = getAdjacentLessons(lesson.slug);

  return (
    <div className="mx-auto max-w-[1440px]">
      {isSidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-slate-950/50 backdrop-blur-xs lg:hidden"
          onClick={onCloseSidebar}
          aria-hidden="true"
        />
      )}

      <div className="grid grid-cols-1 lg:grid-cols-[290px_minmax(0,1fr)] xl:grid-cols-[290px_minmax(0,1fr)_250px]">
        <aside
          className={`fixed top-16 left-0 z-30 h-[calc(100vh-4rem)] w-72 overflow-y-auto border-r border-slate-200 bg-white transition-transform duration-200 lg:sticky lg:block lg:w-auto lg:translate-x-0 dark:border-slate-800 dark:bg-[#0b1120] ${
            isSidebarOpen ? 'translate-x-0 shadow-xl' : '-translate-x-full'
          }`}
        >
          <Sidebar
            activeSlug={lesson.slug}
            isCompleted={isCompleted}
            getPartProgress={getPartProgress}
            onNavigate={onCloseSidebar}
          />
        </aside>

        <main className="min-w-0 px-5 py-8 sm:px-8 lg:px-12 lg:py-10">
          <div className="mx-auto max-w-3xl">
            <div className="mb-6 flex flex-wrap items-center gap-3">
              <PartBadge part={part} />
              <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 dark:text-slate-400">
                <Clock className="h-3.5 w-3.5" />
                <span>{lesson.readingMinutes} min read</span>
              </span>
            </div>

            <MarkdownRenderer content={lesson.content} />

            <LessonFooter
              completed={isCompleted(lesson.id)}
              onToggleComplete={() => onToggleLesson(lesson.id)}
              previous={previous}
              next={next}
            />
          </div>
        </main>

        <TableOfContents headings={lesson.headings} />
      </div>
    </div>
  );
}
