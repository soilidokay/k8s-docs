import { useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { Header } from './components/layout/Header';
import { ROUTES } from './constants/routes';
import { useProgress } from './hooks/useProgress';
import { useTheme } from './hooks/useTheme';
import { CliReferencePage } from './pages/CliReferencePage';
import { HomePage } from './pages/HomePage';
import { LessonPage } from './pages/LessonPage';

function AppShell() {
  const location = useLocation();
  const { isDark, toggleTheme } = useTheme();
  const {
    completedIds,
    isCompleted,
    toggleLesson,
    resetProgress,
    overallProgress,
    getPartProgress,
  } = useProgress();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const isDocsRoute = location.pathname.startsWith('/docs');

  return (
    <div className="min-h-screen bg-white text-slate-900 transition-colors dark:bg-[#0b1120] dark:text-slate-100">
      <Header
        isDark={isDark}
        onToggleTheme={toggleTheme}
        overallProgress={overallProgress}
        showSidebarToggle={isDocsRoute}
        isSidebarOpen={isSidebarOpen}
        onToggleSidebar={() => setIsSidebarOpen((prev) => !prev)}
      />

      <Routes>
        <Route
          path={ROUTES.HOME}
          element={
            <HomePage
              completedIds={completedIds}
              isCompleted={isCompleted}
              overallProgress={overallProgress}
              getPartProgress={getPartProgress}
              onResetProgress={resetProgress}
            />
          }
        />
        <Route
          path={ROUTES.DOCS_PATTERN}
          element={
            <LessonPage
              isCompleted={isCompleted}
              onToggleLesson={toggleLesson}
              getPartProgress={getPartProgress}
              isSidebarOpen={isSidebarOpen}
              onCloseSidebar={() => setIsSidebarOpen(false)}
            />
          }
        />
        <Route path={ROUTES.CLI} element={<CliReferencePage />} />
        <Route path="*" element={<Navigate to={ROUTES.HOME} replace />} />
      </Routes>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppShell />
    </BrowserRouter>
  );
}
