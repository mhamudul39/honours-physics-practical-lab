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
  apparatusHeading: 'যন্ত্রপাতি সাজানো (Apparatus Setup)',
  tableHeading: 'ডেটা টেবিল',
  calculationHeading: 'হিসাব (Calculation)',
  calculationEmpty: 'রিডিং যোগ করলে হিসাব এখানে দেখা যাবে',
  resultHeading: 'ফলাফল (Result)',
  precautionsHeading: 'পূর্ব সতর্কতা (Precautions)',
  vivaHeading: 'ভাইভা প্রশ্ন',
  printReportButton: 'ল্যাব রিপোর্ট প্রিন্ট করুন',
  reportSections: {
    objective: '1. উদ্দেশ্য (Objective)',
    theory: '2. তত্ত্ব (Theory)',
    apparatus: '3. যন্ত্রপাতি (Apparatus)',
    procedure: '4. কার্যপদ্ধতি (Procedure)',
    dataTable: '5. ডেটা টেবিল (Data Table)',
    graph: '6. লেখচিত্র (Graph)',
    calculation: '7. হিসাব (Calculation)',
    result: '8. ফলাফল (Result)',
    discussion: '9. আলোচনা (Discussion)',
    precautions: '10. পূর্ব সতর্কতা (Precautions)',
  },
} as const;

export const HOME_TEXTS = {
  title: 'অনার্স ফিজিক্স প্র্যাকটিক্যাল ল্যাব',
  startButton: 'শুরু করুন',
  comingSoon: 'শীঘ্রই আসছে',
  searchPlaceholder: 'এক্সপেরিমেন্ট খুঁজুন / Search experiment',
} as const;

export const SHARE_TEXTS = {
  home: 'হোম',
  copyLink: 'লিংক কপি করুন',
  linkCopied: 'লিংক কপি হয়েছে',
} as const;

export const KATERS_TEXTS = {
  title: "কেটার দোলক (Kater's Pendulum)",
  subtitle: 'অভিকর্ষজ ত্বরণ g নির্ণয়',
  apparatusHeading: 'যন্ত্রপাতি সাজানো (Apparatus Setup)',
  addReadingButton: 'রিডিং যোগ করুন',
  tableHeading: 'ডেটা টেবিল',
  printReportButton: 'ল্যাব রিপোর্ট প্রিন্ট করুন',
  vivaHeading: 'ভাইভা প্রশ্ন',
  labels: {
    knifeEdge: 'ছুরি ধার (Knife Edge)',
    movableMass: 'সরানো যায় এমন ভর',
    rod: 'দণ্ড',
    stopwatch: 'স্টপওয়াচ',
  },
} as const;

export const SONOMETER_TEXTS = {
  title: 'সোনোমিটার (Sonometer)',
  subtitle: 'টানা তারের কম্পনের সূত্র যাচাই',
  apparatusHeading: 'যন্ত্রপাতি সাজানো (Apparatus Setup)',
  addReadingButton: 'রিডিং যোগ করুন',
  tableHeading: 'ডেটা টেবিল',
  printReportButton: 'ল্যাব রিপোর্ট প্রিন্ট করুন',
  vivaHeading: 'ভাইভা প্রশ্ন',
  labels: {
    soundBox: 'শব্দ বাক্স',
    wire: 'তার',
    bridge: 'সেতু (Bridge)',
    pulley: 'কপিকল (Pulley)',
    weight: 'ওজন',
    tuningFork: 'সুরশলাকা (Tuning Fork)',
    paperRider: 'কাগজের রাইডার',
  },
} as const;

export const SEARLES_TEXTS = {
  title: "Elastic Constants by Searle's Apparatus",
  subtitle: 'সার্লের যন্ত্র দিয়ে ইয়ং গুণাঙ্ক (Y), দৃঢ়তার গুণাঙ্ক (η) ও পয়সন অনুপাত (σ) নির্ণয়',
  apparatusHeading: 'যন্ত্রপাতি সাজানো (Apparatus Setup)',
  addReadingButton: 'রিডিং যোগ করুন',
  tableHeading: 'ডেটা টেবিল',
  printReportButton: 'ল্যাব রিপোর্ট প্রিন্ট করুন',
  vivaHeading: 'ভাইভা প্রশ্ন',
  labels: {
    testWire: 'পরীক্ষার তার',
    referenceWire: 'নির্দেশক তার',
    screwGauge: 'স্ক্রু গেজ',
    weight: 'ওজন',
    frame: 'ফ্রেম',
  },
} as const;

export const LEES_TEXTS = {
  title: "লি-এর ডিস্ক (Lee's Disc)",
  subtitle: 'কুপরিবাহীর তাপ পরিবাহিতা নির্ণয়',
  apparatusHeading: 'যন্ত্রপাতি সাজানো (Apparatus Setup)',
  addReadingButton: 'রিডিং যোগ করুন',
  tableHeading: 'ডেটা টেবিল',
  printReportButton: 'ল্যাব রিপোর্ট প্রিন্ট করুন',
  vivaHeading: 'ভাইভা প্রশ্ন',
  labels: {
    steamChamber: 'বাষ্প প্রকোষ্ঠ',
    disc: 'ডিস্ক',
    thermometer: 'থার্মোমিটার',
    stopwatch: 'স্টপওয়াচ',
    coolingCurve: 'শীতলীকরণ বক্ররেখা',
    startButton: 'শুরু করুন',
  },
} as const;

export const FLYWHEEL_TEXTS = {
  title: 'ফ্লাইহুইল (Flywheel)',
  subtitle: 'ফ্লাইহুইলের জড়তার ভ্রামক নির্ণয়',
  apparatusHeading: 'যন্ত্রপাতি সাজানো (Apparatus Setup)',
  addReadingButton: 'রিডিং যোগ করুন',
  tableHeading: 'ডেটা টেবিল',
  printReportButton: 'ল্যাব রিপোর্ট প্রিন্ট করুন',
  vivaHeading: 'ভাইভা প্রশ্ন',
  labels: {
    wheel: 'চাকা',
    axle: 'অক্ষ (Axle)',
    thread: 'সুতা',
    weight: 'ওজন',
    stopwatch: 'স্টপওয়াচ',
    chalkMark: 'চিহ্ন',
    revolutions: 'ঘূর্ণন সংখ্যা',
    time: 'সময়',
    startButton: 'শুরু করুন',
    stopButton: 'থামান',
  },
} as const;

