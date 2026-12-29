import type { LabReportContent, VivaItem } from '../sharedTexts';

export const TEXT_FILE_TEXTS = {
  title: 'Text File Handling',
  subtitle: 'C Text File I/O — fopen Modes ("w", "a", "r"), fprintf, fgets & Stream Counting',
  objective:
    'Implement and verify C text file operations using FILE *fp, fopen() modes ("w" write, "a" append, "r" read), fprintf(), fgets(), and fclose(), and verify exact line count, word count, character count, and content integrity.',
} as const;

export const TEXT_FILE_PRECAUTIONS: string[] = [
  'Always check if (fp == NULL) immediately after calling fopen() so a missing file in "r" mode or a permission error is handled gracefully instead of crashing.',
  'Always call fclose(fp) after finishing file operations to flush buffered output bytes to disk and release the operating system file descriptor.',
  'Use "w" mode with caution: opening an existing file with fopen(name, "w") immediately truncates (erases) its previous contents. Use "a" mode to preserve existing lines.',
  'Prefer fgets(buf, sizeof(buf), fp) over gets() or unbounded fscanf() when reading text lines so buffer overflows cannot occur.',
  'Verify word counting by tracking whitespace-to-non-whitespace transitions (using isspace()) so consecutive spaces or blank lines are not double-counted as extra words.',
  'Keep the target filename consistent within one observation log before comparing step-by-step growth in lines, words, and characters.',
];

export const TEXT_FILE_REPORT: LabReportContent = {
  objective: TEXT_FILE_TEXTS.objective,
  theory: [
    'Standard C text file handling in <stdio.h> represents an open file stream with a FILE * pointer returned by fopen(filename, mode). Mode "w" creates a new file (or truncates an existing one) for writing via fprintf(); mode "a" opens the file and positions the stream at end-of-file (EOF) so new lines are appended without erasing earlier data; mode "r" opens an existing file for sequential reading via fgets().',
    'While scanning lines back with fgets(buf, sizeof(buf), fp), each newline-delimited record increments the line count L, each byte in the buffer increments the character count C, and each transition from whitespace to a non-whitespace character increments the word count W.',
    'Closing the stream with fclose(fp) flushes any buffered output to disk. Verifying that lines written in "w" and "a" modes read back identically in "r" mode confirms lossless file persistence and exact stream accounting.',
  ],
  formula: 'Line Count L = Σ lines  |  Word Count W = Σ tokens  |  Char Count C = Σ (len(line) + 1)',
  apparatus: [
    'Laboratory computer workstation with C source editor and terminal shell',
    'GCC C compiler with standard headers <stdio.h> and <ctype.h>',
    'Virtual text file buffer inspector supporting fopen() modes "w", "a", and "r"',
    'Structured physics lab observation lines for write, append, and read-back verification',
  ],
  procedure: [
    'Power on the lab workstation, select a target text file (such as lab_data.txt), and start with Write mode ("w") to create the initial text file.',
    'Inspect the C source code showing FILE *fp = fopen(...), the NULL pointer guard, fprintf() / fgets(), and fclose(fp).',
    'Enter one or more lab observation lines, compile and execute in "w" mode, verify the written line, word, and character counts, and record Step 1.',
    'Switch to Append mode ("a"), enter an additional line, compile and execute, confirm existing lines remain intact while counts grow, and record Step 2.',
    'Switch to Read mode ("r"), execute fgets() to read the entire file back, verify exact line/word/character counts and content match, and record Step 3 to unlock the final verification result.',
  ],
  discussion: [
    'Executing Write ("w"), Append ("a"), and Read ("r") sequentially confirms that "w" initializes a clean file, "a" preserves prior records while extending the stream, and "r" reads back the exact byte-for-byte content.',
    'The Operation Steps Progress graph clearly tracks cumulative lines and words across each recorded file operation, matching the analytical line and word count formulas with zero discrepancy.',
  ],
  precautions: TEXT_FILE_PRECAUTIONS,
};

export const TEXT_FILE_VIVA: VivaItem[] = [
  {
    id: 1,
    question: 'What is the difference between fopen modes "w" and "a" in C?',
    answer:
      'Mode "w" creates a new file or truncates an existing file to zero length before writing, erasing prior data. Mode "a" opens the file (creating it if needed) and appends all new output at the end while preserving existing content.',
  },
  {
    id: 2,
    question: 'What does fopen(filename, "r") return if the file does not exist?',
    answer:
      'It returns NULL without creating the file. That is why every C program must check if (fp == NULL) before attempting to read or write through fp.',
  },
  {
    id: 3,
    question: 'Why is calling fclose(fp) mandatory after writing to a text file?',
    answer:
      'C file streams are buffered in memory for speed. Calling fclose(fp) flushes remaining buffered bytes to disk and frees the OS file descriptor; skipping it can cause truncated files or resource leaks.',
  },
  {
    id: 4,
    question: 'What is the purpose of the FILE * pointer in <stdio.h>?',
    answer:
      'FILE * points to an opaque stream control structure maintained by the C standard library that tracks the internal buffer, current read/write position, EOF flag, and error indicator.',
  },
  {
    id: 5,
    question: 'Why is fgets(buf, sizeof(buf), fp) safer than fscanf("%s", buf) for reading lines?',
    answer:
      'fgets() reads up to sizeof(buf) − 1 characters (including spaces) and stops at newline or EOF, preventing buffer overflows. fscanf("%s") stops at whitespace and can overflow the buffer if no field width is given.',
  },
  {
    id: 6,
    question: 'How does a C program count words accurately in a text file with multiple spaces?',
    answer:
      'It tracks a boolean inWord state flag while scanning characters: whenever a non-whitespace character follows whitespace (or start of line), words++ is incremented and inWord is set to 1 until the next whitespace.',
  },
  {
    id: 7,
    question: 'What does EOF signify in C file handling?',
    answer:
      'EOF (End-Of-File, typically −1) is a macro constant returned by character input functions like fgetc() when no more bytes remain in the stream (or an I/O error occurs); fgets() signals EOF by returning NULL.',
  },
  {
    id: 8,
    question: 'Does fgets() include the newline character \'\\n\' in the character count?',
    answer:
      'Yes. When a line fits inside the buffer, fgets() retains the trailing \'\\n\' before appending \'\\0\', so each line written by fprintf(fp, "%s\\n", s) contributes line_length + 1 characters.',
  },
];
