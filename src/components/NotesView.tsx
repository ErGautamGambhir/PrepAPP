import { ArrowRight, Check, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { ALL_MCQS } from '../data/mcqs';
import { UNIT_NOTES } from '../data/notes';
import { SYLLABUS_UNITS } from '../data/syllabus';
import { StudyProgress, UnitId } from '../types/exam';

interface NotesViewProps {
  selectedUnitId: UnitId;
  onSelectUnit: (unitId: UnitId) => void;
  progress: StudyProgress;
  onToggleSectionComplete: (sectionId: string) => void;
  onPracticeUnitMcqs: (unitId: UnitId) => void;
}

export function NotesView({
  selectedUnitId,
  onSelectUnit,
  progress,
  onToggleSectionComplete,
  onPracticeUnitMcqs,
}: NotesViewProps) {
  const [searchQuery, setSearchQuery] = useState('');

  const currentUnit = useMemo(
    () => SYLLABUS_UNITS.find((u) => u.id === selectedUnitId) ?? SYLLABUS_UNITS[0],
    [selectedUnitId]
  );

  const currentNotes = useMemo(
    () => UNIT_NOTES.find((n) => n.unitId === selectedUnitId) ?? UNIT_NOTES[0],
    [selectedUnitId]
  );

  const unitMcqCount = useMemo(
    () => ALL_MCQS.filter((q) => q.unitId === selectedUnitId).length,
    [selectedUnitId]
  );

  // Global notes search across all 11 units when user types >= 2 chars
  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (q.length < 2) return null;
    const matches: {
      unitId: UnitId;
      unitNumber: string;
      unitTitle: string;
      sectionId: string;
      sectionTitle: string;
      snippet: string;
    }[] = [];

    for (const unitNote of UNIT_NOTES) {
      const unitMeta = SYLLABUS_UNITS.find((u) => u.id === unitNote.unitId);
      if (!unitMeta) continue;
      for (const sec of unitNote.sections) {
        const hitPoint = sec.keyPoints.find((pt) => pt.toLowerCase().includes(q));
        const hitExample = sec.workedExamples?.find(
          (ex) =>
            ex.problem.toLowerCase().includes(q) || ex.solution.toLowerCase().includes(q)
        );
        const hitTrap = sec.commonTraps?.find((t) => t.toLowerCase().includes(q));
        const inTitle = sec.title.toLowerCase().includes(q);
        const inTip = sec.examTip?.toLowerCase().includes(q);
        if (hitPoint || hitExample || hitTrap || inTitle || inTip) {
          matches.push({
            unitId: unitNote.unitId,
            unitNumber: unitMeta.number,
            unitTitle: unitMeta.shortTitle,
            sectionId: sec.id,
            sectionTitle: sec.title,
            snippet:
              hitPoint ??
              hitExample?.problem ??
              hitTrap ??
              sec.examTip ??
              sec.summary,
          });
        }
      }
    }
    return matches;
  }, [searchQuery]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Sidebar: Unit Index & Search */}
        <aside className="lg:col-span-4 xl:col-span-3 space-y-4 lg:sticky lg:top-24">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search notes (e.g. BCNF, chmod, Belady)"
              aria-label="Search study notes"
              className="w-full pl-10 pr-3 py-2.5 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-600"
            />
          </div>

          {searchResults ? (
            <div className="bg-white border border-slate-200 rounded-xl p-3 space-y-2 max-h-[65vh] overflow-y-auto">
              <div className="flex items-center justify-between px-2 py-1 text-xs text-slate-500">
                <span className="tabular-nums">{searchResults.length} matching sections</span>
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="text-blue-700 font-medium hover:underline"
                >
                  Clear
                </button>
              </div>
              {searchResults.length === 0 ? (
                <p className="px-2 py-4 text-xs text-slate-500">
                  No note sections matched "{searchQuery}".
                </p>
              ) : (
                searchResults.map((res) => (
                  <button
                    key={res.sectionId}
                    type="button"
                    onClick={() => {
                      onSelectUnit(res.unitId);
                      setSearchQuery('');
                    }}
                    className="w-full text-left p-2.5 rounded-lg hover:bg-slate-50 transition-colors border border-transparent hover:border-slate-200"
                  >
                    <p className="text-xs font-mono text-blue-700">
                      Unit {res.unitNumber} · {res.unitTitle}
                    </p>
                    <p className="text-sm font-semibold text-slate-900 mt-0.5">
                      {res.sectionTitle}
                    </p>
                    <p className="text-xs text-slate-500 mt-1 line-clamp-2">{res.snippet}</p>
                  </button>
                ))
              )}
            </div>
          ) : (
            <>
              {/* Mobile Unit Picker (keeps notes immediately visible on phones) */}
              <div className="lg:hidden">
                <label htmlFor="mobile-notes-unit" className="sr-only">
                  Select Syllabus Unit
                </label>
                <select
                  id="mobile-notes-unit"
                  value={selectedUnitId}
                  onChange={(e) => onSelectUnit(e.target.value as UnitId)}
                  className="w-full px-3.5 py-2.5 text-sm font-medium bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-blue-600"
                >
                  {SYLLABUS_UNITS.map((unit) => {
                    const sections = UNIT_NOTES.find((n) => n.unitId === unit.id)?.sections ?? [];
                    const completedCount = sections.filter((s) =>
                      progress.completedSections.includes(s.id)
                    ).length;
                    return (
                      <option key={unit.id} value={unit.id}>
                        Unit {unit.number}: {unit.shortTitle} ({completedCount}/{sections.length})
                      </option>
                    );
                  })}
                </select>
              </div>

              {/* Desktop Sidebar Unit List */}
              <nav
                aria-label="Syllabus units"
                className="hidden lg:block bg-white border border-slate-200 rounded-xl divide-y divide-slate-100 overflow-hidden"
              >
                {SYLLABUS_UNITS.map((unit) => {
                  const isSelected = unit.id === selectedUnitId;
                  const sections = UNIT_NOTES.find((n) => n.unitId === unit.id)?.sections ?? [];
                  const completedCount = sections.filter((s) =>
                    progress.completedSections.includes(s.id)
                  ).length;
                  const isAllDone = sections.length > 0 && completedCount === sections.length;

                  return (
                    <button
                      key={unit.id}
                      type="button"
                      onClick={() => onSelectUnit(unit.id)}
                      className={`w-full text-left px-4 py-3 flex items-center justify-between gap-3 transition-colors ${
                        isSelected ? 'bg-blue-50 text-blue-900' : 'hover:bg-slate-50 text-slate-700'
                      }`}
                    >
                      <div className="min-w-0">
                        <p
                          className={`text-xs font-mono ${
                            isSelected ? 'text-blue-700 font-semibold' : 'text-slate-400'
                          }`}
                        >
                          Unit {unit.number}
                        </p>
                        <p className="text-sm font-semibold truncate">{unit.shortTitle}</p>
                      </div>
                      <span
                        className={`text-xs font-mono tabular-nums shrink-0 ${
                          isAllDone ? 'text-emerald-700 font-semibold' : 'text-slate-400'
                        }`}
                      >
                        {completedCount}/{sections.length}
                      </span>
                    </button>
                  );
                })}
              </nav>
            </>
          )}
        </aside>

        {/* Right Content: Detailed Notes Reader */}
        <article className="lg:col-span-8 xl:col-span-9 space-y-6">
          <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8">
            <p className="text-xs text-slate-500">
              Unit {currentUnit.number} · {currentUnit.category} · {currentUnit.examWeight}
            </p>
            <h1 className="mt-2 font-display text-2xl sm:text-3xl font-bold text-slate-900">
              {currentUnit.title}
            </h1>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed max-w-3xl">
              Official syllabus coverage: {currentUnit.officialTopics.join(' · ')}
            </p>
          </div>

          {currentNotes.sections.map((section, idx) => {
            const isCompleted = progress.completedSections.includes(section.id);
            return (
              <section
                key={section.id}
                className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b border-slate-100">
                  <div>
                    <h2 className="font-display text-xl font-bold text-slate-900">
                      {currentUnit.number}.{idx + 1} {section.title}
                    </h2>
                    <p className="mt-1.5 text-sm text-slate-600 max-w-2xl leading-relaxed">
                      {section.summary}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => onToggleSectionComplete(section.id)}
                    className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                      isCompleted
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                        : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>{isCompleted ? 'Completed' : 'Mark Completed'}</span>
                  </button>
                </div>

                {/* Key Concepts List */}
                <ul className="space-y-3">
                  {section.keyPoints.map((point, pIdx) => (
                    <li
                      key={pIdx}
                      className="flex items-start gap-3 text-[15px] text-slate-700 leading-relaxed"
                    >
                      <span className="font-mono text-xs font-semibold text-blue-700 mt-1 shrink-0 tabular-nums">
                        {String(pIdx + 1).padStart(2, '0')}.
                      </span>
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>

                {/* Optional Structured Comparison Table */}
                {section.table && (
                  <div className="overflow-x-auto border border-slate-200 rounded-lg">
                    <table className="w-full text-left border-collapse text-sm">
                      <thead>
                        <tr className="bg-slate-50 border-b border-slate-200">
                          {section.table.headers.map((h) => (
                            <th
                              key={h}
                              className="px-4 py-2.5 text-xs font-semibold text-slate-700 whitespace-nowrap"
                            >
                              {h}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {section.table.rows.map((row, rIdx) => (
                          <tr key={rIdx} className="hover:bg-slate-50/70">
                            {row.map((cell, cIdx) => (
                              <td
                                key={cIdx}
                                className={`px-4 py-2.5 text-slate-700 ${
                                  cIdx === 0 ? 'font-semibold text-slate-900 whitespace-nowrap' : ''
                                }`}
                              >
                                {cell}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                {/* Optional Code / CLI Snippet */}
                {section.codeBlock && (
                  <div className="rounded-lg border border-slate-200 overflow-hidden bg-slate-900 text-slate-100">
                    <div className="px-4 py-2 bg-slate-800/80 border-b border-slate-700 text-xs font-medium text-slate-300">
                      {section.codeBlock.label}
                    </div>
                    <pre className="p-4 text-xs sm:text-sm font-mono overflow-x-auto leading-relaxed">
                      <code>{section.codeBlock.code}</code>
                    </pre>
                  </div>
                )}

                {/* Optional Worked Numerical / Conceptual Examples */}
                {section.workedExamples && section.workedExamples.length > 0 && (
                  <div className="space-y-3">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Worked Exam Examples
                    </h3>
                    <div className="space-y-3">
                      {section.workedExamples.map((ex, exIdx) => (
                        <div
                          key={exIdx}
                          className="p-4 rounded-lg bg-slate-50/80 border border-slate-200 space-y-2"
                        >
                          <p className="text-sm font-semibold text-slate-900">
                            <span className="font-mono text-xs text-blue-700 mr-2">
                              EX {exIdx + 1}
                            </span>
                            {ex.problem}
                          </p>
                          <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                            {ex.solution}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Optional Common Exam Traps */}
                {section.commonTraps && section.commonTraps.length > 0 && (
                  <div className="p-4 rounded-lg bg-amber-50/70 border border-amber-200/80 space-y-2">
                    <p className="text-xs font-semibold uppercase tracking-wider text-amber-900">
                      Common Exam Traps
                    </p>
                    <ul className="space-y-1.5">
                      {section.commonTraps.map((trap, tIdx) => (
                        <li
                          key={tIdx}
                          className="flex items-start gap-2 text-sm text-slate-800 leading-relaxed"
                        >
                          <span className="font-mono text-xs font-semibold text-amber-800 mt-0.5 shrink-0">
                            !
                          </span>
                          <span>{trap}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Exam High-Yield Tip (Clean hairline box, NO border-l-4) */}
                {section.examTip && (
                  <div className="p-4 rounded-lg bg-blue-50/70 border border-blue-200/80 text-sm text-slate-800 leading-relaxed">
                    <span className="font-semibold text-blue-900">Exam Note: </span>
                    {section.examTip}
                  </div>
                )}
              </section>
            );
          })}

          {/* Bottom CTA to Practice Unit MCQs */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="font-display text-lg font-bold text-slate-900">
                Ready to test Unit {currentUnit.number}?
              </h3>
              <p className="text-sm text-slate-600 mt-0.5 tabular-nums">
                Drill all {unitMcqCount.toLocaleString()} explained MCQs from {currentUnit.title} immediately.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onPracticeUnitMcqs(currentUnit.id)}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap shrink-0 tabular-nums"
            >
              <span>Practice {unitMcqCount.toLocaleString()} Unit MCQs</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </article>
      </div>
    </div>
  );
}
