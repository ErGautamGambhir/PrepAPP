import {
  ArrowRight,
  BookOpen,
  Check,
  Download,
  FileText,
  RotateCcw,
  Target,
  Upload,
  X,
} from 'lucide-react';
import { ChangeEvent, useMemo, useRef, useState } from 'react';
import { ALL_MCQS } from '../data/mcqs';
import { UNIT_NOTES } from '../data/notes';
import {
  EXAM_SPECS,
  OFFICIAL_PDF_URL,
  STUDY_PLAN_WEEKS,
  SYLLABUS_UNITS,
} from '../data/syllabus';
import { StudyProgress, UnitId } from '../types/exam';
import { PWAInstallButton } from './PWAInstallButton';

interface DashboardViewProps {
  progress: StudyProgress;
  onTogglePlanTask: (taskId: string) => void;
  onOpenUnitNotes: (unitId: UnitId) => void;
  onOpenUnitMcqs: (unitId: UnitId) => void;
  onOpenErrorNotebook: () => void;
  onOpenMockCenter: () => void;
  onResetProgress: () => void;
  onImportProgress: (jsonText: string) => boolean;
}

export function DashboardView({
  progress,
  onTogglePlanTask,
  onOpenUnitNotes,
  onOpenUnitMcqs,
  onOpenErrorNotebook,
  onOpenMockCenter,
  onResetProgress,
  onImportProgress,
}: DashboardViewProps) {
  const [pdfOpen, setPdfOpen] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [backupNotice, setBackupNotice] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const totalSections = useMemo(
    () => UNIT_NOTES.reduce((acc, u) => acc + u.sections.length, 0),
    []
  );

  const totalPlanTasks = useMemo(
    () => STUDY_PLAN_WEEKS.reduce((acc, w) => acc + w.tasks.length, 0),
    []
  );

  const answeredEntries = Object.values(progress.answeredMcqs);
  const answeredCount = answeredEntries.length;
  const correctCount = answeredEntries.filter((e) => e.isCorrect).length;
  const overallAccuracy =
    answeredCount > 0 ? Math.round((correctCount / answeredCount) * 100) : 0;

  const bestMockScore =
    progress.mockHistory.length > 0
      ? Math.max(...progress.mockHistory.map((m) => m.rawScore))
      : null;

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(progress, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `btsc-cse-prep-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setBackupNotice('Progress backup exported as JSON.');
  };

  const handleImportFile = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const ok = onImportProgress(String(reader.result ?? ''));
      setBackupNotice(
        ok
          ? 'Study progress restored successfully.'
          : 'Invalid backup file. Please choose a valid JSON export.'
      );
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-12">
      {/* Hero Banner & Exam Pattern Overview */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-6 sm:p-8 flex flex-col justify-between">
          <div className="space-y-4">
            <p className="text-xs font-medium text-blue-700">
              Bihar Technical Service Commission · Computer Science &amp; IT
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">
              BTSC Lab Assistant Hardcore Exam Workbench
            </h1>
            <p className="text-sm sm:text-base text-slate-600 max-w-2xl leading-relaxed">
              Deep textbook-grade notes with worked examples,{' '}
              <span className="font-semibold text-slate-900 tabular-nums">
                {ALL_MCQS.length.toLocaleString()} explained MCQs (500 per unit)
              </span>
              , 12 full-length 100-question CBT mocks, 11 unit-wise 50-question sectional CBTs, and an 8-week mastery schedule — built for zero-cost offline &amp; mobile preparation.
            </p>
          </div>

          <div className="mt-8 pt-6 border-t border-slate-100 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onOpenMockCenter}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap"
            >
              <span>Launch CBT Mock Simulator</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setPdfOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap"
            >
              <FileText className="w-4 h-4 text-slate-500" />
              <span>View Official Syllabus PDF</span>
            </button>
            {progress.errorNotebook.length > 0 && (
              <button
                type="button"
                onClick={onOpenErrorNotebook}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-rose-700 bg-rose-50 hover:bg-rose-100 rounded-lg transition-colors whitespace-nowrap"
              >
                <Target className="w-4 h-4" />
                <span className="tabular-nums">
                  Drill Error Notebook ({progress.errorNotebook.length})
                </span>
              </button>
            )}
            <PWAInstallButton />
          </div>
        </div>

        {/* Exam Pattern Summary Card */}
        <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between">
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900">
              Official Exam Blueprint
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Science, Technology &amp; Technical Education Dept., Bihar
            </p>
            <dl className="mt-5 divide-y divide-slate-100">
              {EXAM_SPECS.map((spec) => (
                <div key={spec.label} className="py-3 flex items-baseline justify-between gap-4">
                  <dt className="text-xs font-medium text-slate-500">{spec.label}</dt>
                  <dd className="text-sm font-semibold text-slate-900 text-right tabular-nums">
                    {spec.value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
          <p className="mt-4 pt-4 border-t border-slate-100 text-xs text-slate-600 leading-relaxed">
            Target for freshers without contractual experience: aim for{' '}
            <strong className="font-semibold text-slate-900">82+ raw marks</strong> with &gt;88% accuracy to offset the 25% experience weightage.
          </p>
        </div>
      </section>

      {/* Full-Width 4-Column KPI Progress Strip */}
      <section aria-label="Preparation progress metrics" className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">MCQs Practiced</p>
          <p className="mt-2 font-display text-2xl sm:text-3xl font-bold text-slate-900 tabular-nums">
            {answeredCount.toLocaleString()}
            <span className="text-base font-medium text-slate-400">
              {' '}
              / {ALL_MCQS.length.toLocaleString()}
            </span>
          </p>
          <p className="mt-1 text-xs text-slate-500 tabular-nums">
            {overallAccuracy}% accuracy · {progress.bookmarkedMcqs.length} bookmarked
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Syllabus Notes Read</p>
          <p className="mt-2 font-display text-2xl sm:text-3xl font-bold text-slate-900 tabular-nums">
            {progress.completedSections.length}
            <span className="text-base font-medium text-slate-400"> / {totalSections}</span>
          </p>
          <p className="mt-1 text-xs text-slate-500 tabular-nums">
            {Math.round((progress.completedSections.length / totalSections) * 100)}% of all 11 units
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Error Notebook</p>
          <p className="mt-2 font-display text-2xl sm:text-3xl font-bold text-slate-900 tabular-nums">
            {progress.errorNotebook.length}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {progress.errorNotebook.length === 0
              ? 'Zero pending mistakes'
              : 'Wrong questions queued for re-drill'}
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Best CBT Mock Score</p>
          <p className="mt-2 font-display text-2xl sm:text-3xl font-bold text-slate-900 tabular-nums">
            {bestMockScore !== null ? bestMockScore.toFixed(2) : '—'}
            {bestMockScore !== null && (
              <span className="text-base font-medium text-slate-400"> / 100</span>
            )}
          </p>
          <p className="mt-1 text-xs text-slate-500 tabular-nums">
            {progress.mockHistory.length} mock test{progress.mockHistory.length === 1 ? '' : 's'} completed
          </p>
        </div>
      </section>

      {/* Unit-by-Unit Mastery Matrix */}
      <section className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <h2 className="font-display text-2xl font-bold text-slate-900">
              Complete Syllabus Mastery Matrix
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              All 10 official CSE/IT units from your uploaded PDF plus Part B General Studies &amp; Bihar GK.
            </p>
          </div>
          <p className="text-xs text-slate-500 tabular-nums">
            11 Units · {ALL_MCQS.length.toLocaleString()} Total MCQs (500/Unit)
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {SYLLABUS_UNITS.map((unit) => {
            const unitMcqs = ALL_MCQS.filter((q) => q.unitId === unit.id);
            const attempted = unitMcqs.filter((q) => progress.answeredMcqs[q.id]).length;
            const correct = unitMcqs.filter((q) => progress.answeredMcqs[q.id]?.isCorrect).length;
            const pct = unitMcqs.length > 0 ? Math.round((attempted / unitMcqs.length) * 100) : 0;

            const unitNoteSections = UNIT_NOTES.find((n) => n.unitId === unit.id)?.sections ?? [];
            const notesDone = unitNoteSections.filter((s) =>
              progress.completedSections.includes(s.id)
            ).length;

            return (
              <div
                key={unit.id}
                className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between hover:border-slate-300 transition-colors"
              >
                <div>
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span className="font-mono font-medium text-blue-700">
                      Unit {unit.number}
                    </span>
                    <span>{unit.examWeight}</span>
                  </div>

                  <h3 className="mt-2 font-display text-lg font-bold text-slate-900">
                    {unit.title}
                  </h3>
                  <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">
                    {unit.summary}
                  </p>

                  {/* Progress Meter */}
                  <div className="mt-4 space-y-1.5">
                    <div className="flex items-center justify-between text-xs text-slate-500 tabular-nums">
                      <span>
                        MCQs: {attempted}/{unitMcqs.length}
                        {attempted > 0 ? ` · ${Math.round((correct / attempted) * 100)}% acc` : ''}
                      </span>
                      <span>
                        Notes: {notesDone}/{unitNoteSections.length}
                      </span>
                    </div>
                    <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-blue-700 rounded-full transition-all duration-200"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                </div>

                <div className="mt-5 pt-4 border-t border-slate-100 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onOpenUnitNotes(unit.id)}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 bg-slate-50 hover:bg-slate-100 rounded-lg transition-colors whitespace-nowrap"
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>Read Notes</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenUnitMcqs(unit.id)}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors whitespace-nowrap"
                  >
                    <span>Practice {unitMcqs.length} Qs</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Interactive 8-Week Study Plan */}
      <section className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <h2 className="font-display text-2xl font-bold text-slate-900">
              8-Week Hardcore Study Plan
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Check off milestones as you progress. All checks save automatically in your browser.
            </p>
          </div>
          <p className="text-xs font-medium text-slate-600 tabular-nums">
            {progress.completedPlanTasks.length} / {totalPlanTasks} milestones completed (
            {Math.round((progress.completedPlanTasks.length / totalPlanTasks) * 100)}%)
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {STUDY_PLAN_WEEKS.map((week) => {
            const doneCount = week.tasks.filter((t) =>
              progress.completedPlanTasks.includes(t.id)
            ).length;
            const allDone = doneCount === week.tasks.length;

            return (
              <div
                key={week.week}
                className="bg-white border border-slate-200 rounded-xl p-5 space-y-4"
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-xs text-slate-500">
                      Week 0{week.week} · {week.dailyTarget}
                    </p>
                    <h3 className="mt-1 font-display text-base font-bold text-slate-900">
                      {week.title}
                    </h3>
                  </div>
                  <span
                    className={`text-xs font-mono font-semibold tabular-nums shrink-0 ${
                      allDone ? 'text-emerald-700' : 'text-slate-500'
                    }`}
                  >
                    {doneCount}/{week.tasks.length}
                  </span>
                </div>

                <ul className="space-y-2.5">
                  {week.tasks.map((task) => {
                    const checked = progress.completedPlanTasks.includes(task.id);
                    return (
                      <li key={task.id}>
                        <button
                          type="button"
                          onClick={() => onTogglePlanTask(task.id)}
                          className="w-full text-left flex items-start gap-3 group"
                        >
                          <span
                            className={`mt-0.5 w-5 h-5 rounded flex items-center justify-center shrink-0 border transition-colors ${
                              checked
                                ? 'bg-blue-700 border-blue-700 text-white'
                                : 'bg-white border-slate-300 group-hover:border-blue-600'
                            }`}
                          >
                            {checked && <Check className="w-3.5 h-3.5" />}
                          </span>
                          <span
                            className={`text-sm leading-snug ${
                              checked ? 'line-through text-slate-400' : 'text-slate-700'
                            }`}
                          >
                            {task.label}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
          })}
        </div>
      </section>

      {/* Progress Backup & Data Management Footer Row */}
      <section className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-sm font-semibold text-slate-900">
            Local Progress Backup &amp; Restore
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            {backupNotice ??
              'Your study checks, MCQ accuracy, Error Notebook, and mock scores are stored automatically in this browser.'}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export JSON</span>
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Import JSON</span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json"
            onChange={handleImportFile}
            className="hidden"
          />

          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-rose-700 bg-rose-50 hover:bg-rose-100 rounded-lg transition-colors whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset All</span>
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  onResetProgress();
                  setConfirmReset(false);
                  setBackupNotice('All local study progress has been reset.');
                }}
                className="px-3 py-2 text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700 rounded-lg transition-colors whitespace-nowrap"
              >
                Confirm Reset
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="px-3 py-2 text-xs font-medium text-slate-600 hover:text-slate-900 whitespace-nowrap"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Official Attached Syllabus PDF Modal */}
      {pdfOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Official BTSC Lab Assistant Syllabus PDF"
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="bg-white border border-slate-200 rounded-xl w-full max-w-5xl h-[85vh] flex flex-col overflow-hidden">
            <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-base font-bold text-slate-900">
                  Official BTSC Lab Assistant Syllabus (CSE &amp; IT)
                </h2>
                <p className="text-xs text-slate-500">
                  Your uploaded 4-page official syllabus reference document
                </p>
              </div>
              <div className="flex items-center gap-2">
                <a
                  href={OFFICIAL_PDF_URL}
                  download="BTSC_Lab_Assistant_CSE_Syllabus.pdf"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download PDF</span>
                </a>
                <button
                  type="button"
                  onClick={() => setPdfOpen(false)}
                  aria-label="Close syllabus viewer"
                  className="w-9 h-9 inline-flex items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>
            <iframe
              src={OFFICIAL_PDF_URL}
              title="Official BTSC Lab Assistant Syllabus PDF"
              className="flex-1 w-full bg-slate-100"
            />
          </div>
        </div>
      )}
    </div>
  );
}
