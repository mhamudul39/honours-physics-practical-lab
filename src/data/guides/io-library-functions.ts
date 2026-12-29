import type { ExperimentLearningGuide } from '../guideShared';

const ioLibraryFunctionsGuide: ExperimentLearningGuide = {
  instruments: [
    {
      id: 'io-stdin',
      partKey: 'stdin',
      banglaName: 'Standard Input Stream (stdin)',
      englishName: 'Standard Input Stream (stdin)',
      whatItDoes:
        'Carries typed numeric test values from the keyboard or terminal input buffer into your running C program.',
      howToUse:
        'Enter valid numeric values matching the expected order and domain (e.g., positive radius r > 0 or positive x > 0 for log).',
      commonMistakes:
        'Entering non-numeric text or out-of-domain inputs (like x ≤ 0 for log) without checking input validity.',
      beforeStarting:
        'Verify the required input units (such as cm for radius/legs or degrees for angle θ).',
    },
    {
      id: 'io-scanf',
      partKey: 'scanf',
      banglaName: 'Formatted Input Parser (scanf)',
      englishName: 'Formatted Input Parser (scanf)',
      whatItDoes:
        'Reads characters from stdin according to a format specifier (such as %lf for double) and stores the parsed number at the variable address (&x).',
      howToUse:
        'Use scanf("%lf", &r); for one double or scanf("%lf %lf", &a, &b); for two space-separated doubles.',
      commonMistakes:
        'Forgetting the & address-of operator or using %f instead of %lf when reading into a double variable.',
      beforeStarting:
        'Confirm #include <stdio.h> is present and every scanf argument matches the variable type.',
    },
    {
      id: 'io-editor',
      partKey: 'codeEditor',
      banglaName: 'C Source Editor & Compiler',
      englishName: 'C Source Editor & Compiler',
      whatItDoes:
        'Holds the C source code declaring <stdio.h>, <math.h>, double variables, scanf input, formula computation, and formatted printf output.',
      howToUse:
        'Inspect and edit the C program, verify both headers are included, and compile with the -lm flag enabled.',
      commonMistakes:
        'Deleting #include <math.h> or omitting return 0; at the end of int main(void).',
      beforeStarting:
        'Power on the lab workstation and verify the selected <math.h> function matches the source file.',
    },
    {
      id: 'io-mathlib',
      partKey: 'mathLib',
      banglaName: 'Math Library (<math.h> / -lm)',
      englishName: 'Math Library (<math.h> / -lm)',
      whatItDoes:
        'Provides double-precision scientific functions: sqrt(x), pow(x, y), sin(rad), and log(x) for physics and engineering formulas.',
      howToUse:
        'Include #include <math.h> in the source file and link with -lm so the linker resolves the math routines.',
      commonMistakes:
        'Forgetting the -lm linker flag on GCC or passing degrees directly into sin() without converting to radians.',
      beforeStarting:
        'Confirm the -lm linker flag is switched ON before compiling.',
    },
    {
      id: 'io-printf',
      partKey: 'printf',
      banglaName: 'Formatted Output Engine (printf)',
      englishName: 'Formatted Output Engine (printf)',
      whatItDoes:
        'Converts computed binary double results into human-readable formatted text using specifiers such as %.2f, %.4f, %.6f, or %e.',
      howToUse:
        'Choose the decimal precision needed for your lab table (e.g., %.4f for four decimal places) and verify trailing units.',
      commonMistakes:
        'Using %d to print a double variable or choosing too few decimal places (%.2f) when small quantities require %.4f or %e.',
      beforeStarting:
        'Check that the format specifier in printf() matches the precision required in your observation table.',
    },
    {
      id: 'io-stdout',
      partKey: 'stdout',
      banglaName: 'Console Output (stdout)',
      englishName: 'Console Output (stdout)',
      whatItDoes:
        'Displays the formatted numeric output string printed by printf() after program execution completes.',
      howToUse:
        'Read the formatted output from stdout, compare it with the double-precision reference, and record the trial in the table.',
      commonMistakes:
        'Recording a predicted value before compiling and executing the C program on the entered input.',
      beforeStarting:
        'Ensure compilation and execution succeeded with 0 errors.',
    },
  ],
  steps: [
    {
      stepNumber: 1,
      title: 'Initialize the C workstation and math library flag',
      instruction:
        'Power on the lab workstation, open the C source editor, and confirm that #include <stdio.h>, #include <math.h>, and the -lm math linker flag are enabled.',
      simulationNote: 'Switch Workstation Power ON and verify the -lm linker toggle is active.',
      highlightPartKey: 'mathLib',
    },
    {
      stepNumber: 2,
      title: 'Select a <math.h> function and printf specifier',
      instruction:
        'Choose one library function program (for example, sqrt() for hypotenuse h = √(a² + b²) or pow() for circle area A = πr²) and choose a printf format specifier such as %.4f.',
      simulationNote: 'Pick sqrt, pow, sin, or log and a printf format specifier below.',
      highlightPartKey: 'codeEditor',
    },
    {
      stepNumber: 3,
      title: 'Inspect scanf, formula, and printf in the editor',
      instruction:
        'Review the C code carefully: verify scanf("%lf", &x) passes the variable address, the <math.h> function call uses valid units (radians for sin), and printf uses your chosen specifier.',
      simulationNote: 'Review the live C program in the Source Editor panel.',
      highlightPartKey: 'scanf',
    },
    {
      stepNumber: 4,
      title: 'Enter stdin input values and execute',
      instruction:
        'Supply a valid numeric input value to stdin, compile with -lm, and run the program to inspect the formatted console output on stdout.',
      simulationNote: 'Enter an input value (or choose a preset) and click Compile & Run.',
      highlightPartKey: 'stdin',
    },
    {
      stepNumber: 5,
      title: 'Tabulate formatted output and verify precision',
      instruction:
        'Record the input value, format specifier used, formatted output, and exact double-precision value in the observation table, noting any rounding error.',
      simulationNote: 'Click Record Trial to add the verified row to the data table.',
      highlightPartKey: 'stdout',
    },
    {
      stepNumber: 6,
      title: 'Repeat across multiple inputs and inspect the graph',
      instruction:
        'Repeat for at least 3–6 distinct input values of the same selected function without changing the function mid-table. Plot Input vs Output to verify the expected curve and review the final summary.',
      simulationNote: 'Record at least 3 distinct inputs to unlock the full verification Result.',
      highlightPartKey: 'printf',
    },
  ],
};

export default ioLibraryFunctionsGuide;
