export interface VivaItem {
  id: number;
  question: string;
  answer: string;
}

export interface LabReportContent {
  objective?: string;
  theory: string[];
  formula: string;
  apparatus: string[];
  procedure: string[];
  discussion: string[];
  precautions: string[];
}

export const STANDING_TEXTS = {
  apparatusHeading: 'Apparatus Setup',
  tableHeading: 'Data Table',
  calculationHeading: 'Calculation',
  calculationEmpty: 'Add readings to see step-by-step calculations here.',
  resultHeading: 'Result',
  precautionsHeading: 'Precautions',
  vivaHeading: 'Viva Questions',
  printReportButton: 'Download PDF Report',
  reportSections: {
    objective: '1. Objective',
    theory: '2. Theory',
    apparatus: '3. Apparatus',
    procedure: '4. Procedure',
    dataTable: '5. Data Table',
    graph: '6. Graph',
    calculation: '7. Calculation',
    result: '8. Result',
    discussion: '9. Discussion',
    precautions: '10. Precautions',
  },
} as const;

export const HOME_TEXTS = {
  title: 'Honours Physics Practical Lab',
  startButton: 'Start',
  comingSoon: 'Coming Soon',
  searchPlaceholder: 'Search experiments...',
} as const;

export const SHARE_TEXTS = {
  home: 'Home',
  copyLink: 'Copy Link',
  linkCopied: 'Link Copied',
} as const;
