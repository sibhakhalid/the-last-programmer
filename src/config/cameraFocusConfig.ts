import { getChapterById } from './storyChapters';

export type CameraFocusPhase = 'intro' | 'reaction';

export interface CameraFocusState {
  seq: number;
  phase: CameraFocusPhase;
  chapterId: number;
  label: string;
  subtitle: string;
  focusPos: [number, number, number];
  cameraPos: [number, number, number];
  fov: number;
}

export interface WorldImpactSignal {
  seq: number;
  chapterId: number;
  position: [number, number, number];
}

interface ChapterCameraFraming {
  label: string;
  focusPos: [number, number, number];
  cameraPos: [number, number, number];
  impactPos: [number, number, number];
  introFov: number;
  reactionFov: number;
}

const CHAPTER_CAMERA_FRAMINGS: Record<number, ChapterCameraFraming> = {
  1: {
    label: 'SOS Relay Beacon',
    focusPos: [1.2, 1.9, 10.2],
    cameraPos: [4.8, 3.5, 15.6],
    impactPos: [1.2, 0.15, 10.2],
    introFov: 44,
    reactionFov: 46,
  },
  2: {
    label: 'West Power Substation Tower',
    focusPos: [-18.4, 2.7, 5.8],
    cameraPos: [-13.4, 4.7, 11.2],
    impactPos: [-18.4, 0.65, 5.8],
    introFov: 45,
    reactionFov: 47,
  },
  3: {
    label: 'Northern Security Blast Gate',
    focusPos: [-0.8, 2.0, -14.5],
    cameraPos: [2.8, 4.1, -6.8],
    impactPos: [0.0, 0.2, -14.5],
    introFov: 46,
    reactionFov: 48,
  },
  4: {
    label: 'Northwest Laser Gate & Catwalk',
    focusPos: [-16.2, 1.5, -28.8],
    cameraPos: [-12.2, 4.1, -22.2],
    impactPos: [-16.7, 0.25, -29.0],
    introFov: 44,
    reactionFov: 46,
  },
  5: {
    label: 'Courtyard Robotics Bay',
    focusPos: [-0.8, 1.2, -24.2],
    cameraPos: [3.6, 4.2, -17.6],
    impactPos: [-0.6, 0.2, -23.8],
    introFov: 46,
    reactionFov: 48,
  },
  6: {
    label: 'North Overpass Radar Watchtower',
    focusPos: [0.0, 4.5, -36.5],
    cameraPos: [4.5, 5.8, -27.8],
    impactPos: [0.0, 0.2, -36.5],
    introFov: 48,
    reactionFov: 50,
  },
  7: {
    label: 'Vault Shield Pylon & Lab Hatch',
    focusPos: [15.5, 1.1, -27.2],
    cameraPos: [11.6, 4.4, -21.4],
    impactPos: [15.5, 0.3, -27.2],
    introFov: 45,
    reactionFov: 47,
  },
  8: {
    label: 'East Boulevard Steam Relay',
    focusPos: [27.5, 1.3, 0.6],
    cameraPos: [21.5, 4.1, -4.5],
    impactPos: [27.5, 0.25, 1.2],
    introFov: 45,
    reactionFov: 47,
  },
  9: {
    label: 'Southeast OOP Defense Bastion',
    focusPos: [15.5, 2.1, 27.5],
    cameraPos: [11.2, 4.6, 32.8],
    impactPos: [15.5, 0.3, 27.5],
    introFov: 45,
    reactionFov: 47,
  },
  10: {
    label: '22m Central Core Spire',
    focusPos: [29.0, 7.6, -17.0],
    cameraPos: [23.2, 6.2, -5.8],
    impactPos: [29.0, 0.4, -17.5],
    introFov: 49,
    reactionFov: 52,
  },
};

export function getChapterImpactPosition(chapterId: number): [number, number, number] {
  const framing = CHAPTER_CAMERA_FRAMINGS[chapterId];
  if (framing) return framing.impactPos;
  const ch = getChapterById(chapterId);
  return ch.terminal.position;
}

export function buildChapterCameraFocus(
  chapterId: number,
  phase: CameraFocusPhase,
  seq: number,
): CameraFocusState {
  const ch = getChapterById(chapterId);
  const framing = CHAPTER_CAMERA_FRAMINGS[chapterId];
  const chCode = String(ch.id).padStart(2, '0');

  if (framing) {
    return {
      seq,
      phase,
      chapterId: ch.id,
      label:
        phase === 'intro'
          ? `Targeting Zone ${chCode} · ${framing.label}`
          : `Override Active · ${framing.label}`,
      subtitle: phase === 'intro' ? ch.terminal.label : ch.worldReactionText,
      focusPos: framing.focusPos,
      cameraPos: framing.cameraPos,
      fov: phase === 'intro' ? framing.introFov : framing.reactionFov,
    };
  }

  const [tx, ty, tz] = ch.terminal.position;
  return {
    seq,
    phase,
    chapterId: ch.id,
    label:
      phase === 'intro'
        ? `Targeting Zone ${chCode} · ${ch.terminal.label}`
        : `Override Active · ${ch.terminal.label}`,
    subtitle: phase === 'intro' ? ch.terminal.label : ch.worldReactionText,
    focusPos: [tx, ty + 1.5, tz],
    cameraPos: [tx + 3.8, ty + 4.0, tz + 5.2],
    fov: 45,
  };
}
