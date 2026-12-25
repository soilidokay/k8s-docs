import { CheckCircle2, ChevronDown, ChevronRight, Circle } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { PARTS } from '../../constants/curriculum';
import { buildLessonPath } from '../../constants/routes';
import type { PartId, ProgressSummary } from '../../types/curriculum';
import { getLessonsByPart } from '../../utils/curriculum';

interface SidebarProps {
  activeSlug: string;
  isCompleted: (lessonId: string) => boolean;
  getPartProgress: (partId: PartId) => ProgressSummary;
  onNavigate?: () => void;
}

export function Sidebar({
  activeSlug,
  isCompleted,
  getPartProgress,
  onNavigate,
}: SidebarProps) {
  const [expandedParts, setExpandedParts] = useState<Record<PartId, boolean>>({
    overview: true,
    components: true,
    practice: true,
  });

  const togglePart = (partId: PartId) => {
    setExpandedParts((prev) => ({ ...prev, [partId]: !prev[partId] }));
  };

  return (
    <nav className="space-y-5 px-4 py-6" aria-label="Curriculum sidebar">
      {PARTS.map((part) => {
        const lessons = getLessonsByPart(part.id);
        const progress = getPartProgress(part.id);
        const isExpanded = expandedParts[part.id];

        return (
          <div key={part.id} className="space-y-1.5">
            <button
              type="button"
              onClick={() => togglePart(part.id)}
              className="flex w-full items-center justify-between rounded-lg px-2 py-1.5 text-left transition-colors hover:bg-slate-100 dark:hover:bg-slate-800/70"
            >
              <div className="min-w-0 flex-1 pr-2">
                <div className="text-[11px] font-bold tracking-wider text-slate-400 uppercase dark:text-slate-500">
                  {part.label}
                </div>
                <div className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
                  {part.title}
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-1.5">
                <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                  {progress.completed}/{progress.total}
                </span>
                {isExpanded ? (
                  <ChevronDown className="h-4 w-4 text-slate-400" />
                ) : (
                  <ChevronRight className="h-4 w-4 text-slate-400" />
                )}
              </div>
            </button>

            {isExpanded && (
              <ul className="space-y-0.5 border-l border-slate-200 pl-3 ml-2 dark:border-slate-800">
                {lessons.map((lesson) => {
                  const isActive = lesson.slug === activeSlug;
                  const done = isCompleted(lesson.id);

                  return (
                    <li key={lesson.id}>
                      <Link
                        to={buildLessonPath(lesson.slug)}
                        onClick={onNavigate}
                        className={`group flex items-start gap-2 rounded-lg px-2.5 py-2 text-sm leading-snug transition-colors ${
                          isActive
                            ? 'bg-k8s-50 font-semibold text-k8s-600 dark:bg-k8s-500/15 dark:text-k8s-300'
                            : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/60 dark:hover:text-slate-100'
                        }`}
                      >
                        <span className="mt-0.5 shrink-0">
                          {done ? (
                            <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                          ) : (
                            <Circle
                              className={`h-4 w-4 ${
                                isActive
                                  ? 'text-k8s-500 dark:text-k8s-400'
                                  : 'text-slate-300 group-hover:text-slate-400 dark:text-slate-600'
                              }`}
                            />
                          )}
                        </span>
                        <span className="min-w-0 flex-1">{lesson.title}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        );
      })}
    </nav>
  );
}
