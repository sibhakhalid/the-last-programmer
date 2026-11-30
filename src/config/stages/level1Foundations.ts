import type { PythonMissionLesson } from '../../types/pythonCurriculum';

export const LEVEL1_FOUNDATIONS_LESSONS: PythonMissionLesson[] = [
  {
    id: 'level-1',
    stageId: 1,
    orderInStage: 1,
    levelNumber: 1,
    title: 'Your First Signal: print()',
    topic: 'Zone 01 · Damaged SOS Relay Beacon',
    conceptTag: 'Python Execution & print()',
    difficulty: 'Beginner',
    crystalChapterId: 1,
    worldAction: 'unlock_pulse_carbine',
    skillKey: 'syntax',
    xpReward: 60,
    briefing:
      'An emergency SOS Relay Beacon lies silent in the rubble ahead. Boot its transmitter and arm your Pulse Carbine by printing the exact text SYSTEM ONLINE using Python print().',
    starterCode: `# Lines starting with # are notes for humans.\n# Replace ... below with SYSTEM ONLINE\nprint("...")\n`,
    hint: 'Change "..." inside print("...") to "SYSTEM ONLINE" using capital letters.',
    explanation:
      'Programming means giving step-by-step instructions to a computer. Python is a clean, readable language whose engine reads your script from top to bottom and executes each instruction.',
    teaching: {
      conceptIntro:
        'Programming is writing clear step-by-step instructions a computer can follow. Python is one of the world’s most popular programming languages because it reads almost like plain English. Here in Year 2095, Python runs directly inside your browser via the CPython WebAssembly engine—no separate install needed.',
      whyItMatters:
        'Whenever software displays a message, boots a dashboard, or signals a sensor in the real world, it relies on output commands. print() is the first command every developer learns so they can see what their program is thinking.',
      simpleExplanation:
        'Imagine telling a robot assistant: "Say SYSTEM ONLINE out loud." In Python, print() is the command that tells the computer to display whatever text you place inside the parentheses ( ) and quotation marks " ".',
      syntax: 'print("your message here")',
      exampleCode: `print("Booting Sector 01...")\nprint("Relay ready!")`,
      lineByLine: [
        {
          line: 'print("Booting Sector 01...")',
          explanation:
            'Calls the built-in print command and displays the text inside the quotes on line 1.',
        },
        {
          line: 'print("Relay ready!")',
          explanation:
            'Python finishes line 1, then moves down to line 2 and displays Relay ready!.',
        },
      ],
      realWorldUse:
        'Developers use print() daily for server startup logs, status alerts, checkout receipts, and inspecting program progress.',
    },
    help: {
      simplerExplanation:
        'Think of print() like a megaphone. Anything you wrap in quotes "..." and put between ( and ) gets shown on your terminal screen.',
      extraExampleCode: `print("Hello, world!")\nprint("Battery 100%")`,
      extraExampleNote:
        'Notice every opening quote " has a closing quote ", and every ( has a matching ).',
      hints: [
        'Keep the word print in lowercase—Python is case-sensitive (Print will fail).',
        'Put the exact uppercase words SYSTEM ONLINE inside the double quotes: print("SYSTEM ONLINE").',
      ],
      stepByStep: [
        '1. Look at line 3 in the editor: print("...").',
        '2. Delete the three dots ... between the quotation marks.',
        '3. Type SYSTEM ONLINE so the line reads: print("SYSTEM ONLINE").',
        '4. Press Run & Submit.',
      ],
      solutionCode: `print("SYSTEM ONLINE")`,
    },
    validationCode: `
lines = [l.strip() for l in _tlp_stdout.strip().splitlines() if l.strip()]
if "SYSTEM ONLINE" in lines:
    __tlp_passed = True
    __tlp_feedback = "Signal received: SYSTEM ONLINE broadcast confirmed!"
else:
    __tlp_passed = False
    __tlp_feedback = f"Expected output 'SYSTEM ONLINE', got: {_tlp_stdout.strip()!r}. Check uppercase spelling and quotes."
`,
    successMessage: 'First Python signal transmitted! Python executed your instruction.',
  },
  {
    id: 'l1-m02',
    stageId: 1,
    orderInStage: 2,
    levelNumber: 2,
    title: 'Displaying Multiple Lines',
    topic: '1.2 · Python Syntax & Sequential Execution',
    conceptTag: 'Top-to-Bottom Execution',
    difficulty: 'Beginner',
    crystalChapterId: 1,
    skillKey: 'syntax',
    xpReward: 65,
    briefing:
      'Python executes your file one line at a time from top to bottom. Display your survivor profile across two lines: first print Survivor: Maya and on the next line print Status: Ready.',
    starterCode: `# Write two print() lines below\nprint("Survivor: Maya")\n`,
    hint: 'Add a second print("...") line underneath line 2 that prints Status: Ready.',
    explanation:
      'Each statement sits on its own line starting at the left margin. Python always runs line 1 before line 2.',
    teaching: {
      conceptIntro:
        'Python syntax is the set of grammar rules that makes code valid. Unlike languages filled with semicolons and curly braces, Python uses clean new lines—one instruction per line.',
      whyItMatters:
        'Understanding top-to-bottom execution helps you predict the exact order your app performs actions, from loading data to showing messages on screen.',
      simpleExplanation:
        'Reading a Python program is like reading a cooking recipe: you always follow step 1 first, then step 2, then step 3.',
      syntax: `print("First line")\nprint("Second line")`,
      exampleCode: `print("Unit: ARIA-01")\nprint("Power: Online")`,
      lineByLine: [
        {
          line: 'print("Unit: ARIA-01")',
          explanation: 'Step 1 runs first and prints the unit label on the first output line.',
        },
        {
          line: 'print("Power: Online")',
          explanation: 'Step 2 runs next and prints on a fresh line below it.',
        },
      ],
      realWorldUse:
        'Multi-line output powers CLI menus, startup diagnostics, and formatted system reports.',
    },
    help: {
      simplerExplanation:
        'Just add another print(...) right below the first one. Do not add spaces before print at the start of the line.',
      extraExampleCode: `print("Name: Kael")\nprint("Role: Engineer")`,
      extraExampleNote: 'Both print lines start flush against the left edge.',
      hints: [
        'Line 2 already prints Survivor: Maya.',
        'Add a new line underneath: print("Status: Ready") matching capitalization and the colon.',
      ],
      stepByStep: [
        '1. Click at the end of line 2 and press Enter.',
        '2. Type: print("Status: Ready")',
        '3. Verify there are no extra spaces at the start of the line.',
        '4. Click Run & Submit.',
      ],
      solutionCode: `print("Survivor: Maya")\nprint("Status: Ready")`,
    },
    validationCode: `
lines = [l.strip() for l in _tlp_stdout.strip().splitlines() if l.strip()]
if len(lines) >= 2 and lines[0] == "Survivor: Maya" and lines[1] == "Status: Ready":
    __tlp_passed = True
    __tlp_feedback = "Two-line survivor readout verified in exact top-to-bottom order."
else:
    __tlp_passed = False
    __tlp_feedback = f"Expected line 1 'Survivor: Maya' and line 2 'Status: Ready'. Got lines: {lines!r}"
`,
    successMessage: 'Sequential execution mastered.',
  },
  {
    id: 'l1-m03',
    stageId: 1,
    orderInStage: 3,
    levelNumber: 3,
    title: 'Comments & Clean Notes',
    topic: '1.3 · Python Comments (#)',
    conceptTag: 'Code Comments',
    difficulty: 'Beginner',
    crystalChapterId: 1,
    skillKey: 'syntax',
    xpReward: 70,
    briefing:
      'Add a Python comment starting with # explaining your code, and print the message Beacon calibrated so human engineers and Python both understand the file.',
    starterCode: `Beacon calibrated\n`,
    hint: 'Add a # note on line 1 (like # Activate Sector 01 beacon), and wrap print("Beacon calibrated") on line 2.',
    explanation:
      'Any text after a # symbol on a line is a comment. Python skips it completely so programmers can leave helpful notes.',
    teaching: {
      conceptIntro:
        'A comment is a human-readable note placed inside your code using the # character. Python completely ignores everything after # on that line when running your program.',
      whyItMatters:
        'Real software is read by humans far more often than it is written. Clear comments help future engineers—and future you—understand why a piece of code exists.',
      simpleExplanation:
        'Think of # like sticky notes stuck onto a blueprint. The machine only follows the blueprint lines, while the sticky notes explain things to people.',
      syntax: `# This is a comment\nprint("This actually runs")`,
      exampleCode: `# Check emergency radio frequency\nprint("Frequency 2095 MHz active")`,
      lineByLine: [
        {
          line: '# Check emergency radio frequency',
          explanation: 'Starts with #, so Python skips it without error.',
        },
        {
          line: 'print("Frequency 2095 MHz active")',
          explanation: 'No # at the start, so Python executes print() and displays the message.',
        },
      ],
      realWorldUse:
        'Every production codebase uses comments to document business rules, formulas, and temporarily disable lines while testing.',
    },
    help: {
      simplerExplanation:
        'Right now line 1 says Beacon calibrated without # or print(), which causes a SyntaxError. Put a # note above it and turn line 2 into print("Beacon calibrated").',
      extraExampleCode: `# Startup log\nprint("Sensors online")`,
      extraExampleNote: 'The comment explains intent; print() runs the code.',
      hints: [
        'Start line 1 with # followed by a short description, e.g., # Calibrate beacon.',
        'On line 2, write print("Beacon calibrated").',
      ],
      stepByStep: [
        '1. On line 1, write: # Calibrate Sector 01 beacon',
        '2. On line 2, write: print("Beacon calibrated")',
        '3. Click Run & Submit.',
      ],
      solutionCode: `# Calibrate Sector 01 beacon\nprint("Beacon calibrated")`,
    },
    validationCode: `
has_comment = any(line.strip().startswith("#") and len(line.strip()) > 1 for line in _tlp_user_code.splitlines())
lines = [l.strip() for l in _tlp_stdout.strip().splitlines() if l.strip()]
if has_comment and "Beacon calibrated" in lines:
    __tlp_passed = True
    __tlp_feedback = "Clean # comment and 'Beacon calibrated' output verified!"
elif not has_comment:
    __tlp_passed = False
    __tlp_feedback = "Add a # comment explaining your script (for example: # Calibrate beacon)."
else:
    __tlp_passed = False
    __tlp_feedback = f"Expected output 'Beacon calibrated', got: {_tlp_stdout.strip()!r}"
`,
    successMessage: 'Code documented cleanly with comments.',
  },
  {
    id: 'l1-m04',
    stageId: 1,
    orderInStage: 4,
    levelNumber: 4,
    title: 'Variables & Naming Rules',
    topic: '1.4 · Variables & snake_case',
    conceptTag: 'Variables & Naming',
    difficulty: 'Easy',
    crystalChapterId: 1,
    skillKey: 'syntax',
    xpReward: 80,
    briefing:
      'Variables store information with a label. Create a variable named sector_name set to "Sector 01" and a variable named active_nodes set to 4, then print both.',
    starterCode: `# Fix the variable names and values below\nsector_name = ""\nactive_nodes = 0\nprint(sector_name, active_nodes)\n`,
    hint: 'Assign sector_name = "Sector 01" and active_nodes = 4 (without quotes around the number 4).',
    explanation:
      'A variable binds a descriptive snake_case name to a value using =. Names can use letters, numbers, and underscores, but cannot start with a digit or contain spaces.',
    teaching: {
      conceptIntro:
        'A variable is a labeled storage box in the computer’s memory. Instead of retyping values over and over, you give a value a name using the = sign and reuse that name anywhere.',
      whyItMatters:
        'Apps constantly track changing data—player health, user names, shopping cart totals, and sensor scores—all stored inside variables.',
      simpleExplanation:
        'Imagine putting "Sector 01" inside a box labeled sector_name. Whenever you say print(sector_name), Python opens that box and prints what is inside.',
      syntax: `variable_name = value`,
      exampleCode: `pilot = "Aria"\nbattery = 85\nprint(pilot, battery)`,
      lineByLine: [
        {
          line: 'pilot = "Aria"',
          explanation: 'Creates a box named pilot and stores the text "Aria" inside it.',
        },
        {
          line: 'battery = 85',
          explanation: 'Creates a box named battery and stores the number 85 inside it.',
        },
        {
          line: 'print(pilot, battery)',
          explanation: 'Reads both boxes and prints Aria 85 separated by a space.',
        },
      ],
      realWorldUse:
        'Python developers follow snake_case naming (lowercase words joined by underscores like user_score) in nearly every web app, AI script, and game.',
    },
    help: {
      simplerExplanation:
        'Remember: = in Python means "store the right side inside the label on the left". Text needs quotes "...", while numbers like 4 do not.',
      extraExampleCode: `city_zone = "North Gate"\nrelay_count = 2\nprint(city_zone, relay_count)`,
      extraExampleNote: 'Do not put quotes around variable names inside print(city_zone).',
      hints: ['Line 2 should be: sector_name = "Sector 01"', 'Line 3 should be: active_nodes = 4'],
      stepByStep: [
        '1. Replace "" on line 2 with "Sector 01".',
        '2. Replace 0 on line 3 with 4.',
        '3. Leave line 4 as print(sector_name, active_nodes).',
        '4. Click Run & Submit.',
      ],
      solutionCode: `sector_name = "Sector 01"\nactive_nodes = 4\nprint(sector_name, active_nodes)`,
    },
    validationCode: `
s = globals().get("sector_name")
n = globals().get("active_nodes")
if s == "Sector 01" and type(n) is int and n == 4 and "Sector 01" in _tlp_stdout and "4" in _tlp_stdout:
    __tlp_passed = True
    __tlp_feedback = "Variables sector_name='Sector 01' and active_nodes=4 stored and printed!"
else:
    __tlp_passed = False
    __tlp_feedback = f"Expected sector_name='Sector 01' and active_nodes=4 (int), got sector_name={s!r}, active_nodes={n!r}."
`,
    successMessage: 'Memory variables labeled and stored cleanly.',
  },
  {
    id: 'l1-m05',
    stageId: 1,
    orderInStage: 5,
    levelNumber: 5,
    title: 'Core Data Types',
    topic: '1.5 · int, float, str & bool',
    conceptTag: 'Data Types',
    difficulty: 'Easy',
    crystalChapterId: 1,
    skillKey: 'syntax',
    xpReward: 85,
    briefing:
      'Substation telemetry tracks 4 data types. Repair the broken types below so node_id is a str ("NODE-01"), voltage is an int (240), efficiency is a float (0.95), and online is a bool (True).',
    starterCode: `# Fix the data types below\nnode_id = "NODE-01"\nvoltage = "240"\nefficiency = 1\nonline = "True"\n`,
    hint: 'Remove quotes from 240 and True, and change efficiency = 1 to 0.95 so it has a decimal point.',
    explanation:
      'Python categorizes values into types: str for text ("hi"), int for whole numbers (240), float for decimals (0.95), and bool for True/False flags.',
    teaching: {
      conceptIntro:
        'Every value in Python has a Data Type that tells the computer what it can do with that value. The four essential types are str (strings/text), int (whole integers), float (decimal numbers), and bool (True or False).',
      whyItMatters:
        'You can multiply numbers, join text, and make yes/no decisions with booleans—but mixing them accidentally causes bugs.',
      simpleExplanation:
        '"240" in quotes is treated like letters on a sign, not a math number! 240 without quotes is a real integer (int) you can add and multiply. 0.95 is a decimal (float). True or False capitalized without quotes are booleans (bool).',
      syntax: `name = "Aria"    # str\nage = 24         # int\nratio = 0.75     # float\nready = True     # bool`,
      exampleCode: `callsign = "RELAY-7"\npower = 120\ntemp = 36.5\nshield_up = False\nprint(type(power), type(temp), type(shield_up))`,
      lineByLine: [
        { line: 'callsign = "RELAY-7"', explanation: 'Quotes make it a str (text).' },
        { line: 'power = 120', explanation: 'Whole number without quotes makes it an int.' },
        { line: 'temp = 36.5', explanation: 'Decimal point makes it a float.' },
        {
          line: 'shield_up = False',
          explanation: 'Capitalized True/False without quotes makes it a bool.',
        },
      ],
      realWorldUse:
        'Databases, APIs, and sensors validate data types strictly so prices stay floats, IDs stay strings, and permissions stay booleans.',
    },
    help: {
      simplerExplanation:
        'Look at the starter code: "240" and "True" are trapped inside quotes, turning them into text strings! And 1 has no decimal point.',
      extraExampleCode: `port = 8080\nrate = 1.5\nsecure = True`,
      extraExampleNote: 'Notice True has capital T and no quotes around it.',
      hints: [
        'Change voltage = "240" to voltage = 240.',
        'Change efficiency = 1 to efficiency = 0.95, and online = "True" to online = True.',
      ],
      stepByStep: [
        '1. Keep node_id = "NODE-01" as a string.',
        '2. Set voltage = 240 (remove quotes).',
        '3. Set efficiency = 0.95 (decimal float).',
        '4. Set online = True (capital T, no quotes).',
      ],
      solutionCode: `node_id = "NODE-01"\nvoltage = 240\nefficiency = 0.95\nonline = True`,
    },
    validationCode: `
nid = globals().get("node_id")
volt = globals().get("voltage")
eff = globals().get("efficiency")
onl = globals().get("online")
if (
    type(nid) is str and nid == "NODE-01"
    and type(volt) is int and volt == 240
    and type(eff) is float and abs(eff - 0.95) < 1e-6
    and type(onl) is bool and onl is True
):
    __tlp_passed = True
    __tlp_feedback = "All 4 Python types (str, int, float, bool) verified!"
else:
    __tlp_passed = False
    __tlp_feedback = f"Types check failed: node_id={type(nid).__name__}, voltage={type(volt).__name__}, efficiency={type(eff).__name__}, online={type(onl).__name__}."
`,
    successMessage: 'All four foundational data types verified.',
  },
  {
    id: 'l1-m06',
    stageId: 1,
    orderInStage: 6,
    levelNumber: 6,
    title: 'Reading User Input: input()',
    topic: '1.6 · Interactive Console Input',
    conceptTag: 'input()',
    difficulty: 'Easy',
    usesInput: true,
    defaultStdinLines: ['Aria'],
    crystalChapterId: 1,
    skillKey: 'syntax',
    xpReward: 95,
    briefing:
      'Ask the user for their name using input(), store it in a variable called pilot_name, and print Hello followed by their name (for example: Hello Aria). Test it using the Program Inputs box!',
    starterCode: `# Read a name from Program Inputs and greet them\npilot_name = input("Enter callsign: ")\nprint("Hello", ...)\n`,
    hint: 'Replace ... inside print("Hello", ...) with your variable name pilot_name (no quotes around pilot_name).',
    explanation:
      'input() pauses and reads one line of text entered by the user, returning it as a string (str) so you can store it in a variable.',
    teaching: {
      conceptIntro:
        'Programs become truly interactive when they respond to what a user types. Python’s built-in input() function reads a line of text typed by the user and hands it back to your code.',
      whyItMatters:
        'Login screens, search bars, command prompts, and player name fields all capture user input before deciding what to display next.',
      simpleExplanation:
        'Think of input("Question: ") as handing a microphone to the user. Whatever they type into the Program Inputs box gets saved into your variable.',
      syntax: `answer = input("Prompt message: ")\nprint("You typed:", answer)`,
      exampleCode: `sector = input("Sector ID: ")\nprint("Scanning", sector)`,
      lineByLine: [
        {
          line: 'sector = input("Sector ID: ")',
          explanation:
            'Shows the prompt, reads a line from user input, and saves that text in the sector variable.',
        },
        {
          line: 'print("Scanning", sector)',
          explanation:
            'Prints "Scanning" followed by whatever text the user typed (e.g., Scanning Alpha).',
        },
      ],
      realWorldUse:
        'Command-line tools, installers, and interactive diagnostic scripts ask operators for confirmation, paths, or usernames via input().',
    },
    help: {
      simplerExplanation:
        'Do NOT type a hardcoded name like "Aria" inside print()! Instead pass the variable pilot_name so your code works for ANY name tested by the Crystal.',
      extraExampleCode: `team = input("Team: ")\nprint("Welcome", team)`,
      extraExampleNote: 'Notice team has no quotes in print("Welcome", team).',
      hints: [
        'Line 2 already saves user input into pilot_name.',
        'Line 3 should be: print("Hello", pilot_name)',
      ],
      stepByStep: [
        '1. Check the Program Inputs box below—it starts with Aria.',
        '2. On line 3, replace ... with pilot_name so it reads print("Hello", pilot_name).',
        '3. Click Run & Submit. The validator will test your code with two different names automatically!',
      ],
      solutionCode: `pilot_name = input("Enter callsign: ")\nprint("Hello", pilot_name)`,
    },
    validationCode: `
if "input(" not in _tlp_user_code:
    __tlp_passed = False
    __tlp_feedback = "Use input() to read the name dynamically instead of hardcoding it."
else:
    c1 = _tlp_run_with_inputs(["Aria"])
    c2 = _tlp_run_with_inputs(["Kael"])
    ok1 = c1["ok"] and ("Hello Aria" in c1["stdout"] or "Hello, Aria" in c1["stdout"])
    ok2 = c2["ok"] and ("Hello Kael" in c2["stdout"] or "Hello, Kael" in c2["stdout"])
    if ok1 and ok2:
        __tlp_passed = True
        __tlp_feedback = "Dynamic input() verified across multiple test names (Aria & Kael)!"
    else:
        __tlp_passed = False
        __tlp_feedback = "Make sure your script reads input() and prints 'Hello <name>' for any input provided."
`,
    successMessage: 'Interactive input() link verified across real test cases.',
  },
  {
    id: 'l1-m07',
    stageId: 1,
    orderInStage: 7,
    levelNumber: 7,
    title: 'Type Conversion: int() & float()',
    topic: '1.7 · Converting Between Types',
    conceptTag: 'Type Conversion',
    difficulty: 'Intermediate',
    usesInput: true,
    defaultStdinLines: ['3'],
    crystalChapterId: 1,
    skillKey: 'syntax',
    xpReward: 105,
    briefing:
      'input() ALWAYS returns text (str), even when the user types digits! Read the number of power cells via input(), convert it with int(), multiply by 50 kW, and print the numeric total_kw.',
    starterCode: `cells_text = input("Cells: ")\n# Convert cells_text to an integer before multiplying!\ncells = cells_text\ntotal_kw = cells * 50\nprint("Total kW:", total_kw)\n`,
    hint: 'Wrap cells_text inside int(...) on line 3: cells = int(cells_text).',
    explanation:
      'In Python, "3" * 3 repeats text ("333") instead of multiplying! Use int("3") -> 3, float("3.5") -> 3.5, and str(10) -> "10" to convert types safely.',
    teaching: {
      conceptIntro:
        'Type Conversion (or casting) transforms a value from one data type into another using int(), float(), str(), or bool().',
      whyItMatters:
        'Because input() and web forms always give you text strings, you MUST convert numeric inputs before doing math—otherwise "3" * 50 produces "33333..." fifty times instead of 150!',
      simpleExplanation:
        'Think of int("3") like unwrapping a number written on a paper label so your calculator can actually do math with it.',
      syntax: `num = int(text_value)\ndecimal = float(text_value)\nlabel = str(number_value)`,
      exampleCode: `raw = input("Enter hours: ")\nhours = int(raw)\nminutes = hours * 60\nprint("Minutes:", minutes)`,
      lineByLine: [
        {
          line: 'raw = input("Enter hours: ")',
          explanation: 'Reads text from user, such as "2" (a str).',
        },
        {
          line: 'hours = int(raw)',
          explanation: 'Converts the string "2" into the real whole number 2 (an int).',
        },
        {
          line: 'minutes = hours * 60',
          explanation: 'Multiplies two real integers: 2 * 60 becomes 120.',
        },
        {
          line: 'print("Minutes:", minutes)',
          explanation: 'Prints Minutes: 120.',
        },
      ],
      realWorldUse:
        'Shopping carts, calculators, loan estimators, and sensor calibrators convert form strings to floats/ints before computing totals.',
    },
    help: {
      simplerExplanation:
        'Right now cells = cells_text leaves cells as a string! If the input is "3", "3" * 50 makes a giant string of fifty 3s. Change line 3 to cells = int(cells_text).',
      extraExampleCode: `count = int(input("Batteries: "))\nprint(count * 100)`,
      extraExampleNote: 'You can even wrap int(input(...)) in one line if you prefer.',
      hints: [
        'Use int(...) around cells_text on line 3.',
        'Check that total_kw equals 150 when input is "3", and 250 when input is "5".',
      ],
      stepByStep: [
        '1. Find line 3: cells = cells_text',
        '2. Change it to: cells = int(cells_text)',
        '3. Click Run & Submit to test with multiple inputs.',
      ],
      solutionCode: `cells_text = input("Cells: ")\ncells = int(cells_text)\ntotal_kw = cells * 50\nprint("Total kW:", total_kw)`,
    },
    validationCode: `
if "input(" not in _tlp_user_code or "int(" not in _tlp_user_code:
    __tlp_passed = False
    __tlp_feedback = "Use both input() and int() to convert user text into a whole number."
else:
    c1 = _tlp_run_with_inputs(["3"])
    c2 = _tlp_run_with_inputs(["5"])
    ok1 = c1["ok"] and c1["ns"].get("total_kw") == 150 and "150" in c1["stdout"]
    ok2 = c2["ok"] and c2["ns"].get("total_kw") == 250 and "250" in c2["stdout"]
    if ok1 and ok2:
        __tlp_passed = True
        __tlp_feedback = "int() conversion & real arithmetic verified for inputs 3->150 kW and 5->250 kW!"
    else:
        __tlp_passed = False
        __tlp_feedback = "Ensure cells is converted with int() and total_kw = cells * 50."
`,
    successMessage: 'Type conversion mastered—string inputs now compute cleanly.',
  },
  {
    id: 'l1-m08',
    stageId: 1,
    orderInStage: 8,
    levelNumber: 8,
    title: 'Arithmetic & Operators',
    topic: '1.8 · Basic Operators & Expressions',
    conceptTag: 'Arithmetic Operators',
    difficulty: 'Intermediate',
    crystalChapterId: 1,
    skillKey: 'syntax',
    xpReward: 110,
    briefing:
      'Sector 01 runs 3 transformer banks at 120 kW each, minus 45 kW of line loss. Calculate net_power, then compute split_load using integer division (// 2) and leftover using modulo (% 2).',
    starterCode: `banks = 3\nkw_per_bank = 120\nline_loss = 45\n\n# Write arithmetic expressions below\nnet_power = 0\nsplit_load = 0\nleftover = 0\nprint(net_power, split_load, leftover)\n`,
    hint: 'net_power = banks * kw_per_bank - line_loss, split_load = net_power // 2, leftover = net_power % 2.',
    explanation:
      'Python supports + (add), - (subtract), * (multiply), / (decimal divide), // (whole integer divide), % (remainder), and ** (power). Multiplication happens before addition/subtraction.',
    teaching: {
      conceptIntro:
        'Operators are math symbols (+, -, *, /, //, %, **) that combine variables and numbers into arithmetic expressions.',
      whyItMatters:
        'From game physics and battery percentages to bank balances and AI math, programs constantly compute expressions.',
      simpleExplanation:
        '* multiplies, - subtracts. Regular / gives a decimal (315 / 2 = 157.5). Double slash // drops the decimal (315 // 2 = 157), and % gives only the remainder (315 % 2 = 1).',
      syntax: `total = a * b - c\nwhole = total // 2\nrem = total % 2`,
      exampleCode: `boxes = 4\nitems_each = 10\ndamaged = 3\ngood_items = boxes * items_each - damaged\nprint(good_items)  # 37`,
      lineByLine: [
        {
          line: 'good_items = boxes * items_each - damaged',
          explanation: 'Python multiplies 4 * 10 = 40 first, then subtracts 3 to get 37.',
        },
        {
          line: 'print(good_items)  # 37',
          explanation: 'Displays the computed result 37.',
        },
      ],
      realWorldUse:
        'Modulo (%) tells apps if a number is even/odd or splits seconds into minutes:seconds; floor division (//) calculates grid pages and whole chunks.',
    },
    help: {
      simplerExplanation:
        'Calculate net_power first: 3 * 120 - 45 gives 315. Then split_load uses // 2 (which equals 157) and leftover uses % 2 (which equals 1).',
      extraExampleCode: `score = 25\nhalf = score // 2   # 12\nextra = score % 2   # 1`,
      extraExampleNote: 'Use parentheses ( ) whenever you want to force an operation to run first.',
      hints: [
        'Line 5: net_power = banks * kw_per_bank - line_loss',
        'Line 6: split_load = net_power // 2 and Line 7: leftover = net_power % 2',
      ],
      stepByStep: [
        '1. Set net_power = banks * kw_per_bank - line_loss',
        '2. Set split_load = net_power // 2',
        '3. Set leftover = net_power % 2',
        '4. Click Run & Submit.',
      ],
      solutionCode: `banks = 3\nkw_per_bank = 120\nline_loss = 45\n\nnet_power = banks * kw_per_bank - line_loss\nsplit_load = net_power // 2\nleftover = net_power % 2\nprint(net_power, split_load, leftover)`,
    },
    validationCode: `
npow = globals().get("net_power")
sload = globals().get("split_load")
lvr = globals().get("leftover")
if npow == 315 and type(sload) is int and sload == 157 and lvr == 1:
    __tlp_passed = True
    __tlp_feedback = "Arithmetic verified: net_power=315 kW, split_load=157, leftover=1!"
else:
    __tlp_passed = False
    __tlp_feedback = f"Expected net_power=315, split_load=157 (// 2), leftover=1 (% 2). Got {npow!r}, {sload!r}, {lvr!r}."
`,
    successMessage: 'Arithmetic expressions and integer/modulo operators verified.',
  },
  {
    id: 'l1-m09',
    stageId: 1,
    orderInStage: 9,
    levelNumber: 9,
    title: 'String Operations',
    topic: '1.9 · Concatenation, Repetition & len()',
    conceptTag: 'String Operations',
    difficulty: 'Intermediate',
    crystalChapterId: 1,
    skillKey: 'syntax',
    xpReward: 115,
    briefing:
      'Build a transmission tag by joining prefix + "-" + code into full_tag, create a 5-dash divider using "-" * 5 into border, and store the character count of full_tag inside tag_length using len().',
    starterCode: `prefix = "SEC"\ncode = "01"\n\n# Combine, repeat, and measure strings\nfull_tag = ""\nborder = ""\ntag_length = 0\nprint(border, full_tag, tag_length)\n`,
    hint: 'Use prefix + "-" + code for full_tag, "-" * 5 for border, and len(full_tag) for tag_length.',
    explanation:
      '+ joins strings end-to-end (concatenation), * with an integer repeats a string, and len(text) counts how many characters are inside.',
    teaching: {
      conceptIntro:
        'Strings (str) support special operations: + glues strings together, * repeats a string multiple times, and len() measures its exact length.',
      whyItMatters:
        'Software formats IDs, checks password length, builds file names, and creates clean terminal headers using string operations.',
      simpleExplanation:
        '"Hi" + "!" makes "Hi!". "=" * 3 makes "===". And len("SEC-01") counts 6 characters (including the dash).',
      syntax: `joined = "A" + "-" + "B"\nbar = "=" * 4\nsize = len(joined)`,
      exampleCode: `zone = "LAB"\nid_num = "09"\nlabel = zone + "_" + id_num\nprint(label, len(label))  # LAB_09 6`,
      lineByLine: [
        {
          line: 'label = zone + "_" + id_num',
          explanation: 'Concatenates three strings into "LAB_09".',
        },
        {
          line: 'print(label, len(label))',
          explanation: 'Prints LAB_09 and 6 (the total length of "LAB_09").',
        },
      ],
      realWorldUse:
        'Form validators use len() to enforce username/password lengths, while report generators use * to draw separator lines.',
    },
    help: {
      simplerExplanation:
        'Remember: + only joins strings with OTHER strings. Never add a string directly to an integer without str().',
      extraExampleCode: `tag = "ID" + "-" + "42"\nline = "*" * 5\nprint(len(tag))`,
      extraExampleNote: 'len("ID-42") equals 5.',
      hints: [
        'full_tag = prefix + "-" + code evaluates to "SEC-01".',
        'border = "-" * 5 evaluates to "-----" and tag_length = len(full_tag) equals 6.',
      ],
      stepByStep: [
        '1. Set full_tag = prefix + "-" + code',
        '2. Set border = "-" * 5',
        '3. Set tag_length = len(full_tag)',
        '4. Click Run & Submit.',
      ],
      solutionCode: `prefix = "SEC"\ncode = "01"\n\nfull_tag = prefix + "-" + code\nborder = "-" * 5\ntag_length = len(full_tag)\nprint(border, full_tag, tag_length)`,
    },
    validationCode: `
ft = globals().get("full_tag")
bd = globals().get("border")
tl = globals().get("tag_length")
if ft == "SEC-01" and bd == "-----" and tl == 6:
    __tlp_passed = True
    __tlp_feedback = "String concatenation ('SEC-01'), repetition ('-----'), and len()=6 verified!"
else:
    __tlp_passed = False
    __tlp_feedback = f"Expected full_tag='SEC-01', border='-----', tag_length=6. Got {ft!r}, {bd!r}, {tl!r}."
`,
    successMessage: 'String joining, repetition, and measurement verified.',
  },
  {
    id: 'l1-m10',
    stageId: 1,
    orderInStage: 10,
    levelNumber: 10,
    title: 'f-Strings: Clean Telemetry',
    topic: '1.10 · Formatted String Literals (f-strings)',
    conceptTag: 'f-strings',
    difficulty: 'Advanced',
    crystalChapterId: 1,
    skillKey: 'syntax',
    xpReward: 125,
    briefing:
      'Use a Python f-string (starting with f"...") to build status_msg reading "Node N1: 240V (95%)" from the given variables, then print status_msg.',
    starterCode: `node = "N1"\nvoltage = 240\ncharge = 95\n\n# Build status_msg using an f-string\nstatus_msg = ""\nprint(status_msg)\n`,
    hint: 'Put the letter f directly before the opening quote: f"Node {node}: {voltage}V ({charge}%)".',
    explanation:
      'An f-string lets you embed variables and expressions directly inside {curly braces} inside a string—automatically converting numbers into text for you!',
    teaching: {
      conceptIntro:
        'f-strings (formatted string literals) are Python’s cleanest, fastest way to mix text and variables together in a single string.',
      whyItMatters:
        'Without f-strings, joining numbers and text requires clunky + and str() calls everywhere. Modern Python developers rely on f-strings in almost every project.',
      simpleExplanation:
        'Put the letter f right before the quotes: f"Power: {voltage}V". Whenever Python sees {voltage}, it swaps in the value inside that variable!',
      syntax: `message = f"Text {variable_1} more text {variable_2}"`,
      exampleCode: `pilot = "Aria"\nbattery = 88\nreport = f"{pilot} suit at {battery}%"\nprint(report)  # Aria suit at 88%`,
      lineByLine: [
        {
          line: 'report = f"{pilot} suit at {battery}%"',
          explanation:
            'The leading f tells Python to replace {pilot} with "Aria" and {battery} with 88.',
        },
        {
          line: 'print(report)',
          explanation: 'Prints: Aria suit at 88%.',
        },
      ],
      realWorldUse:
        'Web notifications, dashboard cards, SQL/API logging, and AI prompts use f-strings constantly.',
    },
    help: {
      simplerExplanation:
        'Make sure there is NO space between f and the quote ", and check every punctuation mark: colon after {node}, V right after {voltage}, and ({charge}%).',
      extraExampleCode: `zone = "A"\nwatts = 50\nprint(f"Zone {zone}: {watts}W")`,
      extraExampleNote: 'Notice numbers like 50 work inside {watts} without calling str()!',
      hints: [
        'Start with: status_msg = f"Node {node}: ...',
        'Full pattern: status_msg = f"Node {node}: {voltage}V ({charge}%)"',
      ],
      stepByStep: [
        '1. Replace "" on line 6 with f"Node {node}: {voltage}V ({charge}%)"',
        '2. Keep print(status_msg) on line 7.',
        '3. Click Run & Submit.',
      ],
      solutionCode: `node = "N1"\nvoltage = 240\ncharge = 95\n\nstatus_msg = f"Node {node}: {voltage}V ({charge}%)"\nprint(status_msg)`,
    },
    validationCode: `
msg = globals().get("status_msg")
uses_fstring = ('f"' in _tlp_user_code) or ("f'" in _tlp_user_code) or ('F"' in _tlp_user_code) or ("F'" in _tlp_user_code)
if uses_fstring and msg == "Node N1: 240V (95%)" and "Node N1: 240V (95%)" in _tlp_stdout:
    __tlp_passed = True
    __tlp_feedback = "f-string formatting verified: 'Node N1: 240V (95%)'!"
elif not uses_fstring:
    __tlp_passed = False
    __tlp_feedback = 'Use an actual f-string (f"...") to build status_msg.'
else:
    __tlp_passed = False
    __tlp_feedback = f"Expected status_msg == 'Node N1: 240V (95%)', got {msg!r}."
`,
    successMessage: 'Modern Python f-string formatting mastered.',
  },
  {
    id: 'l1-m11',
    stageId: 1,
    orderInStage: 11,
    levelNumber: 11,
    title: 'Debugging Broken Code',
    topic: '1.11 · Errors & Debugging',
    conceptTag: 'Debugging Basics',
    difficulty: 'Advanced',
    crystalChapterId: 1,
    skillKey: 'syntax',
    xpReward: 135,
    briefing:
      'Every programmer hits bugs! The script below has 3 classic beginner errors (a SyntaxError, a NameError, and a TypeError). Run it, read the error messages carefully, and fix all 3 bugs so it prints: Repair complete: 2095.',
    starterCode: `# Fix the 3 bugs in this script!\nyear = 2095\nlabel = "Repair complete: \nprint(labl + year)\n`,
    hint: 'Bug 1: missing closing quote on line 3. Bug 2: labl is misspelled (should be label). Bug 3: cannot use + between a str and int (use str(year) or an f-string).',
    explanation:
      'Debugging means reading Python’s traceback from the bottom up: note the error type (SyntaxError, NameError, TypeError), check the line number, and fix one bug at a time.',
    teaching: {
      conceptIntro:
        'Errors are normal feedback—not failure! Python stops and gives you a helpful report called a Traceback showing the line number and what confused it.',
      whyItMatters:
        'Real software engineers spend almost half their time diagnosing and fixing bugs. Learning how to read error types calmly turns scary red text into instant clues.',
      simpleExplanation:
        'Three errors appear most often for beginners: SyntaxError (typo in punctuation like missing quote or parenthesis), NameError (misspelled variable name), and TypeError (mixing text and numbers improperly).',
      syntax: `# Read the LAST line of a Traceback first:\n# ErrorType: short explanation`,
      exampleCode: `# Buggy: print("Power: " + 100) -> TypeError\n# Fixed:\npower = 100\nprint(f"Power: {power}")`,
      lineByLine: [
        {
          line: 'print("Power: " + 100)',
          explanation: 'Fails with TypeError because + cannot join str and int directly.',
        },
        {
          line: 'print(f"Power: {power}")',
          explanation: 'Using an f-string (or str(power)) resolves the TypeError cleanly.',
        },
      ],
      realWorldUse:
        'Production debugging relies on reading stack traces, checking variable types, and isolating lines step by step.',
    },
    help: {
      simplerExplanation:
        'Press Run right now to see Bug #1! Fix line 3 by adding the closing quote ", then Run again to see Bug #2 (NameError on labl), fix the spelling, then Run to catch Bug #3 (TypeError).',
      extraExampleCode: `code = 42\nlabel = "Code: "\nprint(label + str(code))`,
      extraExampleNote: 'You can fix Bug #3 with either str(year) or print(f"{label}{year}").',
      hints: [
        'Line 3 is missing a closing quote " after "Repair complete: .',
        'Line 4 misspells label as labl AND tries to add year (an int) directly to a string—wrap year in str(year) or use print(f"{label}{year}").',
      ],
      stepByStep: [
        '1. Fix line 3: label = "Repair complete: "',
        '2. Fix the spelling of label on line 4.',
        '3. Convert year with str(year) so line 4 reads print(label + str(year)).',
        '4. Click Run & Submit.',
      ],
      solutionCode: `year = 2095\nlabel = "Repair complete: "\nprint(label + str(year))`,
    },
    validationCode: `
lines = [l.strip() for l in _tlp_stdout.strip().splitlines() if l.strip()]
if "Repair complete: 2095" in lines:
    __tlp_passed = True
    __tlp_feedback = "All 3 bugs (SyntaxError, NameError, TypeError) squashed cleanly!"
else:
    __tlp_passed = False
    __tlp_feedback = f"Expected output line 'Repair complete: 2095', got: {_tlp_stdout.strip()!r}"
`,
    successMessage: 'Diagnostic debugging complete—all three errors repaired.',
  },
  {
    id: 'l1-m12',
    stageId: 1,
    orderInStage: 12,
    levelNumber: 12,
    title: 'Stage 1 Revision: Awakening Beacon',
    topic: '1.12 · Foundations Synthesis Challenge',
    conceptTag: 'Stage 1 Revision',
    difficulty: 'Expert',
    isRevision: true,
    usesInput: true,
    defaultStdinLines: ['Alpha', '110'],
    crystalChapterId: 1,
    skillKey: 'syntax',
    xpReward: 180,
    briefing:
      'Final Stage 1 Challenge! Combine everything you learned: (1) include a # comment, (2) read sector_code and base_volts with two input() calls, (3) convert base_volts with int() and double it into boosted_volts, and (4) print an f-string reading "Sector <sector_code>: <boosted_volts>V ONLINE".',
    starterCode: `# Stage 1 Capstone: South Boulevard Awakening\nsector_code = input("Sector: ")\nvolts_text = input("Base volts: ")\n\n# Convert volts_text to int, double it, and print f-string\nboosted_volts = 0\nprint("")\n`,
    hint: 'Set boosted_volts = int(volts_text) * 2, then print(f"Sector {sector_code}: {boosted_volts}V ONLINE").',
    explanation:
      'Real scripts combine comments, input(), type conversion, math operators, and f-strings in a clean sequence.',
    teaching: {
      conceptIntro:
        'This revision mission unites every single Level 1 skill: comments, variables, data types, input(), int() conversion, multiplication, and f-strings.',
      whyItMatters:
        'Real software never uses just one isolated command—every program is a chain of input -> conversion/processing -> formatted output.',
      simpleExplanation:
        'Read two inputs in order (first the sector name, second the volts text). Turn the volts text into an int, multiply by 2, and drop both values into an f-string.',
      syntax: `name = input()\nval = int(input()) * 2\nprint(f"Sector {name}: {val}V ONLINE")`,
      exampleCode: `# Example relay scaler\ntag = input("Tag: ")\nbase = int(input("Amps: "))\ntotal = base * 2\nprint(f"Relay {tag}: {total}A READY")`,
      lineByLine: [
        { line: '# Example relay scaler', explanation: 'Documents what the script does.' },
        { line: 'tag = input("Tag: ")', explanation: 'Reads the first input line as str.' },
        {
          line: 'base = int(input("Amps: "))',
          explanation: 'Reads the second input line and converts it to int.',
        },
        { line: 'total = base * 2', explanation: 'Doubles the integer value.' },
        {
          line: 'print(f"Relay {tag}: {total}A READY")',
          explanation: 'Formats and prints the final beacon message using an f-string.',
        },
      ],
      realWorldUse:
        'This exact input -> validate/convert -> compute -> format output pipeline is the backbone of web backends, telemetry daemons, and CLI utilities.',
    },
    help: {
      simplerExplanation:
        'Keep the two input() calls at the top! Line 1 of Program Inputs goes to sector_code ("Alpha"), and Line 2 goes to volts_text ("110"). Convert volts_text with int(volts_text) before multiplying by 2.',
      extraExampleCode: `zone = input()\nnum = int(input()) * 2\nprint(f"Sector {zone}: {num}V ONLINE")`,
      extraExampleNote: 'Notice the exact format: Sector <name>: <number>V ONLINE',
      hints: [
        'Set boosted_volts = int(volts_text) * 2.',
        'Print: print(f"Sector {sector_code}: {boosted_volts}V ONLINE")',
      ],
      stepByStep: [
        '1. Keep the # comment on line 1.',
        '2. Change boosted_volts = 0 to boosted_volts = int(volts_text) * 2.',
        '3. Change print("") to print(f"Sector {sector_code}: {boosted_volts}V ONLINE").',
        '4. Click Run & Submit—it will test both Alpha/110 and Beta/220 automatically!',
      ],
      solutionCode: `# Stage 1 Capstone: South Boulevard Awakening\nsector_code = input("Sector: ")\nvolts_text = input("Base volts: ")\n\nboosted_volts = int(volts_text) * 2\nprint(f"Sector {sector_code}: {boosted_volts}V ONLINE")`,
    },
    validationCode: `
has_comment = any(line.strip().startswith("#") for line in _tlp_user_code.splitlines())
uses_fstring = ('f"' in _tlp_user_code) or ("f'" in _tlp_user_code)
if not has_comment:
    __tlp_passed = False
    __tlp_feedback = "Include at least one # comment explaining your awakening script."
elif "input(" not in _tlp_user_code or "int(" not in _tlp_user_code:
    __tlp_passed = False
    __tlp_feedback = "Use input() for reading values and int() to convert base_volts."
elif not uses_fstring:
    __tlp_passed = False
    __tlp_feedback = 'Use an f-string (f"Sector ...") for the final broadcast message.'
else:
    c1 = _tlp_run_with_inputs(["Alpha", "110"])
    c2 = _tlp_run_with_inputs(["Beta", "220"])
    ok1 = c1["ok"] and ("Sector Alpha: 220V ONLINE" in c1["stdout"])
    ok2 = c2["ok"] and ("Sector Beta: 440V ONLINE" in c2["stdout"])
    if ok1 and ok2:
        __tlp_passed = True
        __tlp_feedback = "STAGE 1 COMPLETE! Sector 01 Awakening Beacon is fully calibrated!"
    else:
        __tlp_passed = False
        __tlp_feedback = "Expected 'Sector Alpha: 220V ONLINE' for ('Alpha','110') and 'Sector Beta: 440V ONLINE' for ('Beta','220')."
`,
    successMessage: 'LEVEL 1 — Python Foundations mastered! South Boulevard Beacon unlocked.',
  },
];
