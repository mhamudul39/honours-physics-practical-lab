import type { ExperimentLearningGuide } from '../guideShared';

const guide: ExperimentLearningGuide = {
  instruments: [
    {
      id: 'sh-calorimeter',
      partKey: 'calorimeterVessel',
      banglaName: 'Copper Calorimeter & Water Equivalent (W)',
      englishName: 'Copper Calorimeter & Water Equivalent (W)',
      whatItDoes:
        'Thin, polished cylindrical copper vessel holding mass m_w of cool water. Its own heat capacity is expressed as water equivalent W = m_c·s_c / s_w.',
      howToUse:
        'Weigh empty with its stirrer to find W, fill two-thirds with cool distilled water, and re-weigh to find exact water mass m_w.',
      commonMistakes:
        'Forgetting to add the water equivalent W to m_w, or overfilling the vessel so water splashes out when the metal drops in.',
      beforeStarting:
        'Polish the outside of the copper vessel dry so radiative heat loss stays as small as possible.',
    },
    {
      id: 'sh-enclosure',
      partKey: 'woodenEnclosure',
      banglaName: 'Insulated Wooden Jacket & Lid',
      englishName: 'Insulated Wooden Jacket & Lid',
      whatItDoes:
        'Cotton-lined wooden outer box and slotted cover that shield the copper calorimeter from room drafts, conduction, and radiation.',
      howToUse:
        'Place the calorimeter cleanly on the cork pads inside the wooden box and close the lid immediately after dropping the hot solid.',
      commonMistakes:
        'Leaving the calorimeter exposed on a cold bench or leaving the lid open while the mixture warms up.',
      beforeStarting:
        'Check that the cotton wool or felt lining inside the jacket is completely dry.',
    },
    {
      id: 'sh-steam-heater',
      partKey: 'steamHeater',
      banglaName: 'Regnault Steam Heater (θ₂)',
      englishName: 'Regnault Steam Heater (θ₂)',
      whatItDoes:
        'Double-walled vertical heater where steam circulates through the outer jacket to warm the metal pieces inside a dry central tube to steady temperature θ₂.',
      howToUse:
        'Heat the metal pieces until the upper thermometer remains completely steady at θ₂, then slide the bottom trap open over the calorimeter for a quick drop.',
      commonMistakes:
        'Removing the metal before its temperature steadies or allowing steam water droplets to wet the solid.',
      beforeStarting:
        'Confirm the inner specimen tube is dry and the steam boiler has enough water for steady heating.',
    },
    {
      id: 'sh-metal-pieces',
      partKey: 'metalPieces',
      banglaName: 'Dry Metal Pieces (m_m)',
      englishName: 'Dry Metal Pieces (m_m)',
      whatItDoes:
        'Weighed solid pieces of Copper, Brass, Iron, or Aluminium heated to θ₂ and dropped into cool water so heat lost equals heat gained.',
      howToUse:
        'Weigh cleanly on a balance, heat uniformly inside the dry steam chamber, and transfer swiftly into the calorimeter without splashing.',
      commonMistakes:
        'Transferring slowly through room air (losing heat before entering water) or touching hot metal pieces with bare fingers.',
      beforeStarting:
        'Dry the pieces thoroughly with clean cloth before weighing mass m_m.',
    },
    {
      id: 'sh-thermometer',
      partKey: 'calorimeterThermometer',
      banglaName: 'Precision Thermometer (0.1°C)',
      englishName: 'Precision Thermometer (0.1°C)',
      whatItDoes:
        'Reads the initial water temperature θ₁ and the steady final equilibrium temperature θ of the water-metal mixture accurately.',
      howToUse:
        'Suspend the bulb in the middle of the water away from the hot metal pieces and walls, and read the mercury column at eye level.',
      commonMistakes:
        'Letting the bulb rest directly on the hot metal at the bottom or using the thermometer itself to stir the water.',
      beforeStarting:
        'Check the 0.1°C scale markings and verify θ₁ is completely steady before dropping the solid.',
    },
    {
      id: 'sh-stirrer',
      partKey: 'stirrerBalance',
      banglaName: 'Copper Stirrer & Digital Balance',
      englishName: 'Copper Stirrer & Digital Balance',
      whatItDoes:
        'The balance measures masses m_m and m_w cleanly, while the loop stirrer mixes the water gently after the hot solid drops in.',
      howToUse:
        'Move the stirrer up and down gently and steadily after transfer until the thermometer stops rising at equilibrium temperature θ.',
      commonMistakes:
        'Stirring violently (splashing water out) or forgetting to stir (leaving warm water layered near the top).',
      beforeStarting:
        'Weigh the stirrer together with the empty calorimeter so its heat capacity is included in W.',
    },
  ],
  steps: [
    {
      stepNumber: 1,
      title: 'Weigh the dry calorimeter and find water equivalent W',
      instruction:
        'Weigh the clean, dry copper calorimeter along with its copper stirrer on a balance to get m_c and compute its water equivalent W = m_c · s_c / s_w.',
      highlightPartKey: 'calorimeterVessel',
    },
    {
      stepNumber: 2,
      title: 'Add cool distilled water and weigh water mass m_w',
      instruction:
        'Pour cool distilled water until the calorimeter is roughly two-thirds full, weigh again to find water mass m_w, and seat the vessel inside its wooden insulating jacket.',
      highlightPartKey: 'woodenEnclosure',
    },
    {
      stepNumber: 3,
      title: 'Weigh the dry metal pieces (m_m) and load the steam heater',
      instruction:
        'Weigh a known mass m_m of dry Copper, Brass, Iron, or Aluminium pieces and place them inside the dry central tube of the steam heater.',
      simulationNote: 'Choose the metal material, rod/piece mass m_m, and water mass m_w below.',
      highlightPartKey: 'metalPieces',
    },
    {
      stepNumber: 4,
      title: 'Heat the solid to a steady hot temperature θ₂',
      instruction:
        'Pass steam steadily through the heater jacket and wait until the heater thermometer holds a steady temperature θ₂ (up to 100°C) for 3–5 minutes.',
      highlightPartKey: 'steamHeater',
    },
    {
      stepNumber: 5,
      title: 'Record steady initial water temperature θ₁',
      instruction:
        'Stir the cool calorimeter water gently, let the 0.1°C thermometer settle, and read the initial temperature θ₁ at eye level.',
      highlightPartKey: 'calorimeterThermometer',
    },
    {
      stepNumber: 6,
      title: 'Transfer the hot metal quickly into the calorimeter',
      instruction:
        'Slide the calorimeter cleanly beneath the heater chute and drop the hot metal pieces swiftly into the water without splashing, then close the lid immediately.',
      simulationNote: 'Click Drop Hot Metal & Stir below to transfer the heated pieces into the water.',
      highlightPartKey: 'metalPieces',
    },
    {
      stepNumber: 7,
      title: 'Stir gently and read final equilibrium temperature θ',
      instruction:
        'Move the copper stirrer up and down gently and continuously while watching the thermometer. Record the highest steady temperature θ once the column stops rising.',
      simulationNote: 'Confirm the mixture is gently stirred and add the reading to the table.',
      highlightPartKey: 'stirrerBalance',
    },
    {
      stepNumber: 8,
      title: 'Repeat with at least three different metal masses m_m',
      instruction:
        'Using fresh cool water at θ₁ for the same metal, repeat the transfer and mixing procedure for at least 3–5 different masses m_m (such as 40 g, 80 g, 120 g, and 160 g).',
      simulationNote: 'Record at least 3 different metal masses m_m to unlock the mean specific heat s.',
      highlightPartKey: 'calorimeterVessel',
    },
    {
      stepNumber: 9,
      title: 'Plot θ versus m_m and calculate specific heat s',
      instruction:
        'Plot final equilibrium temperature θ (°C) against metal mass m_m (g), compute s = (m_w + W)·s_w·(θ − θ₁) / [m_m·(θ₂ − θ)] for each trial, average s, and find percentage error.',
      simulationNote: 'Inspect your θ vs m_m graph, step-by-step calculation, and final result below.',
      highlightPartKey: 'calorimeterThermometer',
    },
  ],
};

export default guide;
