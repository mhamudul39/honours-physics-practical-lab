/**
 * Exact Bangla UI texts supplied by the user — copied character by character.
 * Do NOT modify, invent, or translate these strings.
 */
export const EXACT_BANGLA_TEXTS = {
  title: 'মিটার ব্রিজ (Meter Bridge)',
  subtitle: 'হুইটস্টোন ব্রিজ নীতি ব্যবহার করে অজানা রোধ নির্ণয়',
  apparatusHeading: 'যন্ত্রপাতি সাজানো (Apparatus Setup)',
  readingHeading: 'রিডিং নিন',
  addReadingButton: 'রিডিং যোগ করুন',
  tableHeading: 'ডেটা টেবিল',
  resultLabel: 'গড় অজানা রোধ X',
  printReportButton: 'ল্যাব রিপোর্ট প্রিন্ট করুন',
  vivaHeading: 'ভাইভা প্রশ্ন',
  labels: {
    battery: 'ব্যাটারি',
    plugKey: 'প্লাগ কি',
    galvanometer: 'গ্যালভানোমিটার',
    jockey: 'জকি',
    resistanceBox: 'রোধ বাক্স',
    wire100cm: '১০০ সেমি তার',
    positiveRedWire: 'পজিটিভ (+) — লাল তার',
    negativeBlackWire: 'নেগেটিভ (−) — কালো তার',
  },
} as const;

export interface VivaQuestionItem {
  id: number;
  question: string;
  answer: string;
}

export const VIVA_QUESTIONS: VivaQuestionItem[] = [
  {
    id: 1,
    question: 'মিটার ব্রিজ কোন নীতির উপর ভিত্তি করে কাজ করে?',
    answer:
      'মিটার ব্রিজ হুইটস্টোন ব্রিজ (Wheatstone Bridge) নীতির উপর ভিত্তি করে কাজ করে।',
  },
  {
    id: 2,
    question: 'মিটার ব্রিজে সাধারণত কোন তার ব্যবহার করা হয় এবং কেন?',
    answer:
      'ম্যাঙ্গানিন (Manganin) বা কনস্ট্যান্টান (Constantan) তার ব্যবহার করা হয়। কারণ এদের আপেক্ষিক রোধ বেশি এবং তাপমাত্রা বাড়লে রোধের পরিবর্তন খুব কম হয়।',
  },
  {
    id: 3,
    question: 'মিটার ব্রিজের তারের দৈর্ঘ্য কত?',
    answer: 'মিটার ব্রিজের তারের দৈর্ঘ্য ১ মিটার বা ১০০ সেমি (100 cm)।',
  },
  {
    id: 4,
    question: 'সন্তুলন বিন্দু (Null Point) কী?',
    answer:
      'তারের যে বিন্দুতে জকি স্পর্শ করলে গ্যালভানোমিটারে কোনো বিক্ষেপ থাকে না (রিডিং শূন্য হয়), তাকে সন্তুলন বিন্দু বলে।',
  },
  {
    id: 5,
    question: 'সন্তুলন বিন্দু তারের মাঝামাঝি (৪০–৬০ সেমি) রাখা ভালো কেন?',
    answer:
      'মাঝামাঝি অংশে রাখলে দৈর্ঘ্য মাপার শতকরা ত্রুটি (Percentage Error) সবচেয়ে কম হয়।',
  },
  {
    id: 6,
    question: 'জকি তারের উপর ঘষে ঘষে চালানো উচিত নয় কেন?',
    answer:
      'ঘষলে তার ক্ষয় হয়ে ব্যাস অসমান হয়ে যায়, ফলে তারের প্রতি একক দৈর্ঘ্যের রোধ আর সমান থাকে না।',
  },
  {
    id: 7,
    question: 'রোধ বাক্সের (Resistance Box) মান পরিবর্তন করলে সন্তুলন বিন্দু কীভাবে বদলায়?',
    answer:
      'সূত্র ℓ = 100·X / (X + S) অনুযায়ী, S বাড়ালে ℓ কমে এবং S কমালে ℓ বাড়ে।',
  },
  {
    id: 8,
    question: 'মিটার ব্রিজে প্রান্তীয় ত্রুটি (End Error) কী?',
    answer:
      'তারের দুই প্রান্তে ধাতব পাত ও সংযোগের কারণে শূন্য ও ১০০ সেমি দাগে যে সামান্য অতিরিক্ত রোধ যুক্ত হয়, তাকে প্রান্তীয় ত্রুটি বলে।',
  },
];

