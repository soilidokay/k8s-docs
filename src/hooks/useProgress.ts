import { useCallback, useEffect, useMemo, useState } from 'react';
import { STORAGE_KEYS } from '../constants/storage';
import type { PartId, ProgressSummary } from '../types/curriculum';
import {
  ALL_LESSONS,
  calculateProgress,
  getLessonsByPart,
} from '../utils/curriculum';
import { readJsonStorage, writeJsonStorage } from '../utils/storage';

function loadInitialCompleted(): string[] {
  const saved = readJsonStorage<unknown>(STORAGE_KEYS.COMPLETED_LESSONS, []);
  if (!Array.isArray(saved)) {
    return [];
  }
  return saved.filter((item): item is string => typeof item === 'string');
}

export function useProgress() {
  const [completedList, setCompletedList] = useState<string[]>(loadInitialCompleted);

  useEffect(() => {
    writeJsonStorage(STORAGE_KEYS.COMPLETED_LESSONS, completedList);
  }, [completedList]);

  const completedIds = useMemo(() => new Set(completedList), [completedList]);

  const isCompleted = useCallback(
    (lessonId: string) => completedIds.has(lessonId),
    [completedIds],
  );

  const toggleLesson = useCallback((lessonId: string) => {
    setCompletedList((prev) =>
      prev.includes(lessonId)
        ? prev.filter((id) => id !== lessonId)
        : [...prev, lessonId],
    );
  }, []);

  const resetProgress = useCallback(() => {
    setCompletedList([]);
  }, []);

  const overallProgress = useMemo(
    () => calculateProgress(ALL_LESSONS, completedIds),
    [completedIds],
  );

  const getPartProgress = useCallback(
    (partId: PartId): ProgressSummary =>
      calculateProgress(getLessonsByPart(partId), completedIds),
    [completedIds],
  );

  return {
    completedIds,
    isCompleted,
    toggleLesson,
    resetProgress,
    overallProgress,
    getPartProgress,
  };
}
