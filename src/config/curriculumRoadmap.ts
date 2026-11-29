import type { CurriculumStageMeta } from '../types/pythonCurriculum';

export const PYTHON_LEARNING_ROADMAP: CurriculumStageMeta[] = [
  {
    id: 1,
    title: 'LEVEL 1 — Python Foundations',
    subtitle: 'Absolute Beginner · Sector 01 Crystal 1',
    summary:
      'Start from zero: learn what programming is, print(), comments, variables, data types, input(), type conversion, arithmetic, strings, f-strings, and basic debugging.',
    status: 'active',
    crystalChapterId: 1,
    topics: [
      'Programming & Python Execution',
      'print() & Syntax',
      'Comments (#)',
      'Variables & Naming',
      'int, float, str, bool',
      'input() & Type Conversion',
      'Basic Operators',
      'String Operations & f-strings',
      'Debugging & Stage 1 Revision',
    ],
  },
  {
    id: 2,
    title: 'LEVEL 2 — Python Fundamentals',
    subtitle: 'Control Flow · Conditions & Loops',
    summary:
      'Master comparisons, logical operators, assignment operators, if/elif/else, nested conditions, match-case, while & for loops, range(), break/continue/pass, and nested loops.',
    status: 'active',
    crystalChapterId: 3,
    topics: ['Comparisons & Logic', 'if / elif / else', 'match-case', 'while & for Loops'],
  },
  {
    id: 3,
    title: 'LEVEL 3 — Data Structures',
    subtitle: 'Collections & Algorithms Intro',
    summary:
      'Explore string methods, lists, slicing, tuples, sets, dictionaries, nested structures, list comprehensions, and basic searching/sorting.',
    status: 'active',
    crystalChapterId: 5,
    topics: ['String Methods', 'Lists & Slicing', 'Tuples, Sets & Dicts', 'Comprehensions'],
  },
  {
    id: 4,
    title: 'LEVEL 4 — Functions & Modular Code',
    subtitle: 'Reusable Subsystems',
    summary:
      'Build functions, parameters, return values, default/keyword args, *args/**kwargs, scope, lambdas, recursion, custom modules, and packages.',
    status: 'active',
    crystalChapterId: 4,
    topics: ['def & return', '*args / **kwargs', 'Scope & Lambda', 'Recursion & Modules'],
  },
  {
    id: 5,
    title: 'LEVEL 5 — Intermediate & Advanced Python',
    subtitle: 'Resilient Infrastructure',
    summary:
      'Handle exceptions (try/except/else/finally), file & JSON workflows, iterators, yield generators, decorators, context managers, regex, type hints, and testing.',
    status: 'active',
    topics: ['Exceptions', 'Files & JSON', 'Generators & Decorators', 'Regex & Type Hints'],
  },
  {
    id: 6,
    title: 'LEVEL 6 — Object-Oriented Programming',
    subtitle: 'OOP Architecture',
    summary:
      'Design classes, objects, __init__, self, encapsulation, inheritance, polymorphism, abstraction, composition, magic methods (__str__, __repr__, __len__), and @property.',
    status: 'active',
    topics: ['Classes & __init__', 'Inheritance & Polymorphism', 'Abstraction', 'Magic Methods'],
  },
  {
    id: 7,
    title: 'LEVEL 7 — Advanced Python & Problem Solving',
    subtitle: 'High-Performance Systems',
    summary:
      'Dive into closures, memory & deep copying, Big-O complexity, searching & sorting algorithms, HTTP APIs, SQLite databases, async/await, and concurrency.',
    status: 'active',
    topics: ['Closures & Complexity', 'Algorithms', 'APIs & SQLite', 'Async & Concurrency'],
  },
  {
    id: 8,
    title: 'LEVEL 8 — Real-World Python Projects',
    subtitle: 'Applied Capstone Builds',
    summary:
      'Build real software systems: Calculator, Quiz App, To-Do Manager, Expense Tracker, OOP Library System, and the Central Core Finale.',
    status: 'active',
    crystalChapterId: 6,
    topics: ['CLI Apps', 'Data Persistence', 'OOP Library System', 'Central Core Capstone'],
  },
];
