import type { ExperimentLearningGuide } from '../guideShared';

const guide: ExperimentLearningGuide = {
  instruments: [
    {
      id: 'ei-multimeter',
      partKey: 'multimeter',
      banglaName: 'Digital Multimeter (DMM)',
      englishName: 'Digital Multimeter (DMM)',
      whatItDoes:
        'Measures DC voltage, AC RMS voltage, resistance (Ω), continuity, and DC/AC current (mA/A) with a single rotary selector switch and red/black test probes.',
      howToUse:
        'Always select the correct quantity and highest range first, then step down for sharper digits. Connect probes in parallel to measure voltage, across an unpowered component for resistance, and strictly in series to measure current.',
      commonMistakes:
        'Connecting an ammeter in parallel across a power supply (which creates a dead short circuit and blows the fuse) or measuring resistance on a live powered circuit.',
      beforeStarting:
        'Check that the black lead sits in COM, the red lead is in the V/Ω jack (not the 10 A jack), and the selector dial matches your test quantity.',
    },
    {
      id: 'ei-dc-supply',
      partKey: 'dcSupply',
      banglaName: 'Regulated DC Power Supply',
      englishName: 'Regulated DC Power Supply',
      whatItDoes:
        'Provides a steady, adjustable direct-current voltage (0–15 V or 0–30 V) with built-in current limiting to power electronics circuits safely from zero.',
      howToUse:
        'Turn the voltage knob fully down to 0 V before powering on, set a safe current limit, switch the output ON, and raise the voltage slowly while checking with a voltmeter.',
      commonMistakes:
        'Touching the red (+) and black (−) alligator clips together while output is ON, or energizing a circuit before double-checking polarity.',
      beforeStarting:
        'Confirm Output is OFF, voltage reads 0.0 V, and red (+) and black (−) leads are cleanly separated.',
    },
    {
      id: 'ei-func-gen',
      partKey: 'functionGenerator',
      banglaName: 'Function Generator',
      englishName: 'Function Generator',
      whatItDoes:
        'Generates clean periodic AC test signals — Sine, Square, and Triangle waves — with selectable frequency f_set (Hz/kHz) and adjustable peak amplitude V_p (V).',
      howToUse:
        'Select the desired waveform shape, dial in the set frequency f_set and peak amplitude V_p, connect the BNC output cable to the oscilloscope, and switch Output ON.',
      commonMistakes:
        'Confusing peak voltage V_p, peak-to-peak voltage V_pp (2 V_p), and RMS voltage V_rms, or leaving the output switched OFF while hunting for a trace.',
      beforeStarting:
        'Start with a moderate frequency (such as 500 Hz) and moderate amplitude (such as 2–4 V peak) with DC offset at zero.',
    },
    {
      id: 'ei-oscilloscope',
      partKey: 'oscilloscope',
      banglaName: 'Oscilloscope (CRO / DSO — 10 × 8 Graticule)',
      englishName: 'Oscilloscope (CRO / DSO — 10 × 8 Graticule)',
      whatItDoes:
        'Displays voltage (vertical axis) versus time (horizontal axis) on a calibrated 10 × 8 division grid so you can measure period T = N_h × (Time/div), frequency f = 1/T, and peak voltage V_p = N_v × (Volts/div).',
      howToUse:
        'Adjust Time/div until 1 to 3 full cycles fill the horizontal grid clearly, adjust Volts/div so the peaks fit comfortably inside ±4 vertical divisions without clipping, and stabilize with the Trigger control.',
      commonMistakes:
        'Reading a vertically clipped waveform, counting half a cycle instead of one full period, or forgetting to multiply grid divisions by the Time/div and Volts/div scale factors.',
      beforeStarting:
        'Verify the horizontal trace sits cleanly on the center zero-volt line (GND check) and confirm the probe scale factor matches 1×.',
    },
    {
      id: 'ei-bnc-probe',
      partKey: 'bncProbe',
      banglaName: 'BNC Coaxial Cable & Scope Probe (1× / 10×)',
      englishName: 'BNC Coaxial Cable & Scope Probe (1× / 10×)',
      whatItDoes:
        'Carries high-frequency signals from the function generator to the oscilloscope inside a grounded braided shield that blocks 50 Hz mains noise.',
      howToUse:
        'Push and twist the BNC bayonet connector until it clicks locked, connect signal-to-signal and ground-to-ground, and check whether the probe switch is set to 1× or 10×.',
      commonMistakes:
        'Leaving a probe on 10× while reading the oscilloscope at 1× (making every measured voltage ten times too small) or reversing ground and signal clips.',
      beforeStarting:
        'Inspect the BNC lock ring and alligator clip sleeves for firm contact and confirm 1× direct coupling.',
    },
    {
      id: 'ei-safety',
      partKey: 'safetyFuses',
      banglaName: 'Range Selection & Fuse Protection Rules',
      englishName: 'Range Selection & Fuse Protection Rules',
      whatItDoes:
        'Protects both the student and delicate bench instruments from blown fuses, meter overload, and short circuits during electrical measurements.',
      howToUse:
        'Follow three golden bench habits: always pick the highest range first, switch power OFF before measuring resistance, and wire an ammeter strictly in series — never in parallel.',
      commonMistakes:
        'Moving the multimeter probes from V to mA without breaking the circuit, which immediately shorts the power supply through the internal fuse.',
      beforeStarting:
        'Double-check every lead connection and range dial before switching any bench power supply or generator output ON.',
    },
  ],
  steps: [
    {
      stepNumber: 1,
      title: 'Inspect all four bench instruments with power switched OFF',
      instruction:
        'Identify the Regulated DC Power Supply, Digital Multimeter (DMM), Function Generator, and Oscilloscope on the bench. Verify all power switches are OFF, voltage knobs are at zero, and leads and BNC cables are undamaged.',
      highlightPartKey: 'safetyFuses',
    },
    {
      stepNumber: 2,
      title: 'Verify DC Power Supply voltage safely with the Digital Multimeter',
      instruction:
        'Select DC Voltage (highest range first, e.g. 20 V DC) on the DMM with the red probe in the V/Ω socket and black probe in COM. Switch the DC Supply ON, set a low test voltage (such as 5.0 V), and connect the DMM probes in parallel across the (+) and (−) terminals to confirm the reading.',
      highlightPartKey: 'dcSupply',
    },
    {
      stepNumber: 3,
      title: 'Follow multimeter safety rules for resistance and current',
      instruction:
        'To measure a resistor, switch the DC Supply OFF first so the circuit is unpowered before selecting Ω. To measure current, break the circuit and insert the DMM strictly in series with the load resistor — never connect an ammeter in parallel across a voltage source.',
      highlightPartKey: 'multimeter',
    },
    {
      stepNumber: 4,
      title: 'Prepare the oscilloscope baseline and connect the Function Generator',
      instruction:
        'Power on the oscilloscope, check that the zero-volt baseline rests on the middle horizontal line of the 10 × 8 grid, and confirm 1× probe coupling. Connect the Function Generator output to Channel 1 using a shielded BNC cable (matching grounds).',
      highlightPartKey: 'bncProbe',
    },
    {
      stepNumber: 5,
      title: 'Select a waveform, set frequency f_set, and set peak voltage V_p',
      instruction:
        'Choose a clean test waveform (Sine, Square, or Triangle) on the Function Generator, dial in a set frequency f_set (for example 250 Hz) and peak amplitude V_p (for example 4.0 V), and switch the generator output ON.',
      highlightPartKey: 'functionGenerator',
    },
    {
      stepNumber: 6,
      title: 'Adjust Time/div and Volts/div for a clean, unclipped trace',
      instruction:
        'Turn the Time/div knob until 1 to 3 complete cycles span the 10 horizontal divisions clearly. Turn the Volts/div knob so the positive and negative peaks sit comfortably inside ±4 vertical divisions without clipping off screen.',
      highlightPartKey: 'oscilloscope',
    },
    {
      stepNumber: 7,
      title: 'Read horizontal divisions N_h and vertical divisions N_v to compute T, f, and V_p',
      instruction:
        'Count horizontal divisions N_h for one complete cycle (crest to crest or rising zero-crossing to rising zero-crossing) and vertical divisions N_v from the centerline to the peak. Calculate period T = N_h × (Time/div), measured frequency f = 1 / T, peak voltage V_p = N_v × (Volts/div), and V_pp = 2 V_p.',
      highlightPartKey: 'oscilloscope',
    },
    {
      stepNumber: 8,
      title: 'Repeat for at least 3 distinct frequencies and plot measured f versus set f',
      instruction:
        'Change the Function Generator to at least three distinct frequencies (re-adjusting Time/div each time so 1–3 cycles stay clear) and record each reading. Plot measured frequency f_meas (Hz) against set frequency f_set (Hz) to verify linear calibration and compute the mean percentage error.',
      highlightPartKey: 'functionGenerator',
    },
  ],
};

export default guide;