// === VIVA QUESTIONS (8 per experiment, simple textbook Bangla) ===

export const KATERS_VIVA: VivaItem[] = [
  {
    id: 1,
    question: 'কেটার দোলক কী ধরনের দোলক?',
    answer: 'কেটার দোলক একটি যৌগিক বা ভৌত দোলক (Compound Pendulum), যেখানে দুটি ছুরি ধার থাকে।',
  },
  {
    id: 2,
    question: 'কেটার দোলকের সাহায্যে কী নির্ণয় করা হয়?',
    answer: 'কোনো স্থানের অভিকর্ষজ ত্বরণ (g) খুব নির্ভুলভাবে নির্ণয় করা হয়।',
  },
  {
    id: 3,
    question: 'সমতুল্য সরল দোলকের দৈর্ঘ্য L কাকে বলে?',
    answer: 'যখন দুটি ছুরি ধারের সাপেক্ষে দোলনকাল সমান হয় (T1 = T2), তখন ছুরি ধার দুটির মধ্যবর্তী দূরত্বকে L বলে।',
  },
  {
    id: 4,
    question: 'এই পরীক্ষায় T1 ও T2 সমান করা জরুরি কেন?',
    answer: 'T1 = T2 হলে ভরকেন্দ্রের অবস্থান আলাদা করে মাপতে হয় না এবং সরাসরি g = 4π²L/T² সূত্র ব্যবহার করা যায়।',
  },
  {
    id: 5,
    question: 'দোলনের কৌণিক বিস্তার (Amplitude) ছোট রাখা হয় কেন?',
    answer: 'ক্ষুদ্র কোণের জন্য sin θ ≈ θ হয়, ফলে দোলন সরল ছন্দিত গতি (SHM) মেনে চলে।',
  },
  {
    id: 6,
    question: 'একটি নয় বরং ২০টি বা ৫০টি পূর্ণ দোলনের সময় মাপা হয় কেন?',
    answer: 'বেশি সংখ্যক দোলনের সময় নিলে স্টপওয়াচ চালু ও বন্ধ করার ত্রুটি (Reaction Time Error) কমে যায়।',
  },
  {
    id: 7,
    question: 'সরানো যায় এমন ভর কোন কাজে ব্যবহৃত হয়?',
    answer: 'ভরটির অবস্থান পরিবর্তন করে দুই ছুরি ধারের সাপেক্ষে দোলনকাল T1 ও T2 সমান করা হয়।',
  },
  {
    id: 8,
    question: 'দোলকের দুটি ছুরি ধারের মধ্যবর্তী দূরত্ব স্থির L = 100 cm হলে T এর মান কত হওয়া উচিত?',
    answer: 'সূত্র T = 2π√(L/g) অনুযায়ী L = 1 m ও g = 9.81 m/s² হলে T ≈ 2.01 সেকেন্ড হয়।',
  },
];

export const KATERS_REPORT: LabReportContent = {
  objective:
    "কেটারের বিপরীতমুখী দোলক (Kater's Reversible Pendulum) ব্যবহার করে কোনো স্থানের অভিকর্ষজ ত্বরণ (g) নির্ণয় করা। (To determine the acceleration due to gravity g using Kater's reversible pendulum.)",
  theory: [
    "Kater's Pendulum is a reversible compound pendulum consisting of a rigid metal bar fitted with two sharp knife edges facing each other and adjustable masses. Because it behaves as a reversible pendulum, when the time period T1 about knife edge 1 equals the time period T2 about knife edge 2 (with unequal distances from the center of mass), the separation L between the two knife edges equals the length of the equivalent simple pendulum.",
    'Using the equivalence relation T1 = T2 = T, the acceleration due to gravity g is determined without having to locate the exact center of gravity of the bar.',
  ],
  formula: 'T₁ = T₂ = T   ⇒   g = 4π²L / T²',
  apparatus: [
    "Kater's reversible compound pendulum bar with two knife edges (L = 100 cm)",
    'Fixed heavy mass and adjustable sliding mass',
    'Rigid wall support / bracket',
    'Digital stopwatch',
    'Meter scale',
  ],
  procedure: [
    'Suspend the pendulum rigidly from Knife Edge 1 and note the initial position of the adjustable mass.',
    'Oscillate the pendulum through a small angle and measure the time period T1 using the stopwatch.',
    'Flip the pendulum onto Knife Edge 2 and measure the corresponding time period T2.',
    'Shift the adjustable mass step by step and repeat measurements of T1 and T2.',
    'Plot T1 and T2 against the adjustable mass position to locate the intersection point where T1 = T2.',
    'Compute g = 4π²L / T² for each recorded reading near balance and find the mean value and percentage error.',
  ],
  discussion: [
    'Keep the angular amplitude below 5° so the motion closely approximates simple harmonic motion.',
    'Timing multiple oscillations significantly reduces human reaction-time error (±0.01–0.02 s).',
    'Knife edges must be sharp, horizontal, and clean to minimize frictional damping and slip.',
    'Both T1 and T2 curves intersect cleanly at the true equivalent period T ≈ 2.01 s for L = 100 cm.',
  ],
  precautions: [
    'দোলকের কৌণিক বিস্তার ছোট (৫° এর কম) রাখতে হবে যেন দোলন সরল ছন্দিত থাকে।',
    'ছুরি ধার দুটি ধারালো, পরিষ্কার ও সম্পূর্ণ আনুভূমিক অবস্থায় বসাতে হবে।',
    'বাতাসের প্রবাহ এড়াতে দোলনের সময় ঘরের পাখা বন্ধ রাখতে হবে।',
    'সময় মাপার ত্রুটি কমাতে কমপক্ষে ২০টি বা ৫০টি পূর্ণ দোলনের সময় নিতে হবে।',
    'দুটি ছুরি ধারের মধ্যবর্তী দূরত্ব (L) মিটার স্কেলে সাবধানে মাপতে হবে।',
    'সরানো যায় এমন ভরটি প্রতিবার ভালোভাবে শক্ত করে আটকে নিতে হবে।',
  ],
};

