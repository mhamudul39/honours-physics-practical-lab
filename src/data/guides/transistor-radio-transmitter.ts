import type { ExperimentLearningGuide } from '../guideShared';

const guide: ExperimentLearningGuide = {
  instruments: [
    {
      id: 'tx-rf-osc',
      partKey: 'rfOscillator',
      banglaName: 'RF Carrier Oscillator (Transistor LC Tank)',
      englishName: 'RF Carrier Oscillator (Transistor LC Tank)',
      whatItDoes:
        'Generates a steady high-frequency medium-wave sinusoidal carrier wave at frequency f_c that carries the audio information through space.',
      howToUse:
        'Verify the active carrier frequency f_c on the receiver monitor once the +12 V DC transmitter supply is switched ON.',
      commonMistakes:
        'Touching the RF tank coil or connecting long unshielded leads detunes the oscillator carrier frequency.',
      beforeStarting:
        'Select your transmitter bench module while DC power is OFF and keep it unchanged during the sweep.',
    },
    {
      id: 'tx-af-mod',
      partKey: 'audioModulator',
      banglaName: 'Audio Modulator (AF Signal Generator / Mic)',
      englishName: 'Audio Modulator (AF Signal Generator / Mic)',
      whatItDoes:
        'Supplies the low-frequency sinusoidal audio signal of frequency f_m and adjustable amplitude V_m that modulates the RF carrier amplitude.',
      howToUse:
        'Fix the modulating frequency f_m (such as 1.0 kHz) and step the modulating amplitude V_m upward across at least three distinct levels.',
      commonMistakes:
        'Driving V_m past the 100% modulation threshold clips the envelope trough to zero (over-modulation distortion).',
      beforeStarting:
        'Set V_m to a small initial level (0.50 V) and confirm a clean sinusoidal modulating tone.',
    },
    {
      id: 'tx-mod-stage',
      partKey: 'modStage',
      banglaName: 'Collector-Modulated RF Amplifier & +12 V DC Supply',
      englishName: 'Collector-Modulated RF Amplifier & +12 V DC Supply',
      whatItDoes:
        'Superimposes the audio modulating voltage onto the RF power transistor collector supply so the RF output peak varies linearly with the audio waveform.',
      howToUse:
        'Switch the +12 V DC supply ON only after inspecting connections, and keep the supply OFF when changing transmitter modules.',
      commonMistakes:
        'Attempting to measure envelope peaks while the +12 V DC supply is OFF, or switching modules mid-experiment without clearing the table.',
      beforeStarting:
        'Confirm the +12 V DC supply starts OFF and check solid common ground return.',
    },
    {
      id: 'tx-antenna',
      partKey: 'txAntenna',
      banglaName: 'Transmitting Whip Antenna',
      englishName: 'Transmitting Whip Antenna',
      whatItDoes:
        'Radiates the low-power amplitude-modulated RF electromagnetic wave from the output stage to the nearby pickup loop or test receiver.',
      howToUse:
        'Verify that radiating wave arcs appear once DC power is energized and keep the pickup probe at a fixed short bench distance.',
      commonMistakes:
        'Moving the antenna or placing metal objects next to the whip mid-sweep changes the received voltage scale.',
      beforeStarting:
        'Keep the antenna vertical and clear of nearby metallic instruments.',
    },
    {
      id: 'tx-scope',
      partKey: 'rxScope',
      banglaName: 'Receiving Oscilloscope & AM Envelope Monitor',
      englishName: 'Receiving Oscilloscope & AM Envelope Monitor',
      whatItDoes:
        'Displays the received high-frequency AM carrier bounded by its upper and lower audio envelopes so A_max and A_min can be measured directly.',
      howToUse:
        'Measure the outer envelope crest A_max and inner trough A_min in volts on the same vertical scale to compute m = (A_max − A_min) / (A_max + A_min).',
      commonMistakes:
        'Changing the oscilloscope V/div gain between reading A_max and A_min introduces a false modulation index.',
      beforeStarting:
        'Verify the horizontal timebase shows 1–2 complete audio modulation cycles clearly on screen.',
    },
  ],
  steps: [
    {
      stepNumber: 1,
      title: 'Inspect the AM transmitter circuit with +12 V DC OFF',
      instruction:
        'Confirm the +12 V DC supply is OFF and check the RF carrier oscillator, audio modulator, collector-modulated RF amplifier, transmitting whip antenna, and receiving oscilloscope pickup.',
      highlightPartKey: 'modStage',
    },
    {
      stepNumber: 2,
      title: 'Select the AM transmitter module',
      instruction:
        'Choose either the Medium-Wave or Upper-MW transmitter bench module and keep it unchanged for the entire set of modulation readings.',
      highlightPartKey: 'rfOscillator',
    },
    {
      stepNumber: 3,
      title: 'Switch ON +12 V DC and note the carrier frequency f_c',
      instruction:
        'Energize the +12 V DC supply and read the active RF carrier frequency f_c on the receiver display once oscillation starts.',
      highlightPartKey: 'modStage',
    },
    {
      stepNumber: 4,
      title: 'Fix the audio modulating frequency f_m',
      instruction:
        'Set the audio signal generator to a steady tone such as f_m = 1.0 kHz so the upper and lower sidebands lie symmetrically at f_c ± f_m.',
      highlightPartKey: 'audioModulator',
    },
    {
      stepNumber: 5,
      title: 'Apply an initial low modulating amplitude V_m',
      instruction:
        'Set V_m to a small starting amplitude (e.g. 0.50 V) and verify a clean, unclipped sinusoidal AM envelope on the oscilloscope.',
      highlightPartKey: 'rxScope',
    },
    {
      stepNumber: 6,
      title: 'Measure A_max and A_min and compute modulation index m',
      instruction:
        'Read the maximum envelope amplitude A_max and minimum trough amplitude A_min in volts, record the reading, and calculate m = (A_max − A_min) / (A_max + A_min).',
      highlightPartKey: 'rxScope',
    },
    {
      stepNumber: 7,
      title: 'Sweep V_m across at least 3 distinct amplitudes below over-modulation',
      instruction:
        'Increase V_m stepwise (such as 1.00 V, 1.50 V, 2.00 V), logging A_max and A_min at each point while ensuring A_min stays above 0 V in the linear region.',
      highlightPartKey: 'txAntenna',
    },
    {
      stepNumber: 8,
      title: 'Plot m vs V_m, calculate sidebands f_c ± f_m, and switch OFF',
      instruction:
        'Check the linear slope k_m = Δm / ΔV_m on the m vs V_m graph, determine LSB = f_c − f_m, USB = f_c + f_m, and channel bandwidth 2 f_m, then switch OFF the +12 V DC supply.',
      highlightPartKey: 'rxScope',
    },
  ],
};

export default guide;
