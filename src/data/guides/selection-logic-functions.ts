import type { ExperimentLearningGuide } from '../guideShared';

const selectionLogicGuide: ExperimentLearningGuide = {
  instruments: [
    {
      id: 'sl-workstation',
      partKey: 'workstation',
      banglaName: 'Lab Workstation & C Editor',
      englishName: 'Lab Workstation & C Editor',
      whatItDoes:
        'Hosts the C source file containing function prototypes, conditional control statements, and main(), plus the GCC compiler.',
      howToUse:
        'Power on the workstation, select a C selection/function program, review the source code, and compile cleanly before testing inputs.',
      commonMistakes:
        'Forgetting to switch the workstation ON or modifying function names inconsistently between main() and the definition.',
      beforeStarting:
        'Confirm #include <stdio.h> and return 0; are intact in the C editor.',
    },
    {
      id: 'sl-decision',
      partKey: 'decision',
      banglaName: 'Decision Node (if / else if / switch)',
      englishName: 'Decision Node (if / else if / switch)',
      whatItDoes:
        'Evaluates relational conditions (>=, &&, <=) or integral switch expressions to select exactly one execution path at runtime.',
      howToUse:
        'Order if / else if boundaries cleanly from highest to lowest (or lowest to highest) and always pair switch cases with break or return.',
      commonMistakes:
        'Using single = instead of == in conditions, or omitting break/return in switch cases causing unintended fall-through.',
      beforeStarting:
        'Trace the boundary thresholds on paper before running test inputs.',
    },
    {
      id: 'sl-branches',
      partKey: 'branches',
      banglaName: 'Conditional Branch Paths',
      englishName: 'Conditional Branch Paths',
      whatItDoes:
        'Represents each mutually exclusive code path (if branch, else if branches, switch cases, and default/else fallback).',
      howToUse:
        'Choose test inputs that exercise multiple distinct branches—not just one single interval—to verify complete branch coverage.',
      commonMistakes:
        'Testing only passing grades or only one ordering of (a, b, c), leaving other branches unverified.',
      beforeStarting:
        'Plan at least 3–5 input values covering high, middle, and boundary/else cases.',
    },
    {
      id: 'sl-frame',
      partKey: 'functionFrame',
      banglaName: 'User-Defined Function Stack Frame',
      englishName: 'User-Defined Function Stack Frame',
      whatItDoes:
        'Isolates local parameters and computations inside a callable C function (gradePoint, maxOfThree, factorial) and returns one typed result to main().',
      howToUse:
        'Pass input arguments from main(), verify the function’s return type (double, int, or long long), and capture its returned value.',
      commonMistakes:
        'Missing a return statement along one of the conditional paths, causing undefined return behavior.',
      beforeStarting:
        'Check that every branch inside the user-defined function returns a valid value.',
    },
    {
      id: 'sl-console',
      partKey: 'console',
      banglaName: 'Runtime Console (stdout)',
      englishName: 'Runtime Console (stdout)',
      whatItDoes:
        'Prints the returned function output (grade & GPA, maximum integer, or n!) along with the exit code after execution.',
      howToUse:
        'Run the compiled program for each test case and verify that the printed value matches the expected mathematical specification.',
      commonMistakes:
        'Assuming a branch works without observing actual runtime stdout for that specific input.',
      beforeStarting:
        'Verify clean compilation with 0 errors before reading stdout.',
    },
  ],
  steps: [
    {
      stepNumber: 1,
      title: 'Boot the workstation and pick a C logic module',
      instruction:
        'Power on the lab workstation and select one of the three C programs: Grade Boundaries (if-else & switch), Maximum of Three Numbers, or Factorial Function.',
      simulationNote: 'Switch Workstation Power ON and choose one function mode below.',
      highlightPartKey: 'workstation',
    },
    {
      stepNumber: 2,
      title: 'Inspect the user-defined function and decision logic',
      instruction:
        'Read the C source code carefully: trace the function signature, the ordered if / else if / switch conditions, and how main() passes inputs and prints the return value.',
      simulationNote: 'Inspect the live C source code inside the Source Editor panel.',
      highlightPartKey: 'decision',
    },
    {
      stepNumber: 3,
      title: 'Enter a first test case and execute',
      instruction:
        'Enter an integer input value targeting a specific branch (such as marks = 92 for tier 1, or n = 0 for the factorial base case), compile, and run.',
      simulationNote: 'Enter an input or click a preset, then click Compile & Execute.',
      highlightPartKey: 'branches',
    },
    {
      stepNumber: 4,
      title: 'Verify branch path and function return value',
      instruction:
        'Check which conditional branch executed, confirm the return value printed on stdout, and record the verified test case in the observation table.',
      simulationNote: 'Inspect the active branch and stdout, then click Record Test Case.',
      highlightPartKey: 'functionFrame',
    },
    {
      stepNumber: 5,
      title: 'Exercise multiple distinct branches and boundaries',
      instruction:
        'Test at least 3–6 distinct inputs spanning upper, middle, and fallback/else branches without switching the active function mid-table.',
      simulationNote: 'Record at least 3 distinct test cases to unlock the branch verification summary.',
      highlightPartKey: 'console',
    },
  ],
};

export default selectionLogicGuide;
