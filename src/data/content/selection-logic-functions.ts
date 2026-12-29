import type { LabReportContent, VivaItem } from '../sharedTexts';

export const SELECTION_TEXTS = {
  title: 'Selection Logic and Functions',
  subtitle: 'C if-else, switch-case Branching, and User-Defined Functions',
  objective:
    'Implement and verify C selection structures (if, else if, else, and switch-case) together with modular user-defined functions across grade-boundary classification, maximum of three numbers, and factorial computation.',
} as const;

export const SELECTION_PRECAUTIONS: string[] = [
  'Always terminate each case block inside a switch statement with break; (or return;) so execution does not unintentionally fall through into the next case.',
  'Include a default: branch in every switch statement and a final else branch in every if / else if ladder to handle boundary or unexpected inputs cleanly.',
  'Use the equality comparison operator (==) inside conditions rather than the assignment operator (=); writing if (x = 5) silently overwrites x instead of comparing.',
  'Declare a function prototype (or define the helper function above main()) so the C compiler validates parameter counts, argument types, and return types.',
  'Test boundary inputs (such as marks 80, 70, 40, or factorial base cases n = 0 and n = 1) as well as interior values to verify every conditional branch.',
  'Keep the active program function and fixed parameters consistent within one observation table before comparing branches on the Input vs Output graph.',
];

export const SELECTION_REPORT: LabReportContent = {
  objective: SELECTION_TEXTS.objective,
  theory: [
    'Selection statements allow a C program to choose different execution paths at runtime depending on boolean conditions. The if / else if / else ladder evaluates ordered relational expressions (such as >=, <=, &&) sequentially from top to bottom and executes the first matching block.',
    'The switch(expr) statement dispatches execution cleanly across discrete integral case labels (case 1:, case 2:, ..., default:). Paired with return or break, it eliminates deeply nested conditionals when mapping discrete tiers or menu selections.',
    'User-defined functions decompose a program into reusable, testable modules with explicit parameter lists and return types—such as double gradePoint(int marks), int maxOfThree(int a, int b, int c), and long long factorial(int n). Each call allocates a stack frame, executes the matching branch, and passes the result back to main().',
  ],
  formula: 'Grade Boundaries (if/else if + switch)  |  max(a, b, c)  |  n! = 1 (n ≤ 1), n·(n−1)! (n ≥ 2)',
  apparatus: [
    'Laboratory computer workstation with C source editor and terminal shell',
    'GCC C compiler and standard runtime library (libc)',
    'Modular C programs testing if/else if, switch-case, and user-defined functions',
    'Boundary-value test input suite for branch coverage verification',
  ],
  procedure: [
    'Power on the lab workstation, open the C source editor, and choose a target selection/function module (Grade Boundaries, Maximum of Three Numbers, or Factorial Function).',
    'Inspect the user-defined function signature, conditional if / else if / switch branches, and the call site inside main().',
    'Enter an integer test case covering a specific conditional branch (for example, marks = 92 for the top grade tier or n = 0 for the factorial base case).',
    'Compile and execute the C program, observe which branch executed and what value the function returned on stdout, and log the case in the observation table.',
    'Repeat across at least 3–6 distinct test cases spanning different branches (including boundary and fallback cases) to confirm full branch accuracy and inspect the Input vs Output graph.',
  ],
  discussion: [
    'Testing inputs across distinct conditional intervals confirms that the if / else if ladder evaluates boundaries in strict descending order and that the switch statement maps each discrete tier to the exact GPA value without fall-through errors.',
    'Encapsulating grade mapping, maximum selection, and factorial computation inside dedicated user-defined functions keeps main() concise and ensures every branch returns a deterministic, verifiable value.',
  ],
  precautions: SELECTION_PRECAUTIONS,
};

export const SELECTION_VIVA: VivaItem[] = [
  {
    id: 1,
    question: 'What is the difference between if-else if-else and switch-case in C?',
    answer:
      'An if / else if ladder can test arbitrary relational, logical, and floating-point expressions (like marks >= 80 && marks <= 100), whereas switch compares a single integral expression (int, char, enum) against constant case labels.',
  },
  {
    id: 2,
    question: 'What happens if you omit break or return at the end of a switch case?',
    answer:
      'Execution "falls through" directly into the statements of the following case label even though that label did not match, which is a common source of logical bugs unless fall-through is intentional.',
  },
  {
    id: 3,
    question: 'Why does the order of conditions matter in an if / else if grade ladder?',
    answer:
      'C evaluates conditions sequentially and enters only the first true branch. Checking marks >= 40 before marks >= 80 would wrongly classify a score of 90 as grade D instead of A+.',
  },
  {
    id: 4,
    question: 'What is a function prototype in C and why is it needed?',
    answer:
      'A function prototype (such as int maxOfThree(int a, int b, int c);) declares a function’s return type and parameter types before it is called, allowing the compiler to catch mismatched arguments at compile time.',
  },
  {
    id: 5,
    question: 'How does pass-by-value work when calling factorial(n) or maxOfThree(a, b, c)?',
    answer:
      'In C, arguments are passed by value: the function receives its own local copy of each argument on the call stack, so modifying the parameter inside the function does not alter the original variable in main().',
  },
  {
    id: 6,
    question: 'Why must factorial(0) return 1 in the base-case branch?',
    answer:
      'By mathematical definition, 0! = 1 (the empty product). Returning 1 for the base case n <= 1 ensures both iterative and recursive definitions satisfy n! = n × (n−1)! down to n = 1.',
  },
  {
    id: 7,
    question: 'Why is long long used as the return type for factorial(n) instead of 16-bit or 32-bit int?',
    answer:
      'Factorials grow extremely fast: 13! (6,227,020,800) already overflows a signed 32-bit int (max 2,147,483,647). Using long long (64-bit) safely represents factorials up to 20! without integer overflow.',
  },
  {
    id: 8,
    question: 'Why is writing if (a = b) instead of if (a == b) a dangerous C bug?',
    answer:
      'In C, single = performs assignment and evaluates to the assigned value. Therefore if (a = b) overwrites a with b and treats any non-zero value as true, completely breaking the intended comparison.',
  },
];
