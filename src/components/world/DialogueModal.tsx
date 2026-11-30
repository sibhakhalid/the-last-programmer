import { useState } from 'react';
import { ChevronRight, MessageSquare, Terminal, X } from 'lucide-react';
import { soundEngine } from '../../audio/soundEngine';

export interface ActiveDialogueState {
  speakerName: string;
  speakerRole: string;
  lines: string[];
  chapterNumber: number;
  terminalLessonId?: string;
  terminalLabel?: string;
}

interface DialogueModalProps {
  dialogue: ActiveDialogueState | null;
  onLaunchTerminal?: (lessonId: string, label: string) => void;
  onClose: () => void;
}

export function DialogueModal({ dialogue, onLaunchTerminal, onClose }: DialogueModalProps) {
  const [lineIndex, setLineIndex] = useState(0);

  if (!dialogue) return null;

  const isLastLine = lineIndex >= dialogue.lines.length - 1;
  const currentLine = dialogue.lines[lineIndex] ?? '';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="npc-dialogue-speaker"
      data-hud-control="true"
      className="fixed inset-x-0 bottom-0 z-40 flex justify-center p-3 sm:p-6 pointer-events-auto"
    >
      <div className="w-full max-w-2xl border border-[#D95D24] bg-[#0B0D12]/96 p-4 sm:p-5 shadow-2xl">
        <div className="flex items-start justify-between gap-3 border-b border-[#1E2430] pb-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center border border-[#2A313E] bg-[#141821]">
              <MessageSquare className="h-4 w-4 text-[#EA7338]" aria-hidden="true" />
            </div>
            <div>
              <p className="font-mono-tech text-[10px] tracking-[0.14em] text-[#EA7338] uppercase">
                Chapter {String(dialogue.chapterNumber).padStart(2, '0')} · Comms Link
              </p>
              <h2
                id="npc-dialogue-speaker"
                className="font-display text-base font-bold text-[#F4F6F9]"
              >
                {dialogue.speakerName}{' '}
                <span className="text-xs font-normal text-[#8E98A8]">· {dialogue.speakerRole}</span>
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              soundEngine.playUiClick();
              onClose();
            }}
            aria-label="Close dialogue"
            className="min-h-[38px] min-w-[38px] flex items-center justify-center border border-[#282E38] bg-[#13171E] text-[#9CA5B4] hover:border-[#EA7338] hover:text-white"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <p className="mt-3.5 min-h-[56px] text-sm leading-relaxed text-[#DCE2EC]">{currentLine}</p>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#1C212B] pt-3">
          <span className="font-mono-tech text-[11px] text-[#7E8796]">
            {lineIndex + 1} / {dialogue.lines.length}
          </span>

          <div className="flex items-center gap-2">
            {isLastLine && dialogue.terminalLessonId && onLaunchTerminal && (
              <button
                type="button"
                onClick={() => {
                  soundEngine.playUiClick();
                  onLaunchTerminal(
                    dialogue.terminalLessonId!,
                    dialogue.terminalLabel || 'Mission Terminal',
                  );
                }}
                className="min-h-[42px] inline-flex items-center gap-1.5 border border-[#3BB2A8] bg-[#0E1E1D] px-3.5 py-2 text-xs font-semibold text-[#7FE0D6] hover:bg-[#142D2B]"
              >
                <Terminal className="h-3.5 w-3.5" aria-hidden="true" />
                Open Terminal
              </button>
            )}

            {!isLastLine ? (
              <button
                type="button"
                onClick={() => {
                  soundEngine.playUiClick();
                  setLineIndex((n) => n + 1);
                }}
                className="min-h-[42px] inline-flex items-center gap-1 bg-[#D95D24] px-4 py-2 text-xs font-bold text-[#07080A] hover:bg-[#EA7338]"
              >
                Next
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  soundEngine.playUiClick();
                  onClose();
                }}
                className="min-h-[42px] bg-[#D95D24] px-4 py-2 text-xs font-bold text-[#07080A] hover:bg-[#EA7338]"
              >
                Understood
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
