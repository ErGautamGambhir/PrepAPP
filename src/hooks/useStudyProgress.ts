import { useCallback, useEffect, useState } from 'react';
import { MockTestResult, StudyProgress } from '../types/exam';

const STORAGE_KEY = 'btsc_cse_lab_assistant_progress_v1';

const DEFAULT_PROGRESS: StudyProgress = {
  completedSections: [],
  completedPlanTasks: [],
  answeredMcqs: {},
  errorNotebook: [],
  bookmarkedMcqs: [],
  mockHistory: [],
};

function loadProgress(): StudyProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<StudyProgress>;
    return {
      completedSections: Array.isArray(parsed.completedSections) ? parsed.completedSections : [],
      completedPlanTasks: Array.isArray(parsed.completedPlanTasks) ? parsed.completedPlanTasks : [],
      answeredMcqs: parsed.answeredMcqs && typeof parsed.answeredMcqs === 'object' ? parsed.answeredMcqs : {},
      errorNotebook: Array.isArray(parsed.errorNotebook) ? parsed.errorNotebook : [],
      bookmarkedMcqs: Array.isArray(parsed.bookmarkedMcqs) ? parsed.bookmarkedMcqs : [],
      mockHistory: Array.isArray(parsed.mockHistory) ? parsed.mockHistory : [],
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export function useStudyProgress() {
  const [progress, setProgress] = useState<StudyProgress>(loadProgress);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignore storage quota issues
    }
  }, [progress]);

  const toggleSectionComplete = useCallback((sectionId: string) => {
    setProgress((prev) => {
      const exists = prev.completedSections.includes(sectionId);
      return {
        ...prev,
        completedSections: exists
          ? prev.completedSections.filter((id) => id !== sectionId)
          : [...prev.completedSections, sectionId],
      };
    });
  }, []);

  const togglePlanTask = useCallback((taskId: string) => {
    setProgress((prev) => {
      const exists = prev.completedPlanTasks.includes(taskId);
      return {
        ...prev,
        completedPlanTasks: exists
          ? prev.completedPlanTasks.filter((id) => id !== taskId)
          : [...prev.completedPlanTasks, taskId],
      };
    });
  }, []);

  const recordMcqAnswer = useCallback((mcqId: string, selectedIndex: number, isCorrect: boolean) => {
    setProgress((prev) => {
      const nextErrors = isCorrect
        ? prev.errorNotebook.filter((id) => id !== mcqId)
        : prev.errorNotebook.includes(mcqId)
          ? prev.errorNotebook
          : [...prev.errorNotebook, mcqId];

      return {
        ...prev,
        answeredMcqs: {
          ...prev.answeredMcqs,
          [mcqId]: {
            selectedIndex,
            isCorrect,
            updatedAt: new Date().toISOString(),
          },
        },
        errorNotebook: nextErrors,
      };
    });
  }, []);

  const toggleBookmark = useCallback((mcqId: string) => {
    setProgress((prev) => {
      const exists = prev.bookmarkedMcqs.includes(mcqId);
      return {
        ...prev,
        bookmarkedMcqs: exists
          ? prev.bookmarkedMcqs.filter((id) => id !== mcqId)
          : [...prev.bookmarkedMcqs, mcqId],
      };
    });
  }, []);

  const saveMockResult = useCallback((result: MockTestResult, wrongMcqIds: string[]) => {
    setProgress((prev) => {
      const mergedErrors = Array.from(new Set([...prev.errorNotebook, ...wrongMcqIds]));
      return {
        ...prev,
        mockHistory: [result, ...prev.mockHistory].slice(0, 30),
        errorNotebook: mergedErrors,
      };
    });
  }, []);

  const resetProgress = useCallback(() => {
    setProgress(DEFAULT_PROGRESS);
  }, []);

  const importProgress = useCallback((jsonText: string): boolean => {
    try {
      const parsed = JSON.parse(jsonText) as Partial<StudyProgress>;
      if (!parsed || typeof parsed !== 'object') return false;
      setProgress({
        completedSections: Array.isArray(parsed.completedSections) ? parsed.completedSections : [],
        completedPlanTasks: Array.isArray(parsed.completedPlanTasks) ? parsed.completedPlanTasks : [],
        answeredMcqs: parsed.answeredMcqs && typeof parsed.answeredMcqs === 'object' ? parsed.answeredMcqs : {},
        errorNotebook: Array.isArray(parsed.errorNotebook) ? parsed.errorNotebook : [],
        bookmarkedMcqs: Array.isArray(parsed.bookmarkedMcqs) ? parsed.bookmarkedMcqs : [],
        mockHistory: Array.isArray(parsed.mockHistory) ? parsed.mockHistory : [],
      });
      return true;
    } catch {
      return false;
    }
  }, []);

  return {
    progress,
    toggleSectionComplete,
    togglePlanTask,
    recordMcqAnswer,
    toggleBookmark,
    saveMockResult,
    resetProgress,
    importProgress,
  };
}
