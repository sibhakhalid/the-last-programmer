import { SECTOR01_BONUS_SUPPLIES, STORY_CHAPTERS } from '../../config/storyChapters';

interface MiniMapProps {
  playerX: number;
  playerZ: number;
  playerYaw: number;
  currentChapterId: number;
  completedChapters: number[];
  collectedClueIds: string[];
  collectedBonusIds: string[];
  sizePx?: number;
}

const WORLD_EXTENT = 44; // Maps [-44, +44] to [0, 100]

function toMapPct(val: number): number {
  return ((val + WORLD_EXTENT) / (WORLD_EXTENT * 2)) * 100;
}

export function MiniMap({
  playerX,
  playerZ,
  playerYaw,
  currentChapterId,
  completedChapters,
  collectedClueIds,
  collectedBonusIds,
  sizePx = 112,
}: MiniMapProps) {
  const px = toMapPct(playerX);
  const pz = toMapPct(playerZ);
  const headingDeg = 180 - (playerYaw * 180) / Math.PI;

  const activeChapter = STORY_CHAPTERS.find((c) => c.id === currentChapterId) ?? STORY_CHAPTERS[0];
  const securityGateUnlocked = completedChapters.includes(3);
  const conduitBridgeUnlocked = completedChapters.includes(4);
  const gateY = toMapPct(-14.5);
  const conduitY = toMapPct(-29.0);

  return (
    <div
      style={{ width: sizePx, height: sizePx }}
      className="relative shrink-0 border border-[#2C3340] bg-[#080A0F]/92 p-1"
      aria-label="Sector 01 Mini-Map"
    >
      <svg viewBox="0 0 100 100" className="h-full w-full">
        {/* Sector ground */}
        <rect x="0" y="0" width="100" height="100" fill="#0B0E14" />

        {/* Arterial Cross Roads */}
        <rect x="44" y="0" width="12" height="100" fill="#181D26" />
        <rect x="0" y="44.5" width="100" height="11" fill="#181D26" />

        {/* Power Station Concrete Pad */}
        <rect x="15" y="50" width="15" height="13" fill="#232934" />

        {/* Key Damaged Tower Footprints */}
        <rect
          x="25"
          y="26"
          width="13"
          height="12"
          fill="#161A22"
          stroke="#262D3A"
          strokeWidth="0.8"
        />
        <rect
          x="62"
          y="26"
          width="14"
          height="13"
          fill="#161A22"
          stroke="#262D3A"
          strokeWidth="0.8"
        />
        <rect
          x="28"
          y="65"
          width="12"
          height="11"
          fill="#161A22"
          stroke="#262D3A"
          strokeWidth="0.8"
        />
        <rect
          x="60"
          y="63"
          width="13"
          height="12"
          fill="#161A22"
          stroke="#262D3A"
          strokeWidth="0.8"
        />

        {/* Northern Security Gate line at z = -14.5 */}
        <line
          x1="38"
          y1={gateY}
          x2="62"
          y2={gateY}
          stroke={securityGateUnlocked ? '#3BB2A8' : '#EA7338'}
          strokeWidth="1.6"
          strokeDasharray={securityGateUnlocked ? '2 2' : undefined}
        />

        {/* Northwest Conduit Laser Fence at z = -29.0 */}
        <line
          x1="28"
          y1={conduitY}
          x2="34"
          y2={conduitY}
          stroke={conduitBridgeUnlocked ? '#3BB2A8' : '#EF4444'}
          strokeWidth="1.5"
          strokeDasharray={conduitBridgeUnlocked ? '1.5 1.5' : undefined}
        />

        {/* Bonus Energy Cells */}
        {SECTOR01_BONUS_SUPPLIES.map((s) => {
          if (collectedBonusIds.includes(s.id)) return null;
          if (s.requiredChapterCompleted && !completedChapters.includes(s.requiredChapterCompleted)) {
            return null;
          }
          return (
            <circle
              key={s.id}
              cx={toMapPct(s.position[0])}
              cy={toMapPct(s.position[2])}
              r="1.7"
              fill="#9CA5B4"
            />
          );
        })}

        {/* Completed Chapter Terminals */}
        {STORY_CHAPTERS.filter((c) => completedChapters.includes(c.id)).map((c) => (
          <circle
            key={`done-${c.id}`}
            cx={toMapPct(c.terminal.position[0])}
            cy={toMapPct(c.terminal.position[2])}
            r="2.1"
            fill="#3BB2A8"
          />
        ))}

        {/* Active Chapter Clue Marker */}
        {!collectedClueIds.includes(activeChapter.clue.id) && (
          <circle
            cx={toMapPct(activeChapter.clue.position[0])}
            cy={toMapPct(activeChapter.clue.position[2])}
            r="2.1"
            fill="#5ED4CA"
          />
        )}

        {/* Active Chapter Terminal Beacon */}
        {!completedChapters.includes(activeChapter.id) && (
          <g
            transform={`translate(${toMapPct(activeChapter.terminal.position[0])}, ${toMapPct(activeChapter.terminal.position[2])})`}
          >
            <polygon
              points="0,-4.4 4.4,0 0,4.4 -4.4,0"
              fill="#EA7338"
              stroke="#07080A"
              strokeWidth="0.8"
            />
          </g>
        )}

        {/* Survivor Marker + Heading Cone */}
        <g transform={`translate(${px}, ${pz}) rotate(${headingDeg})`}>
          <polygon
            points="0,-6 -3.8,4 0,2 3.8,4"
            fill="#F4F6F9"
            stroke="#07080A"
            strokeWidth="0.8"
          />
        </g>

        <rect x="1" y="1" width="98" height="98" fill="none" stroke="#2D3542" strokeWidth="1" />
      </svg>

      <span className="pointer-events-none absolute bottom-1 right-1.5 font-mono-tech text-[9px] text-[#7E8796]">
        N
      </span>
    </div>
  );
}