export const SONOMETER_VIVA: VivaItem[] = [
  {
    id: 1,
    question: 'সোনোমিটারের সাহায্যে কী যাচাই করা হয়?',
    answer: 'টানা তারের আড় কম্পনের (Transverse Vibration) দৈর্ঘ্য ও টানের সূত্র যাচাই করা হয়।',
  },
  {
    id: 2,
    question: 'সোনোমিটারে ফাঁপা কাঠের শব্দ বাক্স ব্যবহার করা হয় কেন?',
    answer: 'তারের কম্পন শব্দ বাক্সের বাতাসে অনুনাদ (Resonance) সৃষ্টি করে শব্দকে জোরে ও স্পষ্ট করে তোলে।',
  },
  {
    id: 3,
    question: 'টানা তারের কম্পাঙ্কের সূত্র কী?',
    answer: 'মূল সুরের কম্পাঙ্ক n = (1 / 2ℓ)√(T / μ), যেখানে ℓ দৈর্ঘ্য, T টান ও μ প্রতি একক দৈর্ঘ্যের ভর।',
  },
  {
    id: 4,
    question: 'কাগজের রাইডার কখন তার থেকে ছিটকে পড়ে যায়?',
    answer: 'যখন তারের স্বাভাবিক কম্পাঙ্ক ও সুরশলাকার কম্পাঙ্ক সমান হয়, তখন অনুনাদের কারণে রাইডার পড়ে যায়।',
  },
  {
    id: 5,
    question: 'সেতু দুটি কী কাজে ব্যবহার করা হয়?',
    answer: 'সেতু দুটি সরিয়ে তারের কম্পমান অংশের দৈর্ঘ্য (ℓ) কম বা বেশি করা হয়।',
  },
  {
    id: 6,
    question: 'টান T স্থির থাকলে কম্পাঙ্ক n ও দৈর্ঘ্য ℓ এর সম্পর্ক কী?',
    answer: 'টান স্থির থাকলে n দৈর্ঘ্যের ব্যস্তানুপাতিক, অর্থাৎ n ∝ 1/ℓ বা n × ℓ = ধ্রুবক।',
  },
  {
    id: 7,
    question: 'সুরশলাকার কম্পাঙ্ক বাড়ালে অনুনাদ দৈর্ঘ্য কীভাবে পরিবর্তিত হয়?',
    answer: 'টান স্থির থাকলে কম্পাঙ্ক n বাড়ালে অনুনাদ দৈর্ঘ্য ℓ কমে যায়।',
  },
  {
    id: 8,
    question: 'n বনাম 1/ℓ লেখচিত্রটি কেমন হয়?',
    answer: 'টান T স্থির রাখলে n বনাম 1/ℓ লেখচিত্রটি মূলবিন্দুগামী একটি সরলরেখা হয়।',
  },
];

export const SONOMETER_REPORT: LabReportContent = {
  objective:
    'সোনোমিটারের সাহায্যে টানা তারের আড় কম্পনের সূত্রসমূহ যাচাই করা এবং সুরশলাকার কম্পাঙ্ক নির্ণয় করা। (To verify the laws of transverse vibration of a stretched string and determine tuning fork frequency using a sonometer.)',
  theory: [
    'A sonometer consists of a hollow wooden sound box over which a uniform metallic wire is stretched across two movable bridges using a pulley and hanging weights. When excited by a vibrating tuning fork, standing transverse waves form along the wire segment of length ℓ between the bridges.',
    'At resonance, the natural fundamental frequency of the wire equals the frequency of the tuning fork, producing maximum vibration amplitude and throwing off the light paper rider placed at the midpoint (antinode).',
  ],
  formula: 'n = (1 / 2ℓ) √(T / μ),   T = M·g,   μ = (π d² / 4)·ρ,   % Error = |n_calc − n_fork| / n_fork × 100%',
  apparatus: [
    'Sonometer wooden sound box with stretched metallic wire (selectable diameter d and material ρ)',
    'Two movable wooden bridges (keep left bridge fixed, slide right bridge to adjust ℓ)',
    'Frictionless pulley with hanger and slotted weights (1–5 kg)',
    'Set of tuning forks (256, 320, 384, 512 Hz)',
    'Small folded paper rider',
  ],
  procedure: [
    'Select wire diameter d and material (density ρ), and compute linear mass density μ = (πd²/4)·ρ.',
    'Place a known mass M on the hanger so that tension T = M·g keeps the wire taut.',
    'Select a tuning fork of frequency f (256, 320, 384, or 512 Hz).',
    'Place a tiny folded paper rider at the center of the wire between the two bridges.',
    'Keep the first (left) bridge fixed and slide the second (right) bridge until tight resonance (|n − n_fork| ≤ 1.5%, amplitude ≥ 90%) throws off the paper rider.',
    'Record M, T, d, ρ, μ, ℓ, and calculated frequency n = (1/2ℓ)√(T/μ) in the data table, grouping averages strictly by identical condition.',
    'Repeat across different forks, tensions, diameters, or materials to verify n ∝ 1/ℓ, √T, 1/d, and 1/√ρ.',
  ],
  discussion: [
    'The graph of frequency n against 1/ℓ is a straight line passing through the origin for constant T, d, and ρ.',
    'Percentage error for each reading is defined explicitly as |n_calc − n_fork| / n_fork × 100%, and frequencies are never averaged across different fork, load, or wire conditions.',
    'Small ±0.1–0.2 cm errors in reading bridge separation ℓ account for slight percentage deviation in n.',
    'The pulley must be well oiled and frictionless so the hanging weight equals the actual tension in the wire.',
    'Placing the paper rider at the exact midpoint ensures sensitivity to the fundamental antinode.',
  ],
  precautions: [
    'সোনোমিটারের তারটি মসৃণ, সমান ব্যাসের ও বাঁকমুক্ত হতে হবে।',
    'কপিকলটি (Pulley) ঘর্ষণমুক্ত রাখতে নিয়মিত তেল ব্যবহার করতে হবে।',
    'কাগজের রাইডারটি হালকা হতে হবে এবং দুই সেতুর ঠিক মাঝখানে বসাতে হবে।',
    'সুরশলাকাটি রাবারের প্যাডে আলতো করে আঘাত করে শব্দ বাক্সের ওপর ধরতে হবে।',
    'সেতু দুটির মধ্যবর্তী দৈর্ঘ্য (ℓ) লম্বন ত্রুটি এড়িয়ে সাবধানে মাপতে হবে।',
    'ঝোলানো ওজনের মান তারের স্থিতিস্থাপক সীমার মধ্যে রাখতে হবে।',
  ],
};

