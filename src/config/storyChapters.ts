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
  requiredChapterCompleted?: number;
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
  {
    id: 'supply-cell-4',
    position: [24.0, 0.2, 8.0],
    interactRadius: 3.0,
    itemId: 'reserve-cell',
  },
  {
    id: 'supply-nw-hidden',
    position: [-16.8, 0.2, -31.8],
    interactRadius: 3.0,
    itemId: 'reserve-cell',
    requiredChapterCompleted: 4,
  },
  {
    id: 'supply-lab-vault',
    position: [15.5, 0.2, -28.0],
    interactRadius: 3.0,
    itemId: 'reserve-cell',
    requiredChapterCompleted: 7,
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
    name: 'SOS Relay Handshake Key',
    description: 'Boot token linking the Pulse Carbine to Sector 01 emergency beacons.',
    category: 'keyItem',
    usable: false,
  },
  'relay-key': {
    id: 'relay-key',
    name: 'Substation Auth Token',
    description: 'Grid override token restoring power and streetlights along West Avenue.',
    category: 'keyItem',
    usable: false,
  },
  'gate-cipher': {
    id: 'gate-cipher',
    name: 'Northern Gate Cipher',
    description: 'Conditional authorization chip that opened the Sector 01 Northern Blast Gate.',
    category: 'keyItem',
    usable: false,
  },
  'loop-stabilizer': {
    id: 'loop-stabilizer',
    name: 'Conduit Bridge Bypass Key',
    description: 'Loop-harmonic key that dropped the Northwest Laser Fence into the hidden vault.',
    category: 'keyItem',
    usable: false,
  },
  'collection-chip': {
    id: 'collection-chip',
    name: 'Robotics Bay Matrix',
    description: 'List-slicing firmware key that brought the 3 fallen Courtyard Bots back online.',
    category: 'keyItem',
    usable: false,
  },
  'servo-core': {
    id: 'servo-core',
    name: 'Overpass Radar Module',
    description: 'Reusable Python function module winching the North Overpass Watchtower upright.',
    category: 'keyItem',
    usable: false,
  },
  'lab-archive': {
    id: 'lab-archive',
    name: 'Underground Lab Seal Key',
    description: 'Decrypted dictionary ledger that shattered the Sentinel shield & opened the vault hatch.',
    category: 'keyItem',
    usable: false,
  },
  'resilience-core': {
    id: 'resilience-core',
    name: 'East Thermal Dampener',
    description: 'Exception-guarded valve controller cooling East Boulevard’s rupturing steam vents.',
    category: 'keyItem',
    usable: false,
  },
  'oop-blueprint': {
    id: 'oop-blueprint',
    name: 'OOP Turret Kernel',
    description: 'Object-Oriented Turret class blueprint powering Southeast Defense Bastion.',
    category: 'keyItem',
    usable: false,
  },
  'core-uplink': {
    id: 'core-uplink',
    name: 'Central Core Master Uplink',
    description: 'Civilization orbital uplink key restoring Sector 01 across Year 2095.',
    category: 'keyItem',
    usable: false,
  },
};

