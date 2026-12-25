import { ArrowLeft, ArrowRight, CheckCircle2, Circle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { buildLessonPath } from '../../constants/routes';
import type { LoadedLesson } from '../../types/curriculum';

interface LessonFooterProps {
  completed: boolean;
  onToggleComplete: () => void;
  previous: LoadedLesson | undefined;
  next: LoadedLesson | undefined;
}

export function LessonFooter({
  completed,
  onToggleComplete,
  previous,
  next,
}: LessonFooterProps) {
  return (
    <div className="mt-12 space-y-8 border-t border-slate-200 pt-8 dark:border-slate-800">
      <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-slate-200 bg-slate-50 p-5 sm:flex-row sm:items-center dark:border-slate-800 dark:bg-slate-900/60">
        <div>
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
            Lesson Progress
          </h3>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            {completed
              ? 'Great job! This lesson is saved as completed in your browser.'
              : 'Mark this lesson as completed to track your learning roadmap.'}
          </p>
        </div>

        <button
          type="button"
          onClick={onToggleComplete}
          className={`inline-flex shrink-0 items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-all ${
            completed
              ? 'bg-emerald-600 text-white shadow-sm hover:bg-emerald-700'
              : 'bg-k8s-500 text-white shadow-sm hover:bg-k8s-600'
          }`}
        >
          {completed ? (
            <>
              <CheckCircle2 className="h-4 w-4" />
              <span>Completed</span>
            </>
          ) : (
            <>
              <Circle className="h-4 w-4" />
              <span>Mark as Completed</span>
            </>
          )}
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {previous ? (
          <Link
            to={buildLessonPath(previous.slug)}
            className="group flex flex-col rounded-xl border border-slate-200 p-4 transition-all hover:border-k8s-300 hover:bg-slate-50 dark:border-slate-800 dark:hover:border-k8s-700 dark:hover:bg-slate-900/60"
          >
            <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 dark:text-slate-400">
              <ArrowLeft className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-0.5" />
              Previous
            </span>
            <span className="mt-1.5 text-sm font-semibold text-slate-900 group-hover:text-k8s-600 dark:text-slate-100 dark:group-hover:text-k8s-300">
              {previous.title}
            </span>
          </Link>
        ) : (
          <div />
        )}

        {next && (
          <Link
            to={buildLessonPath(next.slug)}
            className="group flex flex-col items-end rounded-xl border border-slate-200 p-4 text-right transition-all hover:border-k8s-300 hover:bg-slate-50 dark:border-slate-800 dark:hover:border-k8s-700 dark:hover:bg-slate-900/60"
          >
            <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 dark:text-slate-400">
              Next
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
            </span>
            <span className="mt-1.5 text-sm font-semibold text-slate-900 group-hover:text-k8s-600 dark:text-slate-100 dark:group-hover:text-k8s-300">
              {next.title}
            </span>
          </Link>
        )}
      </div>
    </div>
  );
}
