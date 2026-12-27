import type { ExperimentLearningGuide } from '../guideShared';

const guide: ExperimentLearningGuide = {
  instruments: [
    {
      id: 'fet-dut',
      partKey: 'fetDevice',
      banglaName: 'N-Channel JFET / Enhancement MOSFET Module',
      englishName: 'N-Channel JFET / Enhancement MOSFET Module',
      whatItDoes:
        'Three-terminal unipolar voltage-controlled transistor (Gate G, Drain D, Source S) whose channel conductivity is controlled by the gate-source electric field V_GS.',
      howToUse:
        'Select either the N-channel JFET (negative V_GS depletion control) or Enhancement MOSFET (positive V_GS inversion control) while DC supplies are OFF.',
      commonMistakes:
        'Switching between JFET and MOSFET after recording rows mixes incompatible characteristic families; handle MOSFET gates carefully against ESD.',
      beforeStarting:
        'Verify the schematic symbol matches your selected transistor and confirm the required V_GS polarity range.',
    },
    {
      id: 'fet-vgg',
      partKey: 'gateSupply',
      banglaName: 'Variable Gate Supply (V_GG) & V_GS Voltmeter',
      englishName: 'Variable Gate Supply (V_GG) & V_GS Voltmeter',
      whatItDoes:
        'Provides adjustable gate-source bias V_GS and measures it directly across the Gate and Source terminals.',
      howToUse:
        'Hold V_GS fixed while sweeping V_DS in Drain mode, or step V_GS across active values while holding V_DS fixed in Transfer mode.',
      commonMistakes:
        'Forward-biasing an N-channel JFET gate with positive voltage, or testing an enhancement MOSFET below its threshold V_th where I_D stays zero.',
      beforeStarting:
        'Confirm V_GG polarity matches the selected device (negative for JFET, positive for enhancement MOSFET).',
    },
    {
      id: 'fet-vdd',
      partKey: 'drainSupply',
      banglaName: 'Variable Drain Supply (V_DD) & V_DS Voltmeter',
      englishName: 'Variable Drain Supply (V_DD) & V_DS Voltmeter',
      whatItDoes:
        'Applies variable drain-source voltage V_DS (0–15 V) to drive drain current through the channel and measures V_DS directly across Drain and Source.',
      howToUse:
        'Sweep V_DS from low ohmic values into the flat saturation region (6–12 V) for Drain curves, and hold V_DS fixed in saturation (e.g. 8 V) for Transfer curves.',
      commonMistakes:
        'Measuring r_d or the transfer curve at too low a V_DS (inside the ohmic region instead of saturation).',
      beforeStarting:
        'Ensure the drain supply starts OFF and stays within safe power dissipation limits.',
    },
    {
      id: 'fet-ammeter',
      partKey: 'drainAmmeter',
      banglaName: 'Drain Milliammeter (I_D)',
      englishName: 'Drain Milliammeter (I_D)',
      whatItDoes:
        'Measures the drain current I_D (mA) flowing into the drain terminal in series with V_DD.',
      howToUse:
        'Read the steady milliammeter value after adjusting V_GS or V_DS and confirm the operating region indicator (Ohmic, Saturation, or Cut-off).',
      commonMistakes:
        'Recording duplicate bias points or reading I_D while the DC supplies are still switched OFF.',
      beforeStarting:
        'Confirm the milliammeter reads 0.00 mA with DC supplies OFF.',
    },
    {
      id: 'fet-mode',
      partKey: 'sweepMode',
      banglaName: 'Drain & Transfer Sweep Controller',
      englishName: 'Drain & Transfer Sweep Controller',
      whatItDoes:
        'Separates Drain Characteristic sweeps (I_D vs V_DS at constant V_GS) from Transfer Characteristic sweeps (I_D vs V_GS at constant V_DS).',
      howToUse:
        'Record at least 3 saturation Drain points at one fixed V_GS, then switch to Transfer mode and record at least 3 active points at one fixed saturation V_DS.',
      commonMistakes:
        'Forgetting to switch from Drain mode to Transfer mode before sweeping V_GS, which plots transfer points on the wrong tab.',
      beforeStarting:
        'Plan one constant V_GS for your Drain sweep and one constant saturation V_DS (such as 8.0 V) for your Transfer sweep.',
    },
  ],
  steps: [
    {
      stepNumber: 1,
      title: 'Inspect the FET / MOSFET circuit with DC supplies OFF',
      instruction:
        'Confirm both V_GG and V_DD supplies are OFF and check the Gate, Drain, and Source connections along with V_GS, V_DS voltmeters and the drain milliammeter I_D.',
      highlightPartKey: 'fetDevice',
    },
    {
      stepNumber: 2,
      title: 'Select the transistor module (N-Channel JFET or MOSFET)',
      instruction:
        'Choose either the N-channel JFET or Enhancement MOSFET module and note its valid gate voltage polarity before energizing the bench.',
      highlightPartKey: 'fetDevice',
    },
    {
      stepNumber: 3,
      title: 'Switch ON V_GG and V_DD DC bias supplies',
      instruction:
        'Energize both DC bias supplies and verify the live operating region updates from Power OFF to Ohmic, Saturation, or Cut-off.',
      highlightPartKey: 'drainSupply',
    },
    {
      stepNumber: 4,
      title: 'Select Drain Mode and fix an active gate voltage V_GS',
      instruction:
        'Set Sweep Mode to Drain and choose a conducting V_GS (e.g. −1.0 V for JFET or +3.5 V for MOSFET) so channel current flows clearly.',
      highlightPartKey: 'gateSupply',
    },
    {
      stepNumber: 5,
      title: 'Sweep V_DS from ohmic into saturation and record readings',
      instruction:
        'Step V_DS through low ohmic voltages (e.g. 2.0 V) and at least 3 distinct saturation voltages (e.g. 6.0, 8.0, 10.0, 12.0 V) at that fixed V_GS, logging I_D at each step.',
      highlightPartKey: 'drainAmmeter',
    },
    {
      stepNumber: 6,
      title: 'Switch to Transfer Mode and fix V_DS in saturation',
      instruction:
        'Set Sweep Mode to Transfer and hold V_DS fixed well inside saturation (such as 8.0 V) so drain current follows the square-law gate transfer curve.',
      highlightPartKey: 'sweepMode',
    },
    {
      stepNumber: 7,
      title: 'Sweep V_GS across at least 3 active conducting bias levels',
      instruction:
        'Vary V_GS across at least 3–4 active values (e.g. 0, −1, −2, −3 V for JFET or 2.5, 3.0, 3.5, 4.0 V for MOSFET) and record I_D at each setting.',
      highlightPartKey: 'gateSupply',
    },
    {
      stepNumber: 8,
      title: 'Inspect graphs, compute g_m, r_d, V_P / V_th, and switch OFF',
      instruction:
        'Examine both Drain Family and Transfer Curve tabs, verify dynamic drain resistance r_d = ΔV_DS / ΔI_D, transconductance g_m = ΔI_D / ΔV_GS, and V_P or V_th from √I_D vs V_GS, then switch OFF DC supplies.',
      highlightPartKey: 'drainAmmeter',
    },
  ],
};

export default guide;
