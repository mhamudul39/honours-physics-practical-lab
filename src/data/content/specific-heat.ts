import type { LabReportContent, VivaItem } from '../sharedTexts';

export const SPECIFIC_HEAT_TEXTS = {
  title: 'Specific Heat of a Solid by Method of Mixtures',
  subtitle: 'Calorimeter & Steam Heater · s = (m_w + W)·s_w·(θ − θ₁) / [m_m·(θ₂ − θ)]',
  objective:
    'Determine the specific heat capacity (s) of a solid metal (Copper, Brass, Iron, or Aluminium) by dropping heated metal pieces into cold water inside a copper calorimeter, recording the steady equilibrium temperature (θ), plotting θ against metal mass (m_m), and computing s with percentage error.',
  apparatusHeading: 'Apparatus Setup (Steam Heater, Insulated Calorimeter, Stirrer & Thermometer)',
  tableHeading: 'Observation Table (Method of Mixtures Calorimetry Readings)',
  vivaHeading: 'Viva Questions & Answers (Specific Heat by Method of Mixtures)',
  addReadingButton: 'Add Reading',
  printReportButton: 'Download PDF Report',
};

export const SPECIFIC_HEAT_VIVA: VivaItem[] = [
  {
    id: 1,
    question: 'What is the principle of calorimetry (Method of Mixtures)?',
    answer:
      'When a hot body is mixed with a colder body inside a well-insulated calorimeter with no heat lost to the surroundings, Heat lost by the hot solid equals Heat gained by the cold water plus calorimeter and stirrer: m_m · s · (θ₂ − θ) = (m_w + W) · s_w · (θ − θ₁).',
  },
  {
    id: 2,
    question: 'What is the water equivalent (W) of a calorimeter?',
    answer:
      'The water equivalent W is the mass of pure water that absorbs or releases the same quantity of heat for a 1°C temperature change as the calorimeter vessel and stirrer together: W = (m_c · s_c) / s_w (expressed in grams or kilograms).',
  },
  {
    id: 3,
    question: 'Why must the hot metal pieces be transferred into the calorimeter as quickly as possible?',
    answer:
      'During transfer through room air, the hot solid rapidly loses heat by radiation and convection. A quick, smooth transfer prevents its temperature from dropping below θ₂ before it enters the water, avoiding an underestimated specific heat s.',
  },
  {
    id: 4,
    question: 'Why must we stir the water gently and continuously after dropping the hot metal?',
    answer:
      'Gentle stirring spreads heat uniformly through the water and calorimeter so the thermometer reads the true equilibrium temperature θ quickly without splashing water out or generating extra frictional heat.',
  },
  {
    id: 5,
    question: 'What is radiation correction in calorimetry, and why is it needed?',
    answer:
      'While the calorimeter warms up from θ₁ to θ, it radiates some heat to the cooler room air, making the observed peak temperature θ slightly lower than the ideal insulated value. Radiation correction (using Newton’s law of cooling on the cooling curve after mixing, or by starting with water cooled slightly below room temperature by half the expected rise) adds back this tiny heat loss Δθ_rad.',
  },
  {
    id: 6,
    question: 'Why is the calorimeter vessel made of thin polished copper and placed inside a wooden jacket with cotton?',
    answer:
      'Thin copper has low heat capacity and high thermal conductivity so it reaches water temperature quickly, while the polished outer surface reduces heat loss by radiation and the cotton-lined wooden jacket blocks conduction and air currents.',
  },
  {
    id: 7,
    question: 'Why do we use several small dry metal pieces instead of one large wet solid block?',
    answer:
      'Small metal pieces have a larger surface-area-to-volume ratio so they heat evenly in the steam heater and share their heat quickly with the water. Keeping them dry in a Regnault steam chamber ensures no hot condensed water (which has huge specific heat) drips into the calorimeter.',
  },
  {
    id: 8,
    question: 'Why does the graph of final temperature θ against metal mass m_m rise steeply at first and curve gently afterward?',
    answer:
      'From θ = [(m_w + W)s_w θ₁ + m_m s θ₂] / [(m_w + W)s_w + m_m s], increasing m_m pushes θ upward toward θ₂, but each additional gram of metal has a smaller temperature drop (θ₂ − θ) available, producing a smooth upward curve approaching θ₂ asymptotically.',
  },
];

