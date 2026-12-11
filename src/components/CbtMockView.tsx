import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
  Flag,
  History,
  RotateCcw,
  Shuffle,
  XCircle,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { ALL_MCQS, CURATED_MCQS, MCQ_BY_ID } from '../data/mcqs';
import { SYLLABUS_UNITS } from '../data/syllabus';
import { MCQ, MockTestResult, StudyProgress, UnitId } from '../types/exam';

interface CbtMockViewProps {
  progress: StudyProgress;
  autoStartSignal: number;
  onSaveMockResult: (result: MockTestResult, wrongMcqIds: string[]) => void;
}

interface MockPreset {
  id: string;
  tag: string;
  name: string;
  description: string;
  durationMinutes: number;
  buildQuestions: () => MCQ[];
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

function pickBalancedUnitSlice(unitId: UnitId, totalWanted: number, paperIndex: number): MCQ[] {
  const curated = CURATED_MCQS.filter((q) => q.unitId === unitId);
  const full = ALL_MCQS.filter((q) => q.unitId === unitId && !q.id.includes('-q'));
  const curatedCount = Math.min(Math.ceil(totalWanted * 0.55), curated.length);
  const genCount = totalWanted - curatedCount;

  const picked: MCQ[] = [];
  for (let i = 0; i < curatedCount; i++) {
    picked.push(curated[(paperIndex * curatedCount + i) % curated.length]);
  }
  for (let i = 0; i < genCount; i++) {
    picked.push(full[(paperIndex * genCount + i) % full.length]);
  }
  return picked;
}

function buildOfficial100Paper(paperIndex: number): MCQ[] {
  // 75 CSE Technical across all 10 official units (8 from units 1–5, 7 from units 6–10) + 25 GS/Bihar GK
  const highYield: UnitId[] = ['unit-1', 'unit-2', 'unit-3', 'unit-4', 'unit-5'];
  const coreOther: UnitId[] = ['unit-6', 'unit-7', 'unit-8', 'unit-9', 'unit-10'];
  const partA = [
    ...highYield.flatMap((u) => pickBalancedUnitSlice(u, 8, paperIndex)),
    ...coreOther.flatMap((u) => pickBalancedUnitSlice(u, 7, paperIndex)),
  ];
  const partB = pickBalancedUnitSlice('unit-11', 25, paperIndex);
  return [...partA, ...partB];
}

function buildPureCse100Paper(paperIndex: number): MCQ[] {
  const cseUnits: UnitId[] = [
    'unit-1',
    'unit-2',
    'unit-3',
    'unit-4',
    'unit-5',
    'unit-6',
    'unit-7',
    'unit-8',
    'unit-9',
    'unit-10',
  ];
  return cseUnits.flatMap((u) => pickBalancedUnitSlice(u, 10, paperIndex));
}

function buildRandom100Paper(pureCse: boolean): MCQ[] {
  const shuffle = <T,>(arr: T[]): T[] => {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  };
  if (pureCse) {
    return shuffle(ALL_MCQS.filter((q) => q.unitId !== 'unit-11')).slice(0, 100);
  }
  const tech = shuffle(ALL_MCQS.filter((q) => q.unitId !== 'unit-11')).slice(0, 75);
  const gs = shuffle(ALL_MCQS.filter((q) => q.unitId === 'unit-11')).slice(0, 25);
  return [...tech, ...gs];
}

function buildSectional50Paper(unitId: UnitId, attemptSeed: number): MCQ[] {
  const curated = CURATED_MCQS.filter((q) => q.unitId === unitId);
  const generated = ALL_MCQS.filter((q) => q.unitId === unitId && !q.id.includes('-q'));
  // 25 curated conceptual + 25 parametric drill = 50 questions
  const picked: MCQ[] = [];
  for (let i = 0; i < 25; i++) {
    picked.push(curated[(attemptSeed * 13 + i) % curated.length]);
  }
  for (let i = 0; i < 25; i++) {
    picked.push(generated[(attemptSeed * 29 + i) % generated.length]);
  }
  return picked;
}

const FULL_MOCK_PRESETS: MockPreset[] = [
  ...Array.from({ length: 10 }, (_, idx) => ({
    id: `btsc-full-${idx + 1}`,
    tag: `Official Pattern · Paper ${String(idx + 1).padStart(2, '0')}`,
    name: `BTSC Full CBT Mock Test #${idx + 1}`,
    description:
      '75 CSE/IT Technical questions (balanced conceptual + numericals across Units 01–10) + 25 General Studies & Bihar GK.',
    durationMinutes: 120,
    buildQuestions: () => buildOfficial100Paper(idx),
  })),
  {
    id: 'btsc-pure-cse-1',
    tag: 'Pure Technical · Paper 11',
    name: '100% CSE Technical Marathon Mock #1',
    description:
      'Zero General Studies — exactly 10 deep questions from every single one of the 10 official CSE/IT syllabus units.',
    durationMinutes: 120,
    buildQuestions: () => buildPureCse100Paper(0),
  },
  {
    id: 'btsc-pure-cse-2',
    tag: 'Pure Technical · Paper 12',
    name: '100% CSE Technical Marathon Mock #2',
    description:
      'Second distinct 100-question CSE-only marathon paper for hardcore technical speed and accuracy conditioning.',
    durationMinutes: 120,
    buildQuestions: () => buildPureCse100Paper(3),
  },
];

function formatTimer(totalSec: number): string {
  const s = Math.max(0, totalSec);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  if (h > 0) {
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
  }
  return `${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
}

export function CbtMockView({
  progress,
  autoStartSignal,
  onSaveMockResult,
}: CbtMockViewProps) {
  const [stage, setStage] = useState<'lobby' | 'exam' | 'report'>('lobby');
  const [lobbyTab, setLobbyTab] = useState<'full' | 'sectional' | 'history'>('full');
  const [activePresetName, setActivePresetName] = useState('');
  const [questions, setQuestions] = useState<MCQ[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [marked, setMarked] = useState<Record<string, boolean>>({});
  const [visited, setVisited] = useState<Record<string, boolean>>({});
  const [secondsLeft, setSecondsLeft] = useState(120 * 60);
  const [initialDurationSec, setInitialDurationSec] = useState(120 * 60);
  const [showSubmitConfirm, setShowSubmitConfirm] = useState(false);

  const [viewingReport, setViewingReport] = useState<MockTestResult | null>(null);
  const [reviewFilter, setReviewFilter] = useState<'all' | 'wrong' | 'unattempted' | 'correct'>('wrong');

  const unitMap = useMemo(
    () => Object.fromEntries(SYLLABUS_UNITS.map((u) => [u.id, u])),
    []
  );

  const launchExam = useCallback((name: string, qs: MCQ[], durationMinutes: number) => {
    const totalSec = durationMinutes * 60;
    setActivePresetName(name);
    setQuestions(qs);
    setCurrentIdx(0);
    setAnswers({});
    setMarked({});
    setVisited(qs[0] ? { [qs[0].id]: true } : {});
    setSecondsLeft(totalSec);
    setInitialDurationSec(totalSec);
    setShowSubmitConfirm(false);
    setStage('exam');
  }, []);

  useEffect(() => {
    if (autoStartSignal > 0 && stage !== 'exam') {
      const p = FULL_MOCK_PRESETS[0];
      launchExam(p.name, p.buildQuestions(), p.durationMinutes);
    }
  }, [autoStartSignal, stage, launchExam]);

  const finishExam = useCallback(() => {
    let correct = 0;
    let wrong = 0;
    let unattempted = 0;
    const wrongIds: string[] = [];
    const unitBreakdown: MockTestResult['unitBreakdown'] = {};

    for (const q of questions) {
      if (!unitBreakdown[q.unitId]) {
        unitBreakdown[q.unitId] = { total: 0, correct: 0, wrong: 0, unattempted: 0 };
      }
      unitBreakdown[q.unitId].total += 1;

      const picked = answers[q.id];
      if (picked === undefined) {
        unattempted += 1;
        unitBreakdown[q.unitId].unattempted += 1;
      } else if (picked === q.correctIndex) {
        correct += 1;
        unitBreakdown[q.unitId].correct += 1;
      } else {
        wrong += 1;
        wrongIds.push(q.id);
        unitBreakdown[q.unitId].wrong += 1;
      }
    }

    const attempted = correct + wrong;
    const rawScore = Number((correct * 1 - wrong * 0.25).toFixed(2));
    const maxScore = questions.length;
    const cbtWeightedScore = Number((Math.max(0, rawScore / maxScore) * 75).toFixed(2));
    const accuracy = attempted > 0 ? Math.round((correct / attempted) * 100) : 0;

    const result: MockTestResult = {
      id: `mock-${Date.now()}`,
      presetName: activePresetName,
      completedAt: new Date().toISOString(),
      totalQuestions: questions.length,
      attempted,
      correct,
      wrong,
      unattempted,
      rawScore,
      maxScore,
      cbtWeightedScore,
      accuracy,
      timeTakenSeconds: Math.max(1, initialDurationSec - secondsLeft),
      unitBreakdown,
      questionIds: questions.map((q) => q.id),
      userAnswers: { ...answers },
    };

    onSaveMockResult(result, wrongIds);
    setViewingReport(result);
    setReviewFilter(wrong > 0 ? 'wrong' : 'all');
    setShowSubmitConfirm(false);
    setStage('report');
  }, [questions, answers, activePresetName, initialDurationSec, secondsLeft, onSaveMockResult]);

  useEffect(() => {
    if (stage !== 'exam') return;
    if (secondsLeft <= 0) {
      finishExam();
      return;
    }
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => prev - 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [stage, secondsLeft, finishExam]);

  const jumpToQuestion = (idx: number) => {
    const q = questions[idx];
    if (!q) return;
    setCurrentIdx(idx);
    setVisited((prev) => ({ ...prev, [q.id]: true }));
  };

  // ==================== STAGE 1: MOCK LOBBY ====================
  if (stage === 'lobby') {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="max-w-3xl space-y-1.5">
            <p className="text-xs font-medium text-blue-700">
              12 Full-Length 100-Q Papers · 11 Sectional 50-Q CBT Tests · Unlimited Dynamic Mocks
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
              BTSC CBT Mock Test Series
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed">
              Every mock enforces strict BTSC marking (+1.00 / -0.25), real countdown timers, Mark for Review palettes, and automatic Error Notebook capture.
            </p>
          </div>

          {/* Unlimited Instant Random CBT Generators */}
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() =>
                launchExam(
                  `Dynamic BTSC 100-Q Mock (${new Date().toLocaleTimeString()})`,
                  buildRandom100Paper(false),
                  120
                )
              }
              className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap"
            >
              <Shuffle className="w-3.5 h-3.5" />
              <span>Generate Fresh 100-Q Mock</span>
            </button>
            <button
              type="button"
              onClick={() =>
                launchExam(
                  `Dynamic Pure CSE 100-Q Mock (${new Date().toLocaleTimeString()})`,
                  buildRandom100Paper(true),
                  120
                )
              }
              className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap"
            >
              <Shuffle className="w-3.5 h-3.5" />
              <span>Fresh Pure CSE 100-Q</span>
            </button>
          </div>
        </div>

        {/* Lobby Category Tabs */}
        <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200">
          {(
            [
              { id: 'full', label: `Full-Length 100-Q Series (${FULL_MOCK_PRESETS.length})` },
              { id: 'sectional', label: 'Unit-Wise 50-Q Sectional CBTs (11)' },
              { id: 'history', label: `Completed History (${progress.mockHistory.length})` },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setLobbyTab(t.id)}
              className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap tabular-nums ${
                lobbyTab === t.id
                  ? 'bg-white text-blue-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {lobbyTab === 'full' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {FULL_MOCK_PRESETS.map((preset) => {
              const pastAttempts = progress.mockHistory.filter(
                (m) => m.presetName === preset.name
              );
              const best =
                pastAttempts.length > 0
                  ? Math.max(...pastAttempts.map((a) => a.rawScore))
                  : null;

              return (
                <div
                  key={preset.id}
                  className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between space-y-4"
                >
                  <div>
                    <div className="flex items-center justify-between text-xs text-slate-500 tabular-nums">
                      <span className="font-mono text-blue-700 font-medium">{preset.tag}</span>
                      <span>100 Qs · {preset.durationMinutes}m</span>
                    </div>
                    <h2 className="mt-1.5 font-display text-base font-bold text-slate-900">
                      {preset.name}
                    </h2>
                    <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">
                      {preset.description}
                    </p>
                    {best !== null && (
                      <p className="mt-3 text-xs font-semibold text-emerald-700 tabular-nums">
                        Best Score: {best.toFixed(2)} / 100 ({pastAttempts.length} attempt
                        {pastAttempts.length === 1 ? '' : 's'})
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      launchExam(preset.name, preset.buildQuestions(), preset.durationMinutes)
                    }
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors"
                  >
                    <span>{best !== null ? 'Retake CBT Paper' : 'Start CBT Paper'}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {lobbyTab === 'sectional' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {SYLLABUS_UNITS.map((unit) => {
              const title = `Unit ${unit.number} Sectional CBT — ${unit.shortTitle}`;
              const past = progress.mockHistory.filter((m) => m.presetName === title);
              return (
                <div
                  key={unit.id}
                  className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between space-y-4"
                >
                  <div>
                    <p className="text-xs font-mono text-blue-700 tabular-nums">
                      Unit {unit.number} · 50 Qs · 45 Mins · +1 / -0.25
                    </p>
                    <h2 className="mt-1.5 font-display text-base font-bold text-slate-900">
                      {unit.title}
                    </h2>
                    <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">
                      25 curated conceptual MCQs + 25 parametric drill questions drawn from this unit’s 500-question bank.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      launchExam(title, buildSectional50Paper(unit.id, past.length), 45)
                    }
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors"
                  >
                    <span>Start 50-Q Sectional CBT</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {lobbyTab === 'history' && (
          <section className="space-y-4">
            <div className="flex items-center gap-2">
              <History className="w-5 h-5 text-slate-500" />
              <h2 className="font-display text-xl font-bold text-slate-900">
                Completed Mock Test History
              </h2>
            </div>

            {progress.mockHistory.length === 0 ? (
              <div className="bg-white border border-slate-200 rounded-xl p-8 text-center text-sm text-slate-500">
                No CBT mock tests completed yet. Switch to Full-Length Series or Sectional CBTs to take your first test.
              </div>
            ) : (
              <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                      <th className="px-4 py-3">Exam Paper</th>
                      <th className="px-4 py-3">Date</th>
                      <th className="px-4 py-3 text-right">Raw Score</th>
                      <th className="px-4 py-3 text-right">75% Weight</th>
                      <th className="px-4 py-3 text-right">Accuracy</th>
                      <th className="px-4 py-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 tabular-nums">
                    {progress.mockHistory.map((m) => (
                      <tr key={m.id} className="hover:bg-slate-50/70">
                        <td className="px-4 py-3 font-semibold text-slate-900">{m.presetName}</td>
                        <td className="px-4 py-3 text-xs text-slate-500 whitespace-nowrap">
                          {new Date(m.completedAt).toLocaleDateString()}
                        </td>
                        <td className="px-4 py-3 text-right font-mono font-semibold text-slate-900">
                          {m.rawScore.toFixed(2)} / {m.maxScore}
                        </td>
                        <td className="px-4 py-3 text-right font-mono text-blue-700 font-semibold">
                          {m.cbtWeightedScore.toFixed(2)} / 75
                        </td>
                        <td className="px-4 py-3 text-right text-slate-700">{m.accuracy}%</td>
                        <td className="px-4 py-3 text-right">
                          <button
                            type="button"
                            onClick={() => {
                              setViewingReport(m);
                              setReviewFilter(m.wrong > 0 ? 'wrong' : 'all');
                              setStage('report');
                            }}
                            className="text-xs font-semibold text-blue-700 hover:underline whitespace-nowrap"
                          >
                            View Analysis
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}
      </div>
    );
  }

  // ==================== STAGE 2: LIVE CBT EXAM SCREEN ====================
  if (stage === 'exam' && questions[currentIdx]) {
    const q = questions[currentIdx];
    const selectedOpt = answers[q.id];
    const isMarked = Boolean(marked[q.id]);

    const answeredCount = Object.keys(answers).length;
    const markedCount = Object.values(marked).filter(Boolean).length;
    const notVisitedCount = questions.length - Object.keys(visited).length;
    const lowTime = secondsLeft < 600;

    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-5">
        <div className="bg-white border border-slate-200 rounded-xl px-5 py-3.5 flex flex-wrap items-center justify-between gap-4">
          <div className="min-w-0">
            <p className="text-xs text-slate-500">
              {q.unitId === 'unit-11'
                ? 'Part B: General Studies & Bihar GK'
                : 'Part A: Technical (CSE & IT)'}
            </p>
            <h1 className="font-display text-base sm:text-lg font-bold text-slate-900 truncate">
              {activePresetName}
            </h1>
          </div>

          <div className="flex items-center gap-4 shrink-0">
            <div
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border font-mono text-sm font-semibold tabular-nums ${
                lowTime
                  ? 'bg-rose-50 border-rose-300 text-rose-800'
                  : 'bg-slate-50 border-slate-200 text-slate-900'
              }`}
            >
              <Clock className="w-4 h-4" />
              <span>{formatTimer(secondsLeft)}</span>
            </div>

