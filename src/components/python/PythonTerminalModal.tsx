import { useCallback, useEffect, useState, useSyncExternalStore } from 'react';
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Code2,
  Gift,
  Lock,
  Play,
  RefreshCw,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  Terminal,
  X,
} from 'lucide-react';
import { soundEngine } from '../../audio/soundEngine';
import { PYTHON_LEARNING_ROADMAP } from '../../config/curriculumRoadmap';
import {
  getLessonById,
  getStageLessons,
  isLessonUnlocked,
  PYTHON_CURRICULUM,
} from '../../config/pythonCurriculum';
import { pyodideService } from '../../python/pyodideService';
import type { PythonRunResult } from '../../types/game';
import type { CurriculumStageId, MissionAttemptStats } from '../../types/pythonCurriculum';
import { LessonTeachingPanel } from './LessonTeachingPanel';
import { PythonCodeEditor } from './PythonCodeEditor';

const MAX_MISSION_ATTEMPTS = 5;

interface PythonTerminalModalProps {
  open: boolean;
  mode: 'curriculum' | 'mission';
  initialLessonId: string;
  missionLabel?: string;
  giftRewards?: string[];
  completedPythonLevels: string[];
  unlockedChapters: number[];
  attemptStats: Record<string, MissionAttemptStats>;
  onAttemptRecorded?: (lessonId: string, passed: boolean, errorType?: string) => void;
  onLessonValidated: (lessonId: string, xpReward: number, fromMission: boolean) => void;
  onMissionFailed?: (lastError: string, lessonId: string) => void;
  onClose: () => void;
}

