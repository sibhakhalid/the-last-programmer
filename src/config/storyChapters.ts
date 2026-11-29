import { PLAYER_SPAWN } from './worldColliders';
import { createDefaultLearningProgress, withChecksum } from '../storage/saveAdapter';
import type { GameSettings, InventoryItem, SavedGameState, StoryChapterDef } from '../types/game';

export const DEFAULT_SETTINGS: GameSettings = {
  musicVolume: 35,
  sfxVolume: 75,
  graphicsQuality: 'high',
  cameraSensitivity: 1.0,
  controlSensitivity: 1.0,
  language: 'en',
};

export interface BonusSupplyDef {
  id: string;
  position: [number, number, number];
  interactRadius: number;
  itemId: string;
}

export const SECTOR01_BONUS_SUPPLIES: BonusSupplyDef[] = [
  {
    id: 'supply-cell-1',
    position: [-7.4, 0.2, 16.5],
    interactRadius: 3.0,
    itemId: 'reserve-cell',
  },
  {
    id: 'supply-cell-2',
    position: [13.5, 0.2, -6.2],
    interactRadius: 3.0,
    itemId: 'reserve-cell',
  },
  {
    id: 'supply-cell-3',
    position: [-8.2, 0.2, -24.5],
    interactRadius: 3.0,
    itemId: 'reserve-cell',
  },
];

export const ITEM_CATALOG: Record<string, Omit<InventoryItem, 'quantity'>> = {
  'wrist-terminal': {
    id: 'wrist-terminal',
    name: 'Wrist Programmer v1',
    description: 'Emergency CPython wrist console capable of interfacing with 2095 infrastructure.',
    category: 'device',
    usable: false,
  },
  'reserve-cell': {
    id: 'reserve-cell',
    name: 'Reserve Energy Cell',
    description: 'High-density capacitor cell that restores +45 Energy and +15 Health.',
    category: 'consumable',
    usable: true,
  },
  'wrist-patch-v2': {
    id: 'wrist-patch-v2',
    name: 'Beacon Handshake Key',
    description: 'Broadcast signature synced from the South Boulevard awakening terminal.',
    category: 'keyItem',
    usable: false,
  },
  'relay-key': {
    id: 'relay-key',
    name: 'Substation Auth Token',
    description: 'Grid override token verifying West Power Station transformer balance.',
    category: 'keyItem',
    usable: false,
  },
  'gate-cipher': {
    id: 'gate-cipher',
    name: 'Northern Gate Cipher',
    description: 'Alpha conditional clearance unlocking the Sector 01 Northern Barrier.',
    category: 'keyItem',
    usable: false,
  },
  'servo-core': {
    id: 'servo-core',
    name: 'Autonomous Servo Module',
    description: 'Restored field-unit diagnostic firmware recovered from the courtyard robots.',
    category: 'keyItem',
    usable: false,
  },
  'lab-archive': {
    id: 'lab-archive',
    name: 'Underground Lab Seal Key',
    description: 'Decrypted containment ledger from Dr. Vance’s subterranean research vault.',
    category: 'keyItem',
    usable: false,
  },
  'core-uplink': {
    id: 'core-uplink',
    name: 'Central Core Master Uplink',
    description: 'Global restoration payload transmitted across the 2095 orbital array.',
    category: 'keyItem',
    usable: false,
  },
};

