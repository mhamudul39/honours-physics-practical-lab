import type { ExperimentLearningGuide } from './guideShared';

const guideCache = new Map<string, ExperimentLearningGuide>();
const inflight = new Map<string, Promise<ExperimentLearningGuide | undefined>>();

const GUIDE_LOADERS: Record<string, () => Promise<{ default: ExperimentLearningGuide }>> = {
  'katers-pendulum': () => import('./guides/katers-pendulum'),
  'searles-apparatus': () => import('./guides/searles-apparatus'),
  'flywheel': () => import('./guides/flywheel'),
  'meter-bridge': () => import('./guides/meter-bridge'),
  'sonometer': () => import('./guides/sonometer'),
  'lees-disc': () => import('./guides/lees-disc'),
  'compound-pendulum': () => import('./guides/compound-pendulum'),
  'youngs-modulus-bending': () => import('./guides/youngs-modulus-bending'),
  'surface-tension-water-capillary': () => import('./guides/surface-tension-water-capillary'),
  'surface-tension-mercury-quincke': () => import('./guides/surface-tension-mercury-quincke'),
  'coefficient-of-viscosity-capillary': () => import('./guides/coefficient-of-viscosity-capillary'),
  'thermal-conductivity-copper-searle': () => import('./guides/thermal-conductivity-copper-searle'),
  'platinum-resistance-thermometer': () => import('./guides/platinum-resistance-thermometer'),
  'thermo-emf-thermocouple': () => import('./guides/thermo-emf-thermocouple'),
  'calibration-thermocouple-neutral-temp': () => import('./guides/calibration-thermocouple-neutral-temp'),
  'coefficient-of-linear-expansion': () => import('./guides/coefficient-of-linear-expansion'),
  'specific-heat-calorimeter': () => import('./guides/specific-heat-calorimeter'),
  'ohms-law': () => import('./guides/ohms-law'),
  'kirchhoffs-laws': () => import('./guides/kirchhoffs-laws'),
  'specific-resistance-wire': () => import('./guides/specific-resistance-wire'),
  'post-office-box': () => import('./guides/post-office-box'),
  'millikans-oil-drop': () => import('./guides/millikans-oil-drop'),
  'electronics-instrumentation': () => import('./guides/electronics-instrumentation'),
  'iv-si-diode': () => import('./guides/iv-si-diode'),
  'iv-zener-diode': () => import('./guides/iv-zener-diode'),
  'half-wave-rectifier': () => import('./guides/half-wave-rectifier'),
  'full-wave-rectifier': () => import('./guides/full-wave-rectifier'),
  'transistor-characteristics': () => import('./guides/transistor-characteristics'),
  'transistor-amplifier': () => import('./guides/transistor-amplifier'),
  'spectrometer-setup': () => import('./guides/spectrometer-setup'),
  'refractive-index-prism': () => import('./guides/refractive-index-prism'),
  'dispersive-power-prism': () => import('./guides/dispersive-power-prism'),
  'wavelength-biprism': () => import('./guides/wavelength-biprism'),
  'newtons-rings-radius': () => import('./guides/newtons-rings-radius'),
  'newtons-rings-wavelength': () => import('./guides/newtons-rings-wavelength'),
  'specific-rotation-polarimeter': () => import('./guides/specific-rotation-polarimeter'),
  'spring-constant-effective-mass': () => import('./guides/spring-constant-effective-mass'),
  'meldes-experiment': () => import('./guides/meldes-experiment'),
  'standing-waves-harmonics': () => import('./guides/standing-waves-harmonics'),
  'lissajous-figure': () => import('./guides/lissajous-figure'),
  'doppler-effect-ultrasonic': () => import('./guides/doppler-effect-ultrasonic'),
  'youngs-double-slit': () => import('./guides/youngs-double-slit'),
  'resolving-power-grating': () => import('./guides/resolving-power-grating'),
  'single-slit-diffraction': () => import('./guides/single-slit-diffraction'),
  'michelson-interferometer': () => import('./guides/michelson-interferometer'),
  'transistor-ce-hybrid-params': () => import('./guides/transistor-ce-hybrid-params'),
  'af-amplifier': () => import('./guides/af-amplifier'),
  'phase-shift-oscillator': () => import('./guides/phase-shift-oscillator'),
  'hartley-colpitts-oscillator': () => import('./guides/hartley-colpitts-oscillator'),
  'transistor-radio-receiver': () => import('./guides/transistor-radio-receiver'),
  'transistor-radio-transmitter': () => import('./guides/transistor-radio-transmitter'),
  'fet-mosfet-characteristics': () => import('./guides/fet-mosfet-characteristics'),
  'ujt-characteristics': () => import('./guides/ujt-characteristics'),
  'gm-counter-plateau': () => import('./guides/gm-counter-plateau'),
  'inverse-square-law-gamma': () => import('./guides/inverse-square-law-gamma'),
  'gamma-absorption-coefficient': () => import('./guides/gamma-absorption-coefficient'),
  'photoelectric-effect': () => import('./guides/photoelectric-effect'),
  'band-gap-semiconductor': () => import('./guides/band-gap-semiconductor'),
  'hall-effect': () => import('./guides/hall-effect'),
  'franck-hertz-experiment': () => import('./guides/franck-hertz-experiment'),
  'e-by-m-electron': () => import('./guides/e-by-m-electron'),
  'stefan-boltzmann-law': () => import('./guides/stefan-boltzmann-law'),
  'counter-and-shift-register': () => import('./guides/counter-and-shift-register'),
  'multiplexer-and-demultiplexer': () => import('./guides/multiplexer-and-demultiplexer'),
  'adc-and-dac': () => import('./guides/adc-and-dac'),
  'op-amp-inverting-non-inverting': () => import('./guides/op-amp-inverting-non-inverting'),
  'op-amp-integrator-differentiator': () => import('./guides/op-amp-integrator-differentiator'),
  'numerical-differentiation-interpolation': () => import('./guides/numerical-differentiation-interpolation'),
  'gauss-elimination-linear-equations': () => import('./guides/gauss-elimination-linear-equations'),
  'ode-runge-kutta': () => import('./guides/ode-runge-kutta'),
  'curve-fitting-least-squares': () => import('./guides/curve-fitting-least-squares'),
  'x-ray-diffraction-bragg-law': () => import('./guides/x-ray-diffraction-bragg-law'),
  'four-probe-resistivity': () => import('./guides/four-probe-resistivity'),
  'bh-curve-hysteresis': () => import('./guides/bh-curve-hysteresis'),
  'dielectric-constant-capacitor': () => import('./guides/dielectric-constant-capacitor'),
  'solar-cell-characteristics': () => import('./guides/solar-cell-characteristics'),
  'thermistor-temperature-coefficient': () => import('./guides/thermistor-temperature-coefficient'),
  'beer-lambert-law-spectrophotometer': () => import('./guides/beer-lambert-law-spectrophotometer'),
  'atomic-spectra-hydrogen-balmer': () => import('./guides/atomic-spectra-hydrogen-balmer'),
  'crystal-structure-cubic-lattice': () => import('./guides/crystal-structure-cubic-lattice'),
  'laser-wavelength-diffraction-grating': () => import('./guides/laser-wavelength-diffraction-grating'),
  'ultrasonic-velocity-liquid': () => import('./guides/ultrasonic-velocity-liquid'),
  'magnetic-field-solenoid-hall-probe': () => import('./guides/magnetic-field-solenoid-hall-probe'),
  'gm-efficiency-beta': () => import('./guides/gm-efficiency-beta'),
  'beta-max-energy-foil': () => import('./guides/beta-max-energy-foil'),
  'programming-environment': () => import('./guides/programming-environment'),
  'io-library-functions': () => import('./guides/io-library-functions'),
  'selection-logic-functions': () => import('./guides/selection-logic-functions'),
  'loops-array-string-pointer': () => import('./guides/loops-array-string-pointer'),
  'c-structure': () => import('./guides/c-structure'),
  'text-file-handling': () => import('./guides/text-file-handling'),
  'rc-wave-shaping-op-amp': () => import('./guides/rc-wave-shaping-op-amp'),
  'pulse-generators-astable-monostable': () =>
    import('./guides/pulse-generators-astable-monostable'),
  'boolean-minimization-kmap': () => import('./guides/boolean-minimization-kmap'),
  'combinational-logic-circuits': () => import('./guides/combinational-logic-circuits'),
  'ic-555-timer': () => import('./guides/ic-555-timer'),
  'digital-logic-families': () => import('./guides/digital-logic-families'),
  'matlab-equations-graphs': () => import('./guides/matlab-equations-graphs'),
  'heat-and-wave-equation': () => import('./guides/heat-and-wave-equation'),
  'sequential-logic-flip-flops': () => import('./guides/sequential-logic-flip-flops'),
  'digital-counters': () => import('./guides/digital-counters'),
  'shift-registers': () => import('./guides/shift-registers'),
  'four-probe-germanium': () => import('./guides/four-probe-germanium'),
  'ferromagnetic-curie-temp': () => import('./guides/ferromagnetic-curie-temp'),
  'magnetoresistance': () => import('./guides/magnetoresistance'),
  'dielectric-constant-ferroelectric': () => import('./guides/dielectric-constant-ferroelectric'),
  'xrd-indexing-cubic-crystal': () => import('./guides/xrd-indexing-cubic-crystal'),
  'particle-size-scherrer': () => import('./guides/particle-size-scherrer'),
  'raman-spectra-force-constant': () => import('./guides/raman-spectra-force-constant'),
  'band-gap-tauc-plot': () => import('./guides/band-gap-tauc-plot'),
  'strain-williamson-hall': () => import('./guides/strain-williamson-hall'),
  'heat-flow-phase-transitions': () => import('./guides/heat-flow-phase-transitions'),
  'ftir-force-constant': () => import('./guides/ftir-force-constant'),
  'thin-film-thickness-uv-vis': () => import('./guides/thin-film-thickness-uv-vis'),
};

export function getCachedLearningGuide(experimentId: string): ExperimentLearningGuide | undefined {
  return guideCache.get(experimentId);
}

export function loadLearningGuide(experimentId: string): Promise<ExperimentLearningGuide | undefined> {
  const cached = guideCache.get(experimentId);
  if (cached) return Promise.resolve(cached);
  const existing = inflight.get(experimentId);
  if (existing) return existing;
  const loader = GUIDE_LOADERS[experimentId];
  if (!loader) return Promise.resolve(undefined);
  const promise = loader()
    .then((mod) => {
      guideCache.set(experimentId, mod.default);
      inflight.delete(experimentId);
      return mod.default;
    })
    .catch((err) => {
      inflight.delete(experimentId);
      console.error(`Failed to load learning guide for ${experimentId}:`, err);
      return undefined;
    });
  inflight.set(experimentId, promise);
  return promise;
}

export function preloadLearningGuide(experimentId: string): void {
  if (!guideCache.has(experimentId) && !inflight.has(experimentId) && GUIDE_LOADERS[experimentId]) {
    void loadLearningGuide(experimentId);
  }
}
