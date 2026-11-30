import type { WorldActionCommand } from '../../combat/worldActionBridge';
import type {
  CurriculumStageId,
  DifficultyTier,
  PythonMissionLesson,
} from '../../types/pythonCurriculum';

interface QuickLessonSpec {
  id: string;
  stageId: CurriculumStageId;
  orderInStage: number;
  levelNumber: number;
  title: string;
  topic: string;
  conceptTag: string;
  difficulty: DifficultyTier;
  xpReward: number;
  skillKey: PythonMissionLesson['skillKey'];
  crystalChapterId?: number;
  worldAction?: WorldActionCommand;
  briefing: string;
  starterCode: string;
  hint: string;
  explanation: string;
  conceptIntro: string;
  whyItMatters: string;
  simpleExplanation: string;
  syntax: string;
  exampleCode: string;
  realWorldUse: string;
  solutionCode: string;
  validationCode: string;
  successMessage: string;
}

function makeLesson(spec: QuickLessonSpec): PythonMissionLesson {
  return {
    id: spec.id,
    stageId: spec.stageId,
    orderInStage: spec.orderInStage,
    levelNumber: spec.levelNumber,
    title: spec.title,
    topic: spec.topic,
    conceptTag: spec.conceptTag,
    difficulty: spec.difficulty,
    crystalChapterId: spec.crystalChapterId,
    worldAction: spec.worldAction,
    skillKey: spec.skillKey,
    xpReward: spec.xpReward,
    briefing: spec.briefing,
    starterCode: spec.starterCode,
    hint: spec.hint,
    explanation: spec.explanation,
    teaching: {
      conceptIntro: spec.conceptIntro,
      whyItMatters: spec.whyItMatters,
      simpleExplanation: spec.simpleExplanation,
      syntax: spec.syntax,
      exampleCode: spec.exampleCode,
      lineByLine: [
        { line: spec.syntax.split('\n')[0] ?? spec.syntax, explanation: spec.explanation },
      ],
      realWorldUse: spec.realWorldUse,
    },
    help: {
      simplerExplanation: spec.simpleExplanation,
      extraExampleCode: spec.exampleCode,
      extraExampleNote: 'Run this pattern and adapt the variable names to match the mission brief.',
      hints: [spec.hint],
      stepByStep: [
        '1. Read the mission target variables or function name carefully.',
        `2. Apply the pattern: ${spec.syntax.split('\n')[0] ?? spec.syntax}`,
        '3. Click Run & Submit to test against live Pyodide.',
      ],
      solutionCode: spec.solutionCode,
    },
    validationCode: spec.validationCode,
    successMessage: spec.successMessage,
  };
}

