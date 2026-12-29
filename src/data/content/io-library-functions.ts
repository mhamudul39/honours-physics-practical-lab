import type { LabReportContent, VivaItem } from '../sharedTexts';

export const IO_LIB_TEXTS = {
  title: 'Input/Output and Library Functions',
  subtitle: 'Formatted scanf/printf Specifiers and <math.h> Scientific Functions',
  objective:
    'Master formatted standard input/output using scanf() and printf() format specifiers (%d, %f, %lf, %.2f, %.4f, %e) together with <math.h> library functions (sqrt, pow, sin, log) to evaluate physics and geometry formulas such as circle area A = πr² and hypotenuse h = √(a² + b²).',
} as const;

export const IO_LIB_PRECAUTIONS: string[] = [
  'Always pass the memory address of each variable using the address-of operator (&) in scanf() (for example, scanf("%lf", &r);), whereas printf() takes the variable value without &.',
  'Match format specifiers strictly to variable types: use %lf in scanf() for double variables and %f or %.4f in printf(); mismatched specifiers produce corrupted readings.',
  'Include #include <math.h> at the top of the C source file AND link the math library with -lm (e.g., gcc program.c -lm -o program) on Linux/GCC toolchains.',
  'Remember that C trigonometric functions such as sin() and cos() expect angles in radians, not degrees; always convert degrees using rad = deg * PI / 180.0.',
  'Validate mathematical input domains before calling library functions: pass x > 0 to log(x) and non-negative arguments to sqrt() to avoid NaN (Not-a-Number) runtime results.',
  'Keep the selected <math.h> function and fixed parameters consistent across all observations in one table so the Input vs Output curve represents a single clean functional relation.',
];

export const IO_LIB_REPORT: LabReportContent = {
  objective: IO_LIB_TEXTS.objective,
  theory: [
    'Standard formatted input and output in C are provided by <stdio.h> via scanf() and printf(). Format specifiers such as %d (integer), %lf (double input), %.2f / %.4f / %.6f (fixed-precision floating point), and %e (scientific notation) control how binary values are parsed from stdin and displayed on stdout.',
    'Scientific and physics calculations rely on the C Standard Math Library declared in <math.h> and linked via -lm. Key functions include sqrt(x) for square roots, pow(x, y) for exponentiation, sin(rad) for trigonometric sine in radians, and log(x) for natural logarithms ln(x).',
    'Two classic laboratory formulas demonstrate combined I/O and math library usage: circle area A = π·pow(r, 2.0) and right-triangle hypotenuse h = sqrt(a*a + b*b). Comparing formatted printf output against double-precision IEEE-754 reference values quantifies precision rounding error.',
  ],
  formula: 'A = π · r² = PI * pow(r, 2.0)  |  h = √(a² + b²) = sqrt(a*a + b*b)  |  y = sin(θ_rad), ln(x)',
  apparatus: [
    'Laboratory computer workstation with C source editor and terminal console',
    'GCC C compiler and linker with math library support (gcc -std=c11 -Wall file.c -lm)',
    'Standard C headers <stdio.h> (scanf/printf) and <math.h> (sqrt, pow, sin, log)',
    'Interactive stdin test input dataset and precision verification calculator',
  ],
  procedure: [
    'Switch on the lab workstation, open the C source editor, and verify that both #include <stdio.h> and #include <math.h> are included and the -lm math library linker flag is enabled.',
    'Select a target <math.h> function program (sqrt hypotenuse, pow circle area, sin in radians, or natural log) and choose a printf format specifier (such as %.4f).',
    'Inspect the scanf("%lf", &...) input statement, the <math.h> expression, and the printf() format string inside the C editor.',
    'Enter valid numeric test inputs into stdin, compile with -lm, execute the binary, and read the formatted stdout line.',
    'Record the input value(s), format specifier used, formatted output, and exact reference value in the observation table.',
    'Repeat for at least 3–6 distinct input values of the same selected function to plot the Input vs Output curve and verify library function accuracy and rounding error.',
  ],
  discussion: [
    'The recorded Input vs Output graph confirms the expected mathematical curve of the chosen <math.h> function—such as linear-to-hyperbolic growth for hypotenuse h = √(a² + b²), parabolic growth for circle area A = πr², sinusoidal variation for sin(θ), and concave logarithmic growth for ln(x).',
    'Varying printf precision between %.2f, %.4f, %.6f, and %e demonstrates how display rounding affects relative error while the underlying double-precision calculation remains accurate to ~15 significant digits.',
  ],
  precautions: IO_LIB_PRECAUTIONS,
};

export const IO_LIB_VIVA: VivaItem[] = [
  {
    id: 1,
    question: 'Why does scanf("%lf", &r) require the & operator while printf("%.4f", r) does not?',
    answer:
      'scanf() must write the parsed user input directly into the variable’s memory location, so it requires the variable’s memory address (&r). printf() only needs to read the current value of r, so it receives the value directly.',
  },
  {
    id: 2,
    question: 'Why must you use %lf for double in scanf(), whereas %f works for double in printf()?',
    answer:
      'In scanf(), %f expects a pointer to a 32-bit float while %lf expects a pointer to a 64-bit double—mixing them causes memory corruption. In printf(), variadic arguments automatically promote float to double, so %f and %.4f print double values cleanly.',
  },
  {
    id: 3,
    question: 'Why is the -lm flag often needed when compiling a C program that uses <math.h> on GCC/Linux?',
    answer:
      'Including <math.h> provides only function declarations (prototypes) to the compiler. The compiled binary definitions of sqrt, pow, sin, and log live in the separate libm library, which the linker links when -lm is supplied.',
  },
  {
    id: 4,
    question: 'What unit does the C standard library function sin(x) expect for its argument?',
    answer:
      'All C trigonometric functions in <math.h> (sin, cos, tan) take angles in radians, not degrees. An angle in degrees must first be converted via rad = deg * PI / 180.0.',
  },
  {
    id: 5,
    question: 'What is the difference between log(x) and log10(x) in <math.h>?',
    answer:
      'log(x) computes the natural logarithm (base e, written ln x), whereas log10(x) computes the common logarithm (base 10). Both require strictly positive inputs (x > 0).',
  },
  {
    id: 6,
    question: 'How does %.2f differ from %.4f and %e in printf()?',
    answer:
      '%.2f prints a floating-point number rounded to 2 digits after the decimal point, %.4f prints 4 decimal places for higher precision, and %e prints the number in scientific (exponential) notation such as 7.853982e+01.',
  },
  {
    id: 7,
    question: 'What happens if you pass a negative number to sqrt() or zero to log() in C?',
    answer:
      'Passing an out-of-domain value triggers a math domain error: sqrt(-1.0) returns NaN (Not-a-Number), and log(0.0) returns -inf (negative infinity) while setting errno to EDOM or ERANGE.',
  },
  {
    id: 8,
    question: 'In C, why is a * a often preferred over pow(a, 2.0) for squaring inside loops, while pow() is essential for general powers?',
    answer:
      'Direct multiplication a * a executes in a single CPU instruction with zero function-call overhead, whereas pow(x, y) is a general floating-point routine needed for fractional or variable exponents like x^1.5 or r^n.',
  },
];
