import { CheckCircle2, Circle, Clock } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PARTS } from '../../constants/curriculum';
import { buildLessonPath } from '../../constants/routes';
import type { PartId, ProgressSummary } from '../../types/curriculum';
import { getLessonsByPart } from '../../utils/curriculum';

interface RoadmapGridProps {
  isCompleted: (lessonId: string) => boolean;
  getPartProgress: (partId: PartId) => ProgressSummary;
}

export function RoadmapGrid({ isCompleted, getPartProgress }: RoadmapGridProps) {
  return (
    <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
      <div className="mb-8 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Curriculum Roadmap
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Follow the 3 parts in order or jump directly to any component or hands-on lab.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {PARTS.map((part) => {
          const lessons = getLessonsByPart(part.id);
          const progress = getPartProgress(part.id);

          return (
            <article
              key={part.id}
              className="flex flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-xs transition-shadow hover:shadow-md dark:border-slate-800 dark:bg-slate-900/70"
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${part.badgeClass}`}
                >
                  {part.label}
                </span>
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  {progress.completed}/{progress.total} done
                </span>
              </div>

              <h3 className="mt-3 text-lg font-bold text-slate-900 dark:text-white">
                {part.title}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                {part.description}
              </p>

              <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${part.barClass}`}
                  style={{ width: `${progress.percent}%` }}
                />
              </div>

              <ul className="mt-5 flex-1 space-y-2 border-t border-slate-100 pt-4 dark:border-slate-800">
                {lessons.map((lesson) => {
                  const done = isCompleted(lesson.id);

                  return (
                    <li key={lesson.id}>
                      <Link
                        to={buildLessonPath(lesson.slug)}
                        className="group flex items-start gap-2.5 rounded-lg px-2 py-1.5 transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/70"
                      >
                        <span className="mt-0.5 shrink-0">
                          {done ? (
                            <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                          ) : (
                            <Circle className="h-4 w-4 text-slate-300 group-hover:text-k8s-500 dark:text-slate-600" />
                          )}
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="text-sm font-medium text-slate-800 group-hover:text-k8s-600 dark:text-slate-200 dark:group-hover:text-k8s-300">
                            {lesson.order}. {lesson.title}
                          </div>
                          <div className="mt-0.5 flex items-center gap-1 text-[11px] text-slate-400 dark:text-slate-500">
                            <Clock className="h-3 w-3" />
                            <span>{lesson.readingMinutes} min read</span>
                          </div>
                        </div>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </article>
          );
        })}
      </div>
    </section>
  );
}
