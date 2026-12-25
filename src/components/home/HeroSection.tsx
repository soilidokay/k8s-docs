import { ArrowRight, RotateCcw, Terminal } from 'lucide-react';
import { Link } from 'react-router-dom';
import { buildLessonPath, ROUTES } from '../../constants/routes';
import type { LoadedLesson, ProgressSummary } from '../../types/curriculum';

interface HeroSectionProps {
  overallProgress: ProgressSummary;
  nextLesson: LoadedLesson;
  onResetProgress: () => void;
}

export function HeroSection({
  overallProgress,
  nextLesson,
  onResetProgress,
}: HeroSectionProps) {
  const hasStarted = overallProgress.completed > 0;
  const isAllDone =
    overallProgress.total > 0 && overallProgress.completed === overallProgress.total;

  return (
    <section className="relative overflow-hidden border-b border-slate-200 bg-gradient-to-b from-k8s-50/70 via-white to-white py-14 sm:py-20 dark:border-slate-800 dark:from-slate-900 dark:via-[#0b1120] dark:to-[#0b1120]">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mx-auto max-w-3xl text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-k8s-200 bg-white px-3.5 py-1 text-xs font-semibold text-k8s-600 shadow-xs dark:border-k8s-700/60 dark:bg-slate-900 dark:text-k8s-300">
            <span className="h-2 w-2 rounded-full bg-k8s-500" />
            <span>3-Part Structured Kubernetes Teaching Docs</span>
          </div>

          <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl dark:text-white">
            Master Kubernetes from{' '}
            <span className="text-k8s-500 dark:text-k8s-400">Pod Mental Model</span>{' '}
            to MicroK8s Labs
          </h1>

          <p className="mt-5 text-base leading-relaxed text-slate-600 sm:text-lg dark:text-slate-300">
            Understand why <strong className="font-semibold text-slate-900 dark:text-white">Pod</strong> is
            the atomic &amp; ephemeral unit first, dissect every YAML configuration field by field,
            then practice directly on MicroK8s with real-world patterns and a complete CLI reference.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              to={buildLessonPath(nextLesson.slug)}
              className="inline-flex items-center gap-2 rounded-xl bg-k8s-500 px-6 py-3 text-sm font-semibold text-white shadow-sm transition-all hover:bg-k8s-600 hover:shadow-md"
            >
              <span>
                {isAllDone
                  ? 'Review From Start'
                  : hasStarted
                    ? 'Continue Learning'
                    : 'Start Learning'}
              </span>
              <ArrowRight className="h-4 w-4" />
            </Link>

            <Link
              to={ROUTES.CLI}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <Terminal className="h-4 w-4" />
              <span>CLI Reference</span>
            </Link>
          </div>

          <div className="mx-auto mt-10 max-w-md rounded-2xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900/80">
            <div className="flex items-center justify-between text-xs font-medium">
              <span className="text-slate-600 dark:text-slate-300">
                Your Progress: {overallProgress.completed} of {overallProgress.total} lessons
              </span>
              <span className="font-bold text-k8s-600 dark:text-k8s-400">
                {overallProgress.percent}%
              </span>
            </div>
            <div className="mt-2.5 h-2.5 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
              <div
                className="h-full rounded-full bg-k8s-500 transition-all duration-300"
                style={{ width: `${overallProgress.percent}%` }}
              />
            </div>
            {hasStarted && (
              <div className="mt-2.5 flex justify-end">
                <button
                  type="button"
                  onClick={onResetProgress}
                  className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-400 transition-colors hover:text-rose-500 dark:hover:text-rose-400"
                >
                  <RotateCcw className="h-3 w-3" />
                  <span>Reset progress</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
