import type { ExperimentLearningGuide } from '../guideShared';

const loopsArrayStringPointerGuide: ExperimentLearningGuide = {
  instruments: [
    {
      id: 'lasp-workstation',
      partKey: 'workstation',
      banglaName: 'Lab Workstation & GCC Toolchain',
      englishName: 'Lab Workstation & GCC Toolchain',
      whatItDoes:
        'Hosts the C source editor, loop construct selector (for / while), and compiler for array, string, and pointer programs.',
      howToUse:
        'Switch Workstation Power ON, choose for or while traversal, review the C code, and compile cleanly before inspecting memory.',
      commonMistakes:
        'Forgetting to switch power ON or deleting the required loop keyword or pointer dereference from the C source.',
      beforeStarting:
        'Confirm #include <stdio.h>, the active loop construct, and return 0; are intact.',
    },
    {
      id: 'lasp-loop',
      partKey: 'loopCounter',
      banglaName: 'Loop Control Unit (for / while)',
      englishName: 'Loop Control Unit (for / while)',
      whatItDoes:
        'Drives index i from 0 to n − 1 to accumulate array sum, update the running maximum, and traverse string characters.',
      howToUse:
        'Verify initialization (i = 0), termination condition (i < n), and increment (i++) so each array element is visited exactly once.',
      commonMistakes:
        'Using i <= n (off-by-one out-of-bounds read) or omitting i++ in a while loop (infinite loop).',
      beforeStarting:
        'Check how many elements n are in your array so you know the expected iteration count.',
    },
    {
      id: 'lasp-array',
      partKey: 'arrayMemory',
      banglaName: 'Contiguous Integer Array Memory (arr[0..n−1])',
      englishName: 'Contiguous Integer Array Memory (arr[0..n−1])',
      whatItDoes:
        'Stores n 32-bit integers sequentially in stack RAM, spaced 4 bytes apart (sizeof(int) = 4), for sum, average, and maximum computation.',
      howToUse:
        'Enter 3 to 10 integers and inspect each cell’s index, value, and hexadecimal stack address after execution.',
      commonMistakes:
        'Forgetting to cast sum to double when computing average, or initializing maxVal to 0 for negative inputs.',
      beforeStarting:
        'Prepare at least 3 distinct integer arrays (3–10 elements each) to verify loop statistics.',
    },
    {
      id: 'lasp-string',
      partKey: 'stringMemory',
      banglaName: 'Null-Terminated C String Buffer (char str[])',
      englishName: 'Null-Terminated C String Buffer (char str[])',
      whatItDoes:
        'Stores printable ASCII characters in consecutive 1-byte cells ending with \'\\0\', enabling length counting and in-order reversal.',
      howToUse:
        'Enter a single word or token (1–20 characters) and verify both its length L and reversed character sequence.',
      commonMistakes:
        'Forgetting to write rev[len] = \'\\0\' at the end of the reversed buffer.',
      beforeStarting:
        'Choose an asymmetric word (like PHYSICS or VECTOR) so reversal is immediately visible.',
    },
    {
      id: 'lasp-pointer',
      partKey: 'pointerReg',
      banglaName: 'Pointer Register (int *p = arr, p + k)',
      englishName: 'Pointer Register (int *p = arr, p + k)',
      whatItDoes:
        'Holds the base address of arr[0], computes scaled offset address p + k = base + 4k, and dereferences *(p + k) to retrieve arr[k].',
      howToUse:
        'Set pointer inspection index k (0 ≤ k < n) and verify that *(p + k) equals arr[k] at address &arr[k].',
      commonMistakes:
        'Confusing the address (p + k) with the dereferenced value (*(p + k)), or setting k ≥ n.',
      beforeStarting:
        'Select an interior index k within [0, n − 1] and predict its hex address base + 4k.',
    },
  ],
  steps: [
    {
      stepNumber: 1,
      title: 'Power on the workstation and select loop construct',
      instruction:
        'Switch the lab workstation ON and choose either the for loop or while loop C program template.',
      simulationNote: 'Click Workstation Power ON and pick for Loop or while Loop below.',
      highlightPartKey: 'workstation',
    },
    {
      stepNumber: 2,
      title: 'Inspect loop traversal, string reversal, and pointer code',
      instruction:
        'Review how int *p = arr binds to the array base address, how the loop accumulates sum and max, and how rev[] is null-terminated.',
      simulationNote: 'Review or edit the C code inside the C Source Editor.',
      highlightPartKey: 'loopCounter',
    },
    {
      stepNumber: 3,
      title: 'Enter array values, C string, and pointer index k',
      instruction:
        'Input 3 to 10 integers for arr[], a C string such as PHYSICS, and a valid pointer offset index k (0 ≤ k < n).',
      simulationNote: 'Type your array/string/index or select one of the quick presets.',
      highlightPartKey: 'arrayMemory',
    },
    {
      stepNumber: 4,
      title: 'Compile, execute, and verify memory & pointer dereference',
      instruction:
        'Run the program and verify the loop iteration count, array sum/average/max, string length/reverse, and that *(p + k) equals arr[k] at &arr[k].',
      simulationNote: 'Click Compile & Execute, check the memory diagram & stdout, then click Record Run.',
      highlightPartKey: 'pointerReg',
    },
    {
      stepNumber: 5,
      title: 'Record at least 3 distinct datasets and inspect bar chart',
      instruction:
        'Repeat with at least 3 distinct array/string/pointer inputs under the same loop construct to inspect the Array Index vs Value bar chart and unlock final results.',
      simulationNote: 'Record ≥ 3 distinct runs to unlock full verification and PDF report summary.',
      highlightPartKey: 'stringMemory',
    },
  ],
};

export default loopsArrayStringPointerGuide;