export const SEARLES_VIVA: VivaItem[] = [
  {
    id: 1,
    question: 'ইয়ং গুণাঙ্ক (Young’s Modulus) কী?',
    answer: 'স্থিতিস্থাপক সীমার মধ্যে অনুদৈর্ঘ্য পীড়ন ও অনুদৈর্ঘ্য বিকৃতির অনুপাতকে ইয়ং গুণাঙ্ক Y বলে।',
  },
  {
    id: 2,
    question: 'সার্লের যন্ত্রে দুটি তার ব্যবহার করা হয় কেন?',
    answer: 'তাপমাত্রা পরিবর্তন বা ছাদের নমনের ত্রুটি বাতিল করার জন্য পরীক্ষার তারের পাশে একটি নির্দেশক তার রাখা হয়।',
  },
  {
    id: 3,
    question: 'ইয়ং গুণাঙ্কের একক কী?',
    answer: 'SI পদ্ধতিতে ইয়ং গুণাঙ্কের একক প্যাসকেল (Pa) বা N/m²।',
  },
  {
    id: 4,
    question: 'স্ক্রু গেজ কী কাজে ব্যবহৃত হয়?',
    answer: 'তারের অত্যন্ত ক্ষুদ্র দৈর্ঘ্য বৃদ্ধি (e) ও তারের ব্যাস খুব সূক্ষ্মভাবে মাপার জন্য স্ক্রু গেজ ব্যবহৃত হয়।',
  },
  {
    id: 5,
    question: 'ইয়ং গুণাঙ্ক নির্ণয়ের সূত্রটি কী?',
    answer: 'Y = (M · g · L) / (π · r² · e), যেখানে L তারের দৈর্ঘ্য, r ব্যাসার্ধ ও e দৈর্ঘ্য বৃদ্ধি।',
  },
  {
    id: 6,
    question: 'ওজন (M) ও দৈর্ঘ্য বৃদ্ধি (e) এর লেখচিত্র কেমন হয়?',
    answer: 'স্থিতিস্থাপক সীমার মধ্যে M বনাম e লেখচিত্রটি মূলবিন্দুগামী একটি সরলরেখা হয় (হুকের সূত্র)।',
  },
  {
    id: 7,
    question: 'তারের ব্যাসার্ধ (r) কয়েকবার ও ভিন্ন দিকে মাপা হয় কেন?',
    answer: 'সূত্রে r² থাকায় ব্যাসার্ধ মাপার সামান্য ত্রুটি ফলে বড় ত্রুটি তৈরি করে; তাই গড় নেওয়া হয়।',
  },
  {
    id: 8,
    question: 'পরীক্ষার শুরুতে কিছু প্রাথমিক ওজন (Dead Load) ঝুলিয়ে রাখা হয় কেন?',
    answer: 'তারের ভেতরের বাঁক ও কুঁচকে থাকা ভাব দূর করে তারটিকে সোজা ও টানটান করার জন্য।',
  },
];

export const SEARLES_REPORT: LabReportContent = {
  objective:
    "সার্লের যন্ত্র (Searle's Apparatus) ব্যবহার করে একটি ধাতব তারের ইয়ং-এর গুণাঙ্ক (Y), দৃঢ়তার গুণাঙ্ক (η) ও পয়সন অনুপাত (σ) নির্ণয় করা। (To determine the elastic constants Y, η, and σ of a metallic wire using Searle's apparatus.)",
  theory: [
    "Searle's apparatus measures the elastic constants of a metallic wire: Young's modulus Y (by tensile extension), Rigidity modulus η (by torsional oscillation), and Poisson's ratio σ = Y/(2η) − 1.",
    'Two identical wires—the experimental (test) wire and the reference wire—are suspended side by side from the same rigid support, each carrying a constant 1.0 kg dead load to remove kinks before zeroing the micrometer. When added weights M (0.5–5.0 kg above the 1.0 kg dead load) are placed on and removed from the test wire hanger, the mean extension e determines Y = (M·g·L)/(πr²e). Measuring the torsional period T of a brass inertia cylinder (I) suspended from the same wire gives η = 8πIL_t/(r⁴T²), and hence σ = Y/(2η) − 1.',
  ],
  formula: 'Y = (M · g · L) / (π · r² · e)  |  η = (8π · I · Lₜ) / (r⁴ · T²)  |  σ = Y / (2η) − 1',
  apparatus: [
    "Searle's twin-frame hanging setup with spirit level and micrometer screw gauge",
    'Experimental (test) wire and reference wire (L = 200 cm, r = 0.025 cm)',
    'Constant 1.0 kg dead load on each wire + slotted added weights M (0.5–5.0 kg in 0.5 kg steps)',
    'Torsion inertia cylinder (I = 5.0 × 10⁻⁵ kg·m²) and stopwatch for η',
  ],
  procedure: [
    'Hang a constant 1.0 kg dead load on both the reference wire and the test wire so both stay straight and kink-free.',
    'Center the spirit level bubble and note the initial zero reading (l₀) of the micrometer screw gauge.',
    'Add slotted weights M (above the 1.0 kg dead load) in 0.5 kg steps up to 4.5–5.0 kg (staying within the elastic limit) and record loading extensions.',
    'Unload the weights step by step in reverse order and record unloading extensions to compute mean extension e at each added load M.',
    'Plot Added Load M against Extension e to verify Hooke’s law and compute average Young’s modulus Y.',
    'Perform torsional oscillation trials on the same wire to determine rigidity modulus η = 8πIL_t/(r⁴T²), then compute Poisson’s ratio σ = Y/(2η) − 1.',
  ],
  discussion: [
    'Because r appears as r² in Y and r⁴ in η, wire radius must be measured accurately at multiple positions.',
    'Averaging loading and unloading readings eliminates backlash and confirms elastic recovery with no permanent set.',
    'Added load M excludes the constant 1.0 kg straightening dead load; exceeding ~5.0 kg approaches the elastic limit.',
    'For steel, Y ≈ 2.00 × 10¹¹ Pa, η ≈ 0.78 × 10¹¹ Pa, and σ = Y/(2η) − 1 ≈ 0.28.',
  ],
  precautions: [
    'পরীক্ষার শুরুতে তারের বাঁক দূর করতে উভয় তারে ১.০ কেজি প্রাথমিক ওজন (Dead Load) ঝুলিয়ে শূন্য পাঠ নিতে হবে এবং সূত্রে কেবল অতিরিক্ত ভার M বসাতে হবে।',
    'ওজন যোগ (Loading) বা কমানোর (Unloading) সময় ঝাঁকুনি এড়িয়ে ধীরে ধীরে হ্যাঙ্গারে বসাতে হবে।',
    'স্ক্রু গেজের পিচ ত্রুটি (Backlash Error) এড়াতে স্ক্রুটি একই দিকে ঘোরাতে হবে।',
    'তারের ব্যাসার্ধ (r) বিভিন্ন স্থানে ও লম্বভাবে কয়েকবার মেপে গড় মান নিতে হবে।',
    'অতিরিক্ত ভার কখনোই তারের স্থিতিস্থাপক সীমার (≈ ৫.০ কেজি) বাইরে নেওয়া যাবে না।',
    'প্রতিবার ওজন বদলানোর পর পাঠ নেওয়ার আগে কিছুক্ষণ অপেক্ষা করে স্পিরিট লেভেল ঠিক করতে হবে।',
  ],
};

