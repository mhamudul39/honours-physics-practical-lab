import type { LabReportContent, VivaItem } from '../sharedTexts';

export const LOOPS_ASP_TEXTS = {
  title: 'Loops, Array, String, Pointer',
  subtitle: 'C for/while Iteration, Contiguous Arrays, Null-Terminated Strings & Pointer Arithmetic',
  objective:
    'Implement and verify C for and while loops to traverse one-dimensional integer arrays (sum, average, maximum), measure and reverse null-terminated C strings, and inspect contiguous memory addresses via pointer dereferencing (*(p + k)).',
} as const;

export const LOOPS_ASP_PRECAUTIONS: string[] = [
  'Always initialize loop counters (int i = 0;) and update them inside while loops (i++;) so the loop terminates cleanly without creating an infinite loop.',
  'Keep every array index i and pointer offset k strictly within 0 ≤ k < n to prevent out-of-bounds memory access and undefined behavior.',
  'Always append the null terminator (\'\\0\') at rev[len] after reversing a C character array so printf("%s", rev) stops at the exact end of the string.',
  'Initialize maxVal to arr[0] rather than 0 before looping, so arrays containing negative integers still report the true maximum element.',
  'Cast sum to double ((double)sum / n) before dividing by n in C; integer division truncates the fractional part of the average.',
  'Remember that pointer arithmetic (p + k) scales automatically by sizeof(int) (4 bytes), so &arr[k] advances by 4 bytes per element.',
];

export const LOOPS_ASP_REPORT: LabReportContent = {
  objective: LOOPS_ASP_TEXTS.objective,
  theory: [
    'Iteration constructs in C—for (init; cond; update) and while (cond)—execute a block repeatedly over indexed datasets. When traversing an integer array arr[0..n−1], both loops visit each element once in n iterations to accumulate the sum S = Σ arr[i], compute the mean x̄ = S / n, and track the maximum value.',
    'A C string is stored as a contiguous char array terminated by the null character \'\\0\'. Counting characters up to \'\\0\' yields the string length L (equivalent to strlen), and copying str[L − 1 − i] into rev[i] followed by rev[L] = \'\\0\' produces the reversed string.',
    'An array name decays to a pointer to its first element (int *p = arr;). By C pointer arithmetic, the address p + k equals base_address + k × sizeof(int) (4 bytes per 32-bit int), and dereferencing *(p + k) retrieves the exact same element as arr[k].',
  ],
  formula: 'S = Σ a[i]  |  x̄ = S / n  |  *(p + k) = a[k]  |  addr(p + k) = base + k·sizeof(int)',
  apparatus: [
    'Laboratory computer workstation with C source editor and terminal shell',
    'GCC C compiler with standard headers <stdio.h> and <string.h>',
    'Interactive C memory layout inspector for contiguous int arrays, char strings, and pointer offsets',
    'Structured integer array and ASCII string test datasets',
  ],
  procedure: [
    'Power on the lab workstation and select a C loop construct (for loop or while loop) in the interactive bench.',
    'Inspect the C source code showing pointer declaration (int *p = arr), loop traversal for sum/average/max, string reversal with null termination, and *(p + k) dereferencing.',
    'Enter 3 to 10 integers for the array, a C string (without spaces), and a valid pointer offset index k (0 ≤ k < n).',
    'Compile and execute the program, inspect the contiguous memory addresses, loop iteration count, array statistics, reversed string, and *(p + k) value, then record the verified run.',
    'Repeat with at least 3 distinct array/string/pointer datasets under the same loop construct to inspect the Array Index vs Value bar chart and unlock final verification.',
  ],
  discussion: [
    'Comparing the contiguous memory map against stdout confirms that each 32-bit int element occupies 4 consecutive bytes and that dereferencing *(p + k) matches arr[k] identically across all tested datasets.',
    'Both for and while loop traversals execute in exactly n array iterations and L string iterations, demonstrating equivalence of entry-controlled loops when counter initialization and increment are properly maintained.',
  ],
  precautions: LOOPS_ASP_PRECAUTIONS,
};

export const LOOPS_ASP_VIVA: VivaItem[] = [
  {
    id: 1,
    question: 'When should you prefer a for loop over a while loop in C?',
    answer:
      'Use a for loop when the number of iterations is known beforehand (such as traversing an array of length n), because initialization, condition, and increment stay grouped in one header. Use a while loop when termination depends on a sentinel condition such as scanning until \'\\0\'.',
  },
  {
    id: 2,
    question: 'Why does (double)sum / n give a different result from sum / n in C?',
    answer:
      'If both sum and n are integers, C performs integer division and truncates any fractional part (e.g., 11 / 4 evaluates to 2). Casting sum to double promotes the division to floating-point arithmetic, yielding 2.75.',
  },
  {
    id: 3,
    question: 'Why is every C string terminated with the null character \'\\0\'?',
    answer:
      'C arrays do not store their own length metadata at runtime. Functions like strlen() and printf("%s") scan forward byte by byte until they encounter \'\\0\' (ASCII 0), so omitting it causes memory over-reads.',
  },
  {
    id: 4,
    question: 'What is the relationship between arr[k] and *(p + k) when int *p = arr?',
    answer:
      'In C, array subscripting arr[k] is defined identically to *(arr + k). When p points to arr[0], p + k computes the address of the k-th element and *(p + k) dereferences that address to read or write arr[k].',
  },
  {
    id: 5,
    question: 'If p holds address 0x7ffd1000 for an int array, what address does p + 3 hold?',
    answer:
      'Pointer arithmetic scales automatically by the pointed-to type size. On systems where sizeof(int) = 4 bytes, p + 3 equals 0x7ffd1000 + 3 × 4 = 0x7ffd100c.',
  },
  {
    id: 6,
    question: 'Why should maxVal be initialized to arr[0] instead of 0 before a loop?',
    answer:
      'If all elements in the array are negative (e.g., {-15, -8, -22}), initializing maxVal = 0 would falsely report 0 as the maximum even though 0 is not in the array. Initializing to arr[0] guarantees accuracy for any sign.',
  },
  {
    id: 7,
    question: 'What happens if a C program accesses arr[n] on an array declared as int arr[n]?',
    answer:
      'Valid indices run from 0 to n − 1. Accessing arr[n] reads or corrupts adjacent stack memory outside the array bounds, causing undefined behavior or a segmentation fault.',
  },
  {
    id: 8,
    question: 'What does the & (address-of) operator do compared to the * (dereference) operator?',
    answer:
      'The unary & operator yields the memory address of a variable (e.g., &arr[k]), whereas the unary * operator applied to a pointer reads the value stored at that memory address (e.g., *(p + k)).',
  },
];
