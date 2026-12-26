import type { ExperimentLearningGuide } from '../guideShared';

const dopplerEffectUltrasonicGuide: ExperimentLearningGuide = {
  instruments: [
    {
      id: 'du-transmitter',
      partKey: 'transmitterCart',
      banglaName: 'Ultrasonic Transmitter Cart',
      englishName: 'Ultrasonic Transmitter Cart',
      whatItDoes:
        'A 40 kHz piezoelectric ultrasonic emitter mounted on a low-friction motorized cart that moves smoothly toward or away from the receiver at controlled speed v_s.',
      howToUse:
        'Keep the emitter face aimed straight down the track axis. Check its rest frequency f₀ while stationary before starting a moving run.',
      commonMistakes:
        'Tilting the transducer off-axis so signal strength drops, or reading f\' before the cart reaches steady speed.',
      beforeStarting:
        'Confirm the transmitter power starts OFF and the cart wheels sit cleanly inside the track grooves.',
    },
    {
      id: 'du-track',
      partKey: 'trackScale',
      banglaName: 'Graduated Track & Speed Control',
      englishName: 'Graduated Track & Speed Control',
      whatItDoes:
        'A 120 cm level linear rail with a 1.00 m calibrated timing zone (10 cm to 110 cm) and motor drive to produce steady approaching or receding cart velocities.',
      howToUse:
        'Select Approaching or Receding direction, choose a steady speed v_s, and start the cart drive so it crosses the 1.00 m timing zone smoothly.',
      commonMistakes:
        'Running the cart on an unlevelled track or recording readings while the cart is accelerating or hitting an end stop.',
      beforeStarting:
        'Level the track and check that the 1.00 m timing zone is clear of obstructions.',
    },
    {
      id: 'du-receiver',
      partKey: 'receiver',
      banglaName: 'Stationary Ultrasonic Receiver',
      englishName: 'Stationary Ultrasonic Receiver',
      whatItDoes:
        'A fixed 40 kHz ultrasonic transducer mounted at the end of the track that detects incoming compressed or stretched acoustic wavefronts.',
      howToUse:
        'Keep the receiver clamped firmly at the same height as the moving transmitter and connected cleanly to the frequency counter input.',
      commonMistakes:
        'Placing books or hands beside the beam path, which reflects stray waves and destabilizes the received signal.',
      beforeStarting:
        'Verify coaxial alignment between the transmitter face and receiver diaphragm.',
    },
    {
      id: 'du-counter',
      partKey: 'frequencyCounter',
      banglaName: 'Digital Frequency Counter',
      englishName: 'Digital Frequency Counter',
      whatItDoes:
        'Measures the received ultrasonic frequency f\' to 0.1 Hz resolution and displays the Doppler frequency shift Δf = f\' − f₀.',
      howToUse:
        'Verify the stationary rest reading f₀ first, then record the steady shifted frequency f\' during constant-velocity cart travel.',
      commonMistakes:
        'Trying to read a shifting value while power is OFF or before the cart finishes crossing the steady-speed timing zone.',
      beforeStarting:
        'Ensure the counter starts powered OFF, then switch ON and verify a steady f₀ reading at v_s = 0.',
    },
    {
      id: 'du-stopwatch',
      partKey: 'stopwatchTimer',
      banglaName: 'Photogate / Stopwatch Timer',
      englishName: 'Photogate / Stopwatch Timer',
      whatItDoes:
        'Times the cart across the 1.00 m calibrated timing zone so the actual cart speed v_s = d / t is verified accurately.',
      howToUse:
        'Trigger the timer as the cart passes the 10 cm mark and stop it at the 110 cm mark (d = 1.00 m) to confirm v_s = 1.00 / t.',
      commonMistakes:
        'Measuring the full rail length instead of the 1.00 m steady-speed zone between the two timing markers.',
      beforeStarting:
        'Reset the timer to 0.000 s before releasing the cart for a new speed trial.',
    },
  ],
  steps: [
    {
      stepNumber: 1,
      title: 'Level the track and align transducers coaxially',
      instruction:
        'Place the linear track on a steady bench and level it. Mount the ultrasonic transmitter on the cart and clamp the stationary receiver at the right end of the track at the exact same height.',
      highlightPartKey: 'trackScale',
    },
    {
      stepNumber: 2,
      title: 'Switch ON transmitter and verify rest frequency f₀',
      instruction:
        'Turn ON the ultrasonic transmitter and digital frequency counter while the cart stays completely stationary (v_s = 0). Confirm the counter reads the steady source frequency f₀ (40,000 Hz) with zero shift.',
      simulationNote: 'Switch ON power below and verify f\' = f₀ before running the cart.',
      highlightPartKey: 'frequencyCounter',
    },
    {
      stepNumber: 3,
      title: 'Measure approaching Doppler shift at low speed',
      instruction:
        'Set the cart drive to Approaching (moving toward the receiver) at a low steady speed such as 0.40 or 0.80 m/s. Start the cart and observe how wavefronts compress in front of the source while f\' rises above f₀.',
      simulationNote: 'Choose Approaching, set v_s, click Run Cart Measurement, and record the reading.',
      highlightPartKey: 'transmitterCart',
    },
    {
      stepNumber: 4,
      title: 'Verify cart speed with the 1.00 m timing zone',
      instruction:
        'Note the photogate / stopwatch time t taken by the cart to cross the 1.00 m central timing zone and verify v_s = d / t alongside the locked counter frequency f\'.',
      highlightPartKey: 'stopwatchTimer',
    },
    {
      stepNumber: 5,
      title: 'Repeat approaching trials at higher speeds',
      instruction:
        'Increase the cart speed across several distinct values (for example 0.80, 1.20, 1.60, and 2.00 m/s) and record each steady observed frequency f\' without repeating identical speeds.',
      simulationNote: 'Test at least 3 distinct speeds and add each completed run to the observation table.',
      highlightPartKey: 'receiver',
    },
    {
      stepNumber: 6,
      title: 'Reverse direction and measure receding shifts',
      instruction:
        'Switch the drive to Receding (moving away from the receiver) and repeat runs across several speeds. Verify that the wavefronts stretch behind the source and f\' drops below f₀.',
      simulationNote: 'Switch to Receding below, run the cart at multiple speeds, and add them to the table.',
      highlightPartKey: 'transmitterCart',
    },
    {
      stepNumber: 7,
      title: 'Plot f\' vs v_s and linearized 1/f\' vs v_s graphs',
      instruction:
        'Plot observed frequency f\' against cart speed v_s for both approaching and receding motion. Then plot 1/f\' (in µs) against v_s to obtain straight lines meeting at 1/f₀ on the vertical axis.',
      simulationNote: 'Switch between the f\' vs v_s and 1/f\' vs v_s tabs in the Live Graph section below.',
      highlightPartKey: 'frequencyCounter',
    },
    {
      stepNumber: 8,
      title: 'Extract speed of sound v and evaluate error',
      instruction:
        'Calculate the speed of sound v from the 1/f\' versus v_s straight-line slope (v = 1 / (f₀ · |slope|)) and check individual-reading values v = v_s · f\' / |f\' − f₀|. Compare your measured v with the room-temperature reference to compute percentage error.',
      simulationNote: 'Inspect the Step-by-Step Calculation and Result sections below once unlocked.',
      highlightPartKey: 'receiver',
    },
  ],
};

export default dopplerEffectUltrasonicGuide;
