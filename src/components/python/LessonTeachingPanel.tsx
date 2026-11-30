import { memo, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  Code2,
  Eye,
  Gift,
  HelpCircle,
  KeyRound,
  Lightbulb,
  ListOrdered,
  Sparkles,
  Wrench,
} from 'lucide-react';
import { soundEngine } from '../../audio/soundEngine';
import type { PythonRunResult } from '../../types/game';
import type { PythonMissionLesson } from '../../types/pythonCurriculum';

interface LessonTeachingPanelProps {
  lesson: PythonMissionLesson;
  worldReactionText?: string;
  giftRewards?: string[];
  isAlreadyCleared: boolean;
  needsRevision: boolean;
  consecutiveWrong: number;
  lastResult: PythonRunResult | null;
  stdinText: string;
  onChangeStdinText: (next: string) => void;
  onLoadSolution: (solutionCode: string) => void;
  onJumpToCodeMobile?: () => void;
}

const DIFFICULTY_STYLES: Record<PythonMissionLesson['difficulty'], string> = {
  Beginner: 'border-[#3BB2A8]/40 bg-[#0D2120] text-[#7FE0D6]',
  Easy: 'border-[#68D391]/40 bg-[#0F2117] text-[#8CE6AC]',
  Intermediate: 'border-[#EA7338]/40 bg-[#24160E] text-[#F7B68E]',
  Advanced: 'border-[#E09B3E]/40 bg-[#241B0D] text-[#F6CE8E]',
  Expert: 'border-[#EF4444]/40 bg-[#271113] text-[#FCA5A5]',
};

