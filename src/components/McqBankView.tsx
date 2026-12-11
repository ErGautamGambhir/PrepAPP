import {
  Bookmark,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  List,
  Search,
  Shuffle,
  SquareStack,
  XCircle,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { ALL_MCQS, CURATED_MCQS } from '../data/mcqs';
import { SYLLABUS_UNITS } from '../data/syllabus';
import { Difficulty, MCQ, StudyProgress, UnitId } from '../types/exam';

export type McqSmartFilter = 'all' | 'unattempted' | 'errors' | 'bookmarked';

interface McqBankViewProps {
  initialUnitFilter: UnitId | 'all';
  initialSmartFilter: McqSmartFilter;
  progress: StudyProgress;
  onRecordAnswer: (mcqId: string, selectedIndex: number, isCorrect: boolean) => void;
  onToggleBookmark: (mcqId: string) => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;
const SHEET_PAGE_SIZE = 25;
const GRID_PAGE_SIZE = 50;

export function McqBankView({
  initialUnitFilter,
  initialSmartFilter,
  progress,
  onRecordAnswer,
  onToggleBookmark,
}: McqBankViewProps) {
  const [bankScope, setBankScope] = useState<'full' | 'curated'>('full');
  const [unitFilter, setUnitFilter] = useState<UnitId | 'all'>(initialUnitFilter);
  const [difficultyFilter, setDifficultyFilter] = useState<Difficulty | 'all'>('all');
  const [smartFilter, setSmartFilter] = useState<McqSmartFilter>(initialSmartFilter);
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'focus' | 'sheet'>('focus');
  const [shuffleSeed, setShuffleSeed] = useState<number>(0);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [sheetPage, setSheetPage] = useState(0);
  const [sessionChoices, setSessionChoices] = useState<Record<string, number>>({});

  useEffect(() => {
    setUnitFilter(initialUnitFilter);
    setSmartFilter(initialSmartFilter);
    setCurrentIndex(0);
    setSheetPage(0);
  }, [initialUnitFilter, initialSmartFilter]);

  const activeSourceBank = bankScope === 'full' ? ALL_MCQS : CURATED_MCQS;

  const unitLabelMap = useMemo(
    () => Object.fromEntries(SYLLABUS_UNITS.map((u) => [u.id, `Unit ${u.number} · ${u.shortTitle}`])),
    []
  );

  const filteredMcqs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    let list = activeSourceBank.filter((item) => {
      if (unitFilter !== 'all' && item.unitId !== unitFilter) return false;
      if (difficultyFilter !== 'all' && item.difficulty !== difficultyFilter) return false;
      if (smartFilter === 'unattempted' && progress.answeredMcqs[item.id]) return false;
      if (smartFilter === 'errors' && !progress.errorNotebook.includes(item.id)) return false;
      if (smartFilter === 'bookmarked' && !progress.bookmarkedMcqs.includes(item.id)) return false;
      if (q.length > 0) {
        const hay = `${item.question} ${item.topic} ${item.explanation} ${item.options.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (shuffleSeed > 0) {
      list = [...list];
      let seed = shuffleSeed;
      for (let i = list.length - 1; i > 0; i--) {
        seed = (seed * 1664525 + 1013904223) % 4294967296;
        const j = seed % (i + 1);
        [list[i], list[j]] = [list[j], list[i]];
      }
    }

    return list;
  }, [
    activeSourceBank,
    unitFilter,
    difficultyFilter,
    smartFilter,
    searchQuery,
    shuffleSeed,
    progress.answeredMcqs,
    progress.errorNotebook,
    progress.bookmarkedMcqs,
  ]);

  const safeIndex = Math.min(currentIndex, Math.max(0, filteredMcqs.length - 1));
  const activeMcq: MCQ | undefined = filteredMcqs[safeIndex];

  // Grid pagination (blocks of 50 so DOM stays super light even at 5,500 Qs)
  const gridPage = Math.floor(safeIndex / GRID_PAGE_SIZE);
  const totalGridPages = Math.max(1, Math.ceil(filteredMcqs.length / GRID_PAGE_SIZE));
  const gridStart = gridPage * GRID_PAGE_SIZE;
  const gridSlice = filteredMcqs.slice(gridStart, gridStart + GRID_PAGE_SIZE);

  // Sheet pagination (25 per page)
  const totalSheetPages = Math.max(1, Math.ceil(filteredMcqs.length / SHEET_PAGE_SIZE));
  const safeSheetPage = Math.min(sheetPage, totalSheetPages - 1);
  const sheetStart = safeSheetPage * SHEET_PAGE_SIZE;
  const sheetSlice = filteredMcqs.slice(sheetStart, sheetStart + SHEET_PAGE_SIZE);

  const handleSelectOption = useCallback(
    (mcq: MCQ, optIdx: number) => {
      setSessionChoices((prev) => ({ ...prev, [mcq.id]: optIdx }));
      onRecordAnswer(mcq.id, optIdx, optIdx === mcq.correctIndex);
    },
    [onRecordAnswer]
  );

  // Keyboard shortcuts in Focus Mode
  useEffect(() => {
    if (viewMode !== 'focus' || !activeMcq) return;

    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' || target.tagName === 'SELECT' || target.tagName === 'TEXTAREA')
      ) {
        return;
      }
      if (e.key === '1' || e.key === '2' || e.key === '3' || e.key === '4') {
        const idx = Number(e.key) - 1;
        if (sessionChoices[activeMcq.id] === undefined) {
          handleSelectOption(activeMcq, idx);
        }
      } else if (e.key === 'ArrowRight' || e.key.toLowerCase() === 'n') {
        setCurrentIndex((i) => Math.min(filteredMcqs.length - 1, i + 1));
      } else if (e.key === 'ArrowLeft' || e.key.toLowerCase() === 'p') {
        setCurrentIndex((i) => Math.max(0, i - 1));
      } else if (e.key.toLowerCase() === 'b') {
        onToggleBookmark(activeMcq.id);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [viewMode, activeMcq, sessionChoices, filteredMcqs.length, handleSelectOption, onToggleBookmark]);

  const unattemptedInBank = useMemo(() => {
    let c = 0;
    for (const q of activeSourceBank) {
      if (!progress.answeredMcqs[q.id]) c++;
    }
    return c;
  }, [activeSourceBank, progress.answeredMcqs]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      {/* Top Heading & Controls */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-blue-700 tabular-nums">
            500 Questions Per Unit · {ALL_MCQS.length.toLocaleString()} Total Explained MCQs (440 Core Conceptual + 5,060 Parametric Drills)
          </p>
          <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-slate-900">
            Hardcore MCQ Practice Arena
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Bank Scope Selector */}
          <div className="inline-flex items-center p-1 bg-slate-100 rounded-lg border border-slate-200">
            <button
              type="button"
              onClick={() => {
                setBankScope('full');
                setCurrentIndex(0);
                setSheetPage(0);
              }}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap tabular-nums ${
                bankScope === 'full'
                  ? 'bg-white text-blue-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Full Bank (500/Unit)
            </button>
            <button
              type="button"
              onClick={() => {
                setBankScope('curated');
                setCurrentIndex(0);
                setSheetPage(0);
              }}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap tabular-nums ${
                bankScope === 'curated'
                  ? 'bg-white text-blue-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Core Theory (440)
            </button>
          </div>

          {/* Focus / Sheet Toggle */}
          <div className="inline-flex items-center p-1 bg-slate-100 rounded-lg border border-slate-200">
            <button
              type="button"
              onClick={() => setViewMode('focus')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                viewMode === 'focus'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <SquareStack className="w-3.5 h-3.5" />
              <span>Focus Drill</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('sheet')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                viewMode === 'sheet'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <List className="w-3.5 h-3.5" />
              <span>Study Sheet</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              setShuffleSeed((s) => (s === 0 ? Date.now() % 100000 : s + 17));
              setCurrentIndex(0);
              setSheetPage(0);
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap"
          >
            <Shuffle className="w-3.5 h-3.5" />
            <span>Shuffle</span>
          </button>
        </div>
      </div>

      {/* Filter Bar */}
      <section className="bg-white border border-slate-200 rounded-xl p-4 space-y-4">
        <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 rounded-lg w-fit">
          {(
            [
              { id: 'all', label: `All (${activeSourceBank.length.toLocaleString()})` },
              { id: 'unattempted', label: `Unattempted (${unattemptedInBank.toLocaleString()})` },
              { id: 'errors', label: `Error Notebook (${progress.errorNotebook.length})` },
              { id: 'bookmarked', label: `Bookmarked (${progress.bookmarkedMcqs.length})` },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setSmartFilter(tab.id);
                setCurrentIndex(0);
                setSheetPage(0);
              }}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap tabular-nums ${
                smartFilter === tab.id
                  ? 'bg-white text-blue-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-5">
            <label htmlFor="mcq-unit-filter" className="sr-only">
              Filter by Syllabus Unit
            </label>
            <select
              id="mcq-unit-filter"
              value={unitFilter}
              onChange={(e) => {
                setUnitFilter(e.target.value as UnitId | 'all');
                setCurrentIndex(0);
                setSheetPage(0);
              }}
              className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:border-blue-600"
            >
              <option value="all">
                All 11 Syllabus Units ({activeSourceBank.length.toLocaleString()} MCQs)
              </option>
              {SYLLABUS_UNITS.map((u) => (
                <option key={u.id} value={u.id}>
                  Unit {u.number}: {u.title} ({bankScope === 'full' ? 500 : 40} Qs)
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3">
            <label htmlFor="mcq-diff-filter" className="sr-only">
              Filter by Difficulty
            </label>
            <select
              id="mcq-diff-filter"
              value={difficultyFilter}
              onChange={(e) => {
                setDifficultyFilter(e.target.value as Difficulty | 'all');
                setCurrentIndex(0);
                setSheetPage(0);
              }}
              className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:border-blue-600"
            >
              <option value="all">All Difficulties</option>
              <option value="Easy">Easy (Foundation)</option>
              <option value="Moderate">Moderate (Standard)</option>
              <option value="Hard">Hard (Rank Booster)</option>
            </select>
          </div>

          <div className="md:col-span-4 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentIndex(0);
                setSheetPage(0);
              }}
              placeholder="Search keyword (port, BCNF, chmod...)"
              aria-label="Search MCQs"
              className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-blue-600"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 pt-1">
          <span className="tabular-nums">
            Showing <strong className="text-slate-900">{filteredMcqs.length.toLocaleString()}</strong>{' '}
            questions
            {viewMode === 'focus' && filteredMcqs.length > 0
              ? ' · Keys 1–4 to answer · N / P to navigate · B to bookmark'
              : ''}
          </span>
          {Object.keys(sessionChoices).length > 0 && (
            <button
              type="button"
              onClick={() => setSessionChoices({})}
              className="text-blue-700 font-semibold hover:underline"
            >
              Clear current screen selections
            </button>
          )}
        </div>
      </section>

      {/* Empty State */}
      {filteredMcqs.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-12 text-center space-y-3">
          <h2 className="font-display text-xl font-bold text-slate-900">
            No questions match this filter
          </h2>
          <p className="text-sm text-slate-600 max-w-md mx-auto">
            {smartFilter === 'errors'
              ? 'Your Error Notebook is clear! Attempt more MCQs or a CBT Mock to track mistakes.'
              : smartFilter === 'bookmarked'
                ? 'No bookmarked questions yet. Click Bookmark while drilling to save tricky items.'
                : 'Try clearing your search filter or switching to Full Bank (500/Unit).'}
          </p>
          <button
            type="button"
            onClick={() => {
              setBankScope('full');
              setUnitFilter('all');
              setDifficultyFilter('all');
              setSmartFilter('all');
              setSearchQuery('');
            }}
            className="mt-2 px-4 py-2 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors"
          >
            Show All {ALL_MCQS.length.toLocaleString()} Questions
          </button>
        </div>
      ) : viewMode === 'focus' && activeMcq ? (
        /* ==================== FOCUS DRILL MODE ==================== */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 xl:col-span-9 bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
              <div className="text-xs text-slate-500 flex flex-wrap items-center gap-2 tabular-nums">
                <span className="font-mono font-semibold text-blue-700">
                  Q{safeIndex + 1} of {filteredMcqs.length.toLocaleString()}
                </span>
                <span aria-hidden="true">·</span>
                <span>{unitLabelMap[activeMcq.unitId]}</span>
                <span aria-hidden="true">·</span>
                <span>{activeMcq.topic}</span>
                <span aria-hidden="true">·</span>
                <span>{activeMcq.difficulty}</span>
              </div>

              <button
                type="button"
                onClick={() => onToggleBookmark(activeMcq.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap ${
                  progress.bookmarkedMcqs.includes(activeMcq.id)
                    ? 'bg-amber-50 border-amber-300 text-amber-800'
                    : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                <Bookmark className="w-3.5 h-3.5" />
                <span>
                  {progress.bookmarkedMcqs.includes(activeMcq.id) ? 'Bookmarked' : 'Bookmark'}
                </span>
              </button>
            </div>

            <h2 className="text-lg sm:text-xl font-semibold text-slate-900 leading-relaxed">
              {activeMcq.question}
            </h2>

            <div className="space-y-3">
              {activeMcq.options.map((opt, idx) => {
                const picked = sessionChoices[activeMcq.id];
                const isAnswered = picked !== undefined;
                const isSelected = picked === idx;
                const isCorrect = idx === activeMcq.correctIndex;

                let stateClasses =
                  'bg-white border-slate-200 hover:border-blue-400 hover:bg-blue-50/40 text-slate-800';
                if (isAnswered) {
                  if (isCorrect) {
                    stateClasses = 'bg-emerald-50 border-emerald-500 text-emerald-950';
                  } else if (isSelected && !isCorrect) {
                    stateClasses = 'bg-rose-50 border-rose-500 text-rose-950';
                  } else {
                    stateClasses = 'bg-slate-50/60 border-slate-200 text-slate-500';
                  }
                }

                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={isAnswered}
                    onClick={() => handleSelectOption(activeMcq, idx)}
                    className={`w-full text-left p-4 rounded-lg border transition-colors flex items-start justify-between gap-4 ${stateClasses}`}
                  >
                    <div className="flex items-start gap-3">
                      <span className="font-mono text-xs font-semibold mt-0.5 w-6 h-6 rounded border border-current/25 flex items-center justify-center shrink-0">
                        {OPTION_LETTERS[idx]}
                      </span>
                      <span className="text-sm sm:text-base leading-snug">{opt}</span>
                    </div>

                    {isAnswered && isCorrect && (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 shrink-0">
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Correct</span>
                      </span>
                    )}
                    {isAnswered && isSelected && !isCorrect && (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-rose-700 shrink-0">
                        <XCircle className="w-4 h-4" />
                        <span>Wrong</span>
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {sessionChoices[activeMcq.id] !== undefined && (
              <div className="p-4 sm:p-5 rounded-lg bg-slate-50 border border-slate-200 space-y-1.5">
                <p className="text-xs font-semibold text-slate-900">
                  {sessionChoices[activeMcq.id] === activeMcq.correctIndex
                    ? 'Correct (+1.00 mark)'
                    : `Incorrect (-0.25 mark) · Correct Answer: Option ${OPTION_LETTERS[activeMcq.correctIndex]}`}
                </p>
                <p className="text-sm text-slate-700 leading-relaxed">{activeMcq.explanation}</p>
              </div>
            )}

            <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                disabled={safeIndex === 0}
                onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 disabled:opacity-40 rounded-lg transition-colors whitespace-nowrap"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Previous</span>
              </button>

              {sessionChoices[activeMcq.id] !== undefined && (
                <button
                  type="button"
                  onClick={() =>
                    setSessionChoices((prev) => {
                      const next = { ...prev };
                      delete next[activeMcq.id];
                      return next;
                    })
                  }
                  className="text-xs font-medium text-slate-500 hover:text-slate-800 underline"
                >
                  Retry Question
                </button>
              )}

              <button
                type="button"
                disabled={safeIndex >= filteredMcqs.length - 1}
                onClick={() => setCurrentIndex((i) => Math.min(filteredMcqs.length - 1, i + 1))}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-40 rounded-lg transition-colors whitespace-nowrap"
              >
                <span>Next Question</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Right Paginated Question Navigator (50 per block for instant mobile speed) */}
          <aside className="lg:col-span-4 xl:col-span-3 bg-white border border-slate-200 rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-sm font-bold text-slate-900">
                Block {gridStart + 1}–{Math.min(gridStart + GRID_PAGE_SIZE, filteredMcqs.length)}
              </h3>
              <span className="text-xs text-slate-500 tabular-nums">
                Page {gridPage + 1}/{totalGridPages}
              </span>
            </div>

            {totalGridPages > 1 && (
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  disabled={gridPage === 0}
                  onClick={() => setCurrentIndex((gridPage - 1) * GRID_PAGE_SIZE)}
                  className="flex-1 py-1.5 text-xs font-medium bg-slate-50 border border-slate-200 rounded hover:bg-slate-100 disabled:opacity-40"
                >
                  Prev 50
                </button>
                <button
                  type="button"
                  disabled={gridPage >= totalGridPages - 1}
                  onClick={() => setCurrentIndex((gridPage + 1) * GRID_PAGE_SIZE)}
                  className="flex-1 py-1.5 text-xs font-medium bg-slate-50 border border-slate-200 rounded hover:bg-slate-100 disabled:opacity-40"
                >
                  Next 50
                </button>
              </div>
            )}

            <div className="grid grid-cols-5 gap-1.5">
              {gridSlice.map((q, localIdx) => {
                const absIdx = gridStart + localIdx;
                const hist = progress.answeredMcqs[q.id];
                const isCurr = absIdx === safeIndex;
                let cls = 'bg-slate-50 border-slate-200 text-slate-700 hover:border-blue-400';
                if (hist?.isCorrect) {
                  cls = 'bg-emerald-50 border-emerald-300 text-emerald-800';
                } else if (hist && !hist.isCorrect) {
                  cls = 'bg-rose-50 border-rose-300 text-rose-800';
                }
                if (isCurr) {
                  cls = 'bg-blue-700 border-blue-700 text-white font-bold';
                }
                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => setCurrentIndex(absIdx)}
                    className={`h-8 text-xs font-mono rounded-md border transition-colors tabular-nums ${cls}`}
                  >
                    {absIdx + 1}
                  </button>
                );
              })}
            </div>

            <div className="pt-2 border-t border-slate-100 text-xs text-slate-500 flex flex-wrap gap-x-3 gap-y-1">
              <span>Blue: Active</span>
              <span className="text-emerald-700">Green: Mastered</span>
              <span className="text-rose-700">Red: Mistake</span>
            </div>
          </aside>
        </div>
      ) : (
        /* ==================== PAGINATED STUDY SHEET MODE ==================== */
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 bg-white border border-slate-200 rounded-xl px-4 py-3 text-xs text-slate-600 tabular-nums">
            <span>
              Showing questions <strong>{sheetStart + 1}</strong> to{' '}
              <strong>{Math.min(sheetStart + SHEET_PAGE_SIZE, filteredMcqs.length)}</strong> of{' '}
              <strong>{filteredMcqs.length.toLocaleString()}</strong>
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={safeSheetPage === 0}
                onClick={() => setSheetPage((p) => Math.max(0, p - 1))}
                className="px-3 py-1.5 font-semibold bg-white border border-slate-300 rounded-md hover:bg-slate-50 disabled:opacity-40"
              >
                Prev Page
              </button>
              <span className="font-mono">
                {safeSheetPage + 1} / {totalSheetPages}
              </span>
              <button
                type="button"
                disabled={safeSheetPage >= totalSheetPages - 1}
                onClick={() => setSheetPage((p) => Math.min(totalSheetPages - 1, p + 1))}
                className="px-3 py-1.5 font-semibold bg-white border border-slate-300 rounded-md hover:bg-slate-50 disabled:opacity-40"
              >
                Next Page
              </button>
            </div>
          </div>

          {sheetSlice.map((mcq, localIdx) => {
            const absIdx = sheetStart + localIdx;
            const picked = sessionChoices[mcq.id];
            const isAnswered = picked !== undefined;
            const isBookmarked = progress.bookmarkedMcqs.includes(mcq.id);

            return (
              <div
                key={mcq.id}
                className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                  <div className="flex flex-wrap items-center gap-2 tabular-nums">
                    <span className="font-mono font-semibold text-blue-700">#{absIdx + 1}</span>
                    <span aria-hidden="true">·</span>
                    <span>{unitLabelMap[mcq.unitId]}</span>
                    <span aria-hidden="true">·</span>
                    <span>{mcq.topic}</span>
                    <span aria-hidden="true">·</span>
                    <span>{mcq.difficulty}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onToggleBookmark(mcq.id)}
                    className={`inline-flex items-center gap-1 text-xs font-medium ${
                      isBookmarked ? 'text-amber-700' : 'text-slate-400 hover:text-slate-700'
                    }`}
                  >
                    <Bookmark className="w-3.5 h-3.5" />
                    <span>{isBookmarked ? 'Saved' : 'Save'}</span>
                  </button>
                </div>

                <p className="text-base font-semibold text-slate-900 leading-relaxed">
                  {mcq.question}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {mcq.options.map((opt, optIdx) => {
                    const isSelected = picked === optIdx;
                    const isCorrect = optIdx === mcq.correctIndex;
                    let cls =
                      'bg-white border-slate-200 hover:border-blue-400 text-slate-800';
                    if (isAnswered) {
                      if (isCorrect) cls = 'bg-emerald-50 border-emerald-500 text-emerald-950';
                      else if (isSelected) cls = 'bg-rose-50 border-rose-500 text-rose-950';
                      else cls = 'bg-slate-50 border-slate-200 text-slate-500';
                    }
                    return (
                      <button
                        key={optIdx}
                        type="button"
                        disabled={isAnswered}
                        onClick={() => handleSelectOption(mcq, optIdx)}
                        className={`text-left px-3.5 py-2.5 rounded-lg border text-sm flex items-start gap-2.5 transition-colors ${cls}`}
                      >
                        <span className="font-mono text-xs font-semibold mt-0.5 shrink-0">
                          {OPTION_LETTERS[optIdx]}.
                        </span>
                        <span>{opt}</span>
                      </button>
                    );
                  })}
                </div>

                {isAnswered && (
                  <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 text-sm text-slate-700">
                    <span className="font-semibold text-slate-900">
                      Answer {OPTION_LETTERS[mcq.correctIndex]}:{' '}
                    </span>
                    {mcq.explanation}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