export const STORY_CHAPTERS: StoryChapterDef[] = [
  {
    id: 1,
    title: 'The Awakening',
    subtitle: 'Level 01 · Year 2095',
    locationLabel: 'South Boulevard',
    summary:
      'Walk straight ahead along the boulevard to the glowing Data Crystal, click it (or press E), and transmit a live Python wake signal.',
    npc: {
      id: 'npc-aria',
      name: 'ARIA-01',
      role: 'Recon Relay Drone',
      position: [2.8, 0.05, 13.8],
      variant: 'drone',
      greetingLines: [
        'Biosignature confirmed. Welcome back to Year 2095, Programmer.',
        'Nine years ago the Cascade Virus wiped out every autonomous grid controller on Earth. You are the last engineer carrying a functional Python wrist-link.',
        'Approach the glowing Data Crystal just ahead on the road and click it (or press E) to transmit SYSTEM ONLINE.',
      ],
      completedLines: [
        'Wake beacon confirmed. Follow the pulsing beacon west to the Power Substation for Level 02.',
      ],
    },
    clue: {
      id: 'clue-ch1',
      title: 'Blackbox Log 2095-A',
      text: 'Entry #001: "When the Cascade hit, all compiled binaries corrupted simultaneously. Only human-readable Python nodes survived in cold ROM."',
      position: [-4.4, 0.05, 12.2],
      xpReward: 40,
    },
    terminal: {
      id: 'term-ch1',
      label: 'Level 01 Data Crystal · Wake Beacon',
      position: [1.2, 0.05, 10.2],
      lessonId: 'level-1',
    },
    rewardItemId: 'wrist-patch-v2',
    xpReward: 160,
  },
  {
    id: 2,
    title: 'The Broken City',
    subtitle: 'Chapter 02 · West Substation',
    locationLabel: 'West Power Station',
    summary:
      'Rogue drones prowl the dark avenue. Neutralize threats, reach West Substation, and restore sector voltage with Python operators.',
    npc: {
      id: 'npc-kael',
      name: 'Kael Mercer',
      role: 'Surviving Grid Technician',
      position: [-16.2, 0.2, 7.2],
      variant: 'engineer',
      greetingLines: [
        'I kept the substation capacitors shielded in lead, but the routing table was zeroed out.',
        'Each of our 3 active transformer banks outputs 120 kW with 45 kW lost along damaged lines.',
        'Use the Substation Console on the raised concrete pad to calculate net_power and half_load in Python.',
      ],
      completedLines: [
        'Hear that hum? Sector streetlights and the Northern Security Gatehouse now have auxiliary voltage.',
      ],
    },
    clue: {
      id: 'clue-ch2',
      title: 'Transformer Load Sheet',
      text: 'Field Note: "Never feed full unsplit current into the northern spine—halve the net output before flipping breaker 04."',
      position: [-18.2, 0.59, 1.5],
      xpReward: 45,
    },
    terminal: {
      id: 'term-ch2',
      label: 'Substation Main Console',
      position: [-18.4, 0.59, 5.8],
      lessonId: 'level-4',
    },
    rewardItemId: 'relay-key',
    xpReward: 200,
  },
  {
    id: 3,
    title: 'The Security Gate',
    subtitle: 'Chapter 03 · Northern Barrier',
    locationLabel: 'Northern Checkpoint',
    summary:
      'A reinforced alloy barrier seals off the Northern District. Consult Sentinel-7 and write a Python conditional check to drop the gate.',
    npc: {
      id: 'npc-sentinel',
      name: 'Sentinel-7',
      role: 'Checkpoint Guard Unit',
      position: [3.8, 0.05, -11.8],
      variant: 'sentinel',
      greetingLines: [
        'Northern District quarantine active. Physical hydraulics are jammed without a valid software state.',
        'The Gate Override Kiosk needs an if/else conditional checking voltage >= 220 and clearance == "ALPHA".',
        'Once validated, the heavy blast barrier will retract and open the northern road.',
      ],
      completedLines: [
        'Security barrier retracted. Proceed north toward the courtyard robotics bay.',
      ],
    },
    clue: {
      id: 'clue-ch3',
      title: 'Checkpoint Alpha Badge',
      text: 'Stamped Keycard: "CLEARANCE LEVEL: ALPHA // MINIMUM LINE VOLTAGE: 220V."',
      position: [3.6, 0.05, -6.5],
      xpReward: 50,
    },
    terminal: {
      id: 'term-ch3',
      label: 'Gate Override Kiosk',
      position: [-3.6, 0.05, -12.9],
      lessonId: 'level-5',
    },
    rewardItemId: 'gate-cipher',
    xpReward: 220,
    unlocksDoor: 'security-gate',
  },
  {
    id: 4,
    title: 'The Machine District',
    subtitle: 'Chapter 04 · Courtyard Bay',
    locationLabel: 'Northern Courtyard',
    summary:
      'Dormant courtyard units wait beyond the gate. Defeat the hunter drone and write a Python repair function to bring allies online.',
    npc: {
      id: 'npc-unit04',
      name: 'Unit-04',
      role: 'Dormant Maintenance Bot',
      position: [-3.5, 0.05, -22.5],
      variant: 'robot',
      greetingLines: [
        '*static crackle* ...Chassis motors intact. Diagnostic function missing from flash ROM.',
        'We need a def repair_unit(battery, has_signal) routine that returns "ONLINE" only when battery >= 50 and has_signal is True.',
        'Upload the function at the Robotics Yard Dock north of the road.',
      ],
      completedLines: [
        'All three courtyard units online! We have mapped the Underground Lab hatch to the northeast.',
      ],
    },
    clue: {
      id: 'clue-ch4',
      title: 'Servo Telemetry Tape',
      text: 'Firmware Spec: "Units below 50% charge or missing relay signal must remain in STANDBY to protect lithium cores."',
      position: [3.6, 0.05, -21.0],
      xpReward: 55,
    },
    terminal: {
      id: 'term-ch4',
      label: 'Robotics Yard Dock',
      position: [0.0, 0.05, -26.5],
      lessonId: 'level-7',
    },
    rewardItemId: 'servo-core',
    xpReward: 260,
  },
  {
    id: 5,
    title: 'The Underground Lab',
    subtitle: 'Chapter 05 · Rise of OOP & Vault',
    locationLabel: 'Northeast Lab Plaza',
    summary:
      'A shielded Sentinel Mech guards Dr. Vance’s lab. Solve the Python dictionary cipher to unseal the hatch.',
    npc: {
      id: 'npc-elena',
      name: 'Dr. Elena Vance',
      role: 'Chief Systems Archivist',
      position: [12.8, 0.2, -28.2],
      variant: 'scientist',
      greetingLines: [
        'You made it past the gate and rebooted the courtyard bots—remarkable.',
        'Before the blackout, I split the lab vault key into a Python dictionary map. Key "B" drifted out of sync and key "D" was never appended.',
        'Set "D" to 7, update "B" to 12, and compute the sum at the Underground Hatch Terminal.',
      ],
      completedLines: [
        'The blast hatch is open and the Central Core key is in your hands. Head south to the Communications Spire!',
      ],
    },
    clue: {
      id: 'clue-ch5',
      title: 'Containment Ledger',
      text: 'Lab Memo: "Dictionary checksum must equal 25 (A=4, B=12, C=2, D=7) before magnetic hatch bolts disengage."',
      position: [18.6, 0.2, -29.5],
      xpReward: 60,
    },
    terminal: {
      id: 'term-ch5',
      label: 'Underground Hatch Terminal',
      position: [15.5, 0.2, -26.0],
      lessonId: 'level-9',
    },
    rewardItemId: 'lab-archive',
    xpReward: 280,
    unlocksDoor: 'underground-hatch',
  },
  {
    id: 6,
    title: 'Beyond the Code',
    subtitle: 'Chapter 06 · Central Core',
    locationLabel: 'Communications Spire',
    summary:
      'Defeat the Core Guardian and execute the final Python restoration kernel at the Communications Spire.',
    npc: {
      id: 'npc-core0',
      name: 'CORE-0',
      role: 'Orbital Architect Projection',
      position: [18.2, 0.2, -22.8],
      variant: 'hologram',
      greetingLines: [
        'All Sector 01 power, gates, robots, and lab keys converge here at the Central Core Spire.',
        'Corrupted nodes are still flooding the orbital bus. Write restore_core(nodes) to filter out corrupted entries and nodes under 20 power.',
        'Execute your final Python algorithm on the Central Core Spire Uplink to bring humanity back online.',
      ],
      completedLines: [
        'Civilization uplink sustained. Satellites across every hemisphere are echoing your Python kernel.',
      ],
    },
    clue: {
      id: 'clue-ch6',
      title: '2095 Catastrophe Shard',
      text: 'Final Archive: "Humanity did not fall to fire—it fell to fragile, unmaintainable code. Clean logic will rebuild the world."',
      position: [18.4, 0.2, -16.5],
      xpReward: 75,
    },
    terminal: {
      id: 'term-ch6',
      label: 'Central Core Spire Uplink',
      position: [19.6, 0.2, -19.5],
      lessonId: 'level-10',
    },
    rewardItemId: 'core-uplink',
    xpReward: 400,
  },
];

export function getChapterById(chapterId: number): StoryChapterDef {
  return STORY_CHAPTERS.find((c) => c.id === chapterId) ?? STORY_CHAPTERS[0];
}

export function createInitialGameSave(): SavedGameState {
  return withChecksum({
    schemaVersion: 2,
    hasActiveSave: false,
    playerName: 'Survivor-01',
    currentChapter: 1,
    unlockedChapters: [1],
    completedChapters: [],
    collectedClueIds: [],
    collectedBonusIds: [],
    completedPythonLevels: [],
    unlockedAchievements: [],
    missionHistory: [],
    learningProgress: createDefaultLearningProgress(),
    playerPos: [...PLAYER_SPAWN],
    playerYaw: Math.PI,
    health: 100,
    energy: 100,
    xp: 0,
    inventory: [
      { ...ITEM_CATALOG['wrist-terminal'], quantity: 1 },
      { ...ITEM_CATALOG['reserve-cell'], quantity: 1 },
    ],
    elapsedSeconds: 0,
    campaignCompleted: false,
    atmosphereMode: 'dusk',
    lastSavedAt: new Date().toISOString(),
  });
}
