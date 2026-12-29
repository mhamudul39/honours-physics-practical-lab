import type { ExperimentLearningGuide } from '../guideShared';

const textFileHandlingGuide: ExperimentLearningGuide = {
  instruments: [
    {
      id: 'tfh-workstation',
      partKey: 'workstation',
      banglaName: 'Lab Workstation & GCC Compiler',
      englishName: 'Lab Workstation & GCC Compiler',
      whatItDoes:
        'Compiles and executes C file handling programs using <stdio.h>, verifying FILE *, fopen(), and fclose() structure.',
      howToUse:
        'Switch Workstation Power ON, choose your target filename, pick an fopen() mode, and compile cleanly before logging each step.',
      commonMistakes:
        'Trying to execute while power is OFF or omitting fclose(fp) in the C source editor.',
      beforeStarting:
        'Check that #include <stdio.h>, FILE *fp, fopen(), and fclose() are intact.',
    },
    {
      id: 'tfh-fopen',
      partKey: 'fopenUnit',
      banglaName: 'FILE *fp Stream & fopen() Mode Unit',
      englishName: 'FILE *fp Stream & fopen() Mode Unit',
      whatItDoes:
        'Opens the target text file in "w" (write/create), "a" (append at EOF), or "r" (read-only) mode and guards against NULL pointers.',
      howToUse:
        'Start with "w" to create the file, switch to "a" to add new lines without erasing previous ones, then use "r" to read back and verify.',
      commonMistakes:
        'Calling "r" before creating the file (returns NULL) or using "w" when you intended to append with "a".',
      beforeStarting:
        'Plan a 3-step Write → Append → Read sequence to exercise all three fopen() modes.',
    },
    {
      id: 'tfh-buffer',
      partKey: 'fileBuffer',
      banglaName: 'Virtual Text File Storage Buffer',
      englishName: 'Virtual Text File Storage Buffer',
      whatItDoes:
        'Displays the exact lines currently persisted inside the target text file along with line numbers and EOF marker.',
      howToUse:
        'Inspect the buffer after each "w", "a", and "r" execution to confirm that written and appended lines persist intact.',
      commonMistakes:
        'Expecting "w" to keep previous lines—remember "w" truncates the file on open.',
      beforeStarting:
        'Note that the file begins empty before your first Write ("w") operation.',
    },
    {
      id: 'tfh-counters',
      partKey: 'counters',
      banglaName: 'Stream Word, Line & Character Counters',
      englishName: 'Stream Word, Line & Character Counters',
      whatItDoes:
        'Computes exact line count (L), whitespace-delimited word count (W), and byte/character count (C) during file verification.',
      howToUse:
        'Compare the reported L, W, and C counts against the lines shown in the text file buffer after each step.',
      commonMistakes:
        'Forgetting that each line written with fprintf("%s\\n") includes a trailing newline character in C.',
      beforeStarting:
        'Count the words in your first payload line by hand to verify the program’s word counter.',
    },
    {
      id: 'tfh-console',
      partKey: 'console',
      banglaName: 'Runtime Console Output (stdout)',
      englishName: 'Runtime Console Output (stdout)',
      whatItDoes:
        'Reports execution status (exit code 0 or NULL pointer error) and prints the verified line, word, and character totals.',
      howToUse:
        'Run the program, confirm clean execution on stdout, and log the step in the File Operations Table.',
      commonMistakes:
        'Recording the exact same unchanged operation twice in a row instead of advancing to a new append or read step.',
      beforeStarting:
        'Verify exit code 0 and MATCH status before recording each step.',
    },
  ],
  steps: [
    {
      stepNumber: 1,
      title: 'Power on workstation and pick target text file',
      instruction:
        'Switch Workstation Power ON and select the target text file (lab_data.txt or experiment_log.txt) in the interactive bench.',
      simulationNote: 'Click Workstation Power ON and keep lab_data.txt selected.',
      highlightPartKey: 'workstation',
    },
    {
      stepNumber: 2,
      title: 'Create and write initial lines in "w" mode',
      instruction:
        'Select Write mode ("w"), inspect fopen(..., "w") and fprintf() in the C code, enter initial lab text lines, compile & run, and record Step 1.',
      simulationNote: 'Choose Write ("w"), pick a preset or enter text, click Compile & Execute, then Record Operation.',
      highlightPartKey: 'fopenUnit',
    },
    {
      stepNumber: 3,
      title: 'Append additional lines in "a" mode',
      instruction:
        'Switch to Append mode ("a"), enter a new observation line, execute the program, verify that previous lines stayed intact while line/word counts grew, and record Step 2.',
      simulationNote: 'Switch to Append ("a"), enter a new line, run, and click Record Operation.',
      highlightPartKey: 'fileBuffer',
    },
    {
      stepNumber: 4,
      title: 'Read back and verify counts in "r" mode',
      instruction:
        'Switch to Read mode ("r"), execute fgets() over the file stream, verify the read-back line count, word count, character count, and exact content match, then record Step 3.',
      simulationNote: 'Switch to Read ("r"), click Compile & Execute, and record the verified read-back.',
      highlightPartKey: 'counters',
    },
    {
      stepNumber: 5,
      title: 'Inspect Operation Steps Progress graph and final verification',
      instruction:
        'Review the logged operations table, step-by-step progress chart, and unlocked Result summary confirming Write, Append, and Read integrity.',
      simulationNote: 'Record ≥ 3 distinct operations to unlock the final Result and PDF report.',
      highlightPartKey: 'console',
    },
  ],
};

export default textFileHandlingGuide;