export const LessonTeachingPanel = memo(function LessonTeachingPanel({
  lesson,
  worldReactionText,
  giftRewards,
  isAlreadyCleared,
  needsRevision,
  consecutiveWrong,
  lastResult,
  stdinText,
  onChangeStdinText,
  onLoadSolution,
  onJumpToCodeMobile,
}: LessonTeachingPanelProps) {
  // Task-first default so players immediately see what to code instead of a long textbook
  const [activeTab, setActiveTab] = useState<'practice' | 'learn'>('practice');
  const [showSimplerConcept, setShowSimplerConcept] = useState(false);
  const [showExtraExample, setShowExtraExample] = useState(false);
  const [hintIndex, setHintIndex] = useState(0);
  const [showStepByStep, setShowStepByStep] = useState(false);
  const [showErrorHelp, setShowErrorHelp] = useState(false);
  const [showSolution, setShowSolution] = useState(false);

  const hasRunErrorOrMismatch = Boolean(
    lastResult && (!lastResult.success || lastResult.validated === false),
  );
  const canUnlockSolution = hintIndex > 0 || consecutiveWrong >= 2 || isAlreadyCleared;

  const handleNextHint = () => {
    soundEngine.playUiClick();
    setHintIndex((prev) => Math.min(lesson.help.hints.length, prev + 1));
  };

  return (
    <div className="flex flex-col gap-3">
      {/* Compact Lesson / Mission Header */}
      <div className="rounded-xl border border-white/10 bg-[#111622] p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span
              className={`rounded-md border px-2 py-0.5 text-[11px] font-semibold ${
                DIFFICULTY_STYLES[lesson.difficulty]
              }`}
            >
              {lesson.difficulty}
            </span>
            {lesson.isRevision && (
              <span className="rounded-md border border-[#EA7338]/40 bg-[#24160E] px-2 py-0.5 text-[11px] font-medium text-[#F7B68E]">
                Revision
              </span>
            )}
          </div>
          <span className="font-mono-tech text-xs font-medium text-[#7FE0D6]">
            +{lesson.xpReward} XP
          </span>
        </div>

        <p className="mt-2 text-xs font-medium text-[#EA7338]">{lesson.topic}</p>

        {isAlreadyCleared && (
          <div className="mt-2.5 flex items-center gap-2 rounded-lg border border-[#3BB2A8]/35 bg-[#0D2120] px-3 py-1.5 text-xs text-[#8BE8DF]">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-[#3BB2A8]" aria-hidden="true" />
            <span>Override Completed</span>
          </div>
        )}

        {needsRevision && !isAlreadyCleared && (
          <div className="mt-2.5 flex items-center gap-2 rounded-lg border border-[#E09B3E]/40 bg-[#241B0D] px-3 py-1.5 text-xs text-[#F6CE8E]">
            <Wrench className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Retry Hint Ready — Use Hints or Example below</span>
          </div>
        )}
      </div>

      {/* Mode Switcher: Task & Hints vs Concept Lesson */}
      <div
        className="grid grid-cols-2 gap-1 rounded-xl border border-white/10 bg-[#0C1018] p-1"
        role="tablist"
        aria-label="Task and Lesson Tabs"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'practice'}
          onClick={() => {
            soundEngine.playUiClick();
            setActiveTab('practice');
          }}
          className={`min-h-[38px] inline-flex items-center justify-center gap-1.5 rounded-lg px-3 text-xs font-semibold transition-all ${
            activeTab === 'practice'
              ? 'bg-[#EA7338] text-[#090B0F] shadow-sm'
              : 'text-[#94A3B8] hover:text-[#F1F5F9]'
          }`}
        >
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          Task &amp; Hints
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'learn'}
          onClick={() => {
            soundEngine.playUiClick();
            setActiveTab('learn');
          }}
          className={`min-h-[38px] inline-flex items-center justify-center gap-1.5 rounded-lg px-3 text-xs font-semibold transition-all ${
            activeTab === 'learn'
              ? 'bg-[#EA7338] text-[#090B0F] shadow-sm'
              : 'text-[#94A3B8] hover:text-[#F1F5F9]'
          }`}
        >
          <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
          Learn Concept
        </button>
      </div>

      {activeTab === 'practice' ? (
        <div className="space-y-3">
          {/* Task Card */}
          <div className="rounded-xl border border-white/10 bg-[#111622] p-4 space-y-3">
            <div>
              <p className="text-xs font-semibold text-[#EA7338]">Field Override Task</p>
              <p className="mt-1.5 text-sm leading-relaxed text-[#E2E8F0]">{lesson.briefing}</p>
            </div>

            {/* Quick Syntax Cheat Sheet */}
            <div className="rounded-lg border border-white/8 bg-[#090D15] p-3">
              <p className="text-[11px] font-medium text-[#7FE0D6]">Quick Pattern</p>
              <pre className="mt-1 overflow-x-auto font-mono-tech text-xs leading-relaxed text-[#CBD5E1]">
                {lesson.teaching.syntax}
              </pre>
            </div>

            {/* World Reaction & Reward Preview */}
            {(worldReactionText || (giftRewards && giftRewards.length > 0)) && (
              <div className="rounded-lg border border-[#3BB2A8]/25 bg-[#0D1E1E] p-3">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-[#7FE0D6]">
                  <Gift className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>World Reaction &amp; Rewards</span>
                </div>
                {worldReactionText && (
                  <p className="mt-1.5 text-xs leading-relaxed text-[#D9F7F3]">
                    {worldReactionText}
                  </p>
                )}
                {giftRewards && giftRewards.length > 0 && (
                  <ul className="mt-1.5 space-y-1 text-xs text-[#C8EFEA]">
                    {giftRewards.map((gift, idx) => (
                      <li key={idx} className="flex items-center gap-2">
                        <span className="h-1 w-1 rounded-full bg-[#3BB2A8]" aria-hidden="true" />
                        <span>{gift}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}

            {/* Program Inputs for input() lessons */}
            {lesson.usesInput && (
              <div className="rounded-lg border border-[#3BB2A8]/25 bg-[#0A111A] p-3">
                <label htmlFor="tlp-stdin-box" className="block text-xs font-medium text-[#7FE0D6]">
                  Program Inputs (1 line per input() call)
                </label>
                <textarea
                  id="tlp-stdin-box"
                  rows={Math.max(2, lesson.defaultStdinLines?.length ?? 2)}
                  value={stdinText}
                  onChange={(e) => onChangeStdinText(e.target.value)}
                  placeholder="Type test inputs, one per line..."
                  className="mt-1.5 w-full rounded-lg border border-white/10 bg-[#070A10] p-2.5 font-mono-tech text-xs text-[#F1F5F9] focus:border-[#EA7338] focus:outline-none"
                />
              </div>
            )}
          </div>

          {/* Adaptive Repeat-Mistake Helper Callout */}
          {consecutiveWrong >= 2 && (
            <div className="rounded-xl border border-[#EA7338]/40 bg-[#1F150E] p-3.5 text-xs">
              <p className="font-semibold text-[#F7B68E]">Need a quick hand?</p>
              <p className="mt-1 leading-relaxed text-[#E7CFC0]">
                Try <strong className="text-white">Give Hint</strong> or{' '}
                <strong className="text-white">Step-by-Step</strong> below to see the exact format.
              </p>
            </div>
          )}

          {/* Clean Help Actions */}
          <div className="rounded-xl border border-white/10 bg-[#111622] p-3.5 space-y-2.5">
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={handleNextHint}
                className={`min-h-[38px] inline-flex items-center justify-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                  hintIndex > 0
                    ? 'border-[#EA7338]/60 bg-[#231710] text-white'
                    : 'border-white/10 bg-[#171E2E] text-[#CBD5E1] hover:border-[#EA7338]/60'
                }`}
              >
                <Lightbulb className="h-3.5 w-3.5 text-[#EA7338]" aria-hidden="true" />
                {hintIndex === 0
                  ? 'Give Hint'
                  : hintIndex < lesson.help.hints.length
                    ? `Next Hint (${hintIndex}/${lesson.help.hints.length})`
                    : `All Hints (${hintIndex})`}
              </button>

              <button
                type="button"
                onClick={() => {
                  soundEngine.playUiClick();
                  setShowExtraExample((v) => !v);
                }}
                className={`min-h-[38px] inline-flex items-center justify-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                  showExtraExample
                    ? 'border-[#EA7338]/60 bg-[#231710] text-white'
                    : 'border-white/10 bg-[#171E2E] text-[#CBD5E1] hover:border-[#EA7338]/60'
                }`}
              >
                <Code2 className="h-3.5 w-3.5 text-[#EA7338]" aria-hidden="true" />
                Example
              </button>

              <button
                type="button"
                onClick={() => {
                  soundEngine.playUiClick();
                  setShowStepByStep((v) => !v);
                }}
                className={`min-h-[38px] inline-flex items-center justify-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                  showStepByStep
                    ? 'border-[#3BB2A8]/60 bg-[#0E2020] text-white'
                    : 'border-white/10 bg-[#171E2E] text-[#CBD5E1] hover:border-[#3BB2A8]/60'
                }`}
              >
                <ListOrdered className="h-3.5 w-3.5 text-[#7FE0D6]" aria-hidden="true" />
                Step-by-Step
              </button>

              <button
                type="button"
                onClick={() => {
                  soundEngine.playUiClick();
                  setShowSimplerConcept((v) => !v);
                }}
                className={`min-h-[38px] inline-flex items-center justify-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                  showSimplerConcept
                    ? 'border-[#3BB2A8]/60 bg-[#0E2020] text-white'
                    : 'border-white/10 bg-[#171E2E] text-[#CBD5E1] hover:border-[#3BB2A8]/60'
                }`}
              >
                <HelpCircle className="h-3.5 w-3.5 text-[#7FE0D6]" aria-hidden="true" />
                Simple Idea
              </button>
            </div>

            {hasRunErrorOrMismatch && (
              <button
                type="button"
                onClick={() => {
                  soundEngine.playUiClick();
                  setShowErrorHelp((v) => !v);
                }}
                className="min-h-[38px] w-full inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#EF4444]/40 bg-[#241114] px-3 py-1.5 text-xs font-semibold text-[#FCA5A5] hover:border-[#EF4444]"
              >
                <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
                {showErrorHelp ? 'Hide Error Explanation' : 'Explain What Went Wrong'}
              </button>
            )}

            {/* Expandable Help Drawers */}
            {hintIndex > 0 && (
              <div className="rounded-lg border border-[#EA7338]/30 bg-[#1B130D] p-3 text-xs space-y-1">
                <p className="font-semibold text-[#F7B68E]">
                  Hint {hintIndex} of {lesson.help.hints.length}
                </p>
                {lesson.help.hints.slice(0, hintIndex).map((h, i) => (
                  <p key={i} className="leading-relaxed text-[#E7CFC0]">
                    • {h}
                  </p>
                ))}
              </div>
            )}

            {showExtraExample && (
              <div className="rounded-lg border border-white/10 bg-[#0A0E17] p-3 text-xs">
                <p className="font-semibold text-[#F7B68E]">Working Example</p>
                <pre className="mt-1.5 overflow-x-auto rounded-md bg-[#06090F] p-2.5 font-mono-tech text-[11px] text-[#E2E8F0]">
                  {lesson.help.extraExampleCode}
                </pre>
                <p className="mt-1.5 text-[11px] text-[#94A3B8]">{lesson.help.extraExampleNote}</p>
              </div>
            )}

            {showStepByStep && (
              <div className="rounded-lg border border-[#3BB2A8]/25 bg-[#0B1719] p-3 text-xs space-y-1">
                <p className="font-semibold text-[#7FE0D6]">Step-by-Step</p>
                {lesson.help.stepByStep.map((step, i) => (
                  <p key={i} className="leading-relaxed text-[#CBD5E1]">
                    {step}
                  </p>
                ))}
              </div>
            )}

            {showSimplerConcept && (
              <div className="rounded-lg border border-[#3BB2A8]/25 bg-[#0B1719] p-3 text-xs leading-relaxed text-[#CBD5E1]">
                <p className="font-semibold text-[#7FE0D6]">Plain Explanation</p>
                <p className="mt-1">{lesson.help.simplerExplanation}</p>
              </div>
            )}

            {showErrorHelp && lastResult && (
              <div className="rounded-lg border border-[#EF4444]/40 bg-[#221012] p-3 text-xs">
                <p className="font-semibold text-[#FCA5A5]">
                  {lastResult.errorType || 'Output Mismatch'}
                </p>
                <p className="mt-1 leading-relaxed text-[#F5D0D0]">
                  {!lastResult.success
                    ? lastResult.friendlyExplanation || lastResult.errorMessage
                    : lastResult.validationFeedback ||
                      'Your Python ran without crashing, but the output did not match the mission requirement.'}
                </p>
              </div>
            )}

            {canUnlockSolution && (
              <div className="border-t border-white/8 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playUiClick();
                    setShowSolution((v) => !v);
                  }}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#94A3B8] hover:text-[#EA7338]"
                >
                  <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                  {showSolution ? 'Hide Reference Solution' : 'Stuck? Show Reference Solution'}
                </button>

                {showSolution && (
                  <div className="mt-2 rounded-lg border border-white/10 bg-[#070A10] p-3">
                    <pre className="overflow-x-auto font-mono-tech text-[11px] text-[#9FE8DF]">
                      {lesson.help.solutionCode}
                    </pre>
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playUiClick();
                        onLoadSolution(lesson.help.solutionCode);
                        onJumpToCodeMobile?.();
                      }}
                      className="mt-2.5 inline-flex items-center gap-1.5 rounded-lg border border-[#3BB2A8]/50 bg-[#0D2322] px-3 py-1.5 text-xs font-medium text-[#7FE0D6] hover:bg-[#133230]"
                    >
                      <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
                      Load into Editor
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="space-y-3 rounded-xl border border-white/10 bg-[#111622] p-4 text-xs leading-relaxed">
          <div>
            <p className="font-semibold text-[#EA7338]">Concept</p>
            <p className="mt-1 text-[#E2E8F0]">{lesson.teaching.conceptIntro}</p>
          </div>

          <div className="border-t border-white/8 pt-3">
            <p className="font-semibold text-[#7FE0D6]">Why It Matters</p>
            <p className="mt-1 text-[#CBD5E1]">{lesson.teaching.whyItMatters}</p>
          </div>

          <div className="border-t border-white/8 pt-3">
            <p className="font-semibold text-[#EA7338]">How It Works</p>
            <p className="mt-1 text-[#E2E8F0]">{lesson.teaching.simpleExplanation}</p>
          </div>

          <div className="border-t border-white/8 pt-3">
            <p className="font-semibold text-[#94A3B8]">Working Example</p>
            <pre className="mt-1.5 overflow-x-auto rounded-lg border border-white/8 bg-[#080C13] p-3 font-mono-tech text-[11px] text-[#E2E8F0]">
              {lesson.teaching.exampleCode}
            </pre>

            <ul className="mt-2.5 space-y-1.5">
              {lesson.teaching.lineByLine.map((item, idx) => (
                <li key={idx} className="rounded-lg bg-[#0B1019] px-3 py-2">
                  <code className="block font-mono-tech text-[11px] text-[#F7B68E]">
                    {item.line}
                  </code>
                  <span className="mt-0.5 block text-[11px] text-[#CBD5E1]">
                    {item.explanation}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="border-t border-white/8 pt-3">
            <p className="font-semibold text-[#7FE0D6]">Real-World Use</p>
            <p className="mt-1 text-[#CBD5E1]">{lesson.teaching.realWorldUse}</p>
          </div>

          <button
            type="button"
            onClick={() => {
              soundEngine.playUiClick();
              setActiveTab('practice');
              onJumpToCodeMobile?.();
            }}
            className="min-h-[42px] w-full rounded-lg bg-[#EA7338] px-4 py-2 text-xs font-bold text-[#090B0F] transition-colors hover:bg-[#F28852]"
          >
            Go to Task &amp; Editor →
          </button>
        </div>
      )}
    </div>
  );
});
