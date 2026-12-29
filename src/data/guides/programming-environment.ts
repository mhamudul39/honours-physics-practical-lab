import type { ExperimentLearningGuide } from '../guideShared';

const programmingEnvironmentGuide: ExperimentLearningGuide = {
  instruments: [
    {
      id: 'pe-workstation',
      partKey: 'workstation',
      banglaName: 'Lab Workstation & Terminal',
      englishName: 'Lab Workstation & Terminal',
      whatItDoes:
        'Provides the operating system environment, filesystem, and command-line shell where you edit, build, and execute C programs.',
      howToUse:
        'Power on the workstation, open a terminal in your lab directory, and verify that the GCC toolchain responds to gcc --version.',
      commonMistakes:
        'Attempting to run commands before initializing the terminal workspace or working in a read-only system directory.',
      beforeStarting:
        'Confirm power is ON and select the target C compiler standard (such as C11 with -Wall warnings).',
    },
    {
      id: 'pe-editor',
      partKey: 'editor',
      banglaName: 'Source Code Editor (.c)',
      englishName: 'Source Code Editor (.c)',
      whatItDoes:
        'Plain-text programming editor used to write and modify human-readable C source code with line numbers.',
      howToUse:
        'Write clean indented C code with proper #include directives, int main(void), semicolons, and return 0;, then save as a .c file.',
      commonMistakes:
        'Using a word processor that inserts smart quotes instead of plain ASCII quotes, or forgetting to save edits before compiling.',
      beforeStarting:
        'Check line numbering is visible so you can jump straight to any line reported by the compiler.',
    },
    {
      id: 'pe-preprocessor',
      partKey: 'preprocessor',
      banglaName: 'C Preprocessor (cpp)',
      englishName: 'C Preprocessor (cpp)',
      whatItDoes:
        'First build stage that processes directives starting with #, expanding #include <stdio.h> headers and stripping comments before compilation.',
      howToUse:
        'Place #include <stdio.h> at the top of any C file that calls printf() or scanf().',
      commonMistakes:
        'Omitting #include <stdio.h> or adding a semicolon after a #include line.',
      beforeStarting:
        'Verify angle brackets <stdio.h> are spelled accurately with no extra spaces or typos.',
    },
    {
      id: 'pe-compiler',
      partKey: 'compiler',
      banglaName: 'C Compiler (gcc / cc1)',
      englishName: 'C Compiler (gcc / cc1)',
      whatItDoes:
        'Checks C syntax, variable declarations, braces, and semicolons, then translates valid C source code into machine object code (.o).',
      howToUse:
        'Invoke gcc -std=c11 -Wall file.c -o program and read every diagnostic message starting from the first error line.',
      commonMistakes:
        'Ignoring compiler warnings or trying to execute a binary after compilation failed with errors.',
      beforeStarting:
        'Check that every statement ends with a semicolon (;) and every opening brace { has a matching closing brace }.',
    },
    {
      id: 'pe-linker',
      partKey: 'linker',
      banglaName: 'Linker (ld) & Standard Library',
      englishName: 'Linker (ld) & Standard Library',
      whatItDoes:
        'Combines compiled object code with standard C libraries (libc) and resolves external symbols like printf() and main() into an executable.',
      howToUse:
        'Verify that library function names (such as printf) and the main() entry point are spelled accurately so ld resolves all symbols.',
      commonMistakes:
        'Misspelling printf as prinf, causing an undefined reference linker error even when punctuation looks valid.',
      beforeStarting:
        'Confirm int main(void) is present and library function names match standard C headers.',
    },
    {
      id: 'pe-console',
      partKey: 'console',
      banglaName: 'Runtime Console (stdout)',
      englishName: 'Runtime Console (stdout)',
      whatItDoes:
        'Displays standard output text printed by printf() when the linked executable runs, along with the program exit code.',
      howToUse:
        'Run the compiled executable (e.g., ./hello) and compare the displayed output line-by-line against your lab task specification.',
      commonMistakes:
        'Assuming a clean compile guarantees correct program output without actually running and verifying stdout.',
      beforeStarting:
        'Make sure the build succeeded with 0 errors before executing the binary.',
    },
  ],
  steps: [
    {
      stepNumber: 1,
      title: 'Boot the workstation and choose the C standard',
      instruction:
        'Switch on the lab computer, open the terminal and code editor, and set the compiler flags (such as gcc -std=c11 -Wall) for consistent builds.',
      simulationNote: 'Switch Workstation Power ON and keep the compiler standard consistent across all recorded tasks.',
      highlightPartKey: 'workstation',
    },
    {
      stepNumber: 2,
      title: 'Inspect the C program skeleton in the editor',
      instruction:
        'Open the source file (hello.c) and examine its structure: preprocessor header (#include <stdio.h>), main entry point (int main(void) { ... }), statements, and return 0;.',
      simulationNote: 'Select Task 1 (Hello World) and inspect the code in the C editor.',
      highlightPartKey: 'editor',
    },
    {
      stepNumber: 3,
      title: 'Run the first compile to inspect diagnostics',
      instruction:
        'Compile the source file and read the Error List carefully from top to bottom. Note whether each diagnostic comes from the Preprocessor, Compiler, or Linker stage.',
      simulationNote: 'Click Compile & Link and read each diagnostic line number and stage.',
      highlightPartKey: 'compiler',
    },
    {
      stepNumber: 4,
      title: 'Fix errors and rebuild cleanly',
      instruction:
        'Edit the source file to resolve every reported error (missing #include <stdio.h>, missing semicolons, misspelled function names, or unclosed braces) and recompile until 0 errors remain.',
      simulationNote: 'Edit the code directly or fix diagnostics one by one, then click Compile & Link again.',
      highlightPartKey: 'linker',
    },
    {
      stepNumber: 5,
      title: 'Execute the binary and verify stdout',
      instruction:
        'Run the linked executable in the console, observe the printed output and exit code 0, and confirm that the output matches the lab requirement.',
      simulationNote: 'Click Run Executable to inspect console output, then record the completed task in the table.',
      highlightPartKey: 'console',
    },
    {
      stepNumber: 6,
      title: 'Complete Hello World and arithmetic C programs',
      instruction:
        'Repeat the edit–compile–link–run workflow for at least 3 distinct C tasks (Hello World, Integer Addition, Rectangle Area & Perimeter, and Temperature Conversion) and tabulate errors found, errors fixed, and output match.',
      simulationNote: 'Record at least 3 distinct tasks to unlock the full verification summary and progress graph.',
      highlightPartKey: 'preprocessor',
    },
  ],
};

export default programmingEnvironmentGuide;