export const LEES_VIVA: VivaItem[] = [
  {
    id: 1,
    question: 'লি-এর ডিস্কের সাহায্যে কী নির্ণয় করা হয়?',
    answer: 'কাঠ, কার্ডবোর্ড বা ইবোনাইটের মতো কুপরিবাহী (Bad Conductor) পদার্থের তাপ পরিবাহিতাঙ্ক K নির্ণয় করা হয়।',
  },
  {
    id: 2,
    question: 'তাপ পরিবাহিতাঙ্কের (K) SI একক কী?',
    answer: 'SI পদ্ধতিতে K এর একক W/(m·K) বা J/(s·m·°C)।',
  },
  {
    id: 3,
    question: 'কুপরিবাহী পদার্থের জন্য পাতলা ও বড় ক্ষেত্রফলের ডিস্ক নেওয়া হয় কেন?',
    answer: 'পাতলা (কম d) ও বড় ক্ষেত্রফল (বেশি A) নিলে পরিমিত সময়ে উল্লেখযোগ্য তাপ প্রবাহিত হয়।',
  },
  {
    id: 4,
    question: 'স্থির অবস্থা (Steady State) বলতে কী বোঝায়?',
    answer: 'যখন দুটি থার্মোমিটারের তাপমাত্রা T1 ও T2 আর বাড়ে না এবং একটি নির্দিষ্ট মানে স্থির থাকে।',
  },
  {
    id: 5,
    question: 'শীতলীকরণ বক্ররেখা থেকে কী বের করা হয়?',
    answer: 'নিম্ন তাপমাত্রা T2 এর বিন্দুতে স্পর্শক এঁকে তাপমাত্রা কমার হার বা ঢাল (dT/dt) নির্ণয় করা হয়।',
  },
  {
    id: 6,
    question: 'তাপ পরিবাহিতাঙ্ক K নির্ণয়ের সূত্রটি কী?',
    answer: 'K = [m · s · (dT/dt) · d] / [A · (T1 − T2)], যেখানে m ডিস্কের ভর ও s আপেক্ষিক তাপ।',
  },
  {
    id: 7,
    question: 'দুটি থার্মোমিটার কেন ব্যবহার করা হয়?',
    answer: 'বাষ্প প্রকোষ্ঠের তাপমাত্রা T1 এবং নিচের ধাতব ডিস্কের তাপমাত্রা T2 আলাদাভাবে মাপার জন্য।',
  },
  {
    id: 8,
    question: 'কুপরিবাহীর ক্ষেত্রে K এর মান সাধারণত কেমন হয়?',
    answer: 'ধাতুর তুলনায় কুপরিবাহীর তাপ পরিবাহিতাঙ্ক K অনেক কম হয় (যেমন ইবোনাইটে প্রায় 0.16 W/m·K)।',
  },
];

export const LEES_REPORT: LabReportContent = {
  objective:
    "লি-এর ডিস্ক পদ্ধতিতে (Lee's Disc Method) একটি তাপ-কুপরিবাহী পদার্থের তাপ পরিবাহিতা গুণাঙ্ক (K) নির্ণয় করা। (To determine the thermal conductivity K of a poor conductor by Lee's disc method.)",
  theory: [
    "Lee's Disc method determines the thermal conductivity K of a poor conductor (such as ebonite or cardboard). A thin disc of the specimen (thickness d, area A) is sandwiched between a steam chamber and a heavy brass disc of mass m and specific heat s.",
    "At steady state, the rate of heat conducted through the poor conductor equals the rate of heat lost by the lower metal disc through radiation and convection, which is determined from the slope (dT/dt) of the cooling curve at temperature T2.",
  ],
  formula: 'K = [ m · s · (dT/dt) · d ] / [ A · (T₁ − T₂) ]',
  apparatus: [
    "Lee's disc apparatus (steam chamber and heavy brass disc)",
    'Thin insulating specimen disc (ebonite, d = 3.0 mm, D = 10 cm)',
    'Two thermometers (T₁ and T₂)',
    'Bunsen burner',
    'Digital stopwatch',
  ],
  procedure: [
    'Place the poor-conductor sample disc cleanly between the steam chamber and the lower metal disc.',
    'Light the Bunsen burner and heat the steam chamber until steady-state temperatures T₁ and T₂ are reached.',
    'Remove the steam chamber and allow the metal disc to cool from above T₂ through T₂.',
    'Record temperature versus time automatically or manually using the stopwatch.',
    'Plot the cooling curve (Temperature vs Time) and determine the tangent slope (dT/dt) at T₂.',
    'Substitute m, s, d, A, T₁, T₂, and dT/dt to calculate K and its percentage error.',
  ],
  discussion: [
    'Using a thin specimen with wide surface area ensures measurable steady heat flow despite low K.',
    'Thermal contact between the discs and specimen should be uniform with no air gaps.',
    'Cooling data must span several degrees above and below T₂ so the tangent slope at T₂ is well defined.',
    'Radiation losses are modeled accurately via Newton’s law of cooling.',
  ],
  precautions: [
    'কুপরিবাহী নমুনা ডিস্কটি পাতলা ও সমান পুরুত্বের হতে হবে এবং দুই পৃষ্ঠ পরিষ্কার রাখতে হবে।',
    'ডিস্ক ও বাষ্প প্রকোষ্ঠের মাঝে যেন কোনো বাতাসের ফাঁক না থাকে তা নিশ্চিত করতে হবে।',
    'স্থির অবস্থা (Steady State) না আসা পর্যন্ত T₁ ও T₂ এর চূড়ান্ত পাঠ নেওয়া যাবে না।',
    'থার্মোমিটারের বাল্ব ছিদ্রে এবং ডিস্ক ও নমুনার পরিষ্কার সমতল পৃষ্ঠে ভালো তাপীয় সংযোগের জন্য সামান্য গ্লিসারিন বা নিরাপদ থার্মাল পেস্ট ব্যবহার করতে হবে।',
    'শীতলীকরণের পাঠ T₂ তাপমাত্রার কয়েক ডিগ্রি ওপর থেকে নিচ পর্যন্ত নিয়মিত বিরতিতে নিতে হবে।',
    'তাপমাত্রা কমার হার (dT/dt) নির্ণয়ে T₂ বিন্দুতে স্পর্শকটি অত্যন্ত সতর্কভাবে আঁকতে হবে।',
  ],
};

