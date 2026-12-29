import type { ExperimentLearningGuide } from '../guideShared';

const cStructureGuide: ExperimentLearningGuide = {
  instruments: [
    {
      id: 'cs-workstation',
      partKey: 'workstation',
      banglaName: 'Lab Workstation & GCC Compiler',
      englishName: 'Lab Workstation & GCC Compiler',
      whatItDoes:
        'Compiles and executes the C struct Student program, checking structure syntax, headers, and sorting logic.',
      howToUse:
        'Power on the workstation, choose the sort order (Average Descending or Roll Ascending), inspect the C code, and compile cleanly.',
      commonMistakes:
        'Leaving the workstation OFF or accidentally deleting struct Student or return 0; in the editor.',
      beforeStarting:
        'Verify #include <stdio.h>, struct Student, and return 0; are intact.',
    },
    {
      id: 'cs-struct-def',
      partKey: 'structDef',
      banglaName: 'struct Student Record Blueprint',
      englishName: 'struct Student Record Blueprint',
      whatItDoes:
        'Defines the heterogeneous record layout combining char name[32], int roll, three subject marks (m1, m2, m3), total, avg, and grade[4].',
      howToUse:
        'Enter valid student fields (unique roll, marks 0–100) and evaluate assignGrade(&st) to compute derived members.',
      commonMistakes:
        'Entering marks outside 0–100 or reusing an existing roll number already stored in the array.',
      beforeStarting:
        'Plan at least 3 distinct student records spanning different grade tiers (such as A+, A, B).',
    },
    {
      id: 'cs-array',
      partKey: 'structArray',
      banglaName: 'Array of Structures (struct Student s[])',
      englishName: 'Array of Structures (struct Student s[])',
      whatItDoes:
        'Stores each evaluated student record contiguously in memory (sizeof(struct Student) bytes per record) for table display and sorting.',
      howToUse:
        'Append verified student records one by one and inspect how the array grows and keeps every student’s fields coupled.',
      commonMistakes:
        'Attempting to insert duplicate roll numbers or changing sort mode mid-table without restoring setup.',
      beforeStarting:
        'Record at least 3 distinct students to unlock the sorted summary and class average.',
    },
    {
      id: 'cs-sorter',
      partKey: 'sortEngine',
      banglaName: 'Record Sorting Engine (struct Swap)',
      englishName: 'Record Sorting Engine (struct Swap)',
      whatItDoes:
        'Reorders struct Student elements by Average Marks (Descending) or Roll Number (Ascending) via whole-struct swapping.',
      howToUse:
        'Compare adjacent records and confirm that swapping struct Student tmp keeps name, roll, total, average, and grade synchronized.',
      commonMistakes:
        'Swapping only the avg field without swapping name and roll, which corrupts student records.',
      beforeStarting:
        'Select your desired sorting rule before recording your table of students.',
    },
    {
      id: 'cs-console',
      partKey: 'console',
      banglaName: 'Formatted Record Output (stdout)',
      englishName: 'Formatted Record Output (stdout)',
      whatItDoes:
        'Displays the evaluated struct Student fields (total, floating-point average, and letter grade) before insertion into the table.',
      howToUse:
        'Check Total = m1 + m2 + m3, Average = Total / 3.0, and the grade boundary on stdout before clicking Add Student Record.',
      commonMistakes:
        'Forgetting to check floating-point average rounding or grade cutoffs (80, 70, 60, 50, 40).',
      beforeStarting:
        'Confirm clean compilation with exit code 0 before recording.',
    },
  ],
  steps: [
    {
      stepNumber: 1,
      title: 'Boot workstation and select struct sorting rule',
      instruction:
        'Power on the lab workstation and choose how the array of struct Student records should be ordered: by Average Marks (Descending) or by Roll Number (Ascending).',
      simulationNote: 'Switch Workstation Power ON and select a sort mode below.',
      highlightPartKey: 'workstation',
    },
    {
      stepNumber: 2,
      title: 'Inspect the struct Student blueprint and helper function',
      instruction:
        'Examine the heterogeneous struct Student fields in the C source editor, note how assignGrade(struct Student *st) uses ->, and inspect the struct swap loop.',
      simulationNote: 'Review the C Source Editor panel below.',
      highlightPartKey: 'structDef',
    },
    {
      stepNumber: 3,
      title: 'Enter student fields and evaluate struct members',
      instruction:
        'Enter a student’s name, unique roll number, and three subject marks (Physics, Maths, Lab), then compile and evaluate Total, Average, and Grade.',
      simulationNote: 'Pick a student preset or enter custom fields, then click Compile & Evaluate.',
      highlightPartKey: 'console',
    },
    {
      stepNumber: 4,
      title: 'Store the evaluated record in the array of structures',
      instruction:
        'Verify the computed total, floating-point average, and letter grade on stdout, then insert the record into struct Student s[].',
      simulationNote: 'Click Add Student Record to store it in the sorted table.',
      highlightPartKey: 'structArray',
    },
    {
      stepNumber: 5,
      title: 'Add at least 3 distinct students and verify sorting & bar chart',
      instruction:
        'Repeat for at least 3 distinct students (with unique roll numbers) to verify automatic struct sorting, inspect the Student vs Average bar chart, and check the class mean.',
      simulationNote: 'Record ≥ 3 distinct student records to unlock the final Result section.',
      highlightPartKey: 'sortEngine',
    },
  ],
};

export default cStructureGuide;
