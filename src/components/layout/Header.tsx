import { BookOpen, CheckCircle2, Menu, Moon, Sun, Terminal, X } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { buildLessonPath, ROUTES } from '../../constants/routes';
import type { ProgressSummary } from '../../types/curriculum';
import { ALL_LESSONS } from '../../utils/curriculum';
import { BrandLogo } from '../common/BrandLogo';

interface HeaderProps {
  isDark: boolean;
  onToggleTheme: () => void;
  overallProgress: ProgressSummary;
  showSidebarToggle?: boolean;
  isSidebarOpen?: boolean;
  onToggleSidebar?: () => void;
}

export function Header({
  isDark,
  onToggleTheme,
  overallProgress,
  showSidebarToggle = false,
  isSidebarOpen = false,
  onToggleSidebar,
}: HeaderProps) {
  const location = useLocation();
  const firstLessonPath = buildLessonPath(ALL_LESSONS[0].slug);

  const isHomeActive = location.pathname === ROUTES.HOME;
  const isDocsActive = location.pathname.startsWith('/docs');
  const isCliActive = location.pathname === ROUTES.CLI;

  const navLinkClass = (active: boolean) =>
    `inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
      active
        ? 'bg-k8s-50 text-k8s-600 dark:bg-k8s-500/15 dark:text-k8s-300'
        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white'
    }`;

  return (
    <header className="sticky top-0 z-40 h-16 border-b border-slate-200 bg-white/90 backdrop-blur-md dark:border-slate-800 dark:bg-[#0b1120]/90">
      <div className="mx-auto flex h-full max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex items-center gap-3">
          {showSidebarToggle && onToggleSidebar && (
            <button
              type="button"
              onClick={onToggleSidebar}
              aria-label="Toggle lesson navigation"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition-colors hover:bg-slate-100 lg:hidden dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              {isSidebarOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          )}

          <Link to={ROUTES.HOME} className="flex items-center gap-2.5 group">
            <BrandLogo className="h-8 w-8 shrink-0 shadow-sm transition-transform group-hover:scale-105" />
            <div className="flex flex-col leading-tight">
              <span className="text-sm font-bold tracking-tight text-slate-900 dark:text-white">
                Kubernetes Docs
              </span>
              <span className="hidden text-[11px] font-medium text-slate-500 sm:block dark:text-slate-400">
                Teaching Guide
              </span>
            </div>
          </Link>
        </div>

        <nav className="flex items-center gap-1 sm:gap-2" aria-label="Main navigation">
          <Link to={ROUTES.HOME} className={navLinkClass(isHomeActive)}>
            <span className="hidden sm:inline">Roadmap</span>
            <span className="sm:hidden">Home</span>
          </Link>
          <Link to={firstLessonPath} className={navLinkClass(isDocsActive)}>
            <BookOpen className="h-4 w-4" />
            <span>Docs</span>
          </Link>
          <Link to={ROUTES.CLI} className={navLinkClass(isCliActive)}>
            <Terminal className="h-4 w-4" />
            <span>CLI Reference</span>
          </Link>
        </nav>

        <div className="flex items-center gap-2.5">
          <div
            className="hidden items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-700 md:inline-flex dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-200"
            title="Overall course completion"
          >
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
            <span>
              {overallProgress.completed}/{overallProgress.total} ({overallProgress.percent}%)
            </span>
          </div>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
          >
            {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
        </div>
      </div>
    </header>
  );
}