export const FLYWHEEL_VIVA: VivaItem[] = [
  {
    id: 1,
    question: 'ফ্লাইহুইলের সাহায্যে কী নির্ণয় করা হয়?',
    answer: 'একটি ভারী চাকার নিজস্ব অক্ষের সাপেক্ষে জড়তার ভ্রামক (Moment of Inertia, I) নির্ণয় করা হয়।',
  },
  {
    id: 2,
    question: 'জড়তার ভ্রামকের (I) SI একক কী?',
    answer: 'SI পদ্ধতিতে জড়তার ভ্রামকের একক kg·m²।',
  },
  {
    id: 3,
    question: 'ফ্লাইহুইলের ভর বেশিরভাগ প্রান্তে (Rim) রাখা হয় কেন?',
    answer: 'ভর ঘূর্ণন অক্ষ থেকে বেশি দূরে প্রান্তে থাকলে চক্রগতির ব্যাসার্ধ (Radius of Gyration, k) বাড়ে এবং জড়তার ভ্রামক I = Mk² অনেক বেশি হয় (অক্ষের ব্যাসার্ধ r নয়)।',
  },
  {
    id: 4,
    question: 'চাকার প্রান্তে একটি চিহ্ন দেওয়া হয় কেন?',
    answer: 'চাকাটি ঘোরার সময় পূর্ণ ঘূর্ণন সংখ্যা (n₁ ও n₂) সঠিকভাবে গোনার জন্য প্রান্তে সাদা চিহ্ন দেওয়া হয়।',
  },
  {
    id: 5,
    question: 'অক্ষের (Axle) ওপর একটি ছোট পিন বা পেগ (Peg) থাকে কেন?',
    answer: 'সুতার প্রান্তটি আলগাভাবে আটকে রাখার জন্য, যাতে ওজন নিচে নেমে এলে সুতা সহজেই খুলে যায়।',
  },
  {
    id: 6,
    question: 'ওজন খুলে পড়ার পরও চাকাটি কিছুক্ষণ ঘোরে কেন?',
    answer: 'ঘূর্ণন গতির জড়তার (Rotational Inertia) কারণে চাকাটি ঘর্ষণ বল দ্বারা থামার আগ পর্যন্ত ঘুরতে থাকে।',
  },
  {
    id: 7,
    question: 'সূত্রে n₁ ও n₂ কী নির্দেশ করে?',
    answer: 'n₁ হলো ওজন পড়ার সময় ঘূর্ণন সংখ্যা এবং n₂ হলো ওজন খুলে যাওয়ার পর চাকা থামার আগ পর্যন্ত ঘূর্ণন সংখ্যা।',
  },
  {
    id: 8,
    question: 'ওজন (m) বাড়ালে পতনের সময় (t) কীভাবে পরিবর্তিত হয়?',
    answer: 'বেশি ওজন দিলে টর্ক ও কৌণিক ত্বরণ বাড়ে, তাই একই উচ্চতা h নামতে সময় t কমে যায়।',
  },
];

export const FLYWHEEL_REPORT: LabReportContent = {
  objective:
    'ঝুলন্ত ভর ও ঘূর্ণন সংখ্যা পরিমাপের মাধ্যমে একটি ফ্লাইহুইলের নিজ অক্ষের সাপেক্ষে জড়তার ভ্রামক (I) নির্ণয় করা। (To determine the moment of inertia I of a flywheel about its horizontal axis of rotation.)',
  theory: [
    'A flywheel is a heavy uniform metal wheel mounted on a horizontal axle supported by low-friction bearings. A thread wound around the axle carries a hanging mass m at height h above the floor.',
    'When released from rest, the falling mass loses potential energy m·g·h which converts into translational kinetic energy (½mv²), rotational kinetic energy of the flywheel (½Iω²), and work done against bearing friction during n₁ revolutions. After the thread detaches, the wheel coasts for n₂ more revolutions until friction brings it to rest.',
  ],
  formula: 'I = m · r² · (g·t² / (2h) − 1) · [ n₂ / (n₁ + n₂) ]',
  apparatus: [
    'Flywheel mounted on a rigid wall bracket with horizontal axle (r = 1.5 cm) and peg',
    'Strong thin thread wound neatly on the axle',
    'Slotted hanging weights (0.5, 1.0, 1.5, 2.0, 2.5 kg)',
    'Chalk mark on the flywheel rim for counting revolutions',
    'Digital stopwatch',
    'Meter scale (h = 100 cm)',
  ],
  procedure: [
    'Wind the thread smoothly around the axle from the peg and measure the initial height h = 100 cm of the weight.',
    'Select a hanging mass m and note the chalk mark on the rim of the flywheel.',
    'Release the weight while starting the stopwatch simultaneously.',
    'Count the number of revolutions n₁ while the weight descends and note the fall time t when it detaches.',
    'Continue counting the remaining revolutions n₂ until the wheel comes completely to rest due to friction.',
    'Calculate I using the formula, repeat for different masses, plot I per reading, and determine average I and percentage error.',
  ],
  discussion: [
    'Small ±0.1–0.2 s stopwatch reaction error slightly shifts the calculated value of I on individual trials.',
    'Ensure the thread winds in a single layer without overlapping so the effective axle radius r stays constant.',
    'Bearing friction torque is assumed constant throughout both the accelerating fall and the decelerating coast phase.',
    'The calculated moment of inertia stays consistent around the true value I ≈ 0.045 kg·m² across all loads.',
  ],
  precautions: [
    'অক্ষের (Axle) ওপর সুতা এক স্তরে ও সমানভাবে পেঁচাতে হবে, যেন কার্যকর ব্যাসার্ধ r স্থির থাকে।',
    'সুতার ফাঁসটি পেগের ওপর আলগাভাবে আটকাতে হবে যেন ওজন নিচে নামার সাথে সাথেই খুলে যায়।',
    'ওজন ছাড়া এবং স্টপওয়াচ চালু করার কাজটি ঠিক একই মুহূর্তে করতে হবে।',
    'ওজন মেঝেতে স্পর্শ করার সাথে সাথেই স্টপওয়াচ বন্ধ করে পতনের সময় (t) নিতে হবে।',
    'চাকার প্রান্তের চিহ্ন দেখে পূর্ণ ঘূর্ণন সংখ্যা (n₁ ও n₂) মনোযোগ দিয়ে গুনতে হবে।',
    'ভার্নিয়ার ক্যালিপার্স দিয়ে অক্ষের ব্যাস (2r) ও মিটার স্কেলে পতনের উচ্চতা (h) নির্ভুলভাবে মাপতে হবে।',
  ],
};