export const STAGE2_TO_8_LESSONS: PythonMissionLesson[] = [
  // ================= STAGE 2: PYTHON FUNDAMENTALS =================
  makeLesson({
    id: 's2-m1',
    stageId: 2,
    orderInStage: 1,
    levelNumber: 18,
    title: 'Comparisons & Logic',
    topic: 'Stage 2 · Control Flow',
    conceptTag: 'Comparison Operators',
    difficulty: 'Easy',
    xpReward: 110,
    skillKey: 'controlFlow',
    briefing:
      'Given shield_charge = 85 and threat_level = 3, compute combat_ready = (shield_charge >= 70) and (threat_level < 5).',
    starterCode: `shield_charge = 85\nthreat_level = 3\n\n# Set combat_ready using >=, <, and "and"\ncombat_ready = False\nprint(combat_ready)\n`,
    hint: 'Use (shield_charge >= 70) and (threat_level < 5).',
    explanation:
      'Comparison operators (>, <, >=, <=, ==, !=) return True or False and combine with and/or/not.',
    conceptIntro: 'Boolean expressions check system thresholds before taking action.',
    whyItMatters:
      'Every turret check, weapon lock, and gate clearance starts as a boolean expression.',
    simpleExplanation: 'Ask Python two yes/no questions and join them with and.',
    syntax: 'ready = (hp >= 70) and (risk < 5)',
    exampleCode: 'fuel = 90\nwarn = False\nok = (fuel >= 50) and (not warn)\nprint(ok)',
    realWorldUse:
      'Flight computers and security interlocks evaluate multiple sensor bounds every millisecond.',
    solutionCode: `shield_charge = 85\nthreat_level = 3\n\ncombat_ready = (shield_charge >= 70) and (threat_level < 5)\nprint(combat_ready)`,
    validationCode: `
val = globals().get("combat_ready")
if val is True:
    __tlp_passed = True
    __tlp_feedback = "Suit threat logic verified: combat_ready is True."
else:
    __tlp_passed = False
    __tlp_feedback = f"Expected combat_ready == True, got {val!r}."
`,
    successMessage: 'Suit threat telemetry calibrated.',
  }),
  makeLesson({
    id: 's2-m2',
    stageId: 2,
    orderInStage: 2,
    levelNumber: 19,
    title: 'Match-Case Dispatch',
    topic: 'Stage 2 · Control Flow',
    conceptTag: 'match-case',
    difficulty: 'Intermediate',
    xpReward: 120,
    skillKey: 'controlFlow',
    briefing:
      'Use Python match-case on mode = "TURBO" to assign power_scale: "ECO" -> 0.5, "TURBO" -> 1.5, default _ -> 1.0.',
    starterCode: `mode = "TURBO"\npower_scale = 1.0\n\n# Use match mode:\n\nprint(power_scale)\n`,
    hint: 'Write match mode: with case "ECO":, case "TURBO":, and case _:.',
    explanation: 'match-case cleanly routes one value against multiple named branches.',
    conceptIntro: 'Structural pattern matching replaces long if/elif chains.',
    whyItMatters: 'Command routers and weapon fire-mode selectors become cleaner and safer.',
    simpleExplanation: 'Check mode against exact labels, with _ as the fallback.',
    syntax: 'match mode:\n    case "TURBO":\n        power_scale = 1.5',
    exampleCode:
      'cmd = "STOP"\nmatch cmd:\n    case "GO":\n        speed = 5\n    case _:\n        speed = 0',
    realWorldUse: 'CLI parsers, game input handlers, and protocol routers use match-case.',
    solutionCode: `mode = "TURBO"\npower_scale = 1.0\n\nmatch mode:\n    case "ECO":\n        power_scale = 0.5\n    case "TURBO":\n        power_scale = 1.5\n    case _:\n        power_scale = 1.0\n\nprint(power_scale)`,
    validationCode: `
ps = globals().get("power_scale")
if "match " in _tlp_user_code and ps == 1.5:
    __tlp_passed = True
    __tlp_feedback = "match-case command dispatch verified (power_scale = 1.5)."
else:
    __tlp_passed = False
    __tlp_feedback = f"Use match-case and ensure power_scale == 1.5, got {ps!r}."
`,
    successMessage: 'Pulse Carbine dispatch mode mapped cleanly.',
  }),
  makeLesson({
    id: 's2-m3',
    stageId: 2,
    orderInStage: 3,
    levelNumber: 20,
    title: 'While Loop Capacitor',
    topic: 'Stage 2 · Loops',
    conceptTag: 'while Loop',
    difficulty: 'Intermediate',
    xpReward: 130,
    skillKey: 'controlFlow',
    briefing:
      'Start with charge = 10 and cycles = 0. Use a while loop to add 15 to charge and 1 to cycles until charge >= 70.',
    starterCode: `charge = 10\ncycles = 0\n\n# Loop while charge < 70\n\nprint("Charge:", charge, "Cycles:", cycles)\n`,
    hint: 'while charge < 70: charge += 15 and cycles += 1.',
    explanation: 'A while loop repeats as long as its condition stays True.',
    conceptIntro: 'while loops run until a target state is reached.',
    whyItMatters: 'Shield regeneration, retries, and polling loops rely on while conditions.',
    simpleExplanation: 'Keep charging 15 at a time until charge hits at least 70.',
    syntax: 'while charge < 70:\n    charge += 15',
    exampleCode: 'n = 0\nwhile n < 3:\n    n += 1\nprint(n)',
    realWorldUse: 'Hardware boot sequences wait in a loop until voltage stabilizes.',
    solutionCode: `charge = 10\ncycles = 0\n\nwhile charge < 70:\n    charge += 15\n    cycles += 1\n\nprint("Charge:", charge, "Cycles:", cycles)`,
    validationCode: `
c = globals().get("charge")
cy = globals().get("cycles")
if "while " in _tlp_user_code and c == 70 and cy == 4:
    __tlp_passed = True
    __tlp_feedback = "Capacitor charged to 70 in 4 cycles."
else:
    __tlp_passed = False
    __tlp_feedback = f"Expected charge=70, cycles=4 using while, got charge={c!r}, cycles={cy!r}."
`,
    successMessage: 'Capacitor charging loop stabilized.',
  }),
  makeLesson({
    id: 's2-m4',
    stageId: 2,
    orderInStage: 4,
    levelNumber: 21,
    title: 'For Loop & Range Scan',
    topic: 'Zone 04 · Northwest Conduit Gate',
    conceptTag: 'for & range()',
    difficulty: 'Intermediate',
    crystalChapterId: 4,
    xpReward: 140,
    skillKey: 'controlFlow',
    worldAction: 'extend_conduit_bridge',
    briefing:
      'A red laser barrier blocks the hidden Northwest Supply Vault. Run a cyclic harmonic check: use a for loop with range(1, 6) to sum 1 through 5 into total_energy (expect 15) to drop the fence and extend the catwalk bridge.',
    starterCode: `total_energy = 0\n\n# Loop i over range(1, 6) and add to total_energy\n\nprint("Total:", total_energy)\n`,
    hint: 'for i in range(1, 6): total_energy += i',
    explanation: 'range(start, stop) generates integers from start up to stop - 1.',
    conceptIntro: 'for loops iterate cleanly over sequences and numeric ranges.',
    whyItMatters: 'Scanning sensor banks, frames, and security frequencies all use for loops.',
    simpleExplanation: 'Visit numbers 1, 2, 3, 4, 5 one by one and add each to total_energy.',
    syntax: 'for i in range(1, 6):\n    total_energy += i',
    exampleCode: 's = 0\nfor k in range(1, 4):\n    s += k\nprint(s)',
    realWorldUse: 'Batch analytics and automated bridge interlocks run deterministic for loops.',
    solutionCode: `total_energy = 0\nfor i in range(1, 6):\n    total_energy += i\nprint("Total:", total_energy)`,
    validationCode: `
te = globals().get("total_energy")
if "for " in _tlp_user_code and "range(" in _tlp_user_code and te == 15:
    __tlp_passed = True
    __tlp_feedback = "Laser barrier dropped & catwalk bridge extended into the NW Supply Vault!"
else:
    __tlp_passed = False
    __tlp_feedback = f"Expected total_energy == 15 using for + range(), got {te!r}."
`,
    successMessage: 'Laser barrier deactivated and catwalk bridge extended.',
  }),
  makeLesson({
    id: 's2-m5',
    stageId: 2,
    orderInStage: 5,
    levelNumber: 22,
    title: 'Break & Continue Filter',
    topic: 'Stage 2 · Loops',
    conceptTag: 'break & continue',
    difficulty: 'Intermediate',
    xpReward: 150,
    skillKey: 'controlFlow',
    briefing:
      'Scan signals = [10, -1, 25, 0, 999, 40]. Skip negatives (<= 0) with continue, stop immediately on 999 with break, and sum valid readings into clean_sum (expect 35).',
    starterCode: `signals = [10, -1, 25, 0, 999, 40]\nclean_sum = 0\n\n# Loop through signals using continue and break\n\nprint("Clean Sum:", clean_sum)\n`,
    hint: 'Check if val == 999: break; elif val <= 0: continue; else: clean_sum += val.',
    explanation: 'continue skips to the next iteration; break exits the loop immediately.',
    conceptIntro: 'Control loop flow mid-stream when corrupt packets or stop sentinels appear.',
    whyItMatters: 'Defensive stream processors discard noise and halt on emergency markers.',
    simpleExplanation: 'Stop completely at 999, skip 0 or negative numbers, add the rest.',
    syntax: 'if x == 999:\n    break\nif x <= 0:\n    continue',
    exampleCode:
      'for x in [2, -5, 999, 8]:\n    if x == 999:\n        break\n    if x < 0:\n        continue\n    print(x)',
    realWorldUse: 'Network packet parsers abort on sentinel headers and skip malformed chunks.',
    solutionCode: `signals = [10, -1, 25, 0, 999, 40]\nclean_sum = 0\n\nfor s in signals:\n    if s == 999:\n        break\n    if s <= 0:\n        continue\n    clean_sum += s\n\nprint("Clean Sum:", clean_sum)`,
    validationCode: `
cs = globals().get("clean_sum")
if "break" in _tlp_user_code and "continue" in _tlp_user_code and cs == 35:
    __tlp_passed = True
    __tlp_feedback = "Signal stream sanitized with break & continue (clean_sum = 35)."
else:
    __tlp_passed = False
    __tlp_feedback = f"Use break and continue so clean_sum == 35, got {cs!r}."
`,
    successMessage: 'Signal filter active.',
  }),

  // ================= STAGE 3: DATA STRUCTURES =================
  makeLesson({
    id: 's3-m1',
    stageId: 3,
    orderInStage: 1,
    levelNumber: 23,
    title: 'String Cleaning Methods',
    topic: 'Stage 3 · Data Structures',
    conceptTag: 'String Methods',
    difficulty: 'Easy',
    xpReward: 140,
    skillKey: 'dataStructures',
    briefing:
      'Clean raw_log = "  sector-01:online  " by stripping whitespace, converting to uppercase, and replacing ":" with " -> " into clean_log.',
    starterCode: `raw_log = "  sector-01:online  "\nclean_log = ""\n\n# Chain .strip(), .upper(), and .replace(":", " -> ")\n\nprint(clean_log)\n`,
    hint: 'raw_log.strip().upper().replace(":", " -> ")',
    explanation: 'String methods return a new cleaned string without mutating the original.',
    conceptIntro: 'Text data from sensors and APIs almost always needs trimming and formatting.',
    whyItMatters: 'Clean string normalization prevents subtle lookup and auth bugs.',
    simpleExplanation: 'Strip outer spaces, uppercase letters, and swap ":" for " -> ".',
    syntax: 'clean = text.strip().upper().replace(":", " -> ")',
    exampleCode: 'msg = " ok:1 ".strip().upper()\nprint(msg)',
    realWorldUse: 'Log sanitizers and search normalizers chain string methods constantly.',
    solutionCode: `raw_log = "  sector-01:online  "\nclean_log = raw_log.strip().upper().replace(":", " -> ")\nprint(clean_log)`,
    validationCode: `
cl = globals().get("clean_log")
if cl == "SECTOR-01 -> ONLINE":
    __tlp_passed = True
    __tlp_feedback = "Log sanitized: SECTOR-01 -> ONLINE."
else:
    __tlp_passed = False
    __tlp_feedback = f"Expected 'SECTOR-01 -> ONLINE', got {cl!r}."
`,
    successMessage: 'Telemetry logs normalized.',
  }),
  makeLesson({
    id: 's3-m2',
    stageId: 3,
    orderInStage: 2,
    levelNumber: 24,
    title: 'Lists & Slicing',
    topic: 'Zone 05 · Courtyard Robotics Mainframe',
    conceptTag: 'Lists & Slicing',
    difficulty: 'Intermediate',
    crystalChapterId: 5,
    worldAction: 'reboot_courtyard_allies',
    xpReward: 150,
    skillKey: 'dataStructures',
    briefing:
      'Three fallen maintenance robots in the Courtyard wait for a boot sequence. Append "N5" to nodes = ["N1", "N2", "N3", "N4"] and slice indices 1:4 into priority_nodes to power all 3 units back upright.',
    starterCode: `nodes = ["N1", "N2", "N3", "N4"]\n# Append "N5" and slice indices 1:4 into priority_nodes\npriority_nodes = []\nprint(priority_nodes)\n`,
    hint: 'nodes.append("N5") then priority_nodes = nodes[1:4].',
    explanation:
      'Lists are mutable ordered collections; slice syntax list[start:end] extracts sublists.',
    conceptIntro: 'Lists store ordered items you can grow, sort, and slice.',
    whyItMatters: 'Inventories, robot squads, and mission queues are managed as lists.',
    simpleExplanation: 'Add "N5" to the end, then take elements 1, 2, and 3.',
    syntax: 'items.append("N5")\nsub = items[1:4]',
    exampleCode: 'a = [10, 20, 30, 40]\na.append(50)\nprint(a[1:4])',
    realWorldUse: 'Pagination, queues, and leaderboards rely on list indexing and slicing.',
    solutionCode: `nodes = ["N1", "N2", "N3", "N4"]\nnodes.append("N5")\npriority_nodes = nodes[1:4]\nprint(priority_nodes)`,
    validationCode: `
pn = globals().get("priority_nodes")
if pn == ["N2", "N3", "N4"]:
    __tlp_passed = True
    __tlp_feedback = "Courtyard Robotics Bay restored: all 3 maintenance bots stand upright!"
else:
    __tlp_passed = False
    __tlp_feedback = f"Expected ['N2', 'N3', 'N4'], got {pn!r}."
`,
    successMessage: 'Fallen Courtyard maintenance robots rebooted upright.',
  }),
  makeLesson({
    id: 's3-m3',
    stageId: 3,
    orderInStage: 3,
    levelNumber: 25,
    title: 'Tuples & Unique Sets',
    topic: 'Stage 3 · Data Structures',
    conceptTag: 'Tuples & Sets',
    difficulty: 'Intermediate',
    xpReward: 160,
    skillKey: 'dataStructures',
    briefing:
      'Store fixed anchor coordinates coords = (15, -28) as a tuple, and deduplicate codes = ["A", "B", "A", "C", "B"] into a set unique_codes.',
    starterCode: `codes = ["A", "B", "A", "C", "B"]\ncoords = ()\nunique_codes = set()\n\n# Set coords tuple and deduplicate codes\n`,
    hint: 'coords = (15, -28) and unique_codes = set(codes).',
    explanation: 'Tuples () are immutable fixed pairs; sets {} automatically remove duplicates.',
    conceptIntro: 'Choose tuples for fixed records and sets for uniqueness.',
    whyItMatters: 'Deduplicating user tags or GPS waypoints runs in O(1) lookup with sets.',
    simpleExplanation: 'Use parentheses for fixed coords and set(codes) to drop duplicates.',
    syntax: 'coords = (15, -28)\nunique_codes = set(codes)',
    exampleCode: 'pt = (4, 9)\ns = set(["x", "x", "y"])\nprint(len(s))',
    realWorldUse: 'Deduplicating telemetry events and storing immutable coordinates.',
    solutionCode: `codes = ["A", "B", "A", "C", "B"]\ncoords = (15, -28)\nunique_codes = set(codes)`,
    validationCode: `
co = globals().get("coords")
uc = globals().get("unique_codes")
if isinstance(co, tuple) and co == (15, -28) and isinstance(uc, set) and uc == {"A", "B", "C"}:
    __tlp_passed = True
    __tlp_feedback = "Tuple anchor and unique Set verified."
else:
    __tlp_passed = False
    __tlp_feedback = f"Expected coords=(15, -28) tuple and unique_codes={{'A','B','C'}}, got {co!r}, {uc!r}."
`,
    successMessage: 'Coordinate locks and deduplicated codes saved.',
  }),
  makeLesson({
    id: 's3-m4',
    stageId: 3,
    orderInStage: 4,
    levelNumber: 26,
    title: 'List Comprehensions',
    topic: 'Stage 3 · Data Structures',
    conceptTag: 'Comprehensions',
    difficulty: 'Intermediate',
    xpReward: 175,
    skillKey: 'dataStructures',
    briefing:
      'Given volts = [110, 240, 180, 260, 225], use a list comprehension to build safe_volts containing only values >= 220 doubled (v * 2).',
    starterCode: `volts = [110, 240, 180, 260, 225]\nsafe_volts = []\n\n# Rewrite using a list comprehension\n\nprint(safe_volts)\n`,
    hint: '[v * 2 for v in volts if v >= 220]',
    explanation:
      'List comprehensions build filtered, transformed lists in one readable expression.',
    conceptIntro: 'Transform and filter collections concisely in idiomatic Python.',
    whyItMatters: 'Python engineers use comprehensions daily for clean data pipelines.',
    simpleExplanation: 'Take each v in volts if v >= 220, and keep v * 2.',
    syntax: '[expr for item in items if cond]',
    exampleCode: 'nums = [1, 2, 3, 4]\nevens = [n * 10 for n in nums if n % 2 == 0]',
    realWorldUse: 'Fast in-memory filtering of API responses and sensor arrays.',
    solutionCode: `volts = [110, 240, 180, 260, 225]\nsafe_volts = [v * 2 for v in volts if v >= 220]\nprint(safe_volts)`,
    validationCode: `
sv = globals().get("safe_volts")
if "[" in _tlp_user_code and "for " in _tlp_user_code and sv == [480, 520, 450]:
    __tlp_passed = True
    __tlp_feedback = "List comprehension verified: [480, 520, 450]."
else:
    __tlp_passed = False
    __tlp_feedback = f"Use a list comprehension producing [480, 520, 450], got {sv!r}."
`,
    successMessage: 'Voltage comprehension filter deployed.',
  }),

  // ================= STAGE 4: FUNCTIONS & MODULAR CODE =================
  makeLesson({
    id: 's4-m1',
    stageId: 4,
    orderInStage: 2,
    levelNumber: 27,
    title: 'Default & *args Power Sum',
    topic: 'Stage 4 · Functions',
    conceptTag: '*args & Defaults',
    difficulty: 'Intermediate',
    xpReward: 185,
    skillKey: 'controlFlow',
    briefing:
      'Define boost_sum(*cells, multiplier=1) that sums any number of cell arguments and multiplies the total by multiplier.',
    starterCode: `def boost_sum(*cells, multiplier=1):\n    # Sum cells and multiply by multiplier\n    return 0\n\nprint(boost_sum(10, 20, 5, multiplier=2))\n`,
    hint: 'return sum(cells) * multiplier',
    explanation:
      '*cells collects variable positional arguments as a tuple; default values make parameters optional.',
    conceptIntro: 'Flexible functions accept any count of inputs cleanly.',
    whyItMatters: 'Utility APIs and math aggregators support optional flags and variable inputs.',
    simpleExplanation: 'sum(cells) totals everything passed in, then * multiplier scales it.',
    syntax: 'def fn(*args, scale=1):\n    return sum(args) * scale',
    exampleCode: 'def total(*nums, bonus=0):\n    return sum(nums) + bonus',
    realWorldUse: 'Logging frameworks, decorators, and numeric helpers use *args and defaults.',
    solutionCode: `def boost_sum(*cells, multiplier=1):\n    return sum(cells) * multiplier`,
    validationCode: `
fn = globals().get("boost_sum")
if callable(fn) and fn(10, 20, 5, multiplier=2) == 70 and fn(5, 5) == 10:
    __tlp_passed = True
    __tlp_feedback = "Variadic *cells and default multiplier verified."
else:
    __tlp_passed = False
    __tlp_feedback = "Ensure boost_sum(10, 20, 5, multiplier=2) == 70 and boost_sum(5, 5) == 10."
`,
    successMessage: 'Modular power aggregator registered.',
  }),
  makeLesson({
    id: 's4-m2',
    stageId: 4,
    orderInStage: 3,
    levelNumber: 28,
    title: 'Lambda Sorting Key',
    topic: 'Stage 4 · Functions',
    conceptTag: 'Lambda Functions',
    difficulty: 'Intermediate',
    xpReward: 190,
    skillKey: 'controlFlow',
    briefing:
      'Sort drones = [{"id": "D2", "hp": 30}, {"id": "D1", "hp": 90}, {"id": "D3", "hp": 15}] by ascending "hp" into sorted_drones using sorted(..., key=lambda ...).',
    starterCode: `drones = [{"id": "D2", "hp": 30}, {"id": "D1", "hp": 90}, {"id": "D3", "hp": 15}]\nsorted_drones = []\n\n# Use sorted(drones, key=lambda d: d["hp"])\n`,
    hint: 'sorted_drones = sorted(drones, key=lambda d: d["hp"])',
    explanation: 'lambda creates a small anonymous one-line function useful as a sort key.',
    conceptIntro: 'Pass inline key functions directly into sorted(), min(), or max().',
    whyItMatters: 'Target prioritization sorts weakest or closest threats in one line.',
    simpleExplanation: 'Tell sorted() to compare each drone by its "hp" value.',
    syntax: 'sorted(items, key=lambda x: x["hp"])',
    exampleCode: 'pts = sorted([{"v": 9}, {"v": 2}], key=lambda p: p["v"])',
    realWorldUse: 'Sorting database rows, search results, and combat targets by priority.',
    solutionCode: `drones = [{"id": "D2", "hp": 30}, {"id": "D1", "hp": 90}, {"id": "D3", "hp": 15}]\nsorted_drones = sorted(drones, key=lambda d: d["hp"])`,
    validationCode: `
sd = globals().get("sorted_drones")
if "lambda" in _tlp_user_code and isinstance(sd, list) and [d["id"] for d in sd] == ["D3", "D2", "D1"]:
    __tlp_passed = True
    __tlp_feedback = "Targets prioritized lowest-HP first: D3 -> D2 -> D1."
else:
    __tlp_passed = False
    __tlp_feedback = f"Use lambda to sort by hp ascending, got {sd!r}."
`,
    successMessage: 'Combat target priority sorter calibrated.',
  }),
  makeLesson({
    id: 's4-m3',
    stageId: 4,
    orderInStage: 4,
    levelNumber: 29,
    title: 'Recursive Factorial Key',
    topic: 'Stage 4 · Functions',
    conceptTag: 'Recursion',
    difficulty: 'Advanced',
    xpReward: 200,
    skillKey: 'controlFlow',
    briefing:
      'Write a recursive function factorial(n) that returns 1 when n <= 1, otherwise n * factorial(n - 1).',
    starterCode: `def factorial(n):\n    # Base case n <= 1 returns 1; recursive step returns n * factorial(n - 1)\n    return 1\n\nprint(factorial(5))\n`,
    hint: 'if n <= 1: return 1; return n * factorial(n - 1)',
    explanation: 'Recursion solves a problem by reducing it toward a base case.',
    conceptIntro:
      'A function calls itself on a smaller subproblem until reaching a base condition.',
    whyItMatters: 'Directory trees, AST parsers, and graph traversal rely on recursion.',
    simpleExplanation: 'Stop at 1, otherwise multiply n by factorial of n - 1.',
    syntax: 'if n <= 1:\n    return 1\nreturn n * factorial(n - 1)',
    exampleCode:
      'def countdown(n):\n    if n <= 0:\n        return 0\n    return n + countdown(n - 1)',
    realWorldUse: 'File-system crawlers and JSON tree walkers use recursive calls.',
    solutionCode: `def factorial(n):\n    if n <= 1:\n        return 1\n    return n * factorial(n - 1)`,
    validationCode: `
fn = globals().get("factorial")
if callable(fn) and fn(5) == 120 and fn(1) == 1 and fn(0) == 1:
    __tlp_passed = True
    __tlp_feedback = "Recursive factorial(5) == 120 verified."
else:
    __tlp_passed = False
    __tlp_feedback = "Ensure factorial(5)==120 and factorial(0)==1."
`,
    successMessage: 'Recursive cipher key validated.',
  }),

  // ================= STAGE 5: INTERMEDIATE & ADVANCED PYTHON =================
  makeLesson({
    id: 's5-m1',
    stageId: 5,
    orderInStage: 1,
    levelNumber: 30,
    title: 'Exception Guard (try/except)',
    topic: 'Zone 08 · East Boulevard Steam Relay',
    conceptTag: 'try / except',
    difficulty: 'Intermediate',
    crystalChapterId: 8,
    worldAction: 'cool_east_vents',
    xpReward: 200,
    skillKey: 'architecture',
    briefing:
      'Superheated steam vents on East Boulevard crash every time valve flow hits zero. Write safe_divide(a, b) with try/except ZeroDivisionError returning a / b normally or "ERR_ZERO" when b == 0 to vent and cool the rupture.',
    starterCode: `def safe_divide(a, b):\n    # Use try / except ZeroDivisionError\n    pass\n\nprint(safe_divide(10, 2), safe_divide(10, 0))\n`,
    hint: 'try: return a / b except ZeroDivisionError: return "ERR_ZERO"',
    explanation: 'try/except prevents crashes when invalid runtime inputs occur.',
    conceptIntro: 'Catch specific exceptions cleanly instead of crashing the whole subsystem.',
    whyItMatters:
      'ZeroDivisionError, ValueError, and network timeouts happen in real production apps.',
    simpleExplanation: 'Try dividing; if b is 0, catch ZeroDivisionError and return "ERR_ZERO".',
    syntax: 'try:\n    return a / b\nexcept ZeroDivisionError:\n    return "ERR_ZERO"',
    exampleCode: 'try:\n    x = int("bad")\nexcept ValueError:\n    x = 0',
    realWorldUse: 'Resilient APIs and embedded controllers wrap risky operations in try/except.',
    solutionCode: `def safe_divide(a, b):\n    try:\n        return a / b\n    except ZeroDivisionError:\n        return "ERR_ZERO"`,
    validationCode: `
fn = globals().get("safe_divide")
if "try:" in _tlp_user_code and callable(fn) and fn(10, 2) == 5 and fn(10, 0) == "ERR_ZERO":
    __tlp_passed = True
    __tlp_feedback = "ZeroDivisionError safeguard active — East steam rupture cooled & streetlights lit!"
else:
    __tlp_passed = False
    __tlp_feedback = "Use try/except ZeroDivisionError returning a/b or 'ERR_ZERO'."
`,
    successMessage: 'East thermal steam rupture cooled and grid stabilized.',
  }),
  makeLesson({
    id: 's5-m2',
    stageId: 5,
    orderInStage: 2,
    levelNumber: 31,
    title: 'JSON Serialization',
    topic: 'Stage 5 · Files & JSON',
    conceptTag: 'json module',
    difficulty: 'Intermediate',
    xpReward: 210,
    skillKey: 'dataStructures',
    briefing:
      'Import json, serialize payload = {"sector": 1, "active": True} into json_text with json.dumps(), and parse it back into parsed_obj with json.loads().',
    starterCode: `import json\npayload = {"sector": 1, "active": True}\n\njson_text = ""\nparsed_obj = {}\n`,
    hint: 'json_text = json.dumps(payload) and parsed_obj = json.loads(json_text).',
    explanation:
      'json.dumps converts Python dicts/lists to JSON strings; json.loads parses JSON back.',
    conceptIntro: 'JSON is the universal format for saving state and talking to web APIs.',
    whyItMatters: 'Save files, configs, and REST payloads all travel as JSON.',
    simpleExplanation: 'Use dumps() to encode to text, and loads() to decode back.',
    syntax: 'txt = json.dumps(obj)\nobj2 = json.loads(txt)',
    exampleCode: 'import json\ns = json.dumps({"ok": True})\nprint(json.loads(s)["ok"])',
    realWorldUse: 'Every REST API and configuration serializer relies on JSON.',
    solutionCode: `import json\npayload = {"sector": 1, "active": True}\n\njson_text = json.dumps(payload)\nparsed_obj = json.loads(json_text)`,
    validationCode: `
jt = globals().get("json_text")
po = globals().get("parsed_obj")
if isinstance(jt, str) and '"sector"' in jt and po == {"sector": 1, "active": True}:
    __tlp_passed = True
    __tlp_feedback = "JSON encode/decode round-trip verified."
else:
    __tlp_passed = False
    __tlp_feedback = f"Check json.dumps and json.loads: got jt={jt!r}, po={po!r}."
`,
    successMessage: 'JSON telemetry serializer online.',
  }),
  makeLesson({
    id: 's5-m3',
    stageId: 5,
    orderInStage: 3,
    levelNumber: 32,
    title: 'Yield Generator & Regex',
    topic: 'Stage 5 · Generators & Regex',
    conceptTag: 'yield & re',
    difficulty: 'Advanced',
    xpReward: 225,
    skillKey: 'architecture',
    briefing:
      'Import re and write pulse_ids(n) using yield to generate "P1".."Pn", then extract all digits from "NODE-42-SEC-9" via re.findall(r"\\d+", ...) into found_nums.',
    starterCode: `import re\n\ndef pulse_ids(n):\n    for i in range(1, n + 1):\n        pass  # yield f"P{i}"\n\nfound_nums = []\n`,
    hint: 'Replace pass with yield f"P{i}" and set found_nums = re.findall(r"\\d+", "NODE-42-SEC-9").',
    explanation: 'Generators yield values lazily one at a time; re.findall matches regex patterns.',
    conceptIntro: 'Combine memory-efficient generators with pattern-matching regex.',
    whyItMatters: 'Streaming gigabyte logs requires generators and regex extraction.',
    simpleExplanation: 'Use yield inside the loop and re.findall(r"\\d+", text) to grab numbers.',
    syntax: 'yield f"P{i}"\nre.findall(r"\\d+", text)',
    exampleCode: 'import re\nprint(re.findall(r"\\d+", "A12B3"))',
    realWorldUse: 'Log scrapers and stream pipelines combine generators with regex.',
    solutionCode: `import re\n\ndef pulse_ids(n):\n    for i in range(1, n + 1):\n        yield f"P{i}"\n\nfound_nums = re.findall(r"\\d+", "NODE-42-SEC-9")`,
    validationCode: `
fn = globals().get("pulse_ids")
nums = globals().get("found_nums")
if "yield " in _tlp_user_code and callable(fn) and list(fn(3)) == ["P1", "P2", "P3"] and nums == ["42", "9"]:
    __tlp_passed = True
    __tlp_feedback = "Generator yield & regex extraction verified."
else:
    __tlp_passed = False
    __tlp_feedback = f"Check yield and re.findall: list(pulse_ids(3)) vs found_nums={nums!r}."
`,
    successMessage: 'Stream generator & regex scanner calibrated.',
  }),

  // ================= STAGE 6: OBJECT-ORIENTED PROGRAMMING (THE RISE OF OOP) =================
  makeLesson({
    id: 's6-m1',
    stageId: 6,
    orderInStage: 1,
    levelNumber: 33,
    title: 'OOP: Class & __init__',
    topic: 'Zone 09 · Southeast Defense Bastion',
    conceptTag: 'Classes & Objects',
    difficulty: 'Intermediate',
    crystalChapterId: 9,
    worldAction: 'deploy_oop_defense_tower',
    xpReward: 230,
    skillKey: 'architecture',
    briefing:
      'Deploy the Southeast Plasma Defense Tower using an Object-Oriented blueprint. Create class Turret with __init__(self, name, ammo=10) storing self.name and self.ammo, plus fire(self) reducing ammo by 1 (if > 0) and returning self.ammo.',
    starterCode: `class Turret:\n    def __init__(self, name, ammo=10):\n        pass\n\n    def fire(self):\n        pass\n\nt = Turret("Alpha", 5)\nprint(t.fire())\n`,
    hint: 'Store self.name = name and self.ammo = ammo; in fire(), decrement if self.ammo > 0 and return self.ammo.',
    explanation:
      'Classes bundle data attributes (self.ammo) and behavior methods (fire) in one blueprint.',
    conceptIntro: 'Object-Oriented Programming models real game units as self-contained objects.',
    whyItMatters: 'Drones, turrets, weapons, and inventory items scale cleanly with classes.',
    simpleExplanation: '__init__ sets up attributes on self; methods read and update self.',
    syntax: 'class Turret:\n    def __init__(self, name):\n        self.name = name',
    exampleCode: 'class Bot:\n    def __init__(self, hp):\n        self.hp = hp',
    realWorldUse: 'Game entities, GUI widgets, and ORM models are built as OOP classes.',
    solutionCode: `class Turret:\n    def __init__(self, name, ammo=10):\n        self.name = name\n        self.ammo = ammo\n\n    def fire(self):\n        if self.ammo > 0:\n            self.ammo -= 1\n        return self.ammo`,
    validationCode: `
T = globals().get("Turret")
if isinstance(T, type):
    inst = T("Alpha", 2)
    a1 = inst.fire()
    a2 = inst.fire()
    a3 = inst.fire()
    if inst.name == "Alpha" and a1 == 1 and a2 == 0 and a3 == 0:
        __tlp_passed = True
        __tlp_feedback = "OOP Turret blueprint compiled — twin plasma defense cannons deploying!"
    else:
        __tlp_passed = False
        __tlp_feedback = f"Unexpected turret ammo sequence: {a1}, {a2}, {a3}."
else:
    __tlp_passed = False
    __tlp_feedback = "Define class Turret."
`,
    successMessage: 'OOP Defense Tower deployed and armed.',
  }),
  makeLesson({
    id: 's6-m2',
    stageId: 6,
    orderInStage: 2,
    levelNumber: 34,
    title: 'OOP: Inheritance & Polymorphism',
    topic: 'Stage 6 · Rise of OOP',
    conceptTag: 'Inheritance',
    difficulty: 'Advanced',
    xpReward: 250,
    skillKey: 'architecture',
    worldAction: 'drop_boss_shield',
    briefing:
      'Create base class Unit with speak(self) returning "UNIT" and subclass GuardBot(Unit) overriding speak(self) to return "PROTECT". Override breaks the Sentinel shield!',
    starterCode: `class Unit:\n    def speak(self):\n        return "UNIT"\n\n# Define GuardBot inheriting from Unit and overriding speak()\n`,
    hint: 'class GuardBot(Unit): def speak(self): return "PROTECT"',
    explanation:
      'Subclasses inherit parent attributes/methods and override specific methods cleanly.',
    conceptIntro: 'Share common logic in a base class while specializing subclass behavior.',
    whyItMatters: 'All enemy types can share take_damage() while customizing attack().',
    simpleExplanation: 'Put (Unit) after GuardBot and define speak(self) returning "PROTECT".',
    syntax: 'class Child(Parent):\n    def speak(self):\n        return "PROTECT"',
    exampleCode:
      'class A:\n    def ping(self): return 1\nclass B(A):\n    def ping(self): return 2',
    realWorldUse: 'Framework plugins, UI components, and game AI hierarchies use inheritance.',
    solutionCode: `class Unit:\n    def speak(self):\n        return "UNIT"\n\nclass GuardBot(Unit):\n    def speak(self):\n        return "PROTECT"`,
    validationCode: `
U = globals().get("Unit")
G = globals().get("GuardBot")
if isinstance(U, type) and isinstance(G, type) and issubclass(G, U) and U().speak() == "UNIT" and G().speak() == "PROTECT":
    __tlp_passed = True
    __tlp_feedback = "Polymorphic override verified — Vault Sentinel energy shield disabled!"
else:
    __tlp_passed = False
    __tlp_feedback = "Ensure GuardBot inherits Unit and overrides speak() -> 'PROTECT'."
`,
    successMessage: 'OOP inheritance override dropped enemy shielding.',
  }),
  makeLesson({
    id: 's6-m3',
    stageId: 6,
    orderInStage: 3,
    levelNumber: 35,
    title: 'OOP: @property & Magic Methods',
    topic: 'Stage 6 · Rise of OOP',
    conceptTag: 'Encapsulation & Dunder',
    difficulty: 'Advanced',
    xpReward: 260,
    skillKey: 'architecture',
    briefing:
      'Define class BatteryPack(level) with protected _level, @property level returning _level, and __str__ returning f"Battery:{self._level}%".',
    starterCode: `class BatteryPack:\n    def __init__(self, level):\n        self._level = max(0, min(100, level))\n\n    # Add @property def level(self) and def __str__(self)\n`,
    hint: '@property def level(self): return self._level and def __str__(self): return f"Battery:{self._level}%"',
    explanation:
      'Properties encapsulate internal attributes safely; __str__ formats readable string representations.',
    conceptIntro:
      'Use @property for controlled attribute access and dunder methods for Pythonic objects.',
    whyItMatters: 'Encapsulation guarantees health/charge can never exceed valid invariants.',
    simpleExplanation: 'Expose _level via @property and format __str__ with an f-string.',
    syntax: '@property\ndef level(self):\n    return self._level',
    exampleCode:
      'class Box:\n    def __init__(self, v): self._v = v\n    def __str__(self): return f"Box:{self._v}"',
    realWorldUse: 'Clean domain models validate invariants inside properties.',
    solutionCode: `class BatteryPack:\n    def __init__(self, level):\n        self._level = max(0, min(100, level))\n\n    @property\n    def level(self):\n        return self._level\n\n    def __str__(self):\n        return f"Battery:{self._level}%"`,
    validationCode: `
BP = globals().get("BatteryPack")
if isinstance(BP, type):
    b = BP(140)
    if b.level == 100 and str(b) == "Battery:100%":
        __tlp_passed = True
        __tlp_feedback = "Encapsulation @property and __str__ verified."
    else:
        __tlp_passed = False
        __tlp_feedback = f"Expected level=100 and str='Battery:100%', got {b.level!r}, {str(b)!r}."
else:
    __tlp_passed = False
    __tlp_feedback = "Define class BatteryPack."
`,
    successMessage: 'OOP encapsulation module sealed.',
  }),

  // ================= STAGE 7: ALGORITHMS, DATABASES & SYSTEMS =================
  makeLesson({
    id: 's7-m1',
    stageId: 7,
    orderInStage: 1,
    levelNumber: 36,
    title: 'Binary Search Algorithm',
    topic: 'Stage 7 · Beyond the Code',
    conceptTag: 'Binary Search O(log n)',
    difficulty: 'Advanced',
    xpReward: 270,
    skillKey: 'architecture',
    briefing:
      'Implement binary_search(arr, target) on a sorted integer list returning the index of target or -1 if absent.',
    starterCode: `def binary_search(arr, target):\n    lo, hi = 0, len(arr) - 1\n    # Loop while lo <= hi and halve the search interval\n    return -1\n\nprint(binary_search([10, 20, 35, 50, 80], 35))\n`,
    hint: 'mid = (lo + hi) // 2; return mid if arr[mid] == target else adjust lo or hi.',
    explanation: 'Binary search achieves O(log n) lookup by halving sorted intervals each step.',
    conceptIntro: 'Algorithmic efficiency turns million-item scans into 20 comparisons.',
    whyItMatters:
      'Database indexes, routing tables, and game spatial trees rely on logarithmic search.',
    simpleExplanation:
      'Check middle index; if too small move lo = mid + 1, if too large move hi = mid - 1.',
    syntax: 'mid = (lo + hi) // 2',
    exampleCode: 'lo, hi = 0, 4\nmid = (lo + hi) // 2',
    realWorldUse: 'B-tree index lookups in PostgreSQL and SQLite.',
    solutionCode: `def binary_search(arr, target):\n    lo, hi = 0, len(arr) - 1\n    while lo <= hi:\n        mid = (lo + hi) // 2\n        if arr[mid] == target:\n            return mid\n        if arr[mid] < target:\n            lo = mid + 1\n        else:\n            hi = mid - 1\n    return -1`,
    validationCode: `
fn = globals().get("binary_search")
if callable(fn) and fn([10, 20, 35, 50, 80], 35) == 2 and fn([10, 20, 35], 99) == -1:
    __tlp_passed = True
    __tlp_feedback = "O(log n) Binary Search passed all test cases."
else:
    __tlp_passed = False
    __tlp_feedback = "Ensure binary_search returns exact index or -1."
`,
    successMessage: 'O(log n) search engine compiled.',
  }),
  makeLesson({
    id: 's7-m2',
    stageId: 7,
    orderInStage: 2,
    levelNumber: 37,
    title: 'In-Memory SQLite Query',
    topic: 'Stage 7 · Beyond the Code',
    conceptTag: 'SQLite Database',
    difficulty: 'Advanced',
    xpReward: 280,
    skillKey: 'dataStructures',
    briefing:
      'Use Python’s built-in sqlite3 (":memory:") to create table nodes(id TEXT, power INT), insert ("CORE", 95) and ("AUX", 40), and query rows with power >= 50 into high_nodes.',
    starterCode: `import sqlite3\n\nconn = sqlite3.connect(":memory:")\ncur = conn.cursor()\n# Create table, insert 2 rows, and fetchall where power >= 50\nhigh_nodes = []\n`,
    hint: 'cur.execute("CREATE TABLE nodes (id TEXT, power INT)"); insert rows; high_nodes = cur.execute("SELECT id, power FROM nodes WHERE power >= 50").fetchall()',
    explanation: 'sqlite3 ships built right into Python for structured relational SQL queries.',
    conceptIntro: 'Persist and query structured records with SQL inside Python.',
    whyItMatters: 'Local caches, telemetry ledgers, and backend services use SQL queries.',
    simpleExplanation:
      'Open :memory:, create table, insert both rows, and SELECT WHERE power >= 50.',
    syntax: 'cur.execute("SELECT id, power FROM nodes WHERE power >= 50").fetchall()',
    exampleCode:
      'import sqlite3\nc = sqlite3.connect(":memory:")\nc.execute("CREATE TABLE t(x INT)")\nc.execute("INSERT INTO t VALUES (5)")\nprint(c.execute("SELECT * FROM t").fetchall())',
    realWorldUse: 'Mobile apps, desktop tools, and embedded Python servers ship SQLite.',
    solutionCode: `import sqlite3\n\nconn = sqlite3.connect(":memory:")\ncur = conn.cursor()\ncur.execute("CREATE TABLE nodes (id TEXT, power INT)")\ncur.execute("INSERT INTO nodes VALUES ('CORE', 95)")\ncur.execute("INSERT INTO nodes VALUES ('AUX', 40)")\nhigh_nodes = cur.execute("SELECT id, power FROM nodes WHERE power >= 50").fetchall()`,
    validationCode: `
hn = globals().get("high_nodes")
if hn == [("CORE", 95)]:
    __tlp_passed = True
    __tlp_feedback = "SQLite relational query verified: [('CORE', 95)]."
else:
    __tlp_passed = False
    __tlp_feedback = f"Expected [('CORE', 95)], got {hn!r}."
`,
    successMessage: 'Sector SQLite ledger operational.',
  }),

  // ================= STAGE 8: REAL-WORLD CAPSTONE PROJECTS =================
  makeLesson({
    id: 's8-m1',
    stageId: 8,
    orderInStage: 1,
    levelNumber: 38,
    title: 'OOP Supply Ledger Project',
    topic: 'Stage 8 · Real-World Project',
    conceptTag: 'OOP Inventory System',
    difficulty: 'Expert',
    xpReward: 300,
    skillKey: 'architecture',
    briefing:
      'Build class SupplyVault with add(item, qty) and count(item) tracking stock safely inside a dictionary.',
    starterCode: `class SupplyVault:\n    def __init__(self):\n        self.stock = {}\n\n    def add(self, item, qty):\n        pass\n\n    def count(self, item):\n        return 0\n`,
    hint: 'self.stock[item] = self.stock.get(item, 0) + qty; return self.stock.get(item, 0).',
    explanation: 'Combining OOP classes with dict.get() builds clean, bug-free stateful services.',
    conceptIntro:
      'Assemble classes, dictionaries, and safe default lookups into a mini application.',
    whyItMatters: 'Inventory managers, carts, and resource schedulers follow this exact pattern.',
    simpleExplanation: 'Use .get(item, 0) to safely accumulate or read quantities.',
    syntax: 'self.stock[item] = self.stock.get(item, 0) + qty',
    exampleCode: 'd = {}\nd["cell"] = d.get("cell", 0) + 2\nprint(d.get("missing", 0))',
    realWorldUse: 'Warehouse APIs, game inventories, and shopping cart services.',
    solutionCode: `class SupplyVault:\n    def __init__(self):\n        self.stock = {}\n\n    def add(self, item, qty):\n        self.stock[item] = self.stock.get(item, 0) + qty\n\n    def count(self, item):\n        return self.stock.get(item, 0)`,
    validationCode: `
SV = globals().get("SupplyVault")
if isinstance(SV, type):
    v = SV()
    v.add("cell", 2)
    v.add("cell", 3)
    if v.count("cell") == 5 and v.count("medkit") == 0:
        __tlp_passed = True
        __tlp_feedback = "OOP SupplyVault capstone system verified!"
    else:
        __tlp_passed = False
        __tlp_feedback = f"Unexpected counts: cell={v.count('cell')!r}, medkit={v.count('medkit')!r}."
else:
    __tlp_passed = False
    __tlp_feedback = "Define class SupplyVault."
`,
    successMessage: 'SupplyVault engineering system certified.',
  }),

  // ================= EXPANDED LEVEL 2: ADVANCED CONTROL FLOW =================
  makeLesson({
    id: 's2-m6',
    stageId: 2,
    orderInStage: 6,
    levelNumber: 39,
    title: 'Grid Status Evaluation (if/elif/else)',
    topic: 'Stage 2 · Control Flow',
    conceptTag: 'if/elif/else branching',
    difficulty: 'Intermediate',
    xpReward: 145,
    skillKey: 'controlFlow',
    briefing:
      'Evaluate grid_voltage = 215. Using if/elif/else, assign status = "OPTIMAL" if voltage >= 240, "STABLE" if voltage >= 200, otherwise "CRITICAL".',
    starterCode: `grid_voltage = 215\nstatus = "UNKNOWN"\n\n# Use if/elif/else to evaluate grid_voltage\n\nprint("Status:", status)\n`,
    hint: 'if grid_voltage >= 240: status = "OPTIMAL" elif grid_voltage >= 200: status = "STABLE" else: status = "CRITICAL"',
    explanation: 'if/elif/else branches test multiple sequential conditions until one matches.',
    conceptIntro: 'Multi-branch conditionals allow your program to handle a spectrum of states.',
    whyItMatters: 'System monitors categorize health, weather, and power tiers into distinct statuses.',
    simpleExplanation: 'Check highest threshold first, then middle threshold, then fallback else.',
    syntax: 'if val >= 240:\n    res = "HIGH"\nelif val >= 200:\n    res = "MID"\nelse:\n    res = "LOW"',
    exampleCode: 'v = 210\nif v >= 240:\n    s = "A"\nelif v >= 200:\n    s = "B"\nelse:\n    s = "C"\nprint(s)',
    realWorldUse: 'Health monitors categorize battery and server loads into status tiers.',
    solutionCode: `grid_voltage = 215\nstatus = "UNKNOWN"\n\nif grid_voltage >= 240:\n    status = "OPTIMAL"\nelif grid_voltage >= 200:\n    status = "STABLE"\nelse:\n    status = "CRITICAL"\n\nprint("Status:", status)`,
    validationCode: `
st = globals().get("status")
if st == "STABLE":
    __tlp_passed = True
    __tlp_feedback = "Grid evaluation passed: status is STABLE."
else:
    __tlp_passed = False
    __tlp_feedback = f"Expected status == 'STABLE', got {st!r}."
`,
    successMessage: 'Multi-branch grid status evaluated correctly.',
  }),
  makeLesson({
    id: 's2-m7',
    stageId: 2,
    orderInStage: 7,
    levelNumber: 40,
    title: 'Nested Substation Shield Check',
    topic: 'Stage 2 · Control Flow',
    conceptTag: 'Nested Conditions',
    difficulty: 'Advanced',
    xpReward: 155,
    skillKey: 'controlFlow',
    briefing:
      'Given power = 230 and shielded = True, use nested if statements to set access = "GRANTED" only if power >= 220 and shielded is True, otherwise "DENIED".',
    starterCode: `power = 230\nshielded = True\naccess = "DENIED"\n\n# Use nested if statements\n\nprint("Access:", access)\n`,
    hint: 'if power >= 220: if shielded: access = "GRANTED"',
    explanation: 'Nested conditionals place an if statement inside another if block.',
    conceptIntro: 'Complex security checks require verifying prerequisites in steps.',
    whyItMatters: 'Deep clearance gates verify network power before checking cryptographic tokens.',
    simpleExplanation: 'Check outer power condition first, then inner shield condition.',
    syntax: 'if a >= 220:\n    if b:\n        access = "GRANTED"',
    exampleCode: 'p = 230\ns = True\nif p >= 220:\n    if s:\n        res = "OK"',
    realWorldUse: 'Multi-factor authentication protocols evaluate security layers sequentially.',
    solutionCode: `power = 230\nshielded = True\naccess = "DENIED"\n\nif power >= 220:\n    if shielded:\n        access = "GRANTED"\n\nprint("Access:", access)`,
    validationCode: `
acc = globals().get("access")
if acc == "GRANTED":
    __tlp_passed = True
    __tlp_feedback = "Nested shield check verified: access GRANTED."
else:
    __tlp_passed = False
    __tlp_feedback = f"Expected access == 'GRANTED', got {acc!r}."
`,
    successMessage: 'Nested sub-station security cleared.',
  }),

  // ================= EXPANDED LEVEL 3: DATA STRUCTURE METHODS =================
  makeLesson({
    id: 's3-m5',
    stageId: 3,
    orderInStage: 5,
    levelNumber: 41,
    title: 'Dictionary Advanced Methods (.get() & .items())',
    topic: 'Stage 3 · Data Structures',
    conceptTag: '.get() & .items()',
    difficulty: 'Intermediate',
    xpReward: 165,
    skillKey: 'dataStructures',
    briefing:
      'Given config = {"power": 240, "mode": "TURBO"}, use .get("backup", 100) to retrieve missing backup power into backup_val, and iterate over config.items() to sum numeric values into total_metric.',
    starterCode: `config = {"power": 240, "mode": "TURBO"}\nbackup_val = 0\ntotal_metric = 0\n\n# Use config.get("backup", 100) and loop over config.items()\n`,
    hint: 'backup_val = config.get("backup", 100) and for k, v in config.items(): if isinstance(v, int): total_metric += v',
    explanation: '.get(key, default) prevents KeyError, while .items() unpacks keys and values.',
    conceptIntro: 'Safe dictionary lookups and entry iteration are essential for config management.',
    whyItMatters: 'Robust APIs handle missing dictionary keys gracefully without throwing exceptions.',
    simpleExplanation: '.get() returns a fallback if the key is missing; .items() lets you inspect both keys and values.',
    syntax: 'val = d.get("missing", 50)\nfor k, v in d.items():',
    exampleCode: 'd = {"a": 10}\nprint(d.get("b", 5))\nfor k, v in d.items(): print(k, v)',
    realWorldUse: 'JSON configuration parsers fallback to default values safely.',
    solutionCode: `config = {"power": 240, "mode": "TURBO"}\nbackup_val = config.get("backup", 100)\ntotal_metric = sum(v for v in config.values() if isinstance(v, int))`,
    validationCode: `
bv = globals().get("backup_val")
tm = globals().get("total_metric")
if bv == 100 and tm == 240:
    __tlp_passed = True
    __tlp_feedback = "Dictionary .get() and metric aggregation verified."
else:
    __tlp_passed = False
    __tlp_feedback = f"Expected backup_val=100, total_metric=240, got backup_val={bv!r}, total_metric={tm!r}."
`,
    successMessage: 'Dictionary inspection methods mastered.',
  }),
  makeLesson({
    id: 's3-m6',
    stageId: 3,
    orderInStage: 6,
    levelNumber: 42,
    title: 'Set Union & Intersection',
    topic: 'Stage 3 · Data Structures',
    conceptTag: 'Set Operations',
    difficulty: 'Advanced',
    xpReward: 175,
    skillKey: 'dataStructures',
    briefing:
      'Given team_a = {"Aria", "Kael", "Vance"} and team_b = {"Kael", "Sentinel", "Core"}, compute shared_members using intersection (&) and all_members using union (|).',
    starterCode: `team_a = {"Aria", "Kael", "Vance"}\nteam_b = {"Kael", "Sentinel", "Core"}\n\nshared_members = set()\nall_members = set()\n`,
    hint: 'shared_members = team_a & team_b and all_members = team_a | team_b',
    explanation: 'Sets support mathematical operations like union (|), intersection (&), and difference (-).',
    conceptIntro: 'Compare data collections instantly using set mathematical operators.',
    whyItMatters: 'Finding overlapping permissions or combined item lists is lightning fast with sets.',
    simpleExplanation: '& finds elements present in both sets; | combines all unique elements.',
    syntax: 'common = set1 & set2\ncombined = set1 | set2',
    exampleCode: 's1 = {1, 2}\ns2 = {2, 3}\nprint(s1 & s2)',
    realWorldUse: 'Role-based access control and tag matching use set intersections.',
    solutionCode: `team_a = {"Aria", "Kael", "Vance"}\nteam_b = {"Kael", "Sentinel", "Core"}\n\nshared_members = team_a & team_b\nall_members = team_a | team_b`,
    validationCode: `
sm = globals().get("shared_members")
am = globals().get("all_members")
if sm == {"Kael"} and am == {"Aria", "Kael", "Vance", "Sentinel", "Core"}:
    __tlp_passed = True
    __tlp_feedback = "Set intersection and union verified successfully."
else:
    __tlp_passed = False
    __tlp_feedback = f"Expected shared={{'Kael'}}, got {sm!r}."
`,
    successMessage: 'Set comparison operators verified.',
  }),

  // ================= EXPANDED LEVEL 4: FUNCTIONS & MODULES =================
  makeLesson({
    id: 's4-m4',
    stageId: 4,
    orderInStage: 5,
    levelNumber: 43,
    title: 'Keyword Arguments & Docstrings',
    topic: 'Stage 4 · Functions',
    conceptTag: 'kwargs & Docstrings',
    difficulty: 'Intermediate',
    xpReward: 180,
    skillKey: 'controlFlow',
    briefing:
      'Define function calibrate_relay(name, *, status="ACTIVE", power=100) with a docstring explaining its purpose, returning an f-string: f"{name}:{status}:{power}W".',
    starterCode: `def calibrate_relay(name, *, status="ACTIVE", power=100):\n    """Calibrate grid relay."""\n    return ""\n\nprint(calibrate_relay("N1", power=250))\n`,
    hint: 'Return f"{name}:{status}:{power}W" inside calibrate_relay.',
    explanation: 'Keyword-only arguments (after *) ensure callers pass parameters explicitly by name.',
    conceptIntro: 'Docstrings document functions, while keyword-only arguments prevent caller confusion.',
    whyItMatters: 'Public libraries use docstrings for auto-generated help and keyword-only args for safety.',
    simpleExplanation: 'Use * in parameters to force all subsequent arguments to be named explicitly.',
    syntax: 'def fn(arg, *, kw=val):\n    """Docstring"""',
    exampleCode: 'def test(x, *, opt=1):\n    return x + opt',
    realWorldUse: 'Professional Python APIs enforce keyword arguments to keep calls unambiguous.',
    solutionCode: `def calibrate_relay(name, *, status="ACTIVE", power=100):\n    """Calibrate grid relay."""\n    return f"{name}:{status}:{power}W"`,
    validationCode: `
fn = globals().get("calibrate_relay")
if callable(fn) and fn("N1", power=250) == "N1:ACTIVE:250W" and fn.__doc__:
    __tlp_passed = True
    __tlp_feedback = "Keyword-only args and docstring verified."
else:
    __tlp_passed = False
    __tlp_feedback = "Ensure calibrate_relay accepts keyword-only power and has a docstring."
`,
    successMessage: 'Function docstring and keyword arguments verified.',
  }),
  makeLesson({
    id: 's4-m5',
    stageId: 4,
    orderInStage: 6,
    levelNumber: 44,
    title: 'map() & filter() Built-ins',
    topic: 'Stage 4 · Functions',
    conceptTag: 'map & filter',
    difficulty: 'Advanced',
    xpReward: 195,
    skillKey: 'controlFlow',
    briefing:
      'Given readings = [50, 120, 180, 90], use filter() with a lambda to keep values >= 100, and map() to double those values into doubled_readings list.',
    starterCode: `readings = [50, 120, 180, 90]\nfiltered_vals = list(filter(lambda x: x >= 100, readings))\ndoubled_readings = []\n\n# Use map() to double filtered_vals\n`,
    hint: 'doubled_readings = list(map(lambda x: x * 2, filtered_vals))',
    explanation: 'map(func, iterable) and filter(func, iterable) process collections functionally.',
    conceptIntro: 'Functional programming built-ins map and filter transform collections cleanly.',
    whyItMatters: 'Data transformation pipelines rely on map and filter for concise data processing.',
    simpleExplanation: 'filter keeps items matching condition; map transforms every item.',
    syntax: 'res = list(map(lambda x: x * 2, items))',
    exampleCode: 'res = list(filter(lambda x: x > 5, [3, 6, 8]))',
    realWorldUse: 'Stream data processors and list transformers use map/filter.',
    solutionCode: `readings = [50, 120, 180, 90]\nfiltered_vals = list(filter(lambda x: x >= 100, readings))\ndoubled_readings = list(map(lambda x: x * 2, filtered_vals))`,
    validationCode: `
dr = globals().get("doubled_readings")
if dr == [240, 360]:
    __tlp_passed = True
    __tlp_feedback = "map() and filter() pipeline verified: [240, 360]."
else:
    __tlp_passed = False
    __tlp_feedback = f"Expected [240, 360], got {dr!r}."
`,
    successMessage: 'Functional map & filter pipeline executed successfully.',
  }),

  // ================= EXPANDED LEVEL 5: RESILIENCE & INTERMEDIATE =================
  makeLesson({
    id: 's5-m4',
    stageId: 5,
    orderInStage: 4,
    levelNumber: 45,
    title: 'Advanced Exception Handling (try/except/else/finally)',
    topic: 'Stage 5 · Resilience',
    conceptTag: 'try/except/else/finally',
    difficulty: 'Advanced',
    xpReward: 210,
    skillKey: 'architecture',
    briefing:
      'Write robust_parse(text) that uses try: int(text), except ValueError: returns -1, else: returns parsed value * 2, and finally: prints "DONE".',
    starterCode: `def robust_parse(text):\n    # try int(text), except ValueError, else double value, finally log\n    return 0\n\nprint(robust_parse("10"), robust_parse("abc"))\n`,
    hint: 'try: val = int(text) except ValueError: return -1 else: return val * 2 finally: print("DONE")',
    explanation: 'else runs only if no exception occurred; finally always runs for cleanup.',
    conceptIntro: 'Comprehensive exception blocks manage success paths and resource cleanup.',
    whyItMatters: 'Database connections and file handles must always close in finally blocks.',
    simpleExplanation: 'try risky code, except on error, else on success, finally always.',
    syntax: 'try:\n    v = int(x)\nexcept:\n    err = True\nelse:\n    ok = True\nfinally:\n    clean()',
    exampleCode: 'try:\n    n = int("5")\nexcept ValueError:\n    n = 0\nelse:\n    n *= 10\nfinally:\n    print("done")',
    realWorldUse: 'Network sockets and file transactions use try/except/else/finally.',
    solutionCode: `def robust_parse(text):\n    try:\n        val = int(text)\n    except ValueError:\n        return -1\n    else:\n        return val * 2\n    finally:\n        print("DONE")`,
    validationCode: `
fn = globals().get("robust_parse")
if callable(fn) and fn("10") == 20 and fn("xyz") == -1:
    __tlp_passed = True
    __tlp_feedback = "try/except/else/finally flow verified."
else:
    __tlp_passed = False
    __tlp_feedback = "Ensure robust_parse handles ValueError and returns correct values."
`,
    successMessage: 'Robust exception flow verified.',
  }),
  makeLesson({
    id: 's5-m5',
    stageId: 5,
    orderInStage: 5,
    levelNumber: 46,
    title: 'Context Managers & with Statement',
    topic: 'Stage 5 · Resilience',
    conceptTag: 'Context Managers',
    difficulty: 'Advanced',
    xpReward: 220,
    skillKey: 'architecture',
    briefing:
      'Simulate a resource context manager using class PowerResource with __enter__(self) returning self and __exit__(self, exc_type, exc_val, exc_tb) printing "RELEASED". Test with a with statement.',
    starterCode: `class PowerResource:\n    def __enter__(self):\n        print("LOCKED")\n        return self\n\n    def __exit__(self, exc_type, exc_val, exc_tb):\n        pass\n\n# Use with PowerResource() as res:\n`,
    hint: 'In __exit__, print("RELEASED"); test with with PowerResource() as r:',
    explanation: 'Context managers with statements guarantee safe acquisition and automatic cleanup.',
    conceptIntro: 'Manage external resources safely without manual close calls.',
    whyItMatters: 'Files, locks, and database sessions always use context managers.',
    simpleExplanation: '__enter__ sets up resource; __exit__ tears it down automatically.',
    syntax: 'with PowerResource() as res:\n    pass',
    exampleCode: 'class Mock:\n    def __enter__(self): return self\n    def __exit__(self, *a): print("out")',
    realWorldUse: 'File I/O with open() and thread locks rely entirely on context managers.',
    solutionCode: `class PowerResource:\n    def __enter__(self):\n        print("LOCKED")\n        return self\n\n    def __exit__(self, exc_type, exc_val, exc_tb):\n        print("RELEASED")\n\nwith PowerResource() as r:\n    print("ACTIVE")`,
    validationCode: `
PR = globals().get("PowerResource")
if isinstance(PR, type):
    inst = PR()
    has_enter = hasattr(inst, "__enter__")
    has_exit = hasattr(inst, "__exit__")
    if has_enter and has_exit:
        __tlp_passed = True
        __tlp_feedback = "Context manager __enter__ and __exit__ verified."
    else:
        __tlp_passed = False
        __tlp_feedback = "Implement both __enter__ and __exit__ on PowerResource."
else:
    __tlp_passed = False
    __tlp_feedback = "Define PowerResource class."
`,
    successMessage: 'Context manager protocol certified.',
  }),

  // ================= EXPANDED LEVEL 6: ADVANCED OOP =================
  makeLesson({
    id: 's6-m4',
    stageId: 6,
    orderInStage: 4,
    levelNumber: 47,
    title: 'Class Methods & Static Methods',
    topic: 'Stage 6 · Rise of OOP',
    conceptTag: '@classmethod & @staticmethod',
    difficulty: 'Advanced',
    xpReward: 240,
    skillKey: 'architecture',
    briefing:
      'Define class Robot with @classmethod create_scout(cls) returning cls("Scout", 100) and @staticmethod validate_voltage(v) returning v >= 220.',
    starterCode: `class Robot:\n    def __init__(self, name, power):\n        self.name = name\n        self.power = power\n\n    # Add @classmethod create_scout and @staticmethod validate_voltage\n`,
    hint: '@classmethod def create_scout(cls): return cls("Scout", 100) and @staticmethod def validate_voltage(v): return v >= 220',
    explanation: '@classmethod receives cls for factory creation; @staticmethod acts as a utility function.',
    conceptIntro: 'Special method decorators extend class design beyond standard instance methods.',
    whyItMatters: 'Alternative constructors and helper utilities are modeled cleanly with class/static methods.',
    simpleExplanation: '@classmethod creates alternative object instances; @staticmethod does not take self or cls.',
    syntax: '@classmethod\ndef build(cls):\n    return cls()\n\n@staticmethod\ndef check(x):\n    return x > 0',
    exampleCode: 'class X:\n    @staticmethod\n    def add(a, b): return a + b',
    realWorldUse: 'Factory design patterns and helper validation methods use class/static methods.',
    solutionCode: `class Robot:\n    def __init__(self, name, power):\n        self.name = name\n        self.power = power\n\n    @classmethod\n    def create_scout(cls):\n        return cls("Scout", 100)\n\n    @staticmethod\n    def validate_voltage(v):\n        return v >= 220`,
    validationCode: `
R = globals().get("Robot")
if isinstance(R, type):
    scout = R.create_scout()
    ok_volt = R.validate_voltage(240)
    bad_volt = R.validate_voltage(180)
    if scout.name == "Scout" and ok_volt is True and bad_volt is False:
        __tlp_passed = True
        __tlp_feedback = "@classmethod and @staticmethod verified."
    else:
        __tlp_passed = False
        __tlp_feedback = "Check create_scout and validate_voltage implementation."
else:
    __tlp_passed = False
    __tlp_feedback = "Define Robot class."
`,
    successMessage: '@classmethod and @staticmethod factory methods verified.',
  }),
  makeLesson({
    id: 's6-m5',
    stageId: 6,
    orderInStage: 5,
    levelNumber: 48,
    title: 'Operator Overloading (__add__)',
    topic: 'Stage 6 · Rise of OOP',
    conceptTag: 'Dunder __add__',
    difficulty: 'Advanced',
    xpReward: 250,
    skillKey: 'architecture',
    briefing:
      'Define class EnergyPool(watts) with __add__(self, other) allowing two energy pools to be added together (+ operator) returning a new EnergyPool with combined watts.',
    starterCode: `class EnergyPool:\n    def __init__(self, watts):\n        self.watts = watts\n\n    def __add__(self, other):\n        return EnergyPool(0)\n\n# Test: p1 = EnergyPool(100); p2 = EnergyPool(150); print((p1 + p2).watts)\n`,
    hint: 'return EnergyPool(self.watts + other.watts)',
    explanation: 'Dunder methods like __add__ customize how standard operators (+, -, *, ==) work on custom objects.',
    conceptIntro: 'Make custom classes behave like native integers and strings with operator overloading.',
    whyItMatters: 'Vector math, currency, and custom quantities use operator overloading for intuitive syntax.',
    simpleExplanation: '__add__ defines what happens when you write obj1 + obj2.',
    syntax: 'def __add__(self, other):\n    return MyClass(self.val + other.val)',
    exampleCode: 'class P:\n    def __init__(self, x): self.x = x\n    def __add__(self, o): return P(self.x + o.x)',
    realWorldUse: 'Mathematics libraries and matrix algebra use operator overloading extensively.',
    solutionCode: `class EnergyPool:\n    def __init__(self, watts):\n        self.watts = watts\n\n    def __add__(self, other):\n        return EnergyPool(self.watts + other.watts)`,
    validationCode: `
EP = globals().get("EnergyPool")
if isinstance(EP, type):
    p1 = EP(100)
    p2 = EP(150)
    p3 = p1 + p2
    if isinstance(p3, EP) and p3.watts == 250:
        __tlp_passed = True
        __tlp_feedback = "Operator overloading (__add__) verified: 100 + 150 = 250 Watts."
    else:
        __tlp_passed = False
        __tlp_feedback = f"Expected EnergyPool with 250 watts, got {p3!r}."
else:
    __tlp_passed = False
    __tlp_feedback = "Define EnergyPool class."
`,
    successMessage: 'Operator overloading (__add__) verified.',
  }),

  // ================= EXPANDED LEVEL 7: ALGORITHMS & DATABASES =================
  makeLesson({
    id: 's7-m3',
    stageId: 7,
    orderInStage: 3,
    levelNumber: 49,
    title: 'Bubble Sort Algorithm O(n^2)',
    topic: 'Stage 7 · Beyond the Code',
    conceptTag: 'Bubble Sort',
    difficulty: 'Advanced',
    xpReward: 265,
    skillKey: 'architecture',
    briefing:
      'Implement bubble_sort(arr) that sorts a list of numbers in-place in ascending order and returns arr.',
    starterCode: `def bubble_sort(arr):\n    n = len(arr)\n    for i in range(n):\n        for j in range(0, n - i - 1):\n            if arr[j] > arr[j + 1]:\n                arr[j], arr[j + 1] = arr[j + 1], arr[j]\n    return arr\n\nprint(bubble_sort([64, 34, 25, 12, 22]))\n`,
    hint: 'Compare adjacent elements and swap them if left > right until fully sorted.',
    explanation: 'Bubble sort repeatedly swaps adjacent out-of-order elements.',
    conceptIntro: 'Sorting algorithms organize random data into ordered sequences.',
    whyItMatters: 'Understanding sorting foundational logic is core to computer science and algorithm design.',
    simpleExplanation: 'Compare pair by pair, swapping larger numbers toward the right.',
    syntax: 'if arr[j] > arr[j + 1]:\n    arr[j], arr[j + 1] = arr[j + 1], arr[j]',
    exampleCode: 'a = [3, 1, 2]\na[0], a[1] = a[1], a[0]\nprint(a)',
    realWorldUse: 'Foundational sorting concept taught across all computer science curricula.',
    solutionCode: `def bubble_sort(arr):\n    n = len(arr)\n    for i in range(n):\n        for j in range(0, n - i - 1):\n            if arr[j] > arr[j + 1]:\n                arr[j], arr[j + 1] = arr[j + 1], arr[j]\n    return arr`,
    validationCode: `
fn = globals().get("bubble_sort")
if callable(fn) and fn([64, 34, 25, 12, 22]) == [12, 22, 25, 34, 64]:
    __tlp_passed = True
    __tlp_feedback = "Bubble Sort algorithm verified successfully."
else:
    __tlp_passed = False
    __tlp_feedback = "Ensure bubble_sort sorts numeric lists in-place or returns sorted array."
`,
    successMessage: 'Bubble Sort algorithm compiled and tested.',
  }),
  makeLesson({
    id: 's7-m4',
    stageId: 7,
    orderInStage: 4,
    levelNumber: 50,
    title: 'SQLite Database Update & Delete',
    topic: 'Stage 7 · Beyond the Code',
    conceptTag: 'SQLite UPDATE & DELETE',
    difficulty: 'Advanced',
    xpReward: 280,
    skillKey: 'dataStructures',
    briefing:
      'Using sqlite3 in-memory database, create table logs(id INT, msg TEXT), insert two logs, run an UPDATE statement on one log, and a DELETE statement on the other.',
    starterCode: `import sqlite3\nconn = sqlite3.connect(":memory:")\ncur = conn.cursor()\ncur.execute("CREATE TABLE logs (id INT, msg TEXT)")\ncur.execute("INSERT INTO logs VALUES (1, 'BOOT')")\ncur.execute("INSERT INTO logs VALUES (2, 'ERROR')")\n\n# Run UPDATE and DELETE statements, then commit\nconn.commit()\n`,
    hint: 'cur.execute("UPDATE logs SET msg = \'READY\' WHERE id = 1") and cur.execute("DELETE FROM logs WHERE id = 2")',
    explanation: 'SQL Data Manipulation Language (DML) includes UPDATE and DELETE statements.',
    conceptIntro: 'Modify and clean relational database records using SQL DML commands.',
    whyItMatters: 'Enterprise applications constantly update user records and purge stale logs.',
    simpleExplanation: 'UPDATE modifies existing rows; DELETE removes rows matching criteria.',
    syntax: 'cur.execute("UPDATE table SET col = val WHERE id = 1")',
    exampleCode: 'cur.execute("DELETE FROM logs WHERE id = 2")',
    realWorldUse: 'All relational database operations rely on INSERT, UPDATE, and DELETE.',
    solutionCode: `import sqlite3\nconn = sqlite3.connect(":memory:")\ncur = conn.cursor()\ncur.execute("CREATE TABLE logs (id INT, msg TEXT)")\ncur.execute("INSERT INTO logs VALUES (1, 'BOOT')")\ncur.execute("INSERT INTO logs VALUES (2, 'ERROR')")\ncur.execute("UPDATE logs SET msg = 'READY' WHERE id = 1")\ncur.execute("DELETE FROM logs WHERE id = 2")\nconn.commit()\nfinal_logs = cur.execute("SELECT * FROM logs").fetchall()`,
    validationCode: `
fl = globals().get("final_logs")
if fl == [(1, 'READY')]:
    __tlp_passed = True
    __tlp_feedback = "SQLite UPDATE and DELETE DML operations verified."
else:
    __tlp_passed = False
    __tlp_feedback = f"Expected [(1, 'READY')], got {fl!r}."
`,
    successMessage: 'SQLite database DML operations verified.',
  }),

  // ================= EXPANDED LEVEL 8: REAL-WORLD CAPSTONE PROJECTS =================
  makeLesson({
    id: 's8-m2',
    stageId: 8,
    orderInStage: 2,
    levelNumber: 51,
    title: 'OOP To-Do Manager Project',
    topic: 'Stage 8 · Real-World Project',
    conceptTag: 'OOP Task Manager',
    difficulty: 'Expert',
    xpReward: 310,
    skillKey: 'architecture',
    briefing:
      'Build class TaskManager with add_task(title), complete_task(title), and get_pending() returning a list of uncompleted task titles.',
    starterCode: `class TaskManager:\n    def __init__(self):\n        self.tasks = {}\n\n    def add_task(self, title):\n        self.tasks[title] = False\n\n    def complete_task(self, title):\n        if title in self.tasks:\n            self.tasks[title] = True\n\n    def get_pending(self):\n        return []\n`,
    hint: 'return [t for t, done in self.tasks.items() if not done]',
    explanation: 'Combining dictionaries with state methods creates a complete application model.',
    conceptIntro: 'Build stateful task managers using object-oriented principles.',
    whyItMatters: 'Productivity apps and task schedulers use this exact architectural pattern.',
    simpleExplanation: 'Track task completion as booleans in a dictionary and filter pending tasks.',
    syntax: '[t for t, done in self.tasks.items() if not done]',
    exampleCode: 'd = {"Task 1": False}\npending = [t for t, done in d.items() if not done]',
    realWorldUse: 'Task management SaaS applications and project boards.',
    solutionCode: `class TaskManager:\n    def __init__(self):\n        self.tasks = {}\n\n    def add_task(self, title):\n        self.tasks[title] = False\n\n    def complete_task(self, title):\n        if title in self.tasks:\n            self.tasks[title] = True\n\n    def get_pending(self):\n        return [t for t, done in self.tasks.items() if not done]`,
    validationCode: `
TM = globals().get("TaskManager")
if isinstance(TM, type):
    mgr = TM()
    mgr.add_task("Restore Power")
    mgr.add_task("Calibrate Beacon")
    mgr.complete_task("Restore Power")
    pending = mgr.get_pending()
    if pending == ["Calibrate Beacon"]:
        __tlp_passed = True
        __tlp_feedback = "OOP TaskManager capstone app verified!"
    else:
        __tlp_passed = False
        __tlp_feedback = f"Expected ['Calibrate Beacon'], got {pending!r}."
else:
    __tlp_passed = False
    __tlp_feedback = "Define TaskManager class."
`,
    successMessage: 'TaskManager application capstone certified.',
  }),
  makeLesson({
    id: 's8-m3',
    stageId: 8,
    orderInStage: 3,
    levelNumber: 52,
    title: 'Expense Tracker Aggregator Project',
    topic: 'Stage 8 · Real-World Project',
    conceptTag: 'Expense Aggregator',
    difficulty: 'Expert',
    xpReward: 320,
    skillKey: 'architecture',
    briefing:
      'Build class ExpenseTracker with add_expense(category, amount), get_total(), and get_category_total(category) aggregating numeric expenses.',
    starterCode: `class ExpenseTracker:\n    def __init__(self):\n        self.expenses = []\n\n    def add_expense(self, category, amount):\n        self.expenses.append({"category": category, "amount": amount})\n\n    def get_total(self):\n        return sum(e["amount"] for e in self.expenses)\n\n    def get_category_total(self, category):\n        return 0\n`,
    hint: 'sum(e["amount"] for e in self.expenses if e["category"] == category)',
    explanation: 'Aggregating structured records with generator expressions powers financial dashboards.',
    conceptIntro: 'Build data aggregators that process lists of dictionaries.',
    whyItMatters: 'Financial apps and analytics dashboards aggregate transactions by category.',
    simpleExplanation: 'Sum amounts matching the specified category filter.',
    syntax: 'sum(e["amount"] for e in self.expenses if e["category"] == category)',
    exampleCode: 'items = [{"cat": "food", "val": 10}]\ntotal = sum(i["val"] for i in items if i["cat"] == "food")',
    realWorldUse: 'Accounting software and resource tracking dashboards.',
    solutionCode: `class ExpenseTracker:\n    def __init__(self):\n        self.expenses = []\n\n    def add_expense(self, category, amount):\n        self.expenses.append({"category": category, "amount": amount})\n\n    def get_total(self):\n        return sum(e["amount"] for e in self.expenses)\n\n    def get_category_total(self, category):\n        return sum(e["amount"] for e in self.expenses if e["category"] == category)`,
    validationCode: `
ET = globals().get("ExpenseTracker")
if isinstance(ET, type):
    et = ET()
    et.add_expense("power", 150)
    et.add_expense("power", 50)
    et.add_expense("supplies", 80)
    if et.get_total() == 280 and et.get_category_total("power") == 200:
        __tlp_passed = True
        __tlp_feedback = "ExpenseTracker capstone project verified successfully!"
    else:
        __tlp_passed = False
        __tlp_feedback = f"Expected total=280 and power=200, got total={et.get_total()}, power={et.get_category_total('power')}."
else:
    __tlp_passed = False
    __tlp_feedback = "Define ExpenseTracker class."
`,
    successMessage: 'ExpenseTracker capstone project certified.',
  }),
];