export const SPECIFIC_HEAT_REPORT: LabReportContent = {
  objective:
    'To determine the specific heat capacity (s) of a given metal solid (Copper, Brass, Iron, or Aluminium) using the Method of Mixtures in a copper calorimeter.',
  theory: [
    'When a known mass m_m of hot metal pieces at steady temperature θ₂ is transferred quickly into a copper calorimeter of water equivalent W containing mass m_w of cold water at initial temperature θ₁, heat flows from the hot solid to the water and calorimeter until the mixture settles at a common steady equilibrium temperature θ.',
    'Assuming negligible heat exchange with the surroundings: Heat lost by the hot solid = Heat gained by water and calorimeter, giving m_m · s · (θ₂ − θ) = (m_w + W) · s_w · (θ − θ₁).',
    'Solving for specific heat gives s = [(m_w + W) · s_w · (θ − θ₁)] / [m_m · (θ₂ − θ)], where s_w = 4186 J/(kg·K) in SI units (or s_w = 1 cal/(g·°C) in CGS units, where s_cal = (m_w + W)(θ − θ₁) / [m_m(θ₂ − θ)]). Plotting equilibrium temperature θ against metal mass m_m verifies smooth thermal mixing across multiple trials.',
  ],
  formula: 's = (m_w + W)·s_w·(θ − θ₁) / [m_m·(θ₂ − θ)]  |  s_w = 4186 J/(kg·K)',
  apparatus: [
    'Polished copper calorimeter with matching copper stirrer, insulated wooden outer jacket, and slotted lid',
    'Regnault steam heater (hypsometer) with boiler to heat dry solid pieces uniformly to steady temperature θ₂',
    'Clean dry metal pieces (Copper, Brass, Iron, or Aluminium) weighed on a digital or physical balance',
    'Two calibrated 0–110°C thermometers (least count 0.1°C for calorimeter water, 0.5°C for steam heater)',
    'Distilled water and heat-proof tongs/thread for rapid, splash-free transfer',
  ],
  procedure: [
    'Weigh the clean, dry copper calorimeter with stirrer (mass m_c) to determine its water equivalent W = m_c · s_c / s_w.',
    'Fill the calorimeter roughly two-thirds full with cool distilled water, weigh again to find water mass m_w, and seat it inside the cotton-lined wooden insulating jacket.',
    'Weigh a chosen mass m_m of dry metal pieces (such as 40 g, 80 g, 120 g, or 160 g) and suspend them inside the dry inner chamber of the steam heater.',
    'Pass steam steadily through the outer heater jacket until the heater thermometer reads a steady hot temperature θ₂ (such as 100°C) for several minutes.',
    'Stir the cold calorimeter water gently and record its steady initial temperature θ₁ to the nearest 0.1°C.',
    'Transfer the hot metal pieces as quickly and smoothly as possible into the calorimeter without splashing water out, then immediately close the slotted lid.',
    'Stir the mixture gently and continuously while watching the calorimeter thermometer; record the highest steady equilibrium temperature θ.',
    'Repeat with at least 3 different masses m_m of the same metal (keeping fresh water at θ₁), calculate s for each trial, plot final temperature θ against metal mass m_m, and compute the mean specific heat s and percentage error.',
  ],
  discussion: [
    'Across increasing metal masses m_m, the measured equilibrium temperature θ rises smoothly along the predicted calorimetry curve, confirming conservation of thermal energy in the mixture.',
    'Averaging specific heat s over at least three distinct metal masses reduces random 0.1°C thermometer reading scatter and yields close agreement with the standard metal value.',
    'In real laboratory runs, transferring the hot metal swiftly, stirring gently with the lid closed, and applying a small radiation correction (or starting slightly below room temperature) keeps heat losses to the room minimal.',
  ],
  precautions: [
    'TRANSFER METAL QUICKLY: Move the hot solid from the steam heater into the calorimeter in one swift, smooth motion without splashing so minimal heat escapes to the air.',
    'STIR GENTLY AND CONTINUOUSLY: Stir the water softly after dropping the solid so heat spreads evenly without splashing droplets or creating frictional heat.',
    'Keep the solid completely dry inside the steam chamber so no hot condensed steam droplets fall into the calorimeter water.',
    'Keep the calorimeter inside its cotton-lined wooden insulating box with the lid closed throughout mixing to minimize radiation and convection losses.',
    'Do not let the thermometer bulb touch the hot metal pieces at the bottom or the copper walls of the calorimeter; read both thermometers at eye level.',
    'Avoid touching the steam heater or hot metal pieces with bare fingers; always use tongs or an insulated handle.',
  ],
};