export const COMPOUND_TEXTS = {
  title: 'Compound Pendulum: g and Radius of Gyration',
  subtitle: 'যৌগিক দোলক দিয়ে g ও চক্রগতির ব্যাসার্ধ নির্ণয়',
  apparatusHeading: 'যন্ত্রপাতি সাজানো (Apparatus Setup)',
  addReadingButton: 'রিডিং যোগ করুন',
  tableHeading: 'ডেটা টেবিল',
  printReportButton: 'ল্যাব রিপোর্ট প্রিন্ট করুন',
  vivaHeading: 'ভাইভা প্রশ্ন',
  labels: {
    bar: 'ছিদ্রযুক্ত ধাতব দণ্ড (100 cm)',
    knifeEdge: 'ছুরি ধার (Knife Edge)',
    wallBracket: 'দেয়াল ব্র্যাকেট',
    stopwatch: 'স্টপওয়াচ',
    meterScale: 'মিটার স্কেল',
  },
} as const;

export const COMPOUND_VIVA: VivaItem[] = [
  {
    id: 1,
    question: 'যৌগিক দোলক (Compound Pendulum) ও সরল দোলকের (Simple Pendulum) মধ্যে পার্থক্য কী?',
    answer:
      'সরল দোলক একটি আদর্শ ধারণা, যেখানে ভরহীন সুতায় একটি বিন্দু-ভর ঝুলে দোলে। কিন্তু যৌগিক দোলক হলো যেকোনো বাস্তব দৃঢ় বস্তু (যেমন ধাতব দণ্ড), যার ভর সম্পূর্ণ বস্তু জুড়ে বিস্তৃত এবং এটি ভরকেন্দ্র ছাড়া অন্য কোনো অনুভূমিক অক্ষের সাপেক্ষে অভিকর্ষের টানে দোলে।',
  },
  {
    id: 2,
    question: 'চক্রগতির ব্যাসার্ধ (Radius of Gyration, k) বলতে কী বোঝায়?',
    answer:
      'ভরকেন্দ্রগামী ঘূর্ণন অক্ষ থেকে সেই কাল্পনিক দূরত্ব k, যেখানে বস্তুটির সম্পূর্ণ ভর M কেন্দ্রীভূত থাকলে এর জড়তার ভ্রামক মূল বস্তুর জড়তার ভ্রামকের সমান হয় (I = M·k²)। ১০০ সেমি সুষম দণ্ডের জন্য k = L/√12 ≈ ২৮.৯ সেমি।',
  },
  {
    id: 3,
    question: 'ℓ = k অবস্থানে যৌগিক দোলকের দোলনকাল T সর্বনিম্ন হয় কেন?',
    answer:
      'দোলনকাল T = 2π√[(k² + ℓ²)/(g·ℓ)] = 2π√[(k²/ℓ + ℓ)/g]। d(k²/ℓ + ℓ)/dℓ = 0 বসালে −k²/ℓ² + 1 = 0, অর্থাৎ ℓ = k পাওয়া যায়। তাই ℓ = k অবস্থানে সমতুল্য দৈর্ঘ্য L_min = 2k সর্বনিম্ন হয় এবং দোলনকালও সর্বনিম্ন (≈ ১.৫২ সেকেন্ড) হয়।',
  },
  {
    id: 4,
    question: 'অনুবন্ধী বিন্দু (Conjugate Points) কাকে বলে?',
    answer:
      'যৌগিক দোলকের ভরকেন্দ্র থেকে দুই ভিন্ন দূরত্ব ℓ₁ ও ℓ₂ (যেখানে ℓ₁ < k < ℓ₂)-এ ঝোলালে যদি দোলনকাল T ঠিক সমান হয়, তবে ওই দুটি বিন্দুকে অনুবন্ধী বিন্দু বলে। এরা ℓ₁ + ℓ₂ = L এবং ℓ₁ · ℓ₂ = k² সম্পর্ক মেনে চলে।',
  },
  {
    id: 5,
    question: 'দোলনকেন্দ্র (Centre of Oscillation) বলতে কী বোঝায়?',
    answer:
      'ঝোলানোর বিন্দু (Centre of Suspension) থেকে ভরকেন্দ্র হয়ে বিপরীত পাশে মোট সমতুল্য দৈর্ঘ্য L = ℓ + k²/ℓ দূরে যে বিন্দুটি থাকে, তাকে দোলনকেন্দ্র বলে। ঝোলানোর বিন্দু ও দোলনকেন্দ্র পরস্পর বিনিময়যোগ্য (Interchangeable)—দুটিতেই দোলনকাল সমান।',
  },
  {
    id: 6,
    question: 'দোলনের বিস্তার (Amplitude) বেশি হলে দোলনকালে কী প্রভাব পড়ে?',
    answer:
      'সূত্র T = 2π√[(k² + ℓ²)/(g·ℓ)] কেবল ক্ষুদ্র বিস্তারের (θ < ৫°, যখন sinθ ≈ θ) জন্য প্রযোজ্য। বিস্তার বড় হলে sinθ < θ হওয়ার কারণে প্রকৃত দোলনকাল তাত্ত্বিক মানের চেয়ে কিছুটা বেড়ে যায়।',
  },
  {
    id: 7,
    question: 'একটি দোলনের বদলে ২০টি দোলনের সময় মাপা হয় কেন?',
    answer:
      'স্টপওয়াচ চালু ও বন্ধ করতে মানুষের প্রতিক্রিয়া সময়জনিত ত্রুটি (প্রায় ±০.১ সেকেন্ড) থাকে। ২০টি দোলনের মোট সময় মেপে ২০ দিয়ে ভাগ করলে প্রতিটি দোলনকালে সেই ত্রুটি ২০ গুণ কমে যায়।',
  },
  {
    id: 8,
    question: 'অভিকর্ষজ ত্বরণ g এবং চক্রগতির ব্যাসার্ধ k-এর SI একক কী?',
    answer:
      'SI পদ্ধতিতে অভিকর্ষজ ত্বরণ g-এর একক m/s² (মিটার/সেকেন্ড²) এবং চক্রগতির ব্যাসার্ধ k-এর একক মিটার (m), যদিও ল্যাব গ্রাফে প্রায়ই সেমি (cm)-এ প্রকাশ করা হয়।',
  },
];

