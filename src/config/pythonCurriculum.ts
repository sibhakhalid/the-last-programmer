import { LEVEL1_FOUNDATIONS_LESSONS } from './stages/level1Foundations';
import { STAGE2_TO_8_LESSONS } from './stages/stage2to8Curriculum';
import type { CurriculumStageId, PythonMissionLesson } from '../types/pythonCurriculum';

const STORY_BRIDGE_LESSONS: PythonMissionLesson[] = [
  {
    id: 'level-4',
    stageId: 2,
    orderInStage: 6,
    levelNumber: 4,
    title: 'Substation Load Operators',
    topic: 'Zone 02 · West Power Substation',
    conceptTag: 'Substation Operators',
    difficulty: 'Intermediate',
    crystalChapterId: 2,
    worldAction: 'restore_substation_power',
    skillKey: 'syntax',
    xpReward: 150,
    briefing:
      'You survived the drone ambush, and the West Power Tower leans bent beside live arcing cables. Compute net_power = banks * kw_per_bank - line_loss and half_load = net_power / 2 to winch the tower upright and light Sector 01 streets.',
    starterCode: `banks = 3\nkw_per_bank = 120\nline_loss = 45\n\n# Compute net_power and half_load\nnet_power = 0\nhalf_load = 0\nprint("Net power:", net_power, "Half load:", half_load)\n`,
    hint: 'Use net_power = banks * kw_per_bank - line_loss and half_load = net_power / 2 (or // 2).',
    explanation:
      'Arithmetic operators (* multiply, / float divide, // integer divide, + add, - subtract) follow standard math precedence.',
    teaching: {
      conceptIntro: 'Operators combine numbers and variables into real engineering calculations.',
      whyItMatters:
        'Energy grids balance multi-bank generation minus transmission losses in real time.',
      simpleExplanation:
        'Multiply banks * kw_per_bank first, subtract line_loss, then divide by 2.',
      syntax: `net_power = banks * kw_per_bank - line_loss\nhalf_load = net_power / 2`,
      exampleCode: `banks = 2\nwatts = 100\nloss = 20\nnet = banks * watts - loss\nprint(net, net / 2)`,
      lineByLine: [
        { line: 'net = banks * watts - loss', explanation: 'Computes 2 * 100 - 20 = 180.' },
        { line: 'print(net, net / 2)', explanation: 'Displays 180 and 90.0.' },
      ],
      realWorldUse: 'Smart power substations run continuous load-splitting arithmetic.',
    },
    help: {
      simplerExplanation:
        'Replace both zeros with formulas using banks, kw_per_bank, and line_loss.',
      extraExampleCode: `total = 3 * 120 - 45\nsplit = total / 2`,
      extraExampleNote: 'Both 157.5 (/) and 157 (//) are accepted for half_load.',
      hints: ['net_power = banks * kw_per_bank - line_loss', 'half_load = net_power / 2'],
      stepByStep: [
        '1. Set net_power = banks * kw_per_bank - line_loss.',
        '2. Set half_load = net_power / 2.',
        '3. Click Run & Submit.',
      ],
      solutionCode: `banks = 3\nkw_per_bank = 120\nline_loss = 45\n\nnet_power = banks * kw_per_bank - line_loss\nhalf_load = net_power / 2\nprint("Net power:", net_power, "Half load:", half_load)`,
    },
    validationCode: `
npow = globals().get("net_power")
hload = globals().get("half_load")
if npow == 315 and (hload == 157.5 or hload == 157):
    __tlp_passed = True
    __tlp_feedback = f"Substation load balanced: net_power={npow} kW, half_load={hload} kW."
else:
    __tlp_passed = False
    __tlp_feedback = f"Expected net_power=315 and half_load=157.5 (or 157), got net_power={npow!r}, half_load={hload!r}."
`,
    successMessage: 'Substation transformer load mathematically balanced.',
  },
  {
    id: 'level-5',
    stageId: 2,
    orderInStage: 7,
    levelNumber: 5,
    title: 'Conditions: Security Gate',
    topic: 'Zone 03 · Northern Checkpoint Blast Gate',
    conceptTag: 'Conditional Logic',
    difficulty: 'Intermediate',
    crystalChapterId: 3,
    worldAction: 'open_security_gate',
    skillKey: 'controlFlow',
    xpReward: 175,
    briefing:
      'Checkpoint turrets have been neutralized, leaving a locked steel Blast Gate blocking the north road. Write an if statement setting gate_status = "OPEN" when voltage >= 220 and clearance == "ALPHA".',
    starterCode: `voltage = 240\nclearance = "ALPHA"\ngate_status = "LOCKED"\n\n# Write your condition below\n\nprint("Gate:", gate_status)\n`,
    hint: 'Write: if voltage >= 220 and clearance == "ALPHA": then indent gate_status = "OPEN".',
    explanation:
      'if statements evaluate boolean expressions. Combine checks with "and" / "or", end the condition line with ":", and indent the body by 4 spaces.',
    teaching: {
      conceptIntro:
        'Conditional statements let your program make decisions depending on whether a condition is True or False.',
      whyItMatters:
        'Access control, game rules, and safety interlocks all depend on conditional checks.',
      simpleExplanation:
        'Read it aloud: IF voltage is at least 220 AND clearance equals "ALPHA", THEN set gate_status to "OPEN".',
      syntax: `if condition_a and condition_b:\n    action()`,
      exampleCode: `power = 240\nif power >= 220:\n    print("Gate unlocked")`,
      lineByLine: [
        { line: 'if power >= 220:', explanation: 'Checks condition and ends with colon :' },
        {
          line: '    print("Gate unlocked")',
          explanation: 'Indented 4 spaces so it only runs when True.',
        },
      ],
      realWorldUse: 'Security badges and authentication middleware rely on boolean conditions.',
    },
    help: {
      simplerExplanation: 'End your if line with : and indent gate_status = "OPEN" by 4 spaces.',
      extraExampleCode: `if voltage >= 220 and clearance == "ALPHA":\n    gate_status = "OPEN"`,
      extraExampleNote: 'Use == (two equals signs) for comparison.',
      hints: [
        'Use: if voltage >= 220 and clearance == "ALPHA":',
        'Indent the line underneath by 4 spaces: gate_status = "OPEN"',
      ],
      stepByStep: [
        '1. Type if voltage >= 220 and clearance == "ALPHA":',
        '2. Press Enter and indent 4 spaces.',
        '3. Type gate_status = "OPEN".',
      ],
      solutionCode: `voltage = 240\nclearance = "ALPHA"\ngate_status = "LOCKED"\n\nif voltage >= 220 and clearance == "ALPHA":\n    gate_status = "OPEN"\n\nprint("Gate:", gate_status)`,
    },
    validationCode: `
gs = globals().get("gate_status")
src = _tlp_user_code
has_if = "if " in src
if has_if and gs == "OPEN":
    __tlp_passed = True
    __tlp_feedback = "Security Gate conditional logic verified: Gate status -> OPEN."
elif not has_if:
    __tlp_passed = False
    __tlp_feedback = "Use an actual if statement to evaluate voltage and clearance."
else:
    __tlp_passed = False
    __tlp_feedback = f"Expected gate_status == 'OPEN', got {gs!r}."
`,
    successMessage: 'Security Gate relay unlocked via conditional authorization.',
  },
  {
    id: 'level-7',
    stageId: 4,
    orderInStage: 1,
    levelNumber: 7,
    title: 'Functions: Overpass Watchtower',
    topic: 'Zone 06 · North Overpass Radar Tower',
    conceptTag: 'Functions & Return',
    difficulty: 'Intermediate',
    crystalChapterId: 6,
    worldAction: 'raise_watchtower',
    skillKey: 'controlFlow',
    xpReward: 210,
    briefing:
      'With the Overpass Sentry cleared, the 9m Telemetry Watchtower needs a clean health check function before winching upright. Define repair_unit(battery, has_signal) returning "ONLINE" if battery >= 50 and has_signal is True, otherwise "STANDBY".',
    starterCode: `def repair_unit(battery, has_signal):\n    # Return "ONLINE" or "STANDBY"\n    pass\n\nprint(repair_unit(80, True))\n`,
    hint: 'Inside repair_unit, check if battery >= 50 and has_signal: return "ONLINE", else return "STANDBY".',
    explanation:
      'Functions package reusable logic with def name(params): and send back results using return instead of only printing.',
    teaching: {
      conceptIntro: 'Functions bundle reusable steps under a single name using def and return.',
      whyItMatters: 'You write repair logic once and call it cleanly for every robot unit.',
      simpleExplanation: 'Parameters are inputs into a machine; return sends the answer back.',
      syntax: `def fn_name(a, b):\n    return result`,
      exampleCode: `def is_ready(level):\n    if level >= 50:\n        return "ONLINE"\n    return "STANDBY"`,
      lineByLine: [
        { line: 'def is_ready(level):', explanation: 'Declares a function taking one input.' },
        { line: '    return "ONLINE"', explanation: 'Outputs "ONLINE" back to caller.' },
      ],
      realWorldUse: 'Reusable business functions prevent duplicate bugs across large systems.',
    },
    help: {
      simplerExplanation: 'Replace pass with an if/else that returns "ONLINE" or "STANDBY".',
      extraExampleCode: `def check(b, sig):\n    if b >= 50 and sig:\n        return "ONLINE"\n    return "STANDBY"`,
      extraExampleNote: 'Use return, not print, inside the function.',
      hints: ['if battery >= 50 and has_signal:', 'return "ONLINE" else return "STANDBY"'],
      stepByStep: [
        '1. Remove pass inside repair_unit.',
        '2. Add if battery >= 50 and has_signal: return "ONLINE".',
        '3. Else return "STANDBY".',
      ],
      solutionCode: `def repair_unit(battery, has_signal):\n    if battery >= 50 and has_signal:\n        return "ONLINE"\n    return "STANDBY"\n\nprint(repair_unit(80, True))`,
    },
    validationCode: `
fn = globals().get("repair_unit")
if not callable(fn):
    __tlp_passed = False
    __tlp_feedback = "Define a function named repair_unit(battery, has_signal)."
else:
    r1 = fn(80, True)
    r2 = fn(30, True)
    r3 = fn(90, False)
    r4 = fn(50, True)
    if r1 == "ONLINE" and r2 == "STANDBY" and r3 == "STANDBY" and r4 == "ONLINE":
        __tlp_passed = True
        __tlp_feedback = "Robot reboot function passed all 4 battery/signal diagnostics."
    else:
        __tlp_passed = False
        __tlp_feedback = f"Check boundary conditions: got (80,True)->{r1!r}, (30,True)->{r2!r}, (90,False)->{r3!r}, (50,True)->{r4!r}."
`,
    successMessage: 'Autonomous unit diagnostic protocol uploaded to all 3 courtyard bots.',
  },
  {
    id: 'level-9',
    stageId: 3,
    orderInStage: 5,
    levelNumber: 9,
    title: 'Dictionaries: Vault Shield Pylon',
    topic: 'Zone 07 · Underground Lab Vault Pylon',
    conceptTag: 'Dictionaries',
    difficulty: 'Advanced',
    crystalChapterId: 7,
    worldAction: 'unseal_lab_hatch',
    skillKey: 'dataStructures',
    xpReward: 240,
    briefing:
      'A shielded Sentinel Mech guards Dr. Vance’s Lab Vault! Sprint to the glowing Vault Pylon mid-fight: add "D": 7 and update "B": 12 in cipher_map, then set total_key = sum(cipher_map.values()) to shatter the Sentinel shield and hinge open the blast hatch.',
    starterCode: `cipher_map = {"A": 4, "B": 9, "C": 2}\n\n# Add "D": 7, update "B" to 12, and sum values\ntotal_key = 0\nprint(cipher_map, "Total:", total_key)\n`,
    hint: 'cipher_map["D"] = 7, cipher_map["B"] = 12, then total_key = sum(cipher_map.values()).',
    explanation:
      'Dictionaries map unique keys to values with {key: value}. Assign dict[key] = value to insert or overwrite entries, and .values() to inspect all values.',
    teaching: {
      conceptIntro: 'Dictionaries store key-value pairs for instant lookup by name.',
      whyItMatters: 'JSON APIs, configs, and user profiles are modeled directly as dictionaries.',
      simpleExplanation: 'Like a phonebook: look up a key name to read or change its value.',
      syntax: `d["key"] = value\nsum(d.values())`,
      exampleCode: `scores = {"A": 10}\nscores["B"] = 5\nprint(sum(scores.values()))`,
      lineByLine: [
        { line: 'scores["B"] = 5', explanation: 'Inserts key "B" with value 5.' },
        { line: 'print(sum(scores.values()))', explanation: 'Sums all numeric values.' },
      ],
      realWorldUse: 'Configuration registries and JSON payloads rely heavily on Python dicts.',
    },
    help: {
      simplerExplanation: 'Assign both keys with square brackets, then sum cipher_map.values().',
      extraExampleCode: `cipher_map["D"] = 7\ncipher_map["B"] = 12\ntotal_key = sum(cipher_map.values())`,
      extraExampleNote: '4 + 12 + 2 + 7 equals 25.',
      hints: [
        'cipher_map["D"] = 7 and cipher_map["B"] = 12',
        'total_key = sum(cipher_map.values())',
      ],
      stepByStep: [
        '1. Set cipher_map["D"] = 7.',
        '2. Set cipher_map["B"] = 12.',
        '3. Set total_key = sum(cipher_map.values()).',
      ],
      solutionCode: `cipher_map = {"A": 4, "B": 9, "C": 2}\ncipher_map["D"] = 7\ncipher_map["B"] = 12\ntotal_key = sum(cipher_map.values())\nprint(cipher_map, "Total:", total_key)`,
    },
    validationCode: `
cm = globals().get("cipher_map")
tk = globals().get("total_key")
if isinstance(cm, dict) and cm.get("A") == 4 and cm.get("B") == 12 and cm.get("C") == 2 and cm.get("D") == 7 and tk == 25:
    __tlp_passed = True
    __tlp_feedback = "Underground Lab cipher dictionary unlocked (total_key = 25)."
else:
    __tlp_passed = False
    __tlp_feedback = f"Expected D=7, B=12, total_key=25, got cipher_map={cm!r}, total_key={tk!r}."
`,
    successMessage: 'Underground containment blast hatch unsealed.',
  },
  {
    id: 'level-10',
    stageId: 8,
    orderInStage: 2,
    levelNumber: 10,
    title: 'Central Core Restoration',
    topic: 'Zone 10 · Central Core Spire',
    conceptTag: 'Central Core Capstone',
    difficulty: 'Expert',
    crystalChapterId: 10,
    worldAction: 'restore_central_core',
    skillKey: 'architecture',
    xpReward: 320,
    briefing:
      'The Core Guardian MK-IX is down! Step up to the crooked 22m Central Comm Spire and write restore_core(nodes) filtering non-corrupted nodes with power >= 20 to straighten the Spire skyward and ignite the Year 2095 Orbital Restoration Beam.',
    starterCode: `def restore_core(nodes):\n    active_ids = []\n    total_power = 0\n    # Filter healthy nodes (not corrupted and power >= 20)\n    \n    return {"active_ids": active_ids, "total_power": total_power}\n\nsample = [\n    {"id": "N1", "power": 50, "corrupted": False},\n    {"id": "N2", "power": 40, "corrupted": True},\n    {"id": "N3", "power": 15, "corrupted": False},\n    {"id": "N4", "power": 65, "corrupted": False},\n]\nprint(restore_core(sample))\n`,
    hint: 'Loop over node in nodes: if not node["corrupted"] and node["power"] >= 20: append node["id"] and add node["power"] to total_power.',
    explanation:
      'Real-world Python combines functions, loops, conditions, lists, and dictionaries together to filter and aggregate structured system data.',
    teaching: {
      conceptIntro: 'Combine functions, loops, conditions, lists, and dicts in one pipeline.',
      whyItMatters:
        'Filtering and aggregating telemetry records is everyday production engineering.',
      simpleExplanation: 'Visit each node in the list, skip bad ones, collect good IDs and power.',
      syntax: `for node in nodes:\n    if not node["corrupted"] and node["power"] >= 20:`,
      exampleCode: `for item in items:\n    if item["ok"]:\n        valid.append(item["id"])`,
      lineByLine: [
        { line: 'for node in nodes:', explanation: 'Iterates through every node dictionary.' },
        {
          line: 'if not node["corrupted"] and node["power"] >= 20:',
          explanation: 'Filters healthy nodes.',
        },
      ],
      realWorldUse: 'Cloud health checks aggregate active worker nodes the same way.',
    },
    help: {
      simplerExplanation:
        'Use a for loop over nodes, check both conditions, append ID and sum power.',
      extraExampleCode: `for node in nodes:\n    if not node["corrupted"] and node["power"] >= 20:\n        active_ids.append(node["id"])\n        total_power += node["power"]`,
      extraExampleNote: 'Return the dictionary with active_ids and total_power.',
      hints: ['for node in nodes:', 'if not node["corrupted"] and node["power"] >= 20:'],
      stepByStep: [
        '1. Write for node in nodes:',
        '2. Check if not node["corrupted"] and node["power"] >= 20:',
        '3. Append node["id"] to active_ids and add node["power"] to total_power.',
      ],
      solutionCode: `def restore_core(nodes):\n    active_ids = []\n    total_power = 0\n    for node in nodes:\n        if not node["corrupted"] and node["power"] >= 20:\n            active_ids.append(node["id"])\n            total_power += node["power"]\n    return {"active_ids": active_ids, "total_power": total_power}`,
    },
    validationCode: `
fn = globals().get("restore_core")
if not callable(fn):
    __tlp_passed = False
    __tlp_feedback = "Define function restore_core(nodes)."
else:
    t1 = fn([
        {"id": "N1", "power": 50, "corrupted": False},
        {"id": "N2", "power": 40, "corrupted": True},
        {"id": "N3", "power": 15, "corrupted": False},
        {"id": "N4", "power": 65, "corrupted": False},
    ])
    t2 = fn([
        {"id": "X1", "power": 20, "corrupted": False},
        {"id": "X2", "power": 19, "corrupted": False},
    ])
    ok1 = t1 == {"active_ids": ["N1", "N4"], "total_power": 115}
    ok2 = t2 == {"active_ids": ["X1"], "total_power": 20}
    if ok1 and ok2:
        __tlp_passed = True
        __tlp_feedback = "CENTRAL CORE RESTORED: Civilization uplink pipeline 100% verified."
    else:
        __tlp_passed = False
        __tlp_feedback = f"Unexpected output. Test 1 returned {t1!r}; Test 2 returned {t2!r}."
`,
    successMessage: 'Global infrastructure restored. Humanity’s orbital relay is back online.',
  },
];