            <button
              type="button"
              onClick={() => setShowSubmitConfirm(true)}
              className="px-4 py-2 text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg transition-colors whitespace-nowrap"
            >
              Submit Exam
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-100 text-xs text-slate-500 tabular-nums">
              <span className="font-mono font-bold text-slate-900 text-sm">
                Question {currentIdx + 1} of {questions.length}
              </span>
              <span>
                {unitMap[q.unitId]?.shortTitle} · Marking: +1.00 / -0.25
              </span>
            </div>

            <p className="text-base sm:text-lg font-semibold text-slate-900 leading-relaxed min-h-[3.5rem]">
              {q.question}
            </p>

            <div className="space-y-3">
              {q.options.map((opt, idx) => {
                const isSelected = selectedOpt === idx;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: idx }))}
                    className={`w-full text-left p-4 rounded-lg border transition-colors flex items-start gap-3.5 ${
                      isSelected
                        ? 'bg-blue-50 border-blue-600 text-blue-950 font-medium'
                        : 'bg-white border-slate-200 hover:border-slate-400 text-slate-800'
                    }`}
                  >
                    <span
                      className={`font-mono text-xs font-semibold w-6 h-6 rounded-full border flex items-center justify-center shrink-0 mt-0.5 ${
                        isSelected
                          ? 'bg-blue-700 border-blue-700 text-white'
                          : 'border-slate-300 text-slate-600'
                      }`}
                    >
                      {OPTION_LETTERS[idx]}
                    </span>
                    <span className="text-sm sm:text-base leading-snug">{opt}</span>
                  </button>
                );
              })}
            </div>

            <div className="pt-5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setMarked((prev) => ({ ...prev, [q.id]: !isMarked }));
                    if (currentIdx < questions.length - 1) {
                      jumpToQuestion(currentIdx + 1);
                    }
                  }}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap ${
                    isMarked
                      ? 'bg-amber-50 border-amber-400 text-amber-900'
                      : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <Flag className="w-3.5 h-3.5" />
                  <span>{isMarked ? 'Unmark Review' : 'Mark for Review & Next'}</span>
                </button>

                <button
                  type="button"
                  disabled={selectedOpt === undefined}
                  onClick={() =>
                    setAnswers((prev) => {
                      const next = { ...prev };
                      delete next[q.id];
                      return next;
                    })
                  }
                  className="px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 disabled:opacity-40 rounded-lg transition-colors whitespace-nowrap"
                >
                  Clear Response
                </button>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={currentIdx === 0}
                  onClick={() => jumpToQuestion(currentIdx - 1)}
                  className="px-4 py-2 text-sm font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 disabled:opacity-40 rounded-lg transition-colors whitespace-nowrap"
                >
                  Previous
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (currentIdx < questions.length - 1) {
                      jumpToQuestion(currentIdx + 1);
                    } else {
                      setShowSubmitConfirm(true);
                    }
                  }}
                  className="px-5 py-2 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap"
                >
                  {currentIdx < questions.length - 1 ? 'Save & Next' : 'Finish & Submit'}
                </button>
              </div>
            </div>
          </div>

          <aside className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-5 space-y-4">
            <h2 className="font-display text-sm font-bold text-slate-900">
              Question Palette (1 – {questions.length})
            </h2>

            <div className="grid grid-cols-2 gap-2 text-xs text-slate-600 tabular-nums pb-3 border-b border-slate-100">
              <div>
                Answered: <strong className="text-emerald-700">{answeredCount}</strong>
              </div>
              <div>
                Unanswered:{' '}
                <strong className="text-slate-900">{questions.length - answeredCount}</strong>
              </div>
              <div>
                Marked: <strong className="text-amber-700">{markedCount}</strong>
              </div>
              <div>
                Not Visited: <strong className="text-slate-500">{notVisitedCount}</strong>
              </div>
            </div>

            <div className="grid grid-cols-5 sm:grid-cols-10 lg:grid-cols-5 gap-1.5 max-h-[50vh] overflow-y-auto pr-1">
              {questions.map((item, idx) => {
                const isAns = answers[item.id] !== undefined;
                const isMk = Boolean(marked[item.id]);
                const isVis = Boolean(visited[item.id]);
                const isCurr = idx === currentIdx;

                let cls = 'bg-slate-50 border-slate-200 text-slate-500';
                if (isMk && isAns) {
                  cls = 'bg-amber-100 border-amber-500 text-amber-950 font-semibold';
                } else if (isMk) {
                  cls = 'bg-amber-50 border-amber-400 text-amber-800';
                } else if (isAns) {
                  cls = 'bg-emerald-600 border-emerald-600 text-white font-semibold';
                } else if (isVis) {
                  cls = 'bg-rose-50 border-rose-300 text-rose-800';
                }

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => jumpToQuestion(idx)}
                    className={`h-9 text-xs font-mono rounded-md border transition-colors tabular-nums ${cls} ${
                      isCurr ? 'ring-2 ring-blue-700 ring-offset-1' : ''
                    }`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>

            <div className="pt-2 border-t border-slate-100 text-[11px] text-slate-500 flex flex-wrap gap-x-3 gap-y-1">
              <span className="text-emerald-700 font-medium">Green: Answered</span>
              <span className="text-amber-700 font-medium">Amber: Review</span>
              <span className="text-rose-700 font-medium">Red: Skipped</span>
              <span>Gray: Unvisited</span>
            </div>
          </aside>
        </div>

        {showSubmitConfirm && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Confirm CBT Exam Submission"
            className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4"
          >
            <div className="bg-white border border-slate-200 rounded-xl max-w-md w-full p-6 space-y-5">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <h2 className="font-display text-lg font-bold text-slate-900">
                    Submit CBT Mock Exam?
                  </h2>
                  <p className="mt-1 text-sm text-slate-600">
                    Your score with -0.25 negative marking will be calculated and all wrong answers will be synced to your Error Notebook.
                  </p>
                </div>
              </div>

              <dl className="grid grid-cols-3 gap-3 bg-slate-50 border border-slate-200 rounded-lg p-3.5 text-center tabular-nums">
                <div>
                  <dt className="text-xs text-slate-500">Answered</dt>
                  <dd className="text-lg font-bold text-emerald-700">{answeredCount}</dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500">Unanswered</dt>
                  <dd className="text-lg font-bold text-slate-900">
                    {questions.length - answeredCount}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500">Marked</dt>
                  <dd className="text-lg font-bold text-amber-700">{markedCount}</dd>
                </div>
              </dl>

              <div className="flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowSubmitConfirm(false)}
                  className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg"
                >
                  Continue Exam
                </button>
                <button
                  type="button"
                  onClick={finishExam}
                  className="px-5 py-2 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg"
                >
                  Confirm &amp; Score
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // ==================== STAGE 3: SCORE REPORT & SOLUTIONS ====================
  if (stage === 'report' && viewingReport) {
    const reportQuestions = viewingReport.questionIds
      .map((id) => MCQ_BY_ID[id])
      .filter(Boolean);

    const filteredReview = reportQuestions.filter((q) => {
      const picked = viewingReport.userAnswers[q.id];
      if (reviewFilter === 'wrong') return picked !== undefined && picked !== q.correctIndex;
      if (reviewFilter === 'unattempted') return picked === undefined;
      if (reviewFilter === 'correct') return picked === q.correctIndex;
      return true;
    });

    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-xs text-slate-500">
              CBT Result Report · {new Date(viewingReport.completedAt).toLocaleString()}
            </p>
            <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-slate-900">
              {viewingReport.presetName}
            </h1>
          </div>
          <button
            type="button"
            onClick={() => setStage('lobby')}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg whitespace-nowrap"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Back to Mock Center</span>
          </button>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 tabular-nums">
          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <p className="text-xs font-medium text-slate-500">Final Raw Score</p>
            <p className="mt-2 font-display text-3xl font-bold text-blue-700">
              {viewingReport.rawScore.toFixed(2)}
              <span className="text-base font-medium text-slate-400">
                {' '}
                / {viewingReport.maxScore}
              </span>
            </p>
            <p className="mt-1 text-xs text-rose-700">
              -{(viewingReport.wrong * 0.25).toFixed(2)} negative marks lost
            </p>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <p className="text-xs font-medium text-slate-500">Merit Weightage (75% CBT)</p>
            <p className="mt-2 font-display text-3xl font-bold text-slate-900">
              {viewingReport.cbtWeightedScore.toFixed(2)}
              <span className="text-base font-medium text-slate-400"> / 75</span>
            </p>
            <p className="mt-1 text-xs text-slate-500">Normalized towards final merit</p>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <p className="text-xs font-medium text-slate-500">Accuracy &amp; Breakdown</p>
            <p className="mt-2 font-display text-3xl font-bold text-slate-900">
              {viewingReport.accuracy}%
            </p>
            <p className="mt-1 text-xs text-slate-600">
              {viewingReport.correct} Right · {viewingReport.wrong} Wrong ·{' '}
              {viewingReport.unattempted} Skipped
            </p>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <p className="text-xs font-medium text-slate-500">Time Used</p>
            <p className="mt-2 font-display text-3xl font-bold text-slate-900 font-mono">
              {formatTimer(viewingReport.timeTakenSeconds)}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Completed {viewingReport.totalQuestions}-question CBT
            </p>
          </div>
        </div>

        <section className="space-y-3">
          <h2 className="font-display text-xl font-bold text-slate-900">
            Unit-by-Unit Diagnostic Breakdown
          </h2>
          <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                  <th className="px-4 py-3">Syllabus Unit</th>
                  <th className="px-4 py-3 text-right">Total</th>
                  <th className="px-4 py-3 text-right">Correct</th>
                  <th className="px-4 py-3 text-right">Wrong</th>
                  <th className="px-4 py-3 text-right">Skipped</th>
                  <th className="px-4 py-3 text-right">Net Score</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 tabular-nums">
                {SYLLABUS_UNITS.filter((u) => viewingReport.unitBreakdown[u.id]).map((unit) => {
                  const row = viewingReport.unitBreakdown[unit.id];
                  const net = (row.correct - row.wrong * 0.25).toFixed(2);
                  return (
                    <tr key={unit.id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-2.5 font-medium text-slate-900">
                        Unit {unit.number} · {unit.title}
                      </td>
                      <td className="px-4 py-2.5 text-right text-slate-600">{row.total}</td>
                      <td className="px-4 py-2.5 text-right text-emerald-700 font-semibold">
                        {row.correct}
                      </td>
                      <td className="px-4 py-2.5 text-right text-rose-700 font-semibold">
                        {row.wrong}
                      </td>
                      <td className="px-4 py-2.5 text-right text-slate-500">{row.unattempted}</td>
                      <td className="px-4 py-2.5 text-right font-mono font-semibold text-slate-900">
                        {net}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-xl font-bold text-slate-900">
              Detailed Solution Review
            </h2>
            <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200">
              {(
                [
                  { id: 'wrong', label: `Wrong (${viewingReport.wrong})` },
                  { id: 'unattempted', label: `Skipped (${viewingReport.unattempted})` },
                  { id: 'correct', label: `Correct (${viewingReport.correct})` },
                  { id: 'all', label: `All (${viewingReport.totalQuestions})` },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setReviewFilter(tab.id)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap tabular-nums ${
                    reviewFilter === tab.id
                      ? 'bg-white text-blue-700 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {filteredReview.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-xl p-8 text-center text-sm text-slate-500">
              No questions in this category.
            </div>
          ) : (
            <div className="space-y-3">
              {filteredReview.map((q) => {
                const picked = viewingReport.userAnswers[q.id];
                const isCorrect = picked === q.correctIndex;
                const isSkipped = picked === undefined;
                const qIndex = viewingReport.questionIds.indexOf(q.id) + 1;

                return (
                  <div
                    key={q.id}
                    className="bg-white border border-slate-200 rounded-xl p-5 space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="text-slate-500 tabular-nums">
                        <strong className="font-mono text-slate-900">Q{qIndex}</strong> ·{' '}
                        {unitMap[q.unitId]?.shortTitle} · {q.topic}
                      </span>
                      {isSkipped ? (
                        <span className="font-semibold text-slate-500">Skipped (0.00)</span>
                      ) : isCorrect ? (
                        <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Correct (+1.00)</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 font-semibold text-rose-700">
                          <XCircle className="w-3.5 h-3.5" />
                          <span>Wrong (-0.25)</span>
                        </span>
                      )}
                    </div>

                    <p className="text-base font-semibold text-slate-900">{q.question}</p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm">
                      {q.options.map((opt, idx) => {
                        const isAns = idx === q.correctIndex;
                        const isUser = idx === picked;
                        let cls = 'border-slate-200 text-slate-600 bg-white';
                        if (isAns)
                          cls = 'border-emerald-500 bg-emerald-50 text-emerald-950 font-medium';
                        else if (isUser && !isAns) cls = 'border-rose-400 bg-rose-50 text-rose-950';
                        return (
                          <div key={idx} className={`px-3 py-2 rounded-lg border ${cls}`}>
                            <span className="font-mono text-xs font-semibold mr-2">
                              {OPTION_LETTERS[idx]}.
                            </span>
                            {opt}
                          </div>
                        );
                      })}
                    </div>

                    <p className="text-sm text-slate-700 bg-slate-50 border border-slate-200 rounded-lg p-3">
                      <strong className="text-slate-900">Explanation: </strong>
                      {q.explanation}
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    );
  }

  return null;
}
