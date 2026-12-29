import type { LabReportContent, VivaItem } from '../sharedTexts';

export const C_STRUCT_TEXTS = {
  title: 'Structure',
  subtitle: 'C struct Student Record Storage, Grading & Array of Structures Sorting',
  objective:
    'Define and use a C structure (struct Student) with heterogeneous fields (name, roll, three subject marks, total, average, and grade) stored in an array of structures, compute each student’s total, average, and grade, and sort and display records cleanly.',
} as const;

export const C_STRUCT_PRECAUTIONS: string[] = [
  'Always terminate the struct Student { ... }; declaration with a semicolon (;) so the C compiler parses the type definition without cascading syntax errors.',
  'Use floating-point division (total / 3.0) rather than integer division (total / 3) when computing average marks so fractional averages are preserved accurately.',
  'Use strcpy(st->grade, "A+") from <string.h> (or strncpy) to assign C string fields inside a struct; direct array assignment like st->grade = "A+" is invalid in C.',
  'Assign a unique roll number to every struct Student record in the array so searches and merit rankings unambiguously identify each student.',
  'Use the dot operator (s[i].avg) for direct struct variables and the arrow operator (st->avg) when accessing members through a struct pointer.',
  'Swap entire struct Student elements using a temporary struct Student tmp variable during sorting so all fields (name, roll, marks, grade) stay synchronized.',
];

export const C_STRUCT_REPORT: LabReportContent = {
  objective: C_STRUCT_TEXTS.objective,
  theory: [
    'A C structure (struct) groups logically related variables of different data types—such as char name[32], int roll, int m1, m2, m3, int total, double avg, and char grade[4]—into a single composite user-defined type. Unlike a plain array whose elements must share one data type, a struct keeps every attribute of a student record tightly coupled in memory.',
    'Declaring an array of structures (struct Student s[20];) allocates contiguous record blocks in memory, each occupying sizeof(struct Student) bytes. Individual members are accessed via s[i].field or via a pointer st->field inside helper functions such as assignGrade(struct Student *st).',
    'For each student record, Total = m₁ + m₂ + m₃, Average = Total / 3.0, and the letter grade is assigned from standard Honours grade boundaries (≥80 A+, ≥70 A, ≥60 B, ≥50 C, ≥40 D, <40 F). Because C supports whole-struct assignment (tmp = s[j]; s[j] = s[j+1]; s[j+1] = tmp;), bubble or selection sorting cleanly reorders all records by merit (average descending) or roll number (ascending).',
  ],
  formula: 'Total = m₁ + m₂ + m₃  |  Average = Total / 3  |  Grade Boundaries (80 / 70 / 60 / 50 / 40)',
  apparatus: [
    'Laboratory computer workstation with C source editor and terminal shell',
    'GCC C compiler with standard headers <stdio.h> and <string.h>',
    'Interactive struct Student memory layout inspector and array-of-structures sorter',
    'Student record test dataset covering distinct roll numbers and grade tiers',
  ],
  procedure: [
    'Power on the lab workstation and select the active sorting rule for the array of structures (Average Descending for merit order, or Roll Number Ascending).',
    'Inspect the struct Student { ... }; definition, the assignGrade(struct Student *st) helper function, and the struct swap loop inside main().',
    'Enter a student’s Name, unique Roll Number, and three integer marks (Physics m₁, Maths m₂, Lab m₃ between 0 and 100).',
    'Compile and evaluate the record, verify the computed Total, Average, and Grade on stdout, and append the struct element into the array of structures.',
    'Insert at least 3 distinct student records under the same sort order to verify automatic sorting, inspect the Student vs Average bar chart, and unlock the final summary.',
  ],
  discussion: [
    'Storing student fields inside struct Student s[] eliminates fragile parallel arrays and allows swapping complete records in three lines of C code without desynchronizing names, roll numbers, and grades.',
    'The Student vs Average bar chart and sorted observation table confirm that total marks, floating-point averages, grade classifications, and record ordering match the analytical rules identically.',
  ],
  precautions: C_STRUCT_PRECAUTIONS,
};

export const C_STRUCT_VIVA: VivaItem[] = [
  {
    id: 1,
    question: 'What is the main difference between an array and a structure (struct) in C?',
    answer:
      'An array stores multiple elements of the exact same data type (e.g., int marks[10]), whereas a structure groups variables of different data types (char[], int, double) under one user-defined record name.',
  },
  {
    id: 2,
    question: 'When do you use the dot (.) operator versus the arrow (->) operator on a struct?',
    answer:
      'Use the dot operator (s[i].avg) when you have a direct struct variable or array element, and use the arrow operator (st->avg, equivalent to (*st).avg) when accessing members through a pointer to a struct.',
  },
  {
    id: 3,
    question: 'Why must a struct definition end with a semicolon in C?',
    answer:
      'In C grammar, a struct definition can optionally declare variables between the closing brace } and the terminating semicolon ;. Omitting the semicolon causes a syntax error on the very next declaration or function.',
  },
  {
    id: 4,
    question: 'Why do we pass struct Student *st (by pointer) to assignGrade() instead of passing by value?',
    answer:
      'Passing by pointer avoids copying the entire structure on the stack and allows assignGrade() to write the computed total, avg, and grade directly back into the caller’s struct record.',
  },
  {
    id: 5,
    question: 'Can you swap two struct Student variables with a simple assignment tmp = s[j] in C?',
    answer:
      'Yes. Standard C supports direct structure assignment, which performs a member-by-member shallow copy of all fields—including embedded fixed-size char arrays like name[32] and grade[4]—in a single statement.',
  },
  {
    id: 6,
    question: 'Why might sizeof(struct Student) be slightly larger than the sum of its member sizes?',
    answer:
      'Compilers insert alignment padding bytes between or after struct members so multi-byte types like double (8-byte aligned) sit at aligned memory addresses for fast CPU access.',
  },
  {
    id: 7,
    question: 'Why can you not write st->grade = "A+" inside a C function?',
    answer:
      'In C, array members such as char grade[4] are non-modifiable lvalues and cannot be assigned with = after initialization. You must copy characters into the buffer using strcpy() or snprintf().',
  },
  {
    id: 8,
    question: 'What happens if you divide st->total by 3 instead of 3.0 in C?',
    answer:
      'Because st->total and 3 are both int, C performs integer division and truncates the decimal portion (e.g., 256 / 3 becomes 85 instead of 85.33) before converting to double.',
  },
];