export const STAGE1_LESSON_IDS = LEVEL1_FOUNDATIONS_LESSONS.map((l) => l.id);

export const PYTHON_CURRICULUM: PythonMissionLesson[] = [
  ...LEVEL1_FOUNDATIONS_LESSONS,
  ...STAGE2_TO_8_LESSONS,
  ...STORY_BRIDGE_LESSONS,
];

export function getLessonById(lessonId: string): PythonMissionLesson {
  return PYTHON_CURRICULUM.find((l) => l.id === lessonId) ?? PYTHON_CURRICULUM[0];
}

export function getStageLessons(stageId: CurriculumStageId): PythonMissionLesson[] {
  return PYTHON_CURRICULUM.filter((l) => l.stageId === stageId).sort(
    (a, b) => a.orderInStage - b.orderInStage,
  );
}

/**
 * Enforces sequential mastery in Stage 1 ("Demonstrate understanding before unlocking the next concept").
 */
export function isLessonUnlocked(
  lesson: PythonMissionLesson,
  completedLevels: string[],
  unlockedChapters: number[],
): boolean {
  if (lesson.stageId === 1) {
    if (lesson.orderInStage <= 1) return true;
    const prev = LEVEL1_FOUNDATIONS_LESSONS.find((l) => l.orderInStage === lesson.orderInStage - 1);
    return prev ? completedLevels.includes(prev.id) : true;
  }
  if (lesson.crystalChapterId && !unlockedChapters.includes(lesson.crystalChapterId)) {
    return false;
  }
  return true;
}

export function getNextStage1LessonId(completedLevels: string[]): string {
  const next = LEVEL1_FOUNDATIONS_LESSONS.find((l) => !completedLevels.includes(l.id));
  return next ? next.id : LEVEL1_FOUNDATIONS_LESSONS[LEVEL1_FOUNDATIONS_LESSONS.length - 1].id;
}

export function isStage1Complete(completedLevels: string[]): boolean {
  return LEVEL1_FOUNDATIONS_LESSONS.every((l) => completedLevels.includes(l.id));
}

/**
 * Unlocks Chapter 02 & the Pulse Carbine once the player completes the first 3 Awakening fundamentals,
 * keeping early onboarding brisk while all 17 Stage 1 lessons stay available in the Python Lab.
 */
export function isAwakeningMilestoneComplete(completedLevels: string[]): boolean {
  const stage1DoneCount = LEVEL1_FOUNDATIONS_LESSONS.filter((l) =>
    completedLevels.includes(l.id),
  ).length;
  return stage1DoneCount >= 3;
}