export const LAB_REPORT_SECTIONS = {
  objective:
    'মিটার ব্রিজ ও হুইটস্টোন ব্রিজ নীতি ব্যবহার করে একটি অজানা বৈদ্যুতিক রোধের (X) মান নির্ণয় করা। (To determine an unknown electrical resistance X using a Meter Bridge based on the Wheatstone Bridge principle.)',
  theory: [
    'A Meter Bridge is a practical form of the Wheatstone Bridge used to measure an unknown electrical resistance by comparing it against a known resistance.',
    'A uniform 100 cm wire of high-resistivity alloy (such as Manganin or Constantan) is stretched along a wooden board with a meter scale. With the unknown resistance X in the left gap and a known resistance S in the right gap, the jockey is moved along the wire until the galvanometer shows zero deflection at length ℓ from the left end (0 cm).',
  ],
  formula: 'X / S = ℓ / (100 − ℓ)   ⇒   X = S · ℓ / (100 − ℓ)',
  apparatus: [
    'Meter Bridge (100 cm uniform resistance wire on wooden board with 0–100 cm scale)',
    'Unknown resistance coil (X)',
    'Resistance Box (S, range 1–50 Ω)',
    'Center-zero moving-coil Galvanometer',
    'DC Battery source',
    'One-way Plug Key',
    'Sliding Jockey',
    'Red (+) and black (−) insulated connecting wires',
  ],
  procedure: [
    'Arrange the meter bridge apparatus and connect the battery and plug key across the two end terminals of the 100 cm wire using red (+) and black (−) connecting wires.',
    'Connect the unknown resistance X in the left gap and the resistance box S in the right gap.',
    'Connect the galvanometer between the central brass strip and the movable jockey.',
    'Close the plug key and set a known resistance S (1–50 Ω) in the resistance box.',
    'Slide the jockey along the 100 cm wire to locate the exact null point where the galvanometer needle rests at zero (0).',
    'Record the reading ℓ and calculate (100 − ℓ) and X = S · ℓ / (100 − ℓ).',
    'Repeat for several different values of S to keep readings well distributed around the middle of the wire.',
    'Compute the mean value of X and determine the percentage error.',
  ],
  discussion: [
    'The resistance wire must have uniform cross-sectional area so that resistance per unit length remains constant.',
    'Balanced readings taken near the middle portion of the wire (40–60 cm) minimize percentage error in length measurement.',
    'Small random fluctuations (±0.1 to ±0.2 cm) in recorded balance lengths reflect real laboratory parallax and contact uncertainty.',
    'To avoid wear on the wire in a physical lab, the jockey should be tapped gently rather than scraped along the wire.',
    'End corrections can be eliminated in advanced Honours measurements by interchanging X and S between the left and right gaps.',
  ],
  precautions: [
    'সব বৈদ্যুতিক সংযোগ পরিষ্কার ও শক্তভাবে লাগাতে হবে এবং তারের ইনসুলেশন ঠিক রাখতে হবে।',
    'জকি কখনোই তারের ওপর ঘষে ঘষে চালানো যাবে না; হালকা করে স্পর্শ করে পরীক্ষা করতে হবে।',
    'প্রান্তীয় ত্রুটি কমাতে সন্তুলন বিন্দু (ℓ) তারের মাঝামাঝি অংশে (৪০–৬০ সেমি) রাখা ভালো।',
    'পাঠ নেওয়া শেষ হলে বা ব্যবহারের সময় না হলে প্লাগ কি (Plug Key) খুলে রাখতে হবে।',
    'গ্যালভানোমিটারে হঠাৎ বেশি তড়িৎ প্রবাহ এড়াতে শুরুতে উপযুক্ত রোধ (S) নির্বাচন করতে হবে।',
    'মিটার স্কেলের পাঠ নেওয়ার সময় লম্বন ত্রুটি (Parallax Error) এড়াতে লম্বভাবে তাকাতে হবে।',
  ],
};
