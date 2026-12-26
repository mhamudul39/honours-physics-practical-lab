export const GUIDE_TEXTS = {
  instrumentHeading: 'Instrument Guide',
  whatItDoes: 'What it does',
  howToUse: 'How to use it',
  commonMistakes: 'Common mistakes',
  beforeStarting: 'Before starting',
  stepGuideHeading: 'Step-by-Step Guide',
  startStepGuide: 'Start Step-by-Step Guide',
  nextStep: 'Next Step',
  prevStep: 'Previous Step',
  closeGuide: 'Close Guide',
  simulationPracticeLabel: 'Try in simulation',
} as const;

/** Kept for compatibility with callers; returns plain ASCII digits. */
export function toBanglaDigits(value: number | string): string {
  return String(value);
}

export interface InstrumentGuideItem {
  id: string;
  /** Matches HighlightGroup partKey inside that experiment's SVG apparatus */
  partKey: string;
  banglaName: string;
  englishName: string;
  whatItDoes: string;
  howToUse: string;
  commonMistakes: string;
  beforeStarting: string;
}

export interface GuideStepItem {
  stepNumber: number;
  title: string;
  /** Real physics laboratory procedure addressed directly to the student */
  instruction: string;
  /** Optional short separated note explaining how to practise this step in the simulation */
  simulationNote?: string;
  /** Optional HighlightGroup partKey to highlight on the apparatus SVG for this step */
  highlightPartKey?: string;
}

export interface ExperimentLearningGuide {
  instruments: InstrumentGuideItem[];
  steps: GuideStepItem[];
}