export const COMPOUND_REPORT: LabReportContent = {
  objective:
    'যৌগিক দোলক (Compound Pendulum) ব্যবহার করে অভিকর্ষজ ত্বরণ (g) এবং ভারকেন্দ্রের সাপেক্ষে দণ্ডের চক্রগতির ব্যাসার্ধ (k) নির্ণয় করা। (To determine the acceleration due to gravity g and radius of gyration k of a bar using a compound pendulum.)',
  theory: [
    'A compound (physical) pendulum is a rigid uniform metal bar of length 100 cm free to oscillate in a vertical plane about a horizontal knife-edge axis passing through any hole at distance ℓ from its centre of gravity (CG).',
    'For small angular amplitude (< 5°), its time period is T = 2π√((k² + ℓ²) / (g·ℓ)), where k = L_bar / √12 ≈ 28.9 cm is the radius of gyration about the CG. Comparing with a simple pendulum of equivalent length L = (k² + ℓ²)/ℓ, a horizontal line at period T on the T vs ℓ curve cuts the curve at conjugate distances ℓ₁ and ℓ₂ satisfying L = ℓ₁ + ℓ₂ and k = √(ℓ₁·ℓ₂). Hence g = 4π²L / T².',
  ],
  formula: 'T = 2π√((k² + ℓ²) / (g·ℓ))  |  L = ℓ₁ + ℓ₂  |  g = 4π²L / T²  |  k = √(ℓ₁ · ℓ₂)',
  apparatus: [
    'Uniform metal bar (length 100 cm) with symmetrically drilled holes',
    'Sharp steel knife-edge pivot',
    'Rigid wall bracket with levelled horizontal support surface',
    'Digital stopwatch (0.01 s resolution)',
    'Metre scale and spirit level',
  ],
  procedure: [
    'Balance the uniform 100 cm metal bar on a sharp edge to locate and mark its centre of gravity (CG at 50 cm).',
    'Ensure the wall bracket is horizontal and suspend the bar from a hole at distance ℓ from the CG using the knife edge.',
    'Displace the bar gently through a small angle (< 5°) in a single vertical plane without twisting.',
    'Using the stopwatch, measure the time t₂₀ for 20 complete oscillations as the bar crosses the mean position, and compute T = t₂₀ / 20.',
    'Repeat measurements for holes from ℓ = 10 cm to 45 cm on both sides of the CG (above and below CG).',
    'Plot T versus signed pivot distance ℓ, mark the minimum period point (ℓ = k), draw a horizontal conjugate line to find ℓ₁ and ℓ₂, and compute L = ℓ₁ + ℓ₂, g = 4π²L / T², and k = √(ℓ₁·ℓ₂).',
  ],
  discussion: [
    'The T vs ℓ curve forms two symmetric U-shaped branches on opposite sides of the CG with minimum period T_min ≈ 1.52 s at ℓ = k ≈ 28.9 cm.',
    'Measuring 20 oscillations reduces human reaction timing noise (±0.1 s) by a factor of 20 on the period T.',
    'Conjugate points (ℓ₁ and ℓ₂) give an accurate graphical determination of both g and k without assuming the theoretical bar geometry.',
    'Small deviations from g = 9.81 m/s² and k = 28.9 cm arise mainly from stopwatch timing error and slight air damping.',
  ],
  precautions: [
    'দোলনের বিস্তার ক্ষুদ্র (<৫°) রাখতে হবে যাতে সরল ছন্দিত গতির শর্ত বজায় থাকে।',
    'ছুরি ধার ধারালো ও পরিষ্কার হতে হবে এবং দেয়ালের ব্র্যাকেটটি একদম আনুভূমিক থাকতে হবে।',
    'দণ্ডটি যেন একটি নির্দিষ্ট উল্লম্ব সমতলেই দোলে এবং কোনো মোচড় বা পার্শ্ব-কম্পন না হয়।',
    'দোলন গণনার সময় সাম্যাবস্থা (মাঝের দাগ) লক্ষ্য করে ০ থেকে ২০ পর্যন্ত নির্ভুলভাবে গুনতে হবে।',
    'বাতাসের ঝাপটা এড়াতে পরীক্ষার সময় ঘরের পাখা ও জানালা বন্ধ রাখতে হবে।',
    'প্রতিটি ছিদ্রের দূরত্ব ℓ ভরকেন্দ্র (CG) থেকে মিটার স্কেলে লম্বন ত্রুটি এড়িয়ে নিখুঁতভাবে মাপতে হবে।',
  ],
};

