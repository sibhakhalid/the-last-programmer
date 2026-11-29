import { useEffect, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { GAME_IDENTITY } from '../../config/brandTokens';
import { GameLogoLockup } from '../brand/BrandLogoMark';

interface LoadingScreenProps {
  onComplete: () => void;
}

const LOADING_PHASES = [
  { threshold: 0, label: 'Loading survivor rig and textures' },
  { threshold: 30, label: 'Preparing Sector 01 city geometry' },
  { threshold: 65, label: 'Calibrating atmospheric lighting' },
  { threshold: 92, label: 'Ready' },
];

export function LoadingScreen({ onComplete }: LoadingScreenProps) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const start = performance.now();
    const durationMs = 1500;
    let rafId = 0;
    let completed = false;

    const step = (now: number) => {
      const elapsed = now - start;
      const ratio = Math.min(elapsed / durationMs, 1);
      const eased = 1 - Math.pow(1 - ratio, 3);
      const pct = Math.round(eased * 100);
      setProgress(pct);

      if (ratio < 1) {
        rafId = window.requestAnimationFrame(step);
      } else if (!completed) {
        completed = true;
        window.setTimeout(onComplete, 200);
      }
    };

    rafId = window.requestAnimationFrame(step);
    return () => {
      window.cancelAnimationFrame(rafId);
    };
  }, [onComplete]);

  const currentPhase =
    [...LOADING_PHASES].reverse().find((phase) => progress >= phase.threshold)?.label ??
    LOADING_PHASES[0].label;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Loading THE LAST PROGRAMMER"
      className="fixed inset-0 z-30 flex flex-col justify-between bg-[#07080A]/80 px-6 py-8 sm:px-10 sm:py-10"
    >
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between">
        <span className="font-mono-tech text-xs tracking-[0.18em] text-[#9CA5B4]">
          {GAME_IDENTITY.genre}
        </span>
        <button
          type="button"
          onClick={onComplete}
          className="inline-flex items-center gap-2 border border-[#282E38] bg-[#101318] px-4 py-2 text-xs font-medium text-[#DCE2EC] transition-colors hover:border-[#D95D24] hover:text-white whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#EA7338]"
        >
          Skip Intro
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>

      <div className="mx-auto flex w-full max-w-3xl flex-col items-center">
        <GameLogoLockup compact centered />
      </div>

      <div className="mx-auto w-full max-w-xl border border-[#282E38] bg-[#0B0D10]/95 p-5">
        <div className="mb-3 flex items-center justify-between gap-4">
          <span className="text-xs font-medium text-[#9CA5B4]">{currentPhase}</span>
          <span className="font-mono-tech text-xs font-medium text-[#DCE2EC]">{progress}%</span>
        </div>

        <div
          role="progressbar"
          aria-valuenow={progress}
          aria-valuemin={0}
          aria-valuemax={100}
          className="h-1.5 w-full overflow-hidden bg-[#181C23]"
        >
          <div
            className="h-full bg-[#D95D24] transition-[transform] duration-100 ease-out origin-left"
            style={{ transform: `scaleX(${progress / 100})` }}
          />
        </div>
      </div>
    </div>
  );
}
