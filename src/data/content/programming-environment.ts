import type { LabReportContent, VivaItem } from '../sharedTexts';

export const PROG_ENV_TEXTS = {
  title: 'Programming Environment',
  subtitle: 'C Editor, Preprocessor, Compiler, Linker, and Runtime Execution',
  objective:
    'Set up the C programming environment, understand the roles of the source editor, preprocessor, compiler, and linker, debug compile/link errors, and execute your first Hello World and simple arithmetic C programs.',
} as const;

export const PROG_ENV_PRECAUTIONS: string[] = [
  'Always save C source files with the .c extension (for example, hello.c) so the GCC driver invokes the C compiler rather than treating the file as an object or text file.',
  'Include the appropriate standard header (#include <stdio.h>) before calling library functions such as printf() or scanf().',
  'Terminate every C declaration, assignment, function call, and return statement with a semicolon (;), and verify all curly braces { } and parentheses ( ) are properly paired.',
  'Read compiler and linker diagnostics starting from the very first reported line number, because one missing semicolon or header often triggers cascading errors below it.',
  'Always compile with warnings enabled (such as gcc -Wall -Wextra) and verify an exit status of 0 (return 0;) at the end of main().',
  'Recompile the source file after every edit before re-running the executable; otherwise the console executes the stale previous binary.',
];

export const PROG_ENV_REPORT: LabReportContent = {
  objective: PROG_ENV_TEXTS.objective,
  theory: [
    'A C program begins as human-readable source code (.c) written in a text editor and passes through four distinct build stages before executing on the processor: Preprocessing, Compilation, Assembly, and Linking.',
    'The Preprocessor handles directives starting with # (such as #include <stdio.h>), expanding standard header declarations into the translation unit. The Compiler checks C syntax and types and translates the preprocessed code into object machine code (.o).',
    'The Linker resolves external library function references (such as printf from the C standard library libc) and binds the startup entry point int main(void) into an executable binary. Returning 0 from main() signals successful termination to the operating system.',
  ],
  formula: '#include <stdio.h>  →  int main(void) { /* statements */ return 0; }',
  apparatus: [
    'Laboratory computer workstation running Linux/Windows with terminal shell',
    'Source code editor / IDE with line numbers and C syntax highlighting',
    'GCC C compiler toolchain (cpp preprocessor, cc1 compiler, as assembler, ld linker)',
    'Standard C runtime library (libc) and console terminal for stdout verification',
  ],
  procedure: [
    'Power on the lab workstation, open the terminal and source code editor, and verify that the GCC C compiler is available.',
    'Select the target C standard (e.g., gcc -std=c11 -Wall) and open the starter source file hello.c in the editor.',
    'Run the compiler and linker on the source file and inspect every diagnostic message in the Error List (noting stage and line number).',
    'Fix each preprocessor, syntax, or linker error in the source editor (such as missing #include <stdio.h>, missing semicolons, misspelled printf, or unclosed braces) and recompile until 0 errors remain.',
    'Execute the linked binary in the console terminal, inspect stdout and exit code 0, and verify that the output matches the task specification.',
    'Repeat the edit–compile–link–run cycle for at least 3 distinct C program tasks (Hello World and simple arithmetic programs) and log errors found, errors fixed, and output verification in the observation table.',
  ],
  discussion: [
    'Completing the edit–preprocess–compile–link–run workflow across Hello World and arithmetic C programs demonstrates how syntax errors are caught during compilation while misspelled standard library calls (such as prinf instead of printf) fail during linking with undefined reference diagnostics.',
    'Every valid C program adheres to the canonical structure: preprocessor headers (#include <stdio.h>), entry function int main(void) { ... }, semicolon-terminated statements, and explicit return 0;.',
  ],
  precautions: PROG_ENV_PRECAUTIONS,
};

export const PROG_ENV_VIVA: VivaItem[] = [
  {
    id: 1,
    question: 'What are the four main stages that convert a .c source file into an executable program?',
    answer:
      'The four stages are: (1) Preprocessing (expanding #include and #define directives), (2) Compilation (translating C code to assembly while checking syntax and types), (3) Assembly (converting assembly into binary object code .o), and (4) Linking (combining object files and standard libraries like libc into an executable binary).',
  },
  {
    id: 2,
    question: 'What is the role of #include <stdio.h> at the top of a C program?',
    answer:
      '#include <stdio.h> is a preprocessor directive that inserts the Standard Input/Output header declarations—such as the function prototypes for printf() and scanf()—so the compiler can check argument types before linking.',
  },
  {
    id: 3,
    question: 'What is the difference between a compiler error and a linker error?',
    answer:
      'A compiler error occurs when C grammar, syntax, or type rules are violated (for example, a missing semicolon or unclosed brace). A linker error occurs after compilation when a referenced symbol or function (such as main or a misspelled library function like prinf) cannot be found in any object file or library.',
  },
  {
    id: 4,
    question: 'Why must every hosted C program define a main() function?',
    answer:
      'The operating system runtime startup code looks specifically for the main() entry point when launching a C executable. Program execution always begins at the first statement inside main().',
  },
  {
    id: 5,
    question: 'What does return 0; at the end of int main(void) signify?',
    answer:
      'Returning 0 to the operating system indicates that the program finished normally without runtime errors. A non-zero integer exit status signals an abnormal termination or error condition.',
  },
  {
    id: 6,
    question: 'What is the purpose of the \\n character inside printf("Hello!\\n")?',
    answer:
      '\\n is the newline escape sequence. It moves the console cursor to the beginning of the next line and, on line-buffered terminals, flushes the stdout buffer so the printed text appears immediately.',
  },
  {
    id: 7,
    question: 'Why is compiling with the -Wall flag recommended in a physics programming lab?',
    answer:
      'The -Wall flag enables all common compiler warnings (such as unused variables, implicit declarations, or mismatched printf format specifiers), helping catch subtle scientific calculation bugs before running the executable.',
  },
  {
    id: 8,
    question: 'Why must you recompile after editing a .c file before running the executable again?',
    answer:
      'C is a compiled language: the CPU executes the machine-code binary produced by the last build, not the .c text file directly. Editing the source file without recompiling runs the old executable unchanged.',
  },
];