export function PythonTerminalModal({
  open,
  mode,
  initialLessonId,
  missionLabel,
  giftRewards,
  completedPythonLevels,
  unlockedChapters,
  attemptStats,
  onAttemptRecorded,
  onLessonValidated,
  onMissionFailed,
  onClose,
}: PythonTerminalModalProps) {
  const [selectedLessonId, setSelectedLessonId] = useState(initialLessonId);
  const lesson = getLessonById(selectedLessonId);
  const [selectedStageId, setSelectedStageId] = useState<CurriculumStageId>(lesson.stageId);

  const [code, setCode] = useState(lesson.starterCode);
  const [stdinText, setStdinText] = useState((lesson.defaultStdinLines ?? []).join('\n'));
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState<PythonRunResult | null>(null);
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [mobilePane, setMobilePane] = useState<'guide' | 'editor'>('editor');
  const runtimeState = useSyncExternalStore(pyodideService.subscribe, pyodideService.getState);

  const handleSelectLesson = (lessonId: string) => {
    const next = getLessonById(lessonId);
    if (!isLessonUnlocked(next, completedPythonLevels, unlockedChapters)) {
      soundEngine.playError();
      return;
    }
    soundEngine.playUiClick();
    setSelectedLessonId(next.id);
    setSelectedStageId(next.stageId);
    setCode(next.starterCode);
    setStdinText((next.defaultStdinLines ?? []).join('\n'));
    setResult(null);
    setFailedAttempts(0);
  };

  const handleSelectStage = (stageId: CurriculumStageId) => {
    soundEngine.playUiClick();
    setSelectedStageId(stageId);
    const lessonsInStage = getStageLessons(stageId);
    const firstUnlocked =
      lessonsInStage.find((l) => isLessonUnlocked(l, completedPythonLevels, unlockedChapters)) ??
      lessonsInStage[0];
    if (firstUnlocked) {
      setSelectedLessonId(firstUnlocked.id);
      setCode(firstUnlocked.starterCode);
      setStdinText((firstUnlocked.defaultStdinLines ?? []).join('\n'));
      setResult(null);
      setFailedAttempts(0);
    }
  };

  const handleRun = useCallback(async () => {
    if (running) return;
    soundEngine.playUiClick();
    setRunning(true);
    try {
      const stdinLines = lesson.usesInput ? stdinText.split(/\r?\n/) : [];
      const execResult = await pyodideService.runCode(code, lesson.validationCode, stdinLines);
      setResult(execResult);

      const passed = Boolean(execResult.success && execResult.validated);
      onAttemptRecorded?.(lesson.id, passed, execResult.errorType);

      if (passed) {
        soundEngine.playMissionComplete();
        onLessonValidated(lesson.id, lesson.xpReward, mode === 'mission');

        if (mode === 'curriculum') {
          const currentIndex = PYTHON_CURRICULUM.findIndex((l) => l.id === lesson.id);
          const nextLesson = PYTHON_CURRICULUM[currentIndex + 1];
          if (
            nextLesson &&
            isLessonUnlocked(nextLesson, [...completedPythonLevels, lesson.id], unlockedChapters)
          ) {
            window.setTimeout(() => {
              const next = getLessonById(nextLesson.id);
              setSelectedLessonId(next.id);
              setSelectedStageId(next.stageId);
              setCode(next.starterCode);
              setStdinText((next.defaultStdinLines ?? []).join('\n'));
              setResult(null);
              setFailedAttempts(0);
            }, 800);
          }
        }
        return;
      }

      if (mode === 'mission') {
        const nextFails = failedAttempts + 1;
        setFailedAttempts(nextFails);

        if (nextFails >= MAX_MISSION_ATTEMPTS) {
          soundEngine.playMissionFailed();
          const summaryError = execResult.success
            ? execResult.validationFeedback || 'Code output did not satisfy mission parameters.'
            : `${execResult.errorType || 'Python Error'}: ${execResult.errorMessage || 'Execution failed.'}`;
          onMissionFailed?.(summaryError, lesson.id);
          return;
        }
        soundEngine.playError();
      } else {
        soundEngine.playError();
      }
    } finally {
      setRunning(false);
    }
  }, [
    running,
    lesson.usesInput,
    lesson.validationCode,
    lesson.id,
    lesson.xpReward,
    stdinText,
    code,
    onAttemptRecorded,
    mode,
    failedAttempts,
    onLessonValidated,
    onMissionFailed,
    completedPythonLevels,
    unlockedChapters,
  ]);

  useEffect(() => {
    if (!open) return;
    void pyodideService.preload().catch(() => {
      // Error surfaced cleanly via runtimeState
    });

    const onGlobalKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.code === 'Enter') {
        e.preventDefault();
        void handleRun();
      }
    };
    window.addEventListener('keydown', onGlobalKey);
    return () => window.removeEventListener('keydown', onGlobalKey);
  }, [open, handleRun]);

  const handleReset = () => {
    soundEngine.playUiClick();
    setCode(lesson.starterCode);
    setStdinText((lesson.defaultStdinLines ?? []).join('\n'));
    setResult(null);
  };

  if (!open) return null;

  const isAlreadyCleared = completedPythonLevels.includes(lesson.id);
  const currentStats = attemptStats[lesson.id];
  const stageLessons = getStageLessons(mode === 'curriculum' ? selectedStageId : lesson.stageId);
  const nextStageLesson =
    mode === 'curriculum'
      ? (stageLessons.find((l) => l.orderInStage === lesson.orderInStage + 1) ?? null)
      : null;

  const remainingAttempts = Math.max(0, MAX_MISSION_ATTEMPTS - failedAttempts);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="python-terminal-title"
      data-hud-control="true"
      className="fixed inset-0 z-50 flex flex-col bg-[#080B12] overflow-hidden"
    >
      {/* Sleek Top Terminal Bar */}
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-[#0D121C] px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#EA7338]/40 bg-[#221610]">
            <Terminal className="h-5 w-5 text-[#EA7338]" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-medium text-[#EA7338] truncate">
              {mode === 'mission'
                ? missionLabel || `Data Crystal · Level ${lesson.stageId}`
                : `Python Practice Lab · Stage ${lesson.stageId}`}
            </p>
            <h2
              id="python-terminal-title"
              className="font-display text-base sm:text-lg font-bold tracking-tight text-[#F8FAFC] truncate"
            >
              {mode === 'mission'
                ? lesson.title
                : `${lesson.stageId}.${lesson.orderInStage} · ${lesson.title}`}
            </h2>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* 5-Strike Security Meter in Crystal Mission Mode */}
          {mode === 'mission' && (
            <div
              className={`flex items-center gap-2 rounded-lg border px-3 py-1.5 font-mono-tech text-xs ${
                failedAttempts >= 4
                  ? 'border-[#EF4444]/60 bg-[#281214] text-[#FCA5A5]'
                  : failedAttempts >= 1
                    ? 'border-[#EA7338]/50 bg-[#22160E] text-[#FBD3B6]'
                    : 'border-white/10 bg-[#111622] text-[#CBD5E1]'
              }`}
            >
              <ShieldAlert
                className={`h-3.5 w-3.5 shrink-0 ${
                  failedAttempts >= 4
                    ? 'text-[#F87171]'
                    : failedAttempts >= 1
                      ? 'text-[#EA7338]'
                      : 'text-[#3BB2A8]'
                }`}
                aria-hidden="true"
              />
              <span>
                Strikes {failedAttempts}/{MAX_MISSION_ATTEMPTS}
              </span>
              <div className="hidden sm:flex items-center gap-1" aria-hidden="true">
                {Array.from({ length: MAX_MISSION_ATTEMPTS }).map((_, idx) => {
                  const used = idx < failedAttempts;
                  return (
                    <span
                      key={idx}
                      className={`h-2 w-2.5 rounded-sm transition-colors ${
                        used
                          ? failedAttempts >= 4
                            ? 'bg-[#EF4444]'
                            : 'bg-[#EA7338]'
                          : 'bg-white/15'
                      }`}
                    />
                  );
                })}
              </div>
            </div>
          )}

          {/* Real CPython Status */}
          <div className="flex items-center gap-2 rounded-lg border border-white/10 bg-[#111622] px-3 py-1.5 text-xs">
            <span
              className={`h-2 w-2 rounded-full ${
                runtimeState.status === 'ready'
                  ? 'bg-[#3BB2A8]'
                  : runtimeState.status === 'error'
                    ? 'bg-[#EF4444]'
                    : 'bg-[#EA7338]'
              }`}
            />
            <span className="text-[#CBD5E1]">
              {runtimeState.status === 'ready'
                ? 'Python Ready'
                : runtimeState.status === 'loading'
                  ? 'Loading Python...'
                  : runtimeState.status === 'error'
                    ? 'Runtime Error'
                    : 'Standby'}
            </span>
            {runtimeState.status === 'error' && (
              <button
                type="button"
                onClick={() => void pyodideService.retryInit()}
                className="inline-flex items-center gap-1 font-semibold text-[#EA7338] underline"
              >
                <RefreshCw className="h-3 w-3" aria-hidden="true" />
                Retry
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => {
              soundEngine.playUiClick();
              onClose();
            }}
            aria-label="Return to World"
            className="min-h-[38px] inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-[#151C2B] px-3 py-1.5 text-xs font-medium text-[#E2E8F0] transition-colors hover:border-[#EA7338] hover:text-white"
          >
            <X className="h-4 w-4" aria-hidden="true" />
            <span className="hidden sm:inline">Back to World</span>
          </button>
        </div>
      </header>

      {/* Curriculum-only Stage & Lesson Switchers (Hidden in Mission Mode so 1 Crystal = 1 Task!) */}
      {mode === 'curriculum' && (
        <>
          <div className="flex items-center gap-1.5 overflow-x-auto border-b border-white/8 bg-[#0A0E16] px-4 py-2 sm:px-6">
            {PYTHON_LEARNING_ROADMAP.map((stage) => {
              const activeStage = stage.id === selectedStageId;
              return (
                <button
                  key={stage.id}
                  type="button"
                  onClick={() => handleSelectStage(stage.id)}
                  className={`min-h-[32px] shrink-0 rounded-lg border px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                    activeStage
                      ? 'border-[#EA7338] bg-[#24160E] text-[#F7B68E]'
                      : 'border-white/8 bg-[#111622] text-[#94A3B8] hover:border-white/25 hover:text-white'
                  }`}
                >
                  L{stage.id} · {stage.title.split('—')[1]?.trim() || stage.title}
                </button>
              );
            })}
          </div>

          {stageLessons.length > 1 && (
            <div className="flex items-center gap-1.5 overflow-x-auto border-b border-white/8 bg-[#090C14] px-4 py-2 sm:px-6">
              {stageLessons.map((item) => {
                const active = item.id === lesson.id;
                const cleared = completedPythonLevels.includes(item.id);
                const unlocked = isLessonUnlocked(item, completedPythonLevels, unlockedChapters);

                return (
                  <button
                    key={item.id}
                    type="button"
                    disabled={!unlocked}
                    onClick={() => handleSelectLesson(item.id)}
                    title={
                      unlocked
                        ? `${item.stageId}.${item.orderInStage} ${item.title}`
                        : `Complete previous lesson first`
                    }
                    className={`min-h-[32px] shrink-0 inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 font-mono-tech text-xs transition-colors whitespace-nowrap ${
                      active
                        ? 'border-[#EA7338] bg-[#24160E] text-white'
                        : cleared
                          ? 'border-[#3BB2A8]/40 bg-[#0D2120] text-[#7FE0D6] hover:border-[#3BB2A8]'
                          : unlocked
                            ? 'border-white/10 bg-[#121826] text-[#CBD5E1] hover:border-[#EA7338]'
                            : 'border-white/5 bg-[#0C1018] text-[#475569] cursor-not-allowed'
                    }`}
                  >
                    <span>
                      {item.stageId}.{item.orderInStage}
                    </span>
                    {cleared ? (
                      <CheckCircle2 className="h-3 w-3 text-[#3BB2A8]" aria-hidden="true" />
                    ) : !unlocked ? (
                      <Lock className="h-3 w-3 text-[#475569]" aria-hidden="true" />
                    ) : null}
                  </button>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* Mobile View Switcher (< lg) */}
      <div className="grid grid-cols-2 border-b border-white/10 bg-[#0D121C] lg:hidden">
        <button
          type="button"
          onClick={() => setMobilePane('editor')}
          className={`min-h-[42px] inline-flex items-center justify-center gap-1.5 text-xs font-semibold border-b-2 transition-colors ${
            mobilePane === 'editor'
              ? 'border-[#EA7338] text-white bg-[#131927]'
              : 'border-transparent text-[#94A3B8]'
          }`}
        >
          <Code2 className="h-4 w-4 text-[#3BB2A8]" aria-hidden="true" />
          Code &amp; Output
        </button>
        <button
          type="button"
          onClick={() => setMobilePane('guide')}
          className={`min-h-[42px] inline-flex items-center justify-center gap-1.5 text-xs font-semibold border-b-2 transition-colors ${
            mobilePane === 'guide'
              ? 'border-[#EA7338] text-white bg-[#131927]'
              : 'border-transparent text-[#94A3B8]'
          }`}
        >
          <BookOpen className="h-4 w-4 text-[#EA7338]" aria-hidden="true" />
          Hints &amp; Lesson
        </button>
      </div>

      {/* Main Responsive Split Workspace */}
      <div className="mx-auto grid w-full max-w-7xl flex-1 gap-4 overflow-y-auto p-3 sm:p-5 lg:grid-cols-[400px_1fr] lg:overflow-hidden">
        {/* Left Column: Task, Gift Preview & Hints */}
        <div
          className={`flex-col gap-3 overflow-y-auto pr-0.5 ${
            mobilePane === 'guide' ? 'flex' : 'hidden lg:flex'
          }`}
        >
          {mode === 'mission' && failedAttempts > 0 && failedAttempts < MAX_MISSION_ATTEMPTS && (
            <div
              role="alert"
              className={`rounded-xl border p-3.5 ${
                failedAttempts >= 4
                  ? 'border-[#EF4444]/60 bg-[#271113]'
                  : 'border-[#EA7338]/50 bg-[#22150E]'
              }`}
            >
              <div className="flex items-start gap-2.5">
                <AlertTriangle
                  className={`mt-0.5 h-4 w-4 shrink-0 ${
                    failedAttempts >= 4 ? 'text-[#F87171]' : 'text-[#EA7338]'
                  }`}
                  aria-hidden="true"
                />
                <div>
                  <p className="text-xs font-bold text-white">
                    Warning {failedAttempts} of {MAX_MISSION_ATTEMPTS}
                  </p>
                  <p className="mt-0.5 text-xs leading-relaxed text-[#E7CFC0]">
                    {failedAttempts === 4
                      ? 'Final attempt! One more mistake triggers a mission retry.'
                      : `${remainingAttempts} attempts left. Use Give Hint or Example below if stuck.`}
                  </p>
                </div>
              </div>
            </div>
          )}

          <LessonTeachingPanel
            key={lesson.id}
            lesson={lesson}
            mode={mode}
            giftRewards={giftRewards}
            isAlreadyCleared={isAlreadyCleared}
            needsRevision={Boolean(currentStats?.needsRevision)}
            consecutiveWrong={currentStats?.consecutiveWrong ?? 0}
            lastResult={result}
            stdinText={stdinText}
            onChangeStdinText={setStdinText}
            onLoadSolution={(sol) => setCode(sol)}
            onJumpToCodeMobile={() => setMobilePane('editor')}
          />
        </div>

        {/* Right Column: Sleek Code Editor + Run Bar + Output / Gift Celebration */}
        <div
          className={`min-h-[380px] flex-col gap-3 overflow-y-auto ${
            mobilePane === 'editor' ? 'flex' : 'hidden lg:flex'
          }`}
        >
          {/* Compact Mobile Task Summary Banner so you never forget what to write */}
          <div className="rounded-xl border border-white/10 bg-[#111622] p-3 lg:hidden">
            <div className="flex items-start justify-between gap-2">
              <p className="text-xs leading-relaxed text-[#E2E8F0]">{lesson.briefing}</p>
              <button
                type="button"
                onClick={() => setMobilePane('guide')}
                className="shrink-0 rounded-lg border border-[#EA7338]/40 bg-[#22160E] px-2.5 py-1 text-[11px] font-semibold text-[#F7B68E]"
              >
                Hints
              </button>
            </div>
          </div>

          {/* Action Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-[#0D121C] px-3.5 py-2.5">
            <span className="font-mono-tech text-xs text-[#94A3B8]">
              crystal_node.py · Ctrl/Cmd + Enter
            </span>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleReset}
                className="min-h-[38px] inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-[#151C2B] px-3 py-1.5 text-xs font-medium text-[#CBD5E1] transition-colors hover:border-[#EA7338] hover:text-white"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Reset
              </button>

              <button
                type="button"
                disabled={running}
                onClick={() => void handleRun()}
                className="min-h-[38px] inline-flex items-center gap-1.5 rounded-lg bg-[#EA7338] px-5 py-1.5 text-xs font-bold text-[#090B0F] shadow-sm transition-colors hover:bg-[#F3864E] disabled:opacity-60"
              >
                <Play className="h-3.5 w-3.5" aria-hidden="true" />
                {running ? 'Running...' : 'Run & Submit'}
              </button>
            </div>
          </div>

          <div className="min-h-[220px] flex-1">
            <PythonCodeEditor value={code} onChange={setCode} onRunShortcut={handleRun} />
          </div>

          {/* Live CPython Output & Gift Reward Console */}
          <div className="rounded-xl border border-white/10 bg-[#0C1018] p-4">
            <div className="flex items-center justify-between border-b border-white/8 pb-2 text-xs text-[#94A3B8]">
              <span className="font-medium text-[#CBD5E1]">Output Console</span>
              {result && <span className="font-mono-tech">{result.durationMs} ms</span>}
            </div>

            {!result ? (
              <p className="pt-3 text-xs text-[#64748B]">
                Write your Python code above and press{' '}
                <strong className="text-[#CBD5E1]">Run &amp; Submit</strong>.
              </p>
            ) : (
              <div className="mt-3 space-y-3">
                {result.stdout.trim().length > 0 && (
                  <pre className="max-h-32 overflow-y-auto whitespace-pre-wrap break-words rounded-lg border border-white/8 bg-[#070A10] p-3 font-mono-tech text-xs text-[#E2E8F0]">
                    {result.stdout}
                  </pre>
                )}

                {!result.success && (
                  <div className="rounded-xl border border-[#EF4444]/45 bg-[#241114] p-3.5">
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                      <div className="flex items-start gap-2.5 min-w-0">
                        <AlertTriangle
                          className="mt-0.5 h-4 w-4 shrink-0 text-[#F87171]"
                          aria-hidden="true"
                        />
                        <div className="min-w-0">
                          <p className="font-mono-tech text-xs font-semibold text-[#FCA5A5]">
                            {result.errorType}: {result.errorMessage}
                          </p>
                          {result.friendlyExplanation && (
                            <p className="mt-1 text-xs leading-relaxed text-[#F5D0D0]">
                              {result.friendlyExplanation}
                            </p>
                          )}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.playUiClick();
                          setResult(null);
                        }}
                        className="shrink-0 self-start rounded-lg border border-[#EF4444]/40 bg-[#32171A] px-3 py-1.5 text-xs font-medium text-[#FECACA] hover:border-[#EA7338]"
                      >
                        Try Again
                      </button>
                    </div>
                  </div>
                )}

                {result.validationFeedback && !result.validated && (
                  <div className="rounded-xl border border-[#EA7338]/45 bg-[#21150D] p-3.5">
                    <div className="flex items-start gap-2.5">
                      <AlertTriangle
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#EA7338]"
                        aria-hidden="true"
                      />
                      <div>
                        <p className="text-xs font-semibold text-white">
                          Almost there — Check Output
                        </p>
                        <p className="mt-0.5 text-xs text-[#E7CFC0]">{result.validationFeedback}</p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Celebratory Gift Unlocked Showcase */}
                {result.validated && (
                  <div className="rounded-xl border border-[#3BB2A8]/55 bg-[#0D2120] p-4">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex items-start gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#3BB2A8]/20 text-[#5EEAD4]">
                          {mode === 'mission' ? (
                            <Gift className="h-5 w-5" aria-hidden="true" />
                          ) : (
                            <Sparkles className="h-5 w-5" aria-hidden="true" />
                          )}
                        </div>
                        <div>
                          <p className="font-display text-sm font-bold text-white">
                            {mode === 'mission'
                              ? 'Crystal Cleared · Gift Unlocked!'
                              : lesson.successMessage}
                          </p>
                          <p className="mt-0.5 text-xs text-[#A7F3D0]">
                            {result.validationFeedback}
                          </p>
                          {mode === 'mission' && giftRewards && giftRewards.length > 0 && (
                            <div className="mt-2 flex flex-wrap gap-1.5">
                              {giftRewards.map((gift, idx) => (
                                <span
                                  key={idx}
                                  className="rounded-md border border-[#3BB2A8]/40 bg-[#12302E] px-2.5 py-1 text-[11px] font-medium text-[#D1FAE5]"
                                >
                                  + {gift}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>

                      {nextStageLesson ? (
                        <button
                          type="button"
                          onClick={() => handleSelectLesson(nextStageLesson.id)}
                          className="min-h-[40px] shrink-0 inline-flex items-center gap-1.5 rounded-lg bg-[#3BB2A8] px-4 py-2 text-xs font-bold text-[#070A0F] transition-colors hover:bg-[#57CDC3] whitespace-nowrap"
                        >
                          Next: {nextStageLesson.stageId}.{nextStageLesson.orderInStage}
                          <ChevronRight className="h-4 w-4" aria-hidden="true" />
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            soundEngine.playUiClick();
                            onClose();
                          }}
                          className="min-h-[40px] shrink-0 rounded-lg bg-[#3BB2A8] px-5 py-2 text-xs font-bold text-[#070A0F] transition-colors hover:bg-[#57CDC3] whitespace-nowrap"
                        >
                          {mode === 'mission' ? 'Claim Gift & Return to World' : 'Done'}
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
