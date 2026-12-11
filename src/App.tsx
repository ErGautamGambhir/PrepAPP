import { useState } from 'react';
import { CbtMockView } from './components/CbtMockView';
import { DashboardView } from './components/DashboardView';
import { Header } from './components/Header';
import { LabToolsView } from './components/LabToolsView';
import { McqBankView, McqSmartFilter } from './components/McqBankView';
import { NotesView } from './components/NotesView';
import { OfflineIndicator } from './components/OfflineIndicator';
import { PWAInstallButton } from './components/PWAInstallButton';
import { useStudyProgress } from './hooks/useStudyProgress';
import { NavTab, UnitId } from './types/exam';

export default function App() {
  const [activeTab, setActiveTab] = useState<NavTab>('dashboard');
  const [selectedNotesUnit, setSelectedNotesUnit] = useState<UnitId>('unit-1');
  const [mcqInitialUnit, setMcqInitialUnit] = useState<UnitId | 'all'>('all');
  const [mcqInitialSmart, setMcqInitialSmart] = useState<McqSmartFilter>('all');
  const [mockAutoStartSignal, setMockAutoStartSignal] = useState(0);

  const {
    progress,
    toggleSectionComplete,
    togglePlanTask,
    recordMcqAnswer,
    toggleBookmark,
    saveMockResult,
    resetProgress,
    importProgress,
  } = useStudyProgress();

  const handleOpenUnitNotes = (unitId: UnitId) => {
    setSelectedNotesUnit(unitId);
    setActiveTab('notes');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenUnitMcqs = (unitId: UnitId) => {
    setMcqInitialUnit(unitId);
    setMcqInitialSmart('all');
    setActiveTab('mcq');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenErrorNotebook = () => {
    setMcqInitialUnit('all');
    setMcqInitialSmart('errors');
    setActiveTab('mcq');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStartQuickMock = () => {
    setActiveTab('mock');
    setMockAutoStartSignal((s) => s + 1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectTab = (tab: NavTab) => {
    if (tab === 'mcq' && activeTab !== 'mcq') {
      setMcqInitialSmart('all');
    }
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-slate-900">
      <Header
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
        onStartQuickMock={handleStartQuickMock}
      />

      <main className="flex-1">
        {activeTab === 'dashboard' && (
          <DashboardView
            progress={progress}
            onTogglePlanTask={togglePlanTask}
            onOpenUnitNotes={handleOpenUnitNotes}
            onOpenUnitMcqs={handleOpenUnitMcqs}
            onOpenErrorNotebook={handleOpenErrorNotebook}
            onOpenMockCenter={() => handleSelectTab('mock')}
            onResetProgress={resetProgress}
            onImportProgress={importProgress}
          />
        )}

        {activeTab === 'notes' && (
          <NotesView
            selectedUnitId={selectedNotesUnit}
            onSelectUnit={setSelectedNotesUnit}
            progress={progress}
            onToggleSectionComplete={toggleSectionComplete}
            onPracticeUnitMcqs={handleOpenUnitMcqs}
          />
        )}

        {activeTab === 'mcq' && (
          <McqBankView
            initialUnitFilter={mcqInitialUnit}
            initialSmartFilter={mcqInitialSmart}
            progress={progress}
            onRecordAnswer={recordMcqAnswer}
            onToggleBookmark={toggleBookmark}
          />
        )}

        {activeTab === 'mock' && (
          <CbtMockView
            progress={progress}
            autoStartSignal={mockAutoStartSignal}
            onSaveMockResult={saveMockResult}
          />
        )}

        {activeTab === 'labs' && <LabToolsView />}
      </main>

      <footer className="border-t border-slate-200 bg-white mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 text-xs text-slate-500">
          <div className="space-y-1">
            <p className="font-medium text-slate-700">
              BTSC Lab Assistant (CSE &amp; IT) Preparation Portal · All 10 Official Syllabus Units + General Studies
            </p>
            <p>
              Unofficial independent study workbench — not affiliated with BTSC or Govt. of Bihar. All progress stays privately on your device and works offline.
            </p>
          </div>
          <div className="shrink-0">
            <PWAInstallButton variant="compact" />
          </div>
        </div>
      </footer>

      <OfflineIndicator />
    </div>
  );
}