export const STORY_CHAPTERS: StoryChapterDef[] = [
  {
    id: 1,
    title: 'Zone 01 · The Silent SOS Beacon',
    subtitle: 'Encounter 01 · First Signal with print()',
    locationLabel: 'South Boulevard',
    summary:
      'Ahead in the rubble sits a leaning SOS Relay Beacon. Boot its transmitter using Python print() to unlock your Pulse Carbine and locate survivors.',
    structureKind: 'beacon',
    requiresCombatClear: false,
    worldReactionText:
      'Relay mast winches upright, cyan beacon ignites skyward, and Pulse Carbine unlocks (120 Max HP).',
    npc: {
      id: 'npc-aria',
      name: 'ARIA-01',
      role: 'Recon Relay Drone',
      position: [2.8, 0.05, 13.8],
      variant: 'drone',
      greetingLines: [
        'Biosignature confirmed. Welcome to Year 2095, Programmer.',
        'That silent SOS Relay Beacon ahead can power up your Pulse Carbine—approach it and press E to transmit SYSTEM ONLINE.',
      ],
      completedLines: [
        'Pulse Carbine armed! Watch the dark avenue west toward West Power Station—rogue drones patrol there.',
      ],
    },
    clue: {
      id: 'clue-ch1',
      title: 'Blackbox Log 2095-A',
      text: 'Entry #001: "First rule in the ruins: print() wakes dead hardware from top to bottom."',
      position: [-4.4, 0.05, 12.2],
      xpReward: 40,
    },
    terminal: {
      id: 'term-ch1',
      label: 'Damaged SOS Relay Beacon',
      position: [1.2, 0.05, 10.2],
      lessonId: 'level-1',
      lessonIds: ['level-1'],
    },
    rewardItemId: 'wrist-patch-v2',
    xpReward: 160,
  },
  {
    id: 2,
    title: 'Zone 02 · Substation Ambush',
    subtitle: 'Encounter 02 · Variables & Grid Math',
    locationLabel: 'West Power Station',
    summary:
      'Cross into the West Power Station blackout zone. Survive the sudden rogue drone ambush and arcing cables, then balance the substation math to winch the Power Tower upright.',
    structureKind: 'powerTower',
    requiresCombatClear: true,
    ambushHeadline: 'ROGUE DRONE AMBUSH · Defeat Drones to Approach Tower',
    worldReactionText:
      'Bent Power Tower winches straight, live high-voltage arc shuts down, Sector streetlights ignite, and Carbine gains +10 DMG.',
    npc: {
      id: 'npc-kael',
      name: 'Kael Mercer',
      role: 'Grid Technician',
      position: [-16.2, 0.2, 7.2],
      variant: 'engineer',
      greetingLines: [
        'Careful! Rogue Drones dropped out of the blackout around that sparking Substation Tower!',
        'Clear the hostiles first, then hack the Power Tower with Python math to kill the arc and relight the avenue.',
      ],
      completedLines: [
        'Streetlights are back on! Head north toward the Northern Checkpoint Blast Gate.',
      ],
    },
    clue: {
      id: 'clue-ch2',
      title: 'Transformer Load Sheet',
      text: 'Field Note: "Compute net_power = banks * kw_per_bank - line_loss before winching the pylon."',
      position: [-18.2, 0.59, 1.5],
      xpReward: 45,
    },
    terminal: {
      id: 'term-ch2',
      label: 'West Power Substation Tower',
      position: [-18.4, 0.59, 5.8],
      lessonId: 'level-4',
      lessonIds: ['level-4'],
    },
    rewardItemId: 'relay-key',
    xpReward: 190,
  },
  {
    id: 3,
    title: 'Zone 03 · Checkpoint Blast Gate',
    subtitle: 'Encounter 03 · Conditional Clearance (if/else)',
    locationLabel: 'Northern Checkpoint',
    summary:
      'Two automated turrets lock down the Northern Checkpoint road. Neutralize the turrets, then program the if/else gate clearance to slide open the massive steel blast doors.',
    structureKind: 'gateConsole',
    requiresCombatClear: true,
    ambushHeadline: 'CHECKPOINT TURRETS ACTIVE · Destroy Defense Turrets',
    worldReactionText:
      'Twin steel blast doors slide open, checkpoint turrets reprogram friendly, and +24 Reserve Ammo drops.',
    npc: {
      id: 'npc-sentinel',
      name: 'Sentinel-7',
      role: 'Checkpoint Guard Unit',
      position: [3.8, 0.05, -11.8],
      variant: 'sentinel',
      greetingLines: [
        'Hostile turrets are guarding the Northern Blast Gate!',
        'Take out both turrets from cover, then write an if clearance check on the Gate Console to open the road north.',
      ],
      completedLines: [
        'Blast doors retracted! Northwest leads into the locked Conduit Vault; straight north leads to Courtyard Bay.',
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
      label: 'Blast Gate Control Pylon',
      position: [-3.6, 0.05, -12.9],
      lessonId: 'level-5',
      lessonIds: ['level-5'],
    },
    rewardItemId: 'gate-cipher',
    xpReward: 210,
    unlocksDoor: 'security-gate',
  },
  {
    id: 4,
    title: 'Zone 04 · Sealed Conduit Vault',
    subtitle: 'Encounter 04 · Cyclic Bypass with for & range()',
    locationLabel: 'Northwest Conduit Alley',
    summary:
      'A high-security laser fence seals off a hidden supply vault while a Conduit Stalker closes in. Defeat the Stalker, then write a for/range() frequency scan to drop the fence and extend the catwalk.',
    structureKind: 'laserBridge',
    requiresCombatClear: true,
    ambushHeadline: 'CONDUIT STALKER AMBUSH · Eliminate Patrol Unit',
    worldReactionText:
      'Red laser barrier shuts off, steel catwalk bridge extends into the hidden NW Supply Vault, and Carbine gains +10 DMG.',
    npc: {
      id: 'npc-flux',
      name: 'FLUX-02',
      role: 'Conduit Regulator Drone',
      position: [-12.2, 0.2, -26.5],
      variant: 'drone',
      greetingLines: [
        'That red laser barrier guards an untouched supply vault—and a fast Conduit Stalker is hunting nearby!',
        'Survive the Stalker, then loop range(1, 6) at the Conduit Terminal to drop the laser gate.',
      ],
      completedLines: [
        'Bridge extended! Grab the hidden Supply Cell inside the vault, then head east to Courtyard Bay.',
      ],
    },
    clue: {
      id: 'clue-ch4',
      title: 'Cycle Harmonic Log',
      text: 'Spec: "Loop harmonic frequencies 1..5 with for i in range(1, 6) to unlock the vault bridge."',
      position: [-16.8, 0.2, -22.5],
      xpReward: 55,
    },
    terminal: {
      id: 'term-ch4',
      label: 'Laser Gate Conduit Terminal',
      position: [-14.5, 0.2, -26.5],
      lessonId: 's2-m4',
      lessonIds: ['s2-m4'],
    },
    rewardItemId: 'loop-stabilizer',
    xpReward: 230,
    unlocksDoor: 'conduit-bridge',
  },
  {
    id: 5,
    title: 'Zone 05 · Fallen Robotics Bay',
    subtitle: 'Encounter 05 · Reboot Squad via List Slicing',
    locationLabel: 'Northern Courtyard Bay',
    summary:
      'Hunter drones prowl above three fallen maintenance robots in the Courtyard. Clear the Hunter squadron, then slice the priority node list to stand all 3 robots back upright.',
    structureKind: 'mainframe',
    requiresCombatClear: true,
    ambushHeadline: 'HUNTER SQUADRON DETECTED · Clear Courtyard Airspace',
    worldReactionText:
      'All 3 slumped Maintenance Bots stand upright and power active (+25 HP, +40 Energy, +24 Reserve Ammo).',
    npc: {
      id: 'npc-unit04',
      name: 'Unit-04',
      role: 'Maintenance Robot',
      position: [-3.5, 0.05, -22.5],
      variant: 'robot',
      greetingLines: [
        'Two Hunter Drones hijacked our Courtyard Mainframe and dropped our maintenance chassis offline.',
        'Shoot down both Hunters, then slice priority_nodes = nodes[1:4] to bring all 3 fallen robots back on their feet.',
      ],
      completedLines: [
        'Maintenance bots back on their feet! Proceed straight north beneath the highway overpass.',
      ],
    },
    clue: {
      id: 'clue-ch5',
      title: 'Node Slice Manifest',
      text: 'Spec: "Append N5 to nodes and slice [1:4] to route boot power to the 3 fallen courtyard units."',
      position: [3.6, 0.05, -21.0],
      xpReward: 60,
    },
    terminal: {
      id: 'term-ch5',
      label: 'Courtyard Robotics Mainframe',
      position: [0.0, 0.05, -26.5],
      lessonId: 's3-m2',
      lessonIds: ['s3-m2'],
    },
    rewardItemId: 'collection-chip',
    xpReward: 250,
  },
  {
    id: 6,
    title: 'Zone 06 · Overpass Watchtower',
    subtitle: 'Encounter 06 · Reusable Functions (def & return)',
    locationLabel: 'North Overpass Plaza',
    summary:
      'Under the collapsed overpass sits a tilted 9m Radar Watchtower guarded by an Armored Sentry. Defeat the Sentry, then write repair_unit() to winch the tower vertical and start its radar sweep.',
    structureKind: 'watchtower',
    requiresCombatClear: true,
    ambushHeadline: 'OVERPASS SENTRY INTERCEPT · Neutralize Heavy Unit',
    worldReactionText:
      'Tilted 9m Watchtower winches vertical and its spinning radar dish projects a sweeping cyan scan cone (+35 HP, +50 Energy).',
    npc: {
      id: 'npc-armory',
      name: 'Forge-9',
      role: 'Armory Compiler Unit',
      position: [2.8, 0.05, -36.5],
      variant: 'sentinel',
      greetingLines: [
        'Watch out—an Armored Sentry guards the tilted Overpass Watchtower!',
        'Eliminate the Sentry, then write repair_unit(battery, has_signal) to hoist the radar mast vertical.',
      ],
      completedLines: [
        'Radar dish sweeping Sector 01! Head southeast into Dr. Vance’s Lab Plaza—she needs urgent help with a shielded Mech.',
      ],
    },
    clue: {
      id: 'clue-ch6',
      title: 'Servo Telemetry Tape',
      text: 'Spec: "def repair_unit(battery, has_signal) must return ONLINE only when battery >= 50 and has_signal is True."',
      position: [-2.8, 0.05, -36.5],
      xpReward: 65,
    },
    terminal: {
      id: 'term-ch6',
      label: 'Overpass Radar Watchtower',
      position: [0.0, 0.05, -36.5],
      lessonId: 'level-7',
      lessonIds: ['level-7'],
    },
    rewardItemId: 'servo-core',
    xpReward: 270,
  },
  {
    id: 7,
    title: 'Zone 07 · The Shielded Lab Vault',
    subtitle: 'Encounter 07 · Mid-Battle Dictionary Hack',
    locationLabel: 'Northeast Lab Plaza',
    summary:
      'A shielded Sentinel Mech locks down Dr. Vance’s Lab Vault—bullets bounce off its blue barrier! Sprint past fire to hack the Vault Pylon mid-combat using Python dictionaries to shatter its shield and hinge open the blast hatch.',
    structureKind: 'vaultPylon',
    requiresCombatClear: false,
    ambushHeadline: 'SHIELDED SENTINEL MECH · Hack Vault Pylon to Drop Shield!',
    worldReactionText:
      'Sentinel Mech’s blue energy shield shatters immediately, the Underground Blast Hatch hinges open, and +40 HP Medkit triggers.',
    npc: {
      id: 'npc-elena',
      name: 'Dr. Elena Vance',
      role: 'Chief Systems Archivist',
      position: [12.8, 0.2, -28.2],
      variant: 'scientist',
      greetingLines: [
        'Your shots cannot pierce the Sentinel Mech’s blue shield right now!',
        'Dash to the glowing Vault Shield Pylon and update cipher_map—the Python override will shatter its shield AND open our Underground Hatch!',
      ],
      completedLines: [
        'Its shield shattered and the hatch is wide open! Follow East Boulevard south where steam pipes are rupturing.',
      ],
    },
    clue: {
      id: 'clue-ch7',
      title: 'Containment Ledger',
      text: 'Lab Memo: "Set cipher_map[\'D\'] = 7 and cipher_map[\'B\'] = 12 so total_key reaches 25."',
      position: [18.6, 0.2, -29.5],
      xpReward: 70,
    },
    terminal: {
      id: 'term-ch7',
      label: 'Vault Shield Override Pylon',
      position: [15.5, 0.2, -26.0],
      lessonId: 'level-9',
      lessonIds: ['level-9'],
    },
    rewardItemId: 'lab-archive',
    xpReward: 290,
    unlocksDoor: 'underground-hatch',
  },
  {
    id: 8,
    title: 'Zone 08 · Rupturing Steam Boulevard',
    subtitle: 'Encounter 08 · Crash-Proof try/except',
    locationLabel: 'East Boulevard Relay',
    summary:
      'Superheated steam erupts from East Boulevard valves while an Interceptor Drone strikes. Survive the encounter, then wrap division inside try/except ZeroDivisionError to vent and cool the relay.',
    structureKind: 'steamRelay',
    requiresCombatClear: true,
    ambushHeadline: 'INTERCEPTOR & STEAM RUPTURE · Destroy Drone First',
    worldReactionText:
      'Violent red steam vents shut cool, East Boulevard streetlights ignite, and Carbine gains +10 DMG + Reserve Cell.',
    npc: {
      id: 'npc-cipher',
      name: 'ECHO-8',
      role: 'Signal Resilience Node',
      position: [26.0, 0.2, 2.2],
      variant: 'hologram',
      greetingLines: [
        'Thermal valves here crash with ZeroDivisionError whenever pressure drops to zero, blasting red steam across the street!',
        'Destroy the patrolling Interceptor, then install try/except inside safe_divide(a, b) to cool the vents.',
      ],
      completedLines: [
        'Steam vents cooled and East streetlights online! Continue south to Southeast Tower Plaza.',
      ],
    },
    clue: {
      id: 'clue-ch8',
      title: 'Packet Recovery Sheet',
      text: 'Protocol: "Catch ZeroDivisionError in safe_divide(a, b) and return \'ERR_ZERO\' instead of crashing."',
      position: [29.8, 0.2, -3.5],
      xpReward: 75,
    },
    terminal: {
      id: 'term-ch8',
      label: 'East Steam Pressure Relay',
      position: [28.5, 0.05, 0.0],
      lessonId: 's5-m1',
      lessonIds: ['s5-m1'],
    },
    rewardItemId: 'resilience-core',
    xpReward: 310,
  },
  {
    id: 9,
    title: 'Zone 09 · Southeast Defense Bastion',
    subtitle: 'Encounter 09 · OOP Blueprint (class Turret)',
    locationLabel: 'Southeast Tower Plaza',
    summary:
      'Two Raider Drones converge on a collapsed defense platform in Southeast Plaza. Clear the raiders, then write a Python class Turret blueprint to telescope the twin-cannon Defense Tower skyward.',
    structureKind: 'defenseTower',
    requiresCombatClear: true,
    ambushHeadline: 'RUIN RAIDERS INBOUND · Clear Defense Platform',
    worldReactionText:
      'Modular OOP Defense Tower telescopes skyward with twin sweeping cyan plasma cannons (+30 HP & +24 Reserve Ammo).',
    npc: {
      id: 'npc-architect',
      name: 'Vanguard-X',
      role: 'Defense Architect Frame',
      position: [13.2, 0.2, 26.8],
      variant: 'robot',
      greetingLines: [
        'Ruin raiders destroyed this sector’s perimeter defense before we could compile its new object blueprint!',
        'Clear the two Raider Drones, then write class Turret with __init__ and fire() to raise our plasma Defense Tower.',
      ],
      completedLines: [
        'Defense Tower deployed! Now return north to the Central Core Spire for the final stand.',
      ],
    },
    clue: {
      id: 'clue-ch9',
      title: 'OOP Kernel Schematic',
      text: 'Blueprint: "class Turret tracks self.name and self.ammo inside __init__, decrementing safely in fire()."',
      position: [18.5, 0.2, 26.2],
      xpReward: 80,
    },
    terminal: {
      id: 'term-ch9',
      label: 'OOP Defense Tower Bay',
      position: [15.5, 0.2, 27.5],
      lessonId: 's6-m1',
      lessonIds: ['s6-m1'],
    },
    rewardItemId: 'oop-blueprint',
    xpReward: 340,
  },
  {
    id: 10,
    title: 'Zone 10 · Central Core Finale',
    subtitle: 'Encounter 10 · Full Pipeline & Spire Restoration',
    locationLabel: 'Central Core Spire',
    summary:
      'At the base of the crooked 22m Central Comm Spire, the Core Guardian MK-IX awakens. Defeat the Boss, then execute restore_core(nodes) to straighten the Spire vertical and launch the Orbital Restoration Beam.',
    structureKind: 'coreSpire',
    requiresCombatClear: true,
    ambushHeadline: 'BOSS ENCOUNTER · Defeat Core Guardian MK-IX!',
    worldReactionText:
      'Broken 22m Central Comm Spire winches perfectly upright and launches a 40m cyan Orbital Restoration Beam across Year 2095!',
    npc: {
      id: 'npc-core0',
      name: 'CORE-0',
      role: 'Orbital Architect Projection',
      position: [18.2, 0.2, -22.8],
      variant: 'hologram',
      greetingLines: [
        'This is it—the Core Guardian MK-IX stands between humanity and the Orbital Uplink!',
        'Defeat the Guardian, then program restore_core(nodes) at the Spire Console to straighten the 22m tower and restore Year 2095!',
      ],
      completedLines: [
        'Orbital Restoration Beam sustained! You survived Sector 01 and rebuilt the grid with Python.',
      ],
    },
    clue: {
      id: 'clue-ch10',
      title: '2095 Catastrophe Shard',
      text: 'Final Log: "Filter healthy non-corrupted nodes with power >= 20 to sustain the global orbital beam."',
      position: [18.4, 0.2, -16.5],
      xpReward: 100,
    },
    terminal: {
      id: 'term-ch10',
      label: 'Central Core Spire Console',
      position: [19.6, 0.2, -19.5],
      lessonId: 'level-10',
      lessonIds: ['level-10'],
    },
    rewardItemId: 'core-uplink',
    xpReward: 450,
  },
];

export function getChapterById(chapterId: number): StoryChapterDef {
  return STORY_CHAPTERS.find((c) => c.id === chapterId) ?? STORY_CHAPTERS[0];
}

export function getNextLessonForChapter(
  chapter: StoryChapterDef,
  _completedLevels: string[],
): string {
  return chapter.terminal.lessonId;
}

export function isChapterReadyToComplete(
  chapter: StoryChapterDef,
  completedLevels: string[],
): boolean {
  return completedLevels.includes(chapter.terminal.lessonId);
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
