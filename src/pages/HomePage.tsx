import React, { useMemo, useState } from 'react';
import { ArrowRight, Search, X } from 'lucide-react';
import { HOME_TEXTS } from '../data/sharedTexts';
import {
  COURSES,
  EXPERIMENTS_REGISTRY,
  ExperimentRegistryEntry,
  buildCourseSections,
  getReadyExperiments,
} from '../data/experimentsRegistry';
import { selectDailyFeaturedExperiment } from '../utils/dailyLab';
import { SiteFooter } from '../components/SiteFooter';
import { SiteHeader } from '../components/SiteHeader';

interface HomePageProps {
  onSelectExperiment: (id: string) => void;
}

const MiniDiagram: React.FC<{ id: string }> = ({ id }) => {
  switch (id) {
    case 'measuring-instruments':
      return (
        <svg viewBox="0 0 180 76" className="w-full h-[76px]" aria-hidden="true">
          <rect x="18" y="20" width="144" height="16" rx="2" fill="#94a3b8" />
          <path d="M 18 36 L 34 36 L 34 62 L 24 62 L 18 52 Z" fill="#cbd5e1" />
          <path d="M 68 36 L 84 36 L 84 62 L 74 62 L 68 52 Z" fill="#cbd5e1" />
          <rect x="66" y="34" width="44" height="14" rx="2" fill="#e2e8f0" stroke="#334155" strokeWidth="1" />
          <line x1="34" y1="48" x2="68" y2="48" stroke="#fbbf24" strokeWidth="3" strokeLinecap="round" />
          <line x1="80" y1="20" x2="80" y2="46" stroke="#ef4444" strokeWidth="1.5" strokeDasharray="2 2" />
        </svg>
      );
    case 'compound-pendulum':
      return (
        <svg viewBox="0 0 180 76" className="w-full h-[76px]" aria-hidden="true">
          <rect x="64" y="10" width="52" height="6" rx="2" fill="#475569" />
          <g transform="rotate(7 90 16)">
            <rect x="85" y="12" width="10" height="56" rx="3" fill="#cbd5e1" stroke="#64748b" strokeWidth="1" />
            <circle cx="90" cy="18" r="2" fill="#0f172a" />
            <circle cx="90" cy="27" r="2" fill="#0f172a" />
            <circle cx="90" cy="40" r="2.6" fill="#10b981" />
            <circle cx="90" cy="53" r="2" fill="#0f172a" />
            <circle cx="90" cy="62" r="2" fill="#0f172a" />
          </g>
          <polygon points="86,18 94,18 90,12" fill="#f59e0b" />
          <path d="M 66 68 Q 90 74 114 68" fill="none" stroke="#64748b" strokeWidth="1.2" strokeDasharray="3 3" />
        </svg>
      );
    case 'katers-pendulum':
      return (
        <svg viewBox="0 0 180 76" className="w-full h-[76px]" aria-hidden="true">
          <rect x="66" y="6" width="48" height="6" rx="2" fill="#475569" />
          <g transform="rotate(8 90 12)">
            <rect x="85" y="10" width="10" height="58" rx="3" fill="#b45309" stroke="#f59e0b" strokeWidth="1" />
            <polygon points="81,14 90,10 90,18" fill="#cbd5e1" />
            <polygon points="81,58 90,54 90,62" fill="#cbd5e1" />
            <rect x="78" y="34" width="24" height="10" rx="2" fill="#38bdf8" stroke="#0284c7" strokeWidth="1" />
            <circle cx="90" cy="60" r="7" fill="#334155" stroke="#eab308" strokeWidth="1.5" />
          </g>
          <path d="M 62 66 Q 90 74 118 66" fill="none" stroke="#64748b" strokeWidth="1.2" strokeDasharray="3 3" />
        </svg>
      );
    case 'searles-apparatus':
      return (
        <svg viewBox="0 0 180 76" className="w-full h-[76px]" aria-hidden="true">
          <rect x="40" y="6" width="100" height="6" rx="2" fill="#475569" />
          <line x1="68" y1="12" x2="68" y2="50" stroke="#94a3b8" strokeWidth="1.8" />
          <line x1="112" y1="12" x2="112" y2="54" stroke="#f59e0b" strokeWidth="1.8" />
          <rect x="58" y="44" width="20" height="12" rx="2" fill="#1e293b" stroke="#64748b" strokeWidth="1.2" />
          <rect x="102" y="48" width="20" height="12" rx="2" fill="#1e293b" stroke="#f59e0b" strokeWidth="1.2" />
          <line x1="78" y1="50" x2="102" y2="52" stroke="#10b981" strokeWidth="2" />
          <rect x="105" y="60" width="14" height="10" rx="1.5" fill="#d97706" />
        </svg>
      );
    case 'meter-bridge':
      return (
        <svg viewBox="0 0 180 76" className="w-full h-[76px]" aria-hidden="true">
          <rect x="16" y="44" width="148" height="22" rx="3" fill="#6f4423" stroke="#92400e" strokeWidth="1" />
          <rect x="24" y="47" width="32" height="5" fill="#eab308" />
          <rect x="74" y="47" width="32" height="5" fill="#eab308" />
          <rect x="124" y="47" width="32" height="5" fill="#eab308" />
          <line x1="24" y1="59" x2="156" y2="59" stroke="#e2e8f0" strokeWidth="1.8" />
          <circle cx="90" cy="22" r="14" fill="#e2e8f0" stroke="#ca8a04" strokeWidth="2" />
          <line x1="90" y1="22" x2="90" y2="12" stroke="#dc2626" strokeWidth="1.8" />
          <polygon points="104,59 101,49 107,49" fill="#fbbf24" />
        </svg>
      );
    case 'sonometer':
      return (
        <svg viewBox="0 0 180 76" className="w-full h-[76px]" aria-hidden="true">
          <rect x="16" y="42" width="126" height="22" rx="3" fill="#6f4423" stroke="#92400e" strokeWidth="1" />
          <polygon points="44,42 50,32 56,42" fill="#e2e8f0" />
          <polygon points="106,42 112,32 118,42" fill="#e2e8f0" />
          <path d="M 50 32 Q 81 18 112 32" fill="none" stroke="#f59e0b" strokeWidth="1.8" />
          <path d="M 50 32 Q 81 42 112 32" fill="none" stroke="#38bdf8" strokeWidth="1.2" strokeDasharray="3 2" />
          <line x1="112" y1="32" x2="150" y2="32" stroke="#cbd5e1" strokeWidth="1.5" />
          <circle cx="152" cy="37" r="6" fill="#475569" stroke="#94a3b8" strokeWidth="1.2" />
          <line x1="158" y1="37" x2="158" y2="54" stroke="#cbd5e1" strokeWidth="1.5" />
          <rect x="150" y="54" width="16" height="12" rx="2" fill="#d97706" />
        </svg>
      );
    case 'lees-disc':
      return (
        <svg viewBox="0 0 180 76" className="w-full h-[76px]" aria-hidden="true">
          <rect x="54" y="14" width="72" height="20" rx="3" fill="#334155" stroke="#94a3b8" strokeWidth="1.2" />
          <rect x="56" y="34" width="68" height="6" rx="1" fill="#d97706" />
          <rect x="54" y="40" width="72" height="12" rx="2" fill="#64748b" stroke="#cbd5e1" strokeWidth="1" />
          <line x1="126" y1="24" x2="146" y2="24" stroke="#ef4444" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="126" y1="46" x2="146" y2="46" stroke="#38bdf8" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M 90 66 Q 82 58 90 54 Q 98 58 90 66 Z" fill="#f59e0b" />
          <rect x="82" y="66" width="16" height="6" rx="1" fill="#475569" />
        </svg>
      );
    case 'flywheel':
      return (
        <svg viewBox="0 0 180 76" className="w-full h-[76px]" aria-hidden="true">
          <circle cx="78" cy="36" r="24" fill="#1e293b" stroke="#94a3b8" strokeWidth="5" />
          <line x1="78" y1="12" x2="78" y2="60" stroke="#64748b" strokeWidth="2.5" />
          <line x1="54" y1="36" x2="102" y2="36" stroke="#64748b" strokeWidth="2.5" />
          <circle cx="78" cy="36" r="7" fill="#d97706" stroke="#fef3c7" strokeWidth="1" />
          <circle cx="78" cy="12" r="3" fill="#f8fafc" />
          <line x1="85" y1="36" x2="112" y2="36" stroke="#fbbf24" strokeWidth="1.5" strokeDasharray="3 2" />
          <line x1="112" y1="36" x2="112" y2="54" stroke="#fbbf24" strokeWidth="1.5" />
          <rect x="104" y="54" width="16" height="12" rx="2" fill="#d97706" />
        </svg>
      );
    case 'youngs-modulus-bending':
      return (
        <svg viewBox="0 0 180 76" className="w-full h-[76px]" aria-hidden="true">
          {/* Two triangular knife-edge supports */}
          <polygon points="28,44 36,30 44,44" fill="#94a3b8" stroke="#cbd5e1" strokeWidth="1" />
          <polygon points="136,44 144,30 152,44" fill="#94a3b8" stroke="#cbd5e1" strokeWidth="1" />
          <rect x="20" y="44" width="32" height="5" rx="1.5" fill="#334155" />
          <rect x="128" y="44" width="32" height="5" rx="1.5" fill="#334155" />
          {/* Dashed unbent reference line */}
          <line x1="26" y1="27" x2="154" y2="27" stroke="#475569" strokeWidth="1" strokeDasharray="3 3" />
          {/* Bent rectangular beam */}
          <path d="M 24 27 Q 90 42 156 27" fill="none" stroke="#cbd5e1" strokeWidth="5.5" strokeLinecap="round" />
          <path d="M 24 27 Q 90 42 156 27" fill="none" stroke="#38bdf8" strokeWidth="1.4" strokeLinecap="round" />
          {/* Central hanger + slotted weights */}
          <line x1="90" y1="36" x2="90" y2="52" stroke="#e2e8f0" strokeWidth="1.6" />
          <rect x="80" y="52" width="20" height="6" rx="1.5" fill="#d97706" stroke="#fde68a" strokeWidth="0.7" />
          <rect x="80" y="59" width="20" height="6" rx="1.5" fill="#b45309" stroke="#fde68a" strokeWidth="0.7" />
          {/* Depression indicator arrow */}
          <line x1="90" y1="12" x2="90" y2="29" stroke="#fbbf24" strokeWidth="1.5" strokeDasharray="2 2" />
          <circle cx="90" cy="14" r="3.5" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.4" />
        </svg>
      );
    case 'surface-tension-water-capillary':
      return (
        <svg viewBox="0 0 180 76" className="w-full h-[76px]" aria-hidden="true">
          {/* Beaker + water body */}
          <rect x="52" y="42" width="76" height="26" rx="2" fill="#0c4a6e" fillOpacity="0.6" />
          <path d="M 52 34 L 52 68 L 128 68 L 128 34" fill="none" stroke="#94a3b8" strokeWidth="2" />
          <line x1="52" y1="42" x2="128" y2="42" stroke="#38bdf8" strokeWidth="1.5" />
          {/* Vertical capillary tube rising above water */}
          <rect x="85" y="8" width="10" height="52" fill="#0f172a" stroke="#cbd5e1" strokeWidth="1.3" />
          {/* Raised water column + concave meniscus */}
          <path d="M 86.2 20 Q 90 24.5 93.8 20 L 93.8 60 L 86.2 60 Z" fill="#38bdf8" fillOpacity="0.8" />
          <path d="M 86.2 20 Q 90 24.5 93.8 20" fill="none" stroke="#e0f2fe" strokeWidth="1.3" />
          {/* Bent pointer pin touching free surface */}
          <polyline points="68,14 68,42" fill="none" stroke="#fbbf24" strokeWidth="1.5" />
          <polygon points="66,39 70,39 68,43" fill="#fbbf24" />
          {/* Height h bracket */}
          <line x1="106" y1="22" x2="106" y2="42" stroke="#fbbf24" strokeWidth="1.4" />
          <line x1="102" y1="22" x2="110" y2="22" stroke="#fbbf24" strokeWidth="1.2" />
          <line x1="102" y1="42" x2="110" y2="42" stroke="#fbbf24" strokeWidth="1.2" />
        </svg>
      );
    case 'surface-tension-mercury-quincke':
      return (
        <svg viewBox="0 0 180 76" className="w-full h-[76px]" aria-hidden="true">
          {/* Horizontal glass plate */}
          <rect x="20" y="54" width="140" height="8" rx="1.5" fill="#1e293b" stroke="#38bdf8" strokeWidth="1.2" />
          {/* Flat-topped large mercury drop with obtuse 140 deg contact angle */}
          <path
            d="M 52 54 C 42 54 40 44 43 37 C 46 31 54 28 66 28 L 114 28 C 126 28 134 31 137 37 C 140 44 138 54 128 54 Z"
            fill="#94a3b8"
            stroke="#e2e8f0"
            strokeWidth="1.5"
          />
          {/* Specular highlight on flat mercury top */}
          <line x1="64" y1="31.5" x2="116" y2="31.5" stroke="#f8fafc" strokeWidth="1.8" strokeLinecap="round" strokeOpacity="0.85" />
          {/* Height h dimension bracket */}
          <line x1="149" y1="28" x2="149" y2="54" stroke="#fbbf24" strokeWidth="1.5" />
          <line x1="145" y1="28" x2="153" y2="28" stroke="#fbbf24" strokeWidth="1.2" />
          <line x1="145" y1="54" x2="153" y2="54" stroke="#fbbf24" strokeWidth="1.2" />
          {/* Microscope sighting line */}
          <line x1="116" y1="28" x2="144" y2="28" stroke="#38bdf8" strokeWidth="1.2" strokeDasharray="3 2" />
        </svg>
      );
    case 'coefficient-of-viscosity-capillary':
      return (
        <svg viewBox="0 0 180 76" className="w-full h-[76px]" aria-hidden="true">
          {/* Constant-head water tank */}
          <rect x="20" y="16" width="34" height="36" rx="2" fill="#0c4a6e" fillOpacity="0.65" stroke="#94a3b8" strokeWidth="1.6" />
          <line x1="20" y1="24" x2="54" y2="24" stroke="#38bdf8" strokeWidth="1.6" />
          {/* Overflow pipe on left */}
          <path d="M 20 24 L 12 24 L 12 36" fill="none" stroke="#64748b" strokeWidth="1.5" />
          {/* Horizontal capillary tube */}
          <rect x="54" y="42" width="68" height="6" rx="1" fill="#0f172a" stroke="#cbd5e1" strokeWidth="1.3" />
          <line x1="55" y1="45" x2="122" y2="45" stroke="#38bdf8" strokeWidth="2" />
          {/* Flowing water stream into measuring cylinder */}
          <path d="M 122 45 Q 134 46 135 60" fill="none" stroke="#38bdf8" strokeWidth="1.8" strokeDasharray="3 2" />
          {/* Graduated measuring cylinder */}
          <rect x="123" y="48" width="24" height="22" rx="1.5" fill="#0f172a" stroke="#94a3b8" strokeWidth="1.4" />
          <rect x="124.5" y="58" width="21" height="10.5" fill="#38bdf8" fillOpacity="0.65" />
          <line x1="126" y1="54" x2="132" y2="54" stroke="#64748b" strokeWidth="1" />
          <line x1="126" y1="60" x2="132" y2="60" stroke="#e0f2fe" strokeWidth="1" />
          {/* Head height h bracket */}
          <line x1="66" y1="24" x2="66" y2="45" stroke="#fbbf24" strokeWidth="1.5" />
          <line x1="62" y1="24" x2="70" y2="24" stroke="#fbbf24" strokeWidth="1.2" />
          <line x1="62" y1="45" x2="70" y2="45" stroke="#fbbf24" strokeWidth="1.2" />
        </svg>
      );
    case 'thermal-conductivity-copper-searle':
      return (
        <svg viewBox="0 0 180 76" className="w-full h-[76px]" aria-hidden="true">
          {/* Insulating wooden lagging box */}
          <rect x="44" y="18" width="84" height="36" rx="3" fill="#1e293b" stroke="#64748b" strokeWidth="1.3" strokeDasharray="4 2" />
          {/* Steam chamber on left */}
          <rect x="16" y="18" width="28" height="36" rx="2.5" fill="#7f1d1d" fillOpacity="0.65" stroke="#f87171" strokeWidth="1.4" />
          {/* Steam wisps */}
          <path d="M 24 14 Q 26 9 24 6 M 34 14 Q 36 9 34 6" fill="none" stroke="#fca5a5" strokeWidth="1.3" strokeLinecap="round" />
          {/* Cylindrical copper bar */}
          <rect x="38" y="30" width="100" height="12" rx="2" fill="#d97706" stroke="#fde68a" strokeWidth="1.1" />
          {/* Two vertical bar thermometers T1 & T2 */}
          <line x1="66" y1="8" x2="66" y2="35" stroke="#e2e8f0" strokeWidth="2.2" />
          <line x1="66" y1="16" x2="66" y2="35" stroke="#ef4444" strokeWidth="1.2" />
          <line x1="106" y1="8" x2="106" y2="35" stroke="#e2e8f0" strokeWidth="2.2" />
          <line x1="106" y1="22" x2="106" y2="35" stroke="#f59e0b" strokeWidth="1.2" />
          {/* Cooling water spiral coil on right */}
          <path d="M 134 26 Q 140 26 140 31 Q 140 36 134 36 Q 140 36 140 41 Q 140 46 134 46" fill="none" stroke="#38bdf8" strokeWidth="2.2" />
          <line x1="140" y1="45" x2="152" y2="54" stroke="#38bdf8" strokeWidth="1.6" strokeDasharray="3 2" />
          {/* Collection beaker */}
          <rect x="142" y="54" width="22" height="16" rx="1.5" fill="#0f172a" stroke="#94a3b8" strokeWidth="1.3" />
          <rect x="143.5" y="61" width="19" height="7.5" fill="#38bdf8" fillOpacity="0.65" />
        </svg>
      );
    case 'platinum-resistance-thermometer':
      return (
        <svg viewBox="0 0 180 76" className="w-full h-[76px]" aria-hidden="true">
          {/* Callendar-Griffiths bridge wire & jockey */}
          <line x1="16" y1="60" x2="112" y2="60" stroke="#e2e8f0" strokeWidth="2" />
          <polygon points="64,60 60,51 68,51" fill="#fbbf24" />
          {/* Ratio arms P & Q + Resistance box */}
          <rect x="20" y="18" width="26" height="14" rx="2" fill="#1e293b" stroke="#64748b" strokeWidth="1.3" />
          <circle cx="64" cy="25" r="11" fill="#0f172a" stroke="#10b981" strokeWidth="1.8" />
          <line x1="64" y1="25" x2="64" y2="17" stroke="#34d399" strokeWidth="1.8" strokeLinecap="round" />
          <line x1="64" y1="36" x2="64" y2="51" stroke="#34d399" strokeWidth="1.2" strokeDasharray="2 2" />
          {/* Connecting leads to platinum tube */}
          <path d="M 46 25 L 53 25 M 75 25 L 132 25" fill="none" stroke="#94a3b8" strokeWidth="1.3" />
          {/* Constant-temperature bath + Platinum Resistance Thermometer tube */}
          <rect x="118" y="34" width="44" height="34" rx="3" fill="#0c4a6e" fillOpacity="0.65" stroke="#38bdf8" strokeWidth="1.4" />
          <rect x="134" y="14" width="12" height="46" rx="5" fill="#0f172a" stroke="#cbd5e1" strokeWidth="1.3" />
          <path d="M 137 42 Q 143 44 137 47 Q 143 50 137 53" fill="none" stroke="#fbbf24" strokeWidth="1.6" />
        </svg>
      );
    case 'thermo-emf-thermocouple':
      return (
        <svg viewBox="0 0 180 76" className="w-full h-[76px]" aria-hidden="true">
          {/* Cold junction ice bath (left) */}
          <rect x="16" y="32" width="38" height="34" rx="3" fill="#0c4a6e" fillOpacity="0.7" stroke="#38bdf8" strokeWidth="1.4" />
          <rect x="21" y="42" width="10" height="8" rx="1.5" fill="#bae6fd" fillOpacity="0.4" stroke="#7dd3fc" strokeWidth="0.9" />
          <rect x="38" y="48" width="10" height="8" rx="1.5" fill="#bae6fd" fillOpacity="0.4" stroke="#7dd3fc" strokeWidth="0.9" />
          {/* Hot junction heated bath (right) */}
          <rect x="126" y="32" width="38" height="34" rx="3" fill="#7c2d12" fillOpacity="0.72" stroke="#f97316" strokeWidth="1.4" />
          <line x1="130" y1="69" x2="160" y2="69" stroke="#ef4444" strokeWidth="2.4" strokeLinecap="round" />
          {/* Constantan alloy bridge wire connecting junctions */}
          <path d="M 35 50 L 35 20 L 145 20 L 145 50" fill="none" stroke="#94a3b8" strokeWidth="2" strokeDasharray="4 2" />
          {/* Copper leads via centre millivoltmeter */}
          <path d="M 35 50 L 35 11 L 78 11 M 102 11 L 145 11 L 145 50" fill="none" stroke="#f59e0b" strokeWidth="2" />
          {/* Junction beads */}
          <circle cx="35" cy="50" r="3.4" fill="#38bdf8" stroke="#0f172a" strokeWidth="1" />
          <circle cx="145" cy="50" r="3.4" fill="#fb923c" stroke="#0f172a" strokeWidth="1" />
          {/* Centre Millivoltmeter dial */}
          <circle cx="90" cy="36" r="13" fill="#0f172a" stroke="#fbbf24" strokeWidth="1.6" />
          <line x1="90" y1="36" x2="97" y2="29" stroke="#38bdf8" strokeWidth="1.8" strokeLinecap="round" />
          <line x1="78" y1="11" x2="78" y2="30" stroke="#f59e0b" strokeWidth="1.6" />
          <line x1="102" y1="11" x2="102" y2="30" stroke="#f59e0b" strokeWidth="1.6" />
        </svg>
      );
    case 'calibration-thermocouple-neutral-temp':
      return (
        <svg viewBox="0 0 180 76" className="w-full h-[76px]" aria-hidden="true">
          {/* Calibration axes */}
          <line x1="22" y1="12" x2="22" y2="62" stroke="#64748b" strokeWidth="1.3" />
          <line x1="22" y1="62" x2="162" y2="62" stroke="#64748b" strokeWidth="1.3" />
          {/* Parabolic E vs t curve rising to neutral peak and falling to inversion */}
          <path d="M 22 62 Q 90 -18 158 62" fill="none" stroke="#f59e0b" strokeWidth="2.2" />
          {/* Dashed vertical drop line from neutral peak t_n */}
          <line x1="90" y1="22" x2="90" y2="62" stroke="#10b981" strokeWidth="1.3" strokeDasharray="3 2" />
          {/* Neutral peak marker & inversion zero marker */}
          <circle cx="90" cy="22" r="4" fill="#10b981" stroke="#0f172a" strokeWidth="1.2" />
          <circle cx="158" cy="62" r="3.5" fill="#38bdf8" stroke="#0f172a" strokeWidth="1.1" />
          {/* Sample calibration dots */}
          <circle cx="48" cy="39" r="2.6" fill="#fbbf24" />
          <circle cx="68" cy="26" r="2.6" fill="#fbbf24" />
          <circle cx="114" cy="27" r="2.6" fill="#fbbf24" />
          <circle cx="132" cy="39" r="2.6" fill="#fbbf24" />
        </svg>
      );
    case 'coefficient-of-linear-expansion':
      return (
        <svg viewBox="0 0 180 76" className="w-full h-[76px]" aria-hidden="true">
          {/* Fixed left anchor block */}
          <rect x="14" y="24" width="12" height="32" rx="1.5" fill="#334155" stroke="#94a3b8" strokeWidth="1.3" />
          {/* Steam jacket outer cylinder */}
          <rect x="34" y="24" width="84" height="30" rx="3" fill="#7f1d1d" fillOpacity="0.35" stroke="#f87171" strokeWidth="1.4" strokeDasharray="4 2" />
          {/* Steam inlet & wisps */}
          <path d="M 48 16 Q 51 11 48 7 M 58 16 Q 61 11 58 7" fill="none" stroke="#fca5a5" strokeWidth="1.3" strokeLinecap="round" />
          {/* Thermometer in jacket */}
          <line x1="76" y1="8" x2="76" y2="32" stroke="#e2e8f0" strokeWidth="2.2" />
          <line x1="76" y1="15" x2="76" y2="32" stroke="#ef4444" strokeWidth="1.2" />
          {/* Expanding metal rod */}
          <rect x="26" y="34" width="104" height="10" rx="1.5" fill="#d97706" stroke="#fde68a" strokeWidth="1.1" />
          {/* Expansion delta-L highlight arrow */}
          <line x1="124" y1="54" x2="136" y2="54" stroke="#38bdf8" strokeWidth="1.5" />
          {/* Micrometer screw head on right */}
          <rect x="134" y="35" width="14" height="8" rx="1" fill="#0f172a" stroke="#94a3b8" strokeWidth="1.2" />
          <rect x="148" y="30" width="16" height="18" rx="2" fill="#1e293b" stroke="#34d399" strokeWidth="1.4" />
          {/* Contact lamp */}
          <circle cx="156" cy="18" r="4" fill="#10b981" stroke="#0f172a" strokeWidth="1" />
        </svg>
      );
    case 'specific-heat-calorimeter':
      return (
        <svg viewBox="0 0 180 76" className="w-full h-[76px]" aria-hidden="true">
          {/* Outer wooden insulating jacket */}
          <rect x="46" y="20" width="88" height="48" rx="4" fill="#1e293b" stroke="#64748b" strokeWidth="1.5" />
          {/* Inner copper calorimeter vessel */}
          <rect x="58" y="26" width="64" height="36" rx="2.5" fill="#0f172a" stroke="#d97706" strokeWidth="1.6" />
          {/* Calorimeter water */}
          <rect x="60" y="37" width="60" height="23.5" rx="1.5" fill="#0284c7" fillOpacity="0.48" />
          <line x1="60" y1="37" x2="120" y2="37" stroke="#38bdf8" strokeWidth="1.4" />
          {/* Submerged hot metal pieces */}
          <circle cx="78" cy="54" r="4" fill="#f59e0b" stroke="#fde68a" strokeWidth="0.9" />
          <circle cx="90" cy="55" r="4" fill="#f59e0b" stroke="#fde68a" strokeWidth="0.9" />
          <circle cx="102" cy="54" r="4" fill="#f59e0b" stroke="#fde68a" strokeWidth="0.9" />
          {/* Thermometer */}
          <line x1="76" y1="7" x2="76" y2="48" stroke="#e2e8f0" strokeWidth="2.4" />
          <line x1="76" y1="18" x2="76" y2="48" stroke="#ef4444" strokeWidth="1.3" />
          <circle cx="76" cy="49" r="2.6" fill="#ef4444" />
          {/* Copper stirrer loop */}
          <path d="M 104 9 L 104 46 M 98 46 L 110 46" fill="none" stroke="#fbbf24" strokeWidth="1.6" strokeLinecap="round" />
          {/* Heat flow arrow from hot metal */}
          <path d="M 24 22 Q 36 22 44 30" fill="none" stroke="#f97316" strokeWidth="1.6" strokeDasharray="3 2" />
          <circle cx="22" cy="22" r="4.5" fill="#ea580c" stroke="#fed7aa" strokeWidth="1" />
        </svg>
      );
    case 'ohms-law':
      return (
        <svg viewBox="0 0 180 76" className="w-full h-[76px]" aria-hidden="true">
          {/* Outer rectangular DC circuit loop */}
          <rect x="26" y="18" width="128" height="44" rx="4" fill="none" stroke="#64748b" strokeWidth="1.8" />
          {/* Battery cells on left */}
          <rect x="20" y="31" width="12" height="18" fill="#0f172a" />
          <line x1="18" y1="35" x2="34" y2="35" stroke="#f59e0b" strokeWidth="2.2" />
          <line x1="22" y1="41" x2="30" y2="41" stroke="#cbd5e1" strokeWidth="2" />
          <line x1="18" y1="46" x2="34" y2="46" stroke="#f59e0b" strokeWidth="2.2" />
          {/* Ammeter circle in series (top-left) */}
          <circle cx="62" cy="18" r="9.5" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.6" />
          <text x="62" y="21.5" textAnchor="middle" fill="#38bdf8" fontSize="9.5" fontFamily="IBM Plex Mono, monospace" fontWeight="700">A</text>
          {/* Resistor zigzag in series (top-right) */}
          <rect x="92" y="12" width="42" height="12" fill="#0f172a" />
          <path d="M 92 18 L 97 12 L 103 24 L 109 12 L 115 24 L 121 12 L 127 24 L 132 18" fill="none" stroke="#f59e0b" strokeWidth="1.8" strokeLinejoin="round" />
          {/* Voltmeter in parallel across resistor */}
          <path d="M 90 18 L 90 40 L 134 40 L 134 18" fill="none" stroke="#34d399" strokeWidth="1.3" strokeDasharray="3 2" />
          <circle cx="112" cy="40" r="9.5" fill="#0f172a" stroke="#34d399" strokeWidth="1.6" />
          <text x="112" y="43.5" textAnchor="middle" fill="#34d399" fontSize="9.5" fontFamily="IBM Plex Mono, monospace" fontWeight="700">V</text>
          {/* Rheostat slider on bottom rail */}
          <rect x="64" y="57" width="48" height="10" rx="2" fill="#1e293b" stroke="#94a3b8" strokeWidth="1.3" />
          <path d="M 88 50 L 88 57 M 84 53 L 88 57 L 92 53" fill="none" stroke="#fbbf24" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'kirchhoffs-laws':
      return (
        <svg viewBox="0 0 180 76" className="w-full h-[76px]" aria-hidden="true">
          {/* Two-loop rectangular DC network */}
          <rect x="22" y="16" width="136" height="44" rx="3" fill="none" stroke="#64748b" strokeWidth="1.7" />
          {/* Center shared branch */}
          <line x1="90" y1="16" x2="90" y2="60" stroke="#64748b" strokeWidth="1.7" />
          {/* Junction B & E dots */}
          <circle cx="90" cy="16" r="3" fill="#fbbf24" />
          <circle cx="90" cy="60" r="3" fill="#94a3b8" />
          {/* Left Battery E1 */}
          <rect x="16" y="29" width="12" height="18" fill="#0f172a" />
          <line x1="14" y1="34" x2="30" y2="34" stroke="#f59e0b" strokeWidth="2.1" />
          <line x1="18" y1="42" x2="26" y2="42" stroke="#cbd5e1" strokeWidth="2.1" />
          {/* Right Battery E2 */}
          <rect x="152" y="29" width="12" height="18" fill="#0f172a" />
          <line x1="150" y1="34" x2="166" y2="34" stroke="#34d399" strokeWidth="2.1" />
          <line x1="154" y1="42" x2="162" y2="42" stroke="#cbd5e1" strokeWidth="2.1" />
          {/* R1 (top left), R2 (center), R3 (top right) */}
          <path d="M 44 16 L 48 11 L 54 21 L 60 11 L 66 21 L 70 16" fill="none" stroke="#f59e0b" strokeWidth="1.6" strokeLinejoin="round" />
          <path d="M 90 27 L 85 31 L 95 36 L 85 41 L 95 46 L 90 50" fill="none" stroke="#38bdf8" strokeWidth="1.6" strokeLinejoin="round" />
          <path d="M 110 16 L 114 11 L 120 21 L 126 11 L 132 21 L 136 16" fill="none" stroke="#34d399" strokeWidth="1.6" strokeLinejoin="round" />
          {/* Loop 1 & Loop 2 arrows */}
          <text x="56" y="42" textAnchor="middle" fill="#fde68a" fontSize="9" fontFamily="IBM Plex Mono, monospace" fontWeight="700">L1</text>
          <text x="124" y="42" textAnchor="middle" fill="#a7f3d0" fontSize="9" fontFamily="IBM Plex Mono, monospace" fontWeight="700">L2</text>
        </svg>
      );
    case 'specific-resistance-wire':
      return (
        <svg viewBox="0 0 180 76" className="w-full h-[76px]" aria-hidden="true">
          {/* Meter bridge base & 100 cm wire */}
          <rect x="18" y="54" width="144" height="10" rx="2" fill="#1e293b" stroke="#64748b" strokeWidth="1.2" />
          <line x1="22" y1="59" x2="158" y2="59" stroke="#f59e0b" strokeWidth="2" />
          {/* Left gap: coiled test wire */}
          <path d="M 32 22 Q 40 14 48 22 Q 56 30 64 22 Q 70 15 74 22" fill="none" stroke="#ea580c" strokeWidth="2.2" />
          {/* Right gap: known resistance box S */}
          <rect x="108" y="14" width="38" height="16" rx="2" fill="#0f172a" stroke="#94a3b8" strokeWidth="1.4" />
          <text x="127" y="25" textAnchor="middle" fill="#cbd5e1" fontSize="8.5" fontFamily="IBM Plex Mono, monospace" fontWeight="700">S</text>
          {/* Copper bus bars */}
          <path d="M 22 59 L 22 22 L 32 22 M 74 22 L 108 22 M 146 22 L 158 22 L 158 59" fill="none" stroke="#64748b" strokeWidth="1.6" />
          {/* Galvanometer G & jockey pointer */}
          <circle cx="91" cy="36" r="9" fill="#0f172a" stroke="#10b981" strokeWidth="1.6" />
          <text x="91" y="39.5" textAnchor="middle" fill="#34d399" fontSize="9" fontFamily="IBM Plex Mono, monospace" fontWeight="700">G</text>
          <line x1="91" y1="22" x2="91" y2="27" stroke="#34d399" strokeWidth="1.3" />
          <line x1="91" y1="45" x2="91" y2="53" stroke="#34d399" strokeWidth="1.3" />
          <polygon points="91,59 87,52 95,52" fill="#fbbf24" />
        </svg>
      );
    case 'post-office-box':
      return (
        <svg viewBox="0 0 180 76" className="w-full h-[76px]" aria-hidden="true">
          {/* Wooden Post Office Box frame */}
          <rect x="22" y="12" width="96" height="52" rx="4" fill="#1e293b" stroke="#64748b" strokeWidth="1.5" />
          {/* Ratio arms P and Q top row */}
          <rect x="30" y="18" width="36" height="12" rx="2" fill="#0f172a" stroke="#f59e0b" strokeWidth="1.2" />
          <text x="48" y="27" textAnchor="middle" fill="#fde68a" fontSize="8" fontFamily="IBM Plex Mono, monospace" fontWeight="700">P</text>
          <rect x="74" y="18" width="36" height="12" rx="2" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.2" />
          <text x="92" y="27" textAnchor="middle" fill="#bae6fd" fontSize="8" fontFamily="IBM Plex Mono, monospace" fontWeight="700">Q</text>
          {/* Rheostat arm R rows */}
          <rect x="30" y="34" width="80" height="14" rx="2" fill="#0f172a" stroke="#94a3b8" strokeWidth="1.1" />
          {[38, 48, 58, 68, 78, 88, 98].map((px, idx) => (
            <circle key={px} cx={px} cy="41" r="2.3" fill={idx === 2 || idx === 5 ? '#0f172a' : '#fbbf24'} stroke="#d97706" strokeWidth="0.9" />
          ))}
          {/* Tapping keys K1 & K2 */}
          <rect x="36" y="52" width="24" height="7" rx="1.5" fill="#10b981" fillOpacity="0.3" stroke="#10b981" strokeWidth="1" />
          <rect x="80" y="52" width="24" height="7" rx="1.5" fill="#38bdf8" fillOpacity="0.3" stroke="#38bdf8" strokeWidth="1" />
          {/* External Unknown X & Galvanometer G */}
          <path d="M 118 24 L 146 24 L 146 32" fill="none" stroke="#f59e0b" strokeWidth="1.5" />
          <rect x="132" y="32" width="28" height="15" rx="2.5" fill="#0f172a" stroke="#f59e0b" strokeWidth="1.4" />
          <text x="146" y="42.5" textAnchor="middle" fill="#fde68a" fontSize="8.5" fontFamily="IBM Plex Mono, monospace" fontWeight="700">X</text>
          <path d="M 146 47 L 146 56 L 118 56" fill="none" stroke="#34d399" strokeWidth="1.5" />
        </svg>
      );
    case 'millikans-oil-drop':
      return (
        <svg viewBox="0 0 180 76" className="w-full h-[76px]" aria-hidden="true">
          {/* Chamber frame */}
          <rect x="44" y="10" width="92" height="56" rx="5" fill="#0f172a" stroke="#475569" strokeWidth="1.4" />
          {/* Top (+) and Bottom (-) brass condenser plates */}
          <rect x="54" y="20" width="72" height="6" rx="1.5" fill="#d97706" stroke="#fde68a" strokeWidth="0.9" />
          <rect x="54" y="50" width="72" height="6" rx="1.5" fill="#334155" stroke="#94a3b8" strokeWidth="0.9" />
          <text x="131" y="25" fill="#fbbf24" fontSize="8" fontFamily="IBM Plex Mono, monospace" fontWeight="700">+</text>
          <text x="131" y="55" fill="#94a3b8" fontSize="8" fontFamily="IBM Plex Mono, monospace" fontWeight="700">−</text>
          {/* Electric field lines */}
          {[70, 90, 110].map((fx) => (
            <line key={fx} x1={fx} y1="28" x2={fx} y2="48" stroke="#38bdf8" strokeOpacity="0.35" strokeWidth="1" strokeDasharray="2 2" />
          ))}
          {/* Suspended illuminated oil droplets */}
          <circle cx="90" cy="38" r="3.4" fill="#fbbf24" stroke="#fef3c7" strokeWidth="0.9" />
          <circle cx="74" cy="41" r="2.2" fill="#38bdf8" />
          <circle cx="106" cy="35" r="2.5" fill="#34d399" />
          {/* Force arrows on central drop */}
          <line x1="90" y1="33" x2="90" y2="27" stroke="#38bdf8" strokeWidth="1.3" />
          <line x1="90" y1="43" x2="90" y2="49" stroke="#f59e0b" strokeWidth="1.3" />
          {/* Left HV supply & Right microscope eyepiece */}
          <rect x="14" y="26" width="20" height="24" rx="3" fill="#1e293b" stroke="#f59e0b" strokeWidth="1.1" />
          <text x="24" y="40.5" textAnchor="middle" fill="#fde68a" fontSize="7.5" fontFamily="IBM Plex Mono, monospace" fontWeight="700">HV</text>
          <path d="M 34 32 L 44 23 M 34 44 L 44 53" stroke="#94a3b8" strokeWidth="1.1" fill="none" />
          <rect x="144" y="33" width="22" height="10" rx="2" fill="#1e293b" stroke="#38bdf8" strokeWidth="1.1" />
        </svg>
      );
    case 'electronics-instrumentation':
      return (
        <svg viewBox="0 0 180 76" className="w-full h-[76px]" aria-hidden="true">
          {/* Left: Function Generator & DMM */}
          <rect x="14" y="14" width="44" height="22" rx="3" fill="#1e293b" stroke="#f59e0b" strokeWidth="1.2" />
          <text x="36" y="27.5" textAnchor="middle" fill="#fde68a" fontSize="7.5" fontFamily="IBM Plex Mono, monospace" fontWeight="700">GEN</text>
          <rect x="14" y="42" width="44" height="22" rx="3" fill="#1e293b" stroke="#38bdf8" strokeWidth="1.2" />
          <text x="36" y="55.5" textAnchor="middle" fill="#bae6fd" fontSize="7.5" fontFamily="IBM Plex Mono, monospace" fontWeight="700">DMM</text>
          {/* BNC cable from Function Generator to Oscilloscope */}
          <path d="M 58 25 L 74 25 L 74 38 L 82 38" fill="none" stroke="#f59e0b" strokeWidth="1.5" />
          {/* Right: Oscilloscope CRT Screen (10x8 grid + glowing sine wave) */}
          <rect x="82" y="10" width="84" height="56" rx="5" fill="#0f172a" stroke="#64748b" strokeWidth="1.4" />
          <rect x="88" y="16" width="58" height="44" rx="2.5" fill="#041b15" stroke="#10b981" strokeWidth="1.2" />
          {/* Grid lines */}
          <line x1="88" y1="38" x2="146" y2="38" stroke="#10b981" strokeOpacity="0.35" strokeWidth="0.9" />
          <line x1="117" y1="16" x2="117" y2="60" stroke="#10b981" strokeOpacity="0.35" strokeWidth="0.9" />
          {/* Crisp 2-cycle sine waveform */}
          <path
            d="M 88 38 Q 95.2 21 102.5 38 Q 109.8 55 117 38 Q 124.2 21 131.5 38 Q 138.8 55 146 38"
            fill="none"
            stroke="#34d399"
            strokeWidth="2"
            strokeLinecap="round"
          />
          {/* Knobs on right bezel */}
          <circle cx="156" cy="24" r="4" fill="#1e293b" stroke="#94a3b8" strokeWidth="1.1" />
          <circle cx="156" cy="39" r="4" fill="#1e293b" stroke="#38bdf8" strokeWidth="1.1" />
          <circle cx="156" cy="53" r="3" fill="#1e293b" stroke="#fbbf24" strokeWidth="1.1" />
        </svg>
      );
    case 'iv-si-diode':
      return (
        <svg viewBox="0 0 180 76" className="w-full h-[76px]" aria-hidden="true">
          {/* Left: Silicon Diode schematic symbol with anode/cathode */}
          <line x1="12" y1="38" x2="34" y2="38" stroke="#94a3b8" strokeWidth="1.8" />
          <polygon points="34,26 56,38 34,50" fill="#f59e0b" fillOpacity="0.28" stroke="#f59e0b" strokeWidth="1.8" />
          <line x1="56" y1="25" x2="56" y2="51" stroke="#f8fafc" strokeWidth="2.4" />
          <line x1="56" y1="38" x2="78" y2="38" stroke="#94a3b8" strokeWidth="1.8" />
          <text x="45" y="18" textAnchor="middle" fill="#fde68a" fontSize="8" fontFamily="IBM Plex Mono, monospace" fontWeight="700">Si p-n</text>
          <text x="24" y="59" textAnchor="middle" fill="#94a3b8" fontSize="7" fontFamily="IBM Plex Mono, monospace">A(+)</text>
          <text x="66" y="59" textAnchor="middle" fill="#94a3b8" fontSize="7" fontFamily="IBM Plex Mono, monospace">K(-)</text>
          {/* Right: Miniature I-V Characteristic Curve box */}
          <rect x="88" y="10" width="80" height="56" rx="5" fill="#0f172a" stroke="#334155" strokeWidth="1.2" />
          <line x1="96" y1="54" x2="160" y2="54" stroke="#64748b" strokeWidth="1" />
          <line x1="112" y1="16" x2="112" y2="62" stroke="#64748b" strokeWidth="1" />
          {/* Reverse small flat tail + Forward exponential knee curve */}
          <path d="M 96 56 L 112 54 L 132 53 Q 142 52 146 42 T 156 18" fill="none" stroke="#34d399" strokeWidth="2" strokeLinecap="round" />
          <circle cx="139" cy="50" r="2.8" fill="#fbbf24" />
          <text x="148" y="63" textAnchor="middle" fill="#94a3b8" fontSize="6.5" fontFamily="IBM Plex Mono, monospace">V_f</text>
          <text x="103" y="23" textAnchor="middle" fill="#94a3b8" fontSize="6.5" fontFamily="IBM Plex Mono, monospace">I_f</text>
        </svg>
      );
    case 'iv-zener-diode':
      return (
        <svg viewBox="0 0 180 76" className="w-full h-[76px]" aria-hidden="true">
          {/* Left: Zener Diode symbol with distinctive bent Z-cathode bar */}
          <line x1="12" y1="38" x2="32" y2="38" stroke="#94a3b8" strokeWidth="1.8" />
          <polygon points="32,26 54,38 32,50" fill="#38bdf8" fillOpacity="0.25" stroke="#38bdf8" strokeWidth="1.8" />
          <path d="M 50 23 L 54 27 L 54 49 L 58 53" fill="none" stroke="#f8fafc" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" />
          <line x1="54" y1="38" x2="76" y2="38" stroke="#94a3b8" strokeWidth="1.8" />
          <text x="44" y="17" textAnchor="middle" fill="#bae6fd" fontSize="8" fontFamily="IBM Plex Mono, monospace" fontWeight="700">Zener</text>
          <text x="44" y="62" textAnchor="middle" fill="#fde68a" fontSize="7" fontFamily="IBM Plex Mono, monospace">V_Z Breakdown</text>
          {/* Right: Miniature 4-quadrant Bipolar I-V curve */}
          <rect x="88" y="10" width="80" height="56" rx="5" fill="#0f172a" stroke="#334155" strokeWidth="1.2" />
          <line x1="94" y1="38" x2="162" y2="38" stroke="#64748b" strokeWidth="1" />
          <line x1="134" y1="15" x2="134" y2="61" stroke="#64748b" strokeWidth="1" />
          {/* Quadrant III sharp Zener breakdown cliff + Quadrant I forward curve */}
          <path d="M 104 60 L 106 42 Q 107 38 114 38 L 144 38 Q 149 37 152 28 L 156 16" fill="none" stroke="#38bdf8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="107" cy="39" r="2.8" fill="#fbbf24" />
          <text x="103" y="33" textAnchor="middle" fill="#fde68a" fontSize="6.5" fontFamily="IBM Plex Mono, monospace">-V_Z</text>
        </svg>
      );
    case 'half-wave-rectifier':
      return (
        <svg viewBox="0 0 180 76" className="w-full h-[76px]" aria-hidden="true">
          {/* Left: AC source + single diode + load */}
          <circle cx="24" cy="38" r="12" fill="#0f172a" stroke="#f59e0b" strokeWidth="1.5" />
          <path d="M 17 38 Q 20.5 31 24 38 Q 27.5 45 31 38" fill="none" stroke="#fbbf24" strokeWidth="1.5" />
          <line x1="36" y1="30" x2="48" y2="30" stroke="#94a3b8" strokeWidth="1.5" />
          <polygon points="48,22 64,30 48,38" fill="#f59e0b" fillOpacity="0.28" stroke="#f59e0b" strokeWidth="1.6" />
          <line x1="64" y1="22" x2="64" y2="38" stroke="#f8fafc" strokeWidth="2.1" />
          <line x1="64" y1="30" x2="78" y2="30" stroke="#34d399" strokeWidth="1.5" />
          <line x1="36" y1="50" x2="78" y2="50" stroke="#64748b" strokeWidth="1.5" />
          <rect x="72" y="34" width="10" height="14" rx="1.5" fill="#1e293b" stroke="#34d399" strokeWidth="1.2" />
          <text x="50" y="64" textAnchor="middle" fill="#fde68a" fontSize="6.8" fontFamily="IBM Plex Mono, monospace">1 Diode · C</text>
          {/* Right: Oscilloscope showing Half-Wave pulses */}
          <rect x="92" y="10" width="76" height="56" rx="5" fill="#041512" stroke="#10b981" strokeWidth="1.3" />
          <line x1="96" y1="46" x2="164" y2="46" stroke="#115e59" strokeWidth="1" />
          {/* Input AC ghost sine */}
          <path d="M 98 46 Q 106 20 114 46 Q 122 62 130 46 Q 138 20 146 46 Q 154 62 162 46" fill="none" stroke="#f59e0b" strokeOpacity="0.45" strokeWidth="1.2" strokeDasharray="3 2" />
          {/* Half-wave rectified output */}
          <path d="M 98 46 Q 106 22 114 46 L 130 46 Q 138 22 146 46 L 162 46" fill="none" stroke="#34d399" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'full-wave-rectifier':
      return (
        <svg viewBox="0 0 180 76" className="w-full h-[76px]" aria-hidden="true">
          {/* Left: 4-Diode Diamond Bridge schematic */}
          <polygon points="48,14 72,36 48,58 24,36" fill="none" stroke="#fbbf24" strokeWidth="1.6" />
          <circle cx="60" cy="25" r="4" fill="#0f172a" stroke="#fbbf24" strokeWidth="1.2" />
          <circle cx="60" cy="47" r="4" fill="#0f172a" stroke="#fbbf24" strokeWidth="1.2" />
          <circle cx="36" cy="25" r="4" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.2" />
          <circle cx="36" cy="47" r="4" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.2" />
          <line x1="72" y1="36" x2="84" y2="36" stroke="#34d399" strokeWidth="1.6" />
          <line x1="12" y1="36" x2="24" y2="36" stroke="#94a3b8" strokeWidth="1.6" />
          <text x="48" y="69" textAnchor="middle" fill="#bae6fd" fontSize="6.8" fontFamily="IBM Plex Mono, monospace">CT / Bridge</text>
          {/* Right: Oscilloscope showing continuous 100 Hz Full-Wave pulses */}
          <rect x="92" y="10" width="76" height="56" rx="5" fill="#041512" stroke="#38bdf8" strokeWidth="1.3" />
          <line x1="96" y1="46" x2="164" y2="46" stroke="#115e59" strokeWidth="1" />
          {/* Input AC ghost sine */}
          <path d="M 98 46 Q 106 20 114 46 Q 122 62 130 46 Q 138 20 146 46 Q 154 62 162 46" fill="none" stroke="#f59e0b" strokeOpacity="0.4" strokeWidth="1.2" strokeDasharray="3 2" />
          {/* Full-wave rectified pulses (every half cycle positive!) */}
          <path d="M 98 46 Q 106 22 114 46 Q 122 22 130 46 Q 138 22 146 46 Q 154 22 162 46" fill="none" stroke="#34d399" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'transistor-characteristics':
      return (
        <svg viewBox="0 0 180 76" className="w-full h-[76px]" aria-hidden="true">
          {/* Left: NPN CE Transistor Symbol */}
          <circle cx="42" cy="36" r="18" fill="#0f172a" stroke="#fbbf24" strokeWidth="1.5" />
          <line x1="36" y1="26" x2="36" y2="46" stroke="#f8fafc" strokeWidth="2.2" />
          <line x1="16" y1="36" x2="36" y2="36" stroke="#38bdf8" strokeWidth="1.6" />
          <line x1="36" y1="31" x2="48" y2="21" stroke="#34d399" strokeWidth="1.6" />
          <line x1="36" y1="41" x2="48" y2="51" stroke="#f8fafc" strokeWidth="1.6" />
          <polygon points="48,51 41,49 45,44" fill="#fbbf24" />
          <text x="42" y="67" textAnchor="middle" fill="#fde68a" fontSize="6.8" fontFamily="IBM Plex Mono, monospace">NPN · CE</text>
          {/* Right: Output Characteristic Family Curves I_C vs V_CE */}
          <rect x="86" y="10" width="82" height="56" rx="5" fill="#041512" stroke="#10b981" strokeWidth="1.3" />
          <line x1="94" y1="58" x2="162" y2="58" stroke="#475569" strokeWidth="1.1" />
          <line x1="94" y1="16" x2="94" y2="58" stroke="#475569" strokeWidth="1.1" />
          {/* 3 Family Curves */}
          <path d="M 94 58 Q 100 47 110 46 L 160 44" fill="none" stroke="#38bdf8" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M 94 58 Q 101 36 111 34 L 160 31" fill="none" stroke="#34d399" strokeWidth="1.7" strokeLinecap="round" />
          <path d="M 94 58 Q 102 24 112 22 L 160 18" fill="none" stroke="#fbbf24" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    case 'transistor-amplifier':
      return (
        <svg viewBox="0 0 180 76" className="w-full h-[76px]" aria-hidden="true">
          {/* Left: Small input wave -> CE Amp -> Large inverted wave */}
          <path d="M 14 38 Q 20 32 26 38 Q 32 44 38 38" fill="none" stroke="#38bdf8" strokeWidth="1.6" />
          <polygon points="44,24 68,38 44,52" fill="#0f172a" stroke="#fbbf24" strokeWidth="1.6" />
          <text x="53" y="40.5" textAnchor="middle" fill="#fde68a" fontSize="7" fontFamily="IBM Plex Mono, monospace" fontWeight="700">CE</text>
          {/* Right: Frequency Response Bode Curve with -3 dB band */}
          <rect x="82" y="10" width="86" height="56" rx="5" fill="#041512" stroke="#10b981" strokeWidth="1.3" />
          <line x1="90" y1="58" x2="162" y2="58" stroke="#475569" strokeWidth="1" />
          <line x1="90" y1="16" x2="90" y2="58" stroke="#475569" strokeWidth="1" />
          <line x1="90" y1="31" x2="160" y2="31" stroke="#f59e0b" strokeWidth="1" strokeDasharray="3 2" />
          <path d="M 92 56 Q 100 24 114 23 L 138 23 Q 152 24 160 55" fill="none" stroke="#34d399" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'spectrometer-setup':
      return (
        <svg viewBox="0 0 180 76" className="w-full h-[76px]" aria-hidden="true">
          {/* Collimator -> Prism Table -> Telescope */}
          <rect x="14" y="31" width="38" height="14" rx="2" fill="#1e293b" stroke="#38bdf8" strokeWidth="1.4" />
          <line x1="52" y1="38" x2="88" y2="38" stroke="#fde047" strokeWidth="1.5" />
          <circle cx="88" cy="38" r="18" fill="#0f172a" stroke="#94a3b8" strokeWidth="1.5" />
          <circle cx="88" cy="38" r="11" fill="#1e293b" stroke="#34d399" strokeWidth="1.3" />
          <circle cx="88" cy="38" r="3" fill="#34d399" />
          <line x1="88" y1="38" x2="128" y2="38" stroke="#fde047" strokeWidth="1.5" />
          <rect x="124" y="31" width="40" height="14" rx="2" fill="#1e293b" stroke="#34d399" strokeWidth="1.4" />
          <text x="88" y="68" textAnchor="middle" fill="#7dd3fc" fontSize="7" fontFamily="IBM Plex Mono, monospace">Collimator · Table · Vernier</text>
        </svg>
      );
    case 'refractive-index-prism':
      return (
        <svg viewBox="0 0 180 76" className="w-full h-[76px]" aria-hidden="true">
          {/* Left: Prism ray bending by Dm */}
          <line x1="12" y1="40" x2="46" y2="40" stroke="#fbbf24" strokeWidth="1.8" />
          <polygon points="56,16 32,58 80,58" fill="#0284c7" fillOpacity="0.3" stroke="#7dd3fc" strokeWidth="1.6" />
          <line x1="46" y1="40" x2="66" y2="40" stroke="#fbbf24" strokeWidth="1.6" />
          <line x1="66" y1="40" x2="90" y2="56" stroke="#fbbf24" strokeWidth="1.8" />
          {/* Right: U-shaped delta vs i curve with Dm dot */}
          <rect x="98" y="10" width="70" height="56" rx="5" fill="#0b1120" stroke="#334155" strokeWidth="1.2" />
          <path d="M 106 24 Q 133 62 160 24" fill="none" stroke="#fbbf24" strokeWidth="1.9" strokeLinecap="round" />
          <circle cx="133" cy="43" r="3.2" fill="#34d399" />
          <text x="133" y="58" textAnchor="middle" fill="#6ee7b7" fontSize="6.8" fontFamily="IBM Plex Mono, monospace">D_m</text>
        </svg>
      );
    case 'dispersive-power-prism':
      return (
        <svg viewBox="0 0 180 76" className="w-full h-[76px]" aria-hidden="true">
          {/* White light beam entering prism and dispersing into Rainbow fan */}
          <line x1="14" y1="40" x2="54" y2="40" stroke="#f8fafc" strokeWidth="2.2" />
          <polygon points="68,14 40,60 96,60" fill="#0284c7" fillOpacity="0.28" stroke="#7dd3fc" strokeWidth="1.6" />
          <line x1="80" y1="36" x2="156" y2="26" stroke="#f87171" strokeWidth="2" />
          <line x1="81" y1="39" x2="156" y2="36" stroke="#fbbf24" strokeWidth="2" />
          <line x1="82" y1="42" x2="156" y2="46" stroke="#34d399" strokeWidth="2" />
          <line x1="83" y1="45" x2="156" y2="56" stroke="#38bdf8" strokeWidth="2" />
          <line x1="84" y1="48" x2="156" y2="65" stroke="#a78bfa" strokeWidth="2" />
          <text x="165" y="30" fill="#f87171" fontSize="6.5" fontFamily="IBM Plex Mono, monospace">R</text>
          <text x="165" y="66" fill="#a78bfa" fontSize="6.5" fontFamily="IBM Plex Mono, monospace">V</text>
        </svg>
      );
    case 'meldes-experiment':
      return (
        <svg viewBox="0 0 180 76" className="w-full h-[76px]" aria-hidden="true">
          {/* Tuning fork + electromagnet on left */}
          <rect x="12" y="28" width="18" height="20" rx="2" fill="#334155" stroke="#94a3b8" strokeWidth="1.2" />
          <path d="M 30 30 L 44 30 M 30 46 L 44 46" stroke="#cbd5e1" strokeWidth="2.5" strokeLinecap="round" />
          <rect x="31" y="35" width="9" height="6" rx="1" fill="#f59e0b" />
          {/* 3 standing-wave loops along thread */}
          <path d="M 44 38 Q 60 22 76 38 Q 92 54 108 38 Q 124 22 140 38" fill="none" stroke="#38bdf8" strokeWidth="1.8" />
          <path d="M 44 38 Q 60 54 76 38 Q 92 22 108 38 Q 124 54 140 38" fill="none" stroke="#7dd3fc" strokeWidth="1.2" strokeDasharray="3 2" />
          <circle cx="76" cy="38" r="2.2" fill="#f43f5e" />
          <circle cx="108" cy="38" r="2.2" fill="#f43f5e" />
          {/* Pulley and scale pan */}
          <circle cx="144" cy="42" r="6" fill="#475569" stroke="#94a3b8" strokeWidth="1.2" />
          <line x1="150" y1="42" x2="150" y2="57" stroke="#cbd5e1" strokeWidth="1.4" />
          <path d="M 142 57 L 158 57 L 155 63 L 145 63 Z" fill="#f59e0b" />
        </svg>
      );
    case 'standing-waves-harmonics':
      return (
        <svg viewBox="0 0 180 76" className="w-full h-[76px]" aria-hidden="true">
          {/* Sonometer box & bridges */}
          <rect x="16" y="46" width="124" height="18" rx="3" fill="#5c381c" stroke="#92400e" strokeWidth="1" />
          <polygon points="32,46 37,35 42,46" fill="#e2e8f0" />
          <polygon points="118,46 123,35 128,46" fill="#fbbf24" />
          {/* 3rd harmonic standing wave loops */}
          <path d="M 37 35 Q 51 17 65 35 Q 80 53 94 35 Q 109 17 123 35" fill="none" stroke="#38bdf8" strokeWidth="1.8" />
          <path d="M 37 35 Q 51 53 65 35 Q 80 17 94 35 Q 109 53 123 35" fill="none" stroke="#34d399" strokeWidth="1.2" strokeDasharray="3 2" />
          <circle cx="65" cy="35" r="2.2" fill="#f43f5e" />
          <circle cx="94" cy="35" r="2.2" fill="#f43f5e" />
          {/* Pulley + hanging mass */}
          <line x1="123" y1="35" x2="146" y2="35" stroke="#cbd5e1" strokeWidth="1.5" />
          <circle cx="148" cy="40" r="6" fill="#475569" stroke="#94a3b8" strokeWidth="1.2" />
          <line x1="154" y1="40" x2="154" y2="54" stroke="#cbd5e1" strokeWidth="1.4" />
          <rect x="146" y="54" width="16" height="11" rx="2" fill="#d97706" />
        </svg>
      );
    case 'lissajous-figure':
      return (
        <svg viewBox="0 0 180 76" className="w-full h-[76px]" aria-hidden="true">
          {/* Dual generators left */}
          <rect x="18" y="14" width="32" height="20" rx="3" fill="#1e293b" stroke="#f59e0b" strokeWidth="1.2" />
          <rect x="18" y="42" width="32" height="20" rx="3" fill="#1e293b" stroke="#38bdf8" strokeWidth="1.2" />
          <line x1="50" y1="24" x2="68" y2="24" stroke="#f59e0b" strokeWidth="1.3" />
          <line x1="50" y1="52" x2="68" y2="52" stroke="#38bdf8" strokeWidth="1.3" />
          {/* Oscilloscope bezel + CRT graticule */}
          <rect x="68" y="10" width="90" height="56" rx="6" fill="#111827" stroke="#475569" strokeWidth="1.4" />
          <rect x="75" y="16" width="60" height="44" rx="3" fill="#031510" stroke="#10b981" strokeOpacity="0.55" strokeWidth="1" />
          <line x1="105" y1="16" x2="105" y2="60" stroke="#134e4a" strokeWidth="0.8" />
          <line x1="75" y1="38" x2="135" y2="38" stroke="#134e4a" strokeWidth="0.8" />
          {/* Crisp 2:1 horizontal figure-8 Lissajous trace */}
          <path
            d="M 105 38 C 115 20, 129 20, 129 38 C 129 56, 115 56, 105 38 C 95 20, 81 20, 81 38 C 81 56, 95 56, 105 38 Z"
            fill="none"
            stroke="#34d399"
            strokeWidth="1.9"
          />
          <circle cx="129" cy="38" r="2" fill="#38bdf8" />
          <circle cx="93" cy="24" r="2" fill="#fbbf24" />
          <circle cx="117" cy="24" r="2" fill="#fbbf24" />
          {/* CRO bezel LEDs */}
          <circle cx="146" cy="24" r="2.2" fill="#22c55e" />
          <rect x="141" y="34" width="11" height="6" rx="1.5" fill="#064e3b" />
          <rect x="141" y="45" width="11" height="6" rx="1.5" fill="#1e293b" />
        </svg>
      );
    case 'doppler-effect-ultrasonic':
      return (
        <svg viewBox="0 0 180 68" className="w-full h-16" aria-hidden="true">
          {/* Linear track rail */}
          <rect x="14" y="48" width="152" height="7" rx="2" fill="#1e293b" stroke="#475569" strokeWidth="1.2" />
          {/* Moving cart + ultrasonic Tx */}
          <rect x="28" y="38" width="26" height="8" rx="2" fill="#334155" stroke="#f59e0b" strokeWidth="1.2" />
          <circle cx="34" cy="47" r="3" fill="#0f172a" stroke="#94a3b8" strokeWidth="1" />
          <circle cx="48" cy="47" r="3" fill="#0f172a" stroke="#94a3b8" strokeWidth="1" />
          <rect x="36" y="25" width="14" height="12" rx="2" fill="#111827" stroke="#fbbf24" strokeWidth="1.2" />
          <polygon points="50,26 56,23 56,39 50,36" fill="#f59e0b" />
          {/* Compressed ultrasonic wavefront arcs */}
          <path d="M 66 23 Q 72 31 66 39" fill="none" stroke="#34d399" strokeWidth="1.7" strokeLinecap="round" />
          <path d="M 78 20 Q 85 31 78 42" fill="none" stroke="#34d399" strokeWidth="1.7" strokeLinecap="round" opacity="0.85" />
          <path d="M 92 18 Q 100 31 92 44" fill="none" stroke="#34d399" strokeWidth="1.7" strokeLinecap="round" opacity="0.7" />
          <path d="M 108 16 Q 117 31 108 46" fill="none" stroke="#34d399" strokeWidth="1.7" strokeLinecap="round" opacity="0.55" />
          {/* Stationary Rx */}
          <polygon points="138,23 144,26 144,36 138,39" fill="#38bdf8" />
          <rect x="144" y="25" width="14" height="12" rx="2" fill="#111827" stroke="#38bdf8" strokeWidth="1.2" />
          <rect x="149" y="37" width="4" height="11" fill="#475569" />
          {/* Velocity arrow */}
          <line x1="30" y1="16" x2="54" y2="16" stroke="#34d399" strokeWidth="1.6" />
          <polygon points="58,16 52,13 52,19" fill="#34d399" />
        </svg>
      );
    case 'youngs-double-slit':
      return (
        <svg viewBox="0 0 180 68" className="w-full h-16" aria-hidden="true">
          {/* Bench rail */}
          <rect x="14" y="54" width="152" height="5" rx="2" fill="#1e293b" stroke="#475569" strokeWidth="1.1" />
          {/* Light cone */}
          <polygon points="32,30 56,22 56,42 32,34" fill="#facc15" opacity="0.24" />
          <polygon points="58,24 140,12 140,52 58,40" fill="#facc15" opacity="0.14" />
          {/* Monochromatic lamp */}
          <rect x="18" y="23" width="16" height="18" rx="3" fill="#111827" stroke="#facc15" strokeWidth="1.2" />
          <circle cx="26" cy="32" r="4" fill="#facc15" />
          <rect x="25" y="41" width="2.5" height="13" fill="#475569" />
          {/* Single slit */}
          <rect x="44" y="18" width="3" height="11" fill="#64748b" />
          <rect x="44" y="35" width="3" height="11" fill="#64748b" />
          <rect x="44.5" y="46" width="2" height="8" fill="#475569" />
          {/* Double slit S1, S2 */}
          <rect x="64" y="16" width="3.5" height="9" fill="#94a3b8" />
          <rect x="64" y="29" width="3.5" height="6" fill="#94a3b8" />
          <rect x="64" y="39" width="3.5" height="9" fill="#94a3b8" />
          <rect x="64.8" y="48" width="2" height="6" fill="#475569" />
          {/* Overlapping wavefront arcs */}
          <path d="M 84 19 Q 90 27 84 35" fill="none" stroke="#facc15" strokeWidth="1.2" opacity="0.65" />
          <path d="M 84 29 Q 90 37 84 45" fill="none" stroke="#facc15" strokeWidth="1.2" opacity="0.65" />
          <path d="M 104 16 Q 112 27 104 38" fill="none" stroke="#facc15" strokeWidth="1.2" opacity="0.55" />
          <path d="M 104 26 Q 112 37 104 48" fill="none" stroke="#facc15" strokeWidth="1.2" opacity="0.55" />
          {/* Viewing screen with bright & dark interference fringes */}
          <rect x="138" y="12" width="22" height="40" rx="3" fill="#020617" stroke="#38bdf8" strokeWidth="1.2" />
          {[16, 23, 30, 37, 44].map((fy) => (
            <rect key={fy} x="141" y={fy} width="16" height="3.2" rx="1" fill="#facc15" opacity="0.9" />
          ))}
        </svg>
      );
    case 'resolving-power-grating':
      return (
        <svg viewBox="0 0 180 68" className="w-full h-16" aria-hidden="true">
          {/* Sodium vapour lamp */}
          <rect x="10" y="25" width="16" height="18" rx="3" fill="#111827" stroke="#f59e0b" strokeWidth="1.2" />
          <circle cx="18" cy="34" r="4" fill="#facc15" />
          {/* Collimator tube */}
          <rect x="30" y="29" width="32" height="10" rx="2" fill="#1e293b" stroke="#64748b" strokeWidth="1.1" />
          <line x1="26" y1="34" x2="86" y2="34" stroke="#facc15" strokeWidth="1.6" opacity="0.8" />
          {/* Spectrometer table & plane diffraction grating */}
          <circle cx="90" cy="34" r="19" fill="#0f172a" stroke="#475569" strokeWidth="1.2" />
          <rect x="88" y="20" width="4" height="28" rx="1" fill="#38bdf8" opacity="0.85" />
          {/* Diffracted sodium doublet rays */}
          <line x1="92" y1="34" x2="146" y2="34" stroke="#facc15" strokeWidth="1" strokeDasharray="3 2" opacity="0.45" />
          <line x1="92" y1="34" x2="138" y2="14" stroke="#fde047" strokeWidth="1.4" />
          <line x1="92" y1="34" x2="142" y2="18" stroke="#f59e0b" strokeWidth="1.4" />
          <line x1="92" y1="34" x2="138" y2="54" stroke="#fde047" strokeWidth="1.1" opacity="0.55" />
          {/* Pivoted telescope & doublet eyepiece */}
          <g transform="translate(114, 24) rotate(-22)">
            <rect x="0" y="-4.5" width="26" height="9" rx="2" fill="#1e293b" stroke="#38bdf8" strokeWidth="1.1" />
          </g>
          {/* Resolved doublet inset */}
          <circle cx="158" cy="34" r="13" fill="#020617" stroke="#38bdf8" strokeWidth="1.2" />
          <line x1="155" y1="24" x2="155" y2="44" stroke="#fde047" strokeWidth="2.2" />
          <line x1="161" y1="24" x2="161" y2="44" stroke="#f59e0b" strokeWidth="2.2" />
        </svg>
      );
    case 'single-slit-diffraction':
      return (
        <svg viewBox="0 0 180 68" className="w-full h-16" aria-hidden="true">
          <rect x="14" y="54" width="152" height="5" rx="2" fill="#1e293b" stroke="#475569" strokeWidth="1.1" />
          <rect x="18" y="23" width="22" height="18" rx="3" fill="#111827" stroke="#f87171" strokeWidth="1.2" />
          <circle cx="34" cy="32" r="3.5" fill="#f87171" />
          <line x1="40" y1="32" x2="68" y2="32" stroke="#f87171" strokeWidth="2" opacity="0.85" />
          <rect x="68" y="14" width="4" height="14" fill="#94a3b8" />
          <rect x="68" y="36" width="4" height="14" fill="#94a3b8" />
          <polygon points="72,28 136,12 136,52 72,36" fill="#f87171" opacity="0.18" />
          <rect x="136" y="12" width="24" height="40" rx="3" fill="#020617" stroke="#38bdf8" strokeWidth="1.2" />
          {/* Wide central bright peak + narrower secondary peaks */}
          <rect x="140" y="27" width="16" height="10" rx="1" fill="#f87171" opacity="0.95" />
          <rect x="140" y="19" width="16" height="4" rx="1" fill="#f87171" opacity="0.45" />
          <rect x="140" y="41" width="16" height="4" rx="1" fill="#f87171" opacity="0.45" />
          <rect x="140" y="14" width="16" height="2.5" rx="1" fill="#f87171" opacity="0.25" />
          <rect x="140" y="47.5" width="16" height="2.5" rx="1" fill="#f87171" opacity="0.25" />
        </svg>
      );
    case 'michelson-interferometer':
      return (
        <svg viewBox="0 0 180 68" className="w-full h-16" aria-hidden="true">
          {/* Light source */}
          <rect x="12" y="26" width="18" height="16" rx="3" fill="#111827" stroke="#f87171" strokeWidth="1.2" />
          <circle cx="24" cy="34" r="3" fill="#f87171" />
          {/* Optical arms */}
          <line x1="30" y1="34" x2="112" y2="34" stroke="#f87171" strokeWidth="1.5" opacity="0.85" />
          <line x1="72" y1="12" x2="72" y2="56" stroke="#f87171" strokeWidth="1.5" opacity="0.85" />
          {/* 45 deg Beam Splitter */}
          <line x1="63" y1="43" x2="81" y2="25" stroke="#38bdf8" strokeWidth="2.4" />
          {/* Movable Mirror M1 & Fixed Mirror M2 */}
          <rect x="58" y="8" width="28" height="4" rx="1" fill="#cbd5e1" stroke="#fbbf24" strokeWidth="1" />
          <rect x="112" y="22" width="4" height="24" rx="1" fill="#cbd5e1" stroke="#94a3b8" strokeWidth="1" />
          {/* Concentric Haidinger circular fringes */}
          <circle cx="150" cy="34" r="18" fill="#020617" stroke="#38bdf8" strokeWidth="1.2" />
          <circle cx="150" cy="34" r="13" fill="none" stroke="#f87171" strokeWidth="2" opacity="0.65" />
          <circle cx="150" cy="34" r="7.5" fill="none" stroke="#f87171" strokeWidth="2.2" opacity="0.85" />
          <circle cx="150" cy="34" r="2.5" fill="#f87171" />
        </svg>
      );
    case 'transistor-ce-hybrid-params':
      return (
        <svg viewBox="0 0 180 68" className="w-full h-16" aria-hidden="true">
          {/* Base loop */}
          <line x1="18" y1="34" x2="54" y2="34" stroke="#f59e0b" strokeWidth="1.6" />
          <rect x="24" y="29" width="16" height="10" rx="2" fill="#1e293b" stroke="#f59e0b" strokeWidth="1.1" />
          {/* NPN symbol */}
          <circle cx="66" cy="34" r="14" fill="#0f172a" stroke="#10b981" strokeWidth="1.3" />
          <line x1="61" y1="26" x2="61" y2="42" stroke="#e2e8f0" strokeWidth="2" />
          <line x1="54" y1="34" x2="61" y2="34" stroke="#e2e8f0" strokeWidth="1.4" />
          <line x1="61" y1="30" x2="73" y2="23" stroke="#e2e8f0" strokeWidth="1.4" />
          <line x1="61" y1="38" x2="73" y2="45" stroke="#e2e8f0" strokeWidth="1.4" />
          <polygon points="73,45 67,40 66,44" fill="#10b981" />
          <line x1="73" y1="23" x2="96" y2="23" stroke="#38bdf8" strokeWidth="1.5" />
          <line x1="73" y1="45" x2="73" y2="56" stroke="#94a3b8" strokeWidth="1.5" />
          {/* Output characteristic family inset */}
          <rect x="104" y="12" width="62" height="44" rx="4" fill="#020617" stroke="#334155" strokeWidth="1.2" />
          <path d="M 110 50 Q 116 40 124 39 L 160 37" fill="none" stroke="#fbbf24" strokeWidth="1.4" />
          <path d="M 110 50 Q 116 32 124 30 L 160 27" fill="none" stroke="#34d399" strokeWidth="1.4" />
          <path d="M 110 50 Q 116 23 124 21 L 160 17" fill="none" stroke="#38bdf8" strokeWidth="1.4" />
        </svg>
      );
    case 'af-amplifier':
      return (
        <svg viewBox="0 0 180 68" className="w-full h-16" aria-hidden="true">
          {/* Input sine + C1 */}
          <path d="M 12 34 Q 17 26 22 34 T 32 34" fill="none" stroke="#fbbf24" strokeWidth="1.4" />
          <line x1="36" y1="26" x2="36" y2="42" stroke="#fbbf24" strokeWidth="1.8" />
          <line x1="41" y1="26" x2="41" y2="42" stroke="#fbbf24" strokeWidth="1.8" />
          <line x1="41" y1="34" x2="54" y2="34" stroke="#f59e0b" strokeWidth="1.5" />
          {/* CE Transistor */}
          <circle cx="66" cy="34" r="13" fill="#0f172a" stroke="#10b981" strokeWidth="1.3" />
          <line x1="61" y1="26" x2="61" y2="42" stroke="#e2e8f0" strokeWidth="2" />
          <line x1="54" y1="34" x2="61" y2="34" stroke="#e2e8f0" strokeWidth="1.4" />
          <line x1="61" y1="30" x2="73" y2="23" stroke="#e2e8f0" strokeWidth="1.4" />
          <line x1="61" y1="38" x2="73" y2="45" stroke="#e2e8f0" strokeWidth="1.4" />
          <polygon points="73,45 67,40 66,44" fill="#10b981" />
          {/* Bode frequency response curve */}
          <rect x="98" y="12" width="68" height="44" rx="4" fill="#020617" stroke="#334155" strokeWidth="1.2" />
          <path d="M 104 48 Q 112 22 122 22 L 144 22 Q 154 22 161 48" fill="none" stroke="#38bdf8" strokeWidth="1.7" />
          <line x1="112" y1="28" x2="152" y2="28" stroke="#f59e0b" strokeWidth="1" strokeDasharray="3 2" />
        </svg>
      );
    case 'phase-shift-oscillator':
      return (
        <svg viewBox="0 0 180 68" className="w-full h-16" aria-hidden="true">
          {/* Inverting op-amp triangle */}
          <polygon points="36,16 36,42 66,29" fill="#111827" stroke="#10b981" strokeWidth="1.5" />
          <line x1="66" y1="29" x2="92" y2="29" stroke="#10b981" strokeWidth="1.6" />
          {/* 3-section RC feedback loop below */}
          <path d="M 80 29 L 80 54 L 22 54 L 22 29 L 36 29" fill="none" stroke="#f59e0b" strokeWidth="1.3" />
          {[36, 52, 68].map((x) => (
            <g key={x}>
              <line x1={x} y1="49" x2={x} y2="59" stroke="#38bdf8" strokeWidth="1.8" />
              <line x1={x + 4} y1="49" x2={x + 4} y2="59" stroke="#38bdf8" strokeWidth="1.8" />
            </g>
          ))}
          {/* Oscilloscope sine output */}
          <rect x="102" y="12" width="64" height="44" rx="4" fill="#020617" stroke="#334155" strokeWidth="1.2" />
          <path d="M 108 34 Q 115 16 122 34 T 136 34 T 150 34 T 160 34" fill="none" stroke="#34d399" strokeWidth="1.8" />
        </svg>
      );
    case 'hartley-colpitts-oscillator':
      return (
        <svg viewBox="0 0 180 68" className="w-full h-16" aria-hidden="true">
          {/* LC Tank with tapped inductor + split capacitors */}
          <rect x="18" y="14" width="70" height="40" rx="5" fill="#0f172a" stroke="#f59e0b" strokeWidth="1.2" strokeDasharray="3 2" />
          {/* Inductor coils */}
          <path d="M 26 26 C 26 20 34 20 34 26 C 34 20 42 20 42 26 C 42 20 50 20 50 26" fill="none" stroke="#fbbf24" strokeWidth="1.6" />
          <path d="M 56 26 C 56 20 64 20 64 26 C 64 20 72 20 72 26 C 72 20 80 20 80 26" fill="none" stroke="#fbbf24" strokeWidth="1.6" />
          <circle cx="53" cy="26" r="2.2" fill="#38bdf8" />
          {/* Split capacitors below */}
          <line x1="26" y1="44" x2="48" y2="44" stroke="#38bdf8" strokeWidth="1.4" />
          <line x1="48" y1="38" x2="48" y2="50" stroke="#38bdf8" strokeWidth="2" />
          <line x1="54" y1="38" x2="54" y2="50" stroke="#38bdf8" strokeWidth="2" />
          <line x1="54" y1="44" x2="80" y2="44" stroke="#38bdf8" strokeWidth="1.4" />
          {/* RF sine output */}
          <rect x="102" y="12" width="64" height="44" rx="4" fill="#020617" stroke="#334155" strokeWidth="1.2" />
          <path d="M 107 34 Q 112 16 117 34 T 127 34 T 137 34 T 147 34 T 157 34" fill="none" stroke="#38bdf8" strokeWidth="1.7" />
        </svg>
      );
    case 'transistor-radio-receiver':
      return (
        <svg viewBox="0 0 180 68" className="w-full h-16" aria-hidden="true">
          {/* Rod antenna + LC tank */}
          <line x1="24" y1="10" x2="24" y2="30" stroke="#e2e8f0" strokeWidth="1.6" />
          <line x1="16" y1="10" x2="32" y2="10" stroke="#e2e8f0" strokeWidth="1.4" />
          <path d="M 24 30 C 31 30 31 37 24 37 C 31 37 31 44 24 44 C 31 44 31 51 24 51" fill="none" stroke="#fbbf24" strokeWidth="1.6" />
          <line x1="24" y1="30" x2="48" y2="30" stroke="#f59e0b" strokeWidth="1.4" />
          <line x1="48" y1="30" x2="48" y2="38" stroke="#38bdf8" strokeWidth="1.4" />
          <line x1="41" y1="38" x2="55" y2="38" stroke="#38bdf8" strokeWidth="2" />
          <line x1="41" y1="44" x2="55" y2="44" stroke="#38bdf8" strokeWidth="2" />
          <line x1="48" y1="44" x2="48" y2="54" stroke="#64748b" strokeWidth="1.4" />
          <line x1="24" y1="54" x2="48" y2="54" stroke="#64748b" strokeWidth="1.4" />
          {/* Diode detector */}
          <line x1="48" y1="30" x2="64" y2="30" stroke="#f59e0b" strokeWidth="1.4" />
          <polygon points="64,24 64,36 74,30" fill="#0f172a" stroke="#f59e0b" strokeWidth="1.5" />
          <line x1="74" y1="24" x2="74" y2="36" stroke="#f59e0b" strokeWidth="1.8" />
          <line x1="74" y1="30" x2="92" y2="30" stroke="#34d399" strokeWidth="1.5" />
          {/* Selectivity bell peak screen */}
          <rect x="96" y="12" width="70" height="44" rx="4" fill="#020617" stroke="#334155" strokeWidth="1.2" />
          <path d="M 102 48 Q 124 46 131 18 Q 138 46 160 48" fill="none" stroke="#34d399" strokeWidth="1.8" />
          <line x1="118" y1="30" x2="144" y2="30" stroke="#f59e0b" strokeWidth="1.1" strokeDasharray="2 2" />
        </svg>
      );
    case 'transistor-radio-transmitter':
      return (
        <svg viewBox="0 0 180 68" className="w-full h-16" aria-hidden="true">
          {/* Modulator box & TX antenna */}
          <rect x="14" y="18" width="38" height="32" rx="4" fill="#0f172a" stroke="#f59e0b" strokeWidth="1.4" />
          <circle cx="33" cy="34" r="6" fill="none" stroke="#34d399" strokeWidth="1.3" />
          <line x1="52" y1="34" x2="70" y2="34" stroke="#34d399" strokeWidth="1.6" />
          <line x1="70" y1="14" x2="70" y2="52" stroke="#e2e8f0" strokeWidth="1.7" />
          <line x1="62" y1="14" x2="78" y2="14" stroke="#e2e8f0" strokeWidth="1.5" />
          <path d="M 78 24 Q 84 34 78 44 M 84 18 Q 92 34 84 50" fill="none" stroke="#38bdf8" strokeWidth="1.3" strokeDasharray="2 2" />
          {/* AM modulated envelope scope */}
          <rect x="98" y="12" width="68" height="44" rx="4" fill="#020617" stroke="#334155" strokeWidth="1.2" />
          <path d="M 103 20 Q 117 29 132 20 Q 147 29 161 20" fill="none" stroke="#fbbf24" strokeWidth="1.4" />
          <path d="M 103 48 Q 117 39 132 48 Q 147 39 161 48" fill="none" stroke="#fbbf24" strokeWidth="1.4" />
          <path d="M 103 34 L 107 22 L 111 45 L 115 26 L 119 41 L 123 27 L 127 42 L 131 21 L 135 47 L 139 25 L 143 42 L 147 28 L 151 41 L 155 24 L 159 45" fill="none" stroke="#34d399" strokeWidth="1.2" />
        </svg>
      );
    case 'fet-mosfet-characteristics':
      return (
        <svg viewBox="0 0 180 68" className="w-full h-16" aria-hidden="true">
          {/* FET symbol left */}
          <circle cx="46" cy="34" r="19" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.5" />
          <line x1="40" y1="22" x2="40" y2="46" stroke="#e2e8f0" strokeWidth="2.2" />
          <line x1="20" y1="34" x2="36" y2="34" stroke="#fbbf24" strokeWidth="1.6" />
          <polygon points="39,34 33,31 33,37" fill="#fbbf24" />
          <polyline points="40,26 52,26 52,11" fill="none" stroke="#34d399" strokeWidth="1.6" />
          <polyline points="40,42 52,42 52,57" fill="none" stroke="#94a3b8" strokeWidth="1.6" />
          {/* Drain family curves right */}
          <rect x="86" y="10" width="80" height="48" rx="4" fill="#020617" stroke="#334155" strokeWidth="1.2" />
          <path d="M 94 50 Q 102 22 120 20 L 158 18" fill="none" stroke="#38bdf8" strokeWidth="1.6" />
          <path d="M 94 50 Q 104 33 122 31 L 158 29" fill="none" stroke="#34d399" strokeWidth="1.6" />
          <path d="M 94 50 Q 106 42 124 41 L 158 40" fill="none" stroke="#fbbf24" strokeWidth="1.6" />
        </svg>
      );
    case 'ujt-characteristics':
      return (
        <svg viewBox="0 0 180 68" className="w-full h-16" aria-hidden="true">
          {/* UJT symbol left */}
          <circle cx="46" cy="34" r="19" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.5" />
          <line x1="43" y1="20" x2="43" y2="48" stroke="#e2e8f0" strokeWidth="2.4" />
          <polyline points="43,25 53,25 53,10" fill="none" stroke="#38bdf8" strokeWidth="1.6" />
          <polyline points="43,43 53,43 53,58" fill="none" stroke="#94a3b8" strokeWidth="1.6" />
          <polyline points="20,34 34,34 41,38" fill="none" stroke="#fbbf24" strokeWidth="1.7" />
          <polygon points="42,39 36,39 38,34" fill="#fbbf24" />
          {/* Negative resistance S-curve + sawtooth inset right */}
          <rect x="86" y="10" width="80" height="48" rx="4" fill="#020617" stroke="#334155" strokeWidth="1.2" />
          <path d="M 94 52 L 144 48 Q 116 38 112 24 L 119 14" fill="none" stroke="#34d399" strokeWidth="1.8" />
          <circle cx="144" cy="48" r="2.6" fill="#fbbf24" />
          <circle cx="112" cy="24" r="2.6" fill="#38bdf8" />
        </svg>
      );
    case 'gm-counter-plateau':
      return (
        <svg viewBox="0 0 180 68" className="w-full h-16" aria-hidden="true">
          {/* Cylindrical GM Tube left */}
          <rect x="20" y="14" width="32" height="36" rx="4" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.5" />
          <line x1="36" y1="14" x2="36" y2="44" stroke="#fbbf24" strokeWidth="1.8" />
          <rect x="24" y="48" width="24" height="3.5" rx="1" fill="#38bdf8" fillOpacity="0.5" />
          {/* Source disc below */}
          <rect x="26" y="57" width="20" height="6" rx="1.5" fill="#78350f" stroke="#f59e0b" strokeWidth="1.2" />
          {/* Plateau curve right */}
          <rect x="74" y="10" width="92" height="48" rx="4" fill="#020617" stroke="#334155" strokeWidth="1.2" />
          <rect x="104" y="14" width="38" height="40" fill="#10b981" fillOpacity="0.14" />
          <path d="M 80 52 L 94 52 L 104 28 L 142 25 L 156 14" fill="none" stroke="#34d399" strokeWidth="1.8" />
          <line x1="123" y1="14" x2="123" y2="54" stroke="#fbbf24" strokeWidth="1.1" strokeDasharray="2 2" />
        </svg>
      );
    case 'inverse-square-law-gamma':
      return (
        <svg viewBox="0 0 180 68" className="w-full h-16" aria-hidden="true">
          {/* Horizontal GM tube at 0 cm + sliding gamma source on ruler */}
          <rect x="14" y="20" width="30" height="18" rx="3" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.4" />
          <line x1="14" y1="29" x2="38" y2="29" stroke="#fbbf24" strokeWidth="1.4" />
          <rect x="44" y="22" width="3" height="14" fill="#38bdf8" />
          <line x1="14" y1="48" x2="96" y2="48" stroke="#64748b" strokeWidth="2" />
          {/* Diverging rays from source at right */}
          <line x1="82" y1="29" x2="48" y2="22" stroke="#fbbf24" strokeWidth="1.1" strokeDasharray="2 2" />
          <line x1="82" y1="29" x2="48" y2="29" stroke="#fbbf24" strokeWidth="1.3" strokeDasharray="2 2" />
          <line x1="82" y1="29" x2="48" y2="36" stroke="#fbbf24" strokeWidth="1.1" strokeDasharray="2 2" />
          <rect x="81" y="21" width="9" height="16" rx="2" fill="#78350f" stroke="#f59e0b" strokeWidth="1.3" />
          <line x1="85.5" y1="37" x2="85.5" y2="48" stroke="#94a3b8" strokeWidth="1.6" />
          {/* Linear R_net vs 1/r^2 mini plot right */}
          <rect x="106" y="10" width="60" height="48" rx="4" fill="#020617" stroke="#334155" strokeWidth="1.2" />
          <line x1="114" y1="50" x2="158" y2="18" stroke="#f59e0b" strokeWidth="1.8" />
          <circle cx="122" cy="44" r="2.3" fill="#38bdf8" />
          <circle cx="136" cy="34" r="2.3" fill="#38bdf8" />
          <circle cx="152" cy="22" r="2.3" fill="#38bdf8" />
        </svg>
      );
    case 'gamma-absorption-coefficient':
      return (
        <svg viewBox="0 0 180 68" className="w-full h-16" aria-hidden="true">
          {/* Vertical GM tube, stacked metal plates, source below */}
          <rect x="24" y="8" width="26" height="16" rx="3" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.3" />
          <line x1="37" y1="8" x2="37" y2="21" stroke="#fbbf24" strokeWidth="1.4" />
          {/* Metal absorber plates */}
          <rect x="18" y="33" width="38" height="4.5" rx="1" fill="#64748b" stroke="#cbd5e1" strokeWidth="0.9" />
          <rect x="18" y="39" width="38" height="4.5" rx="1" fill="#64748b" stroke="#cbd5e1" strokeWidth="0.9" />
          {/* Gamma beam attenuated */}
          <line x1="37" y1="56" x2="37" y2="44" stroke="#fbbf24" strokeWidth="1.6" strokeDasharray="2 1.5" />
          <line x1="37" y1="32" x2="37" y2="25" stroke="#34d399" strokeOpacity="0.65" strokeWidth="1.3" strokeDasharray="2 1.5" />
          <rect x="27" y="56" width="20" height="6" rx="1.5" fill="#78350f" stroke="#f59e0b" strokeWidth="1.2" />
          {/* Semi-log downward straight line plot right */}
          <rect x="74" y="10" width="92" height="48" rx="4" fill="#020617" stroke="#334155" strokeWidth="1.2" />
          <line x1="84" y1="18" x2="156" y2="50" stroke="#34d399" strokeWidth="1.8" />
          <circle cx="88" cy="20" r="2.3" fill="#38bdf8" />
          <circle cx="110" cy="30" r="2.3" fill="#38bdf8" />
          <circle cx="132" cy="40" r="2.3" fill="#38bdf8" />
          <circle cx="152" cy="48" r="2.3" fill="#38bdf8" />
        </svg>
      );
    case 'photoelectric-effect':
      return (
        <svg viewBox="0 0 180 68" className="w-full h-16" aria-hidden="true">
          {/* Optical beam + filter + quartz photocell left */}
          <rect x="12" y="23" width="14" height="22" rx="3" fill="#1e293b" stroke="#fbbf24" strokeWidth="1.2" />
          <rect x="33" y="21" width="6" height="26" rx="2" fill="#8b5cf6" stroke="#e2e8f0" strokeWidth="1" />
          <line x1="39" y1="34" x2="80" y2="34" stroke="#8b5cf6" strokeWidth="2.2" strokeDasharray="4 2" />
          <rect x="48" y="16" width="44" height="36" rx="16" fill="#0f172a" fillOpacity="0.7" stroke="#64748b" strokeWidth="1.3" />
          <line x1="60" y1="26" x2="60" y2="42" stroke="#fbbf24" strokeWidth="2" />
          <path d="M 79 23 Q 86 34 79 45" fill="none" stroke="#38bdf8" strokeWidth="2.5" strokeLinecap="round" />
          {/* V_0 vs frequency graph with spectral colored dots right */}
          <rect x="102" y="10" width="64" height="48" rx="4" fill="#020617" stroke="#334155" strokeWidth="1.2" />
          <line x1="112" y1="50" x2="156" y2="18" stroke="#f59e0b" strokeWidth="1.8" />
          <circle cx="116" cy="47" r="2.5" fill="#22c55e" />
          <circle cx="134" cy="34" r="2.5" fill="#3b82f6" />
          <circle cx="152" cy="21" r="2.5" fill="#a855f7" />
        </svg>
      );
    case 'band-gap-semiconductor':
      return (
        <svg viewBox="0 0 180 68" className="w-full h-16" aria-hidden="true">
          {/* Heated oil bath + Ge diode left */}
          <rect x="16" y="16" width="52" height="40" rx="5" fill="#1c1917" stroke="#f59e0b" strokeWidth="1.3" />
          <rect x="20" y="28" width="44" height="24" rx="3" fill="#b45309" fillOpacity="0.35" />
          <line x1="42" y1="20" x2="42" y2="48" stroke="#38bdf8" strokeWidth="1.6" />
          <polygon points="36,34 48,34 42,42" fill="#38bdf8" />
          <line x1="36" y1="42" x2="48" y2="42" stroke="#e2e8f0" strokeWidth="1.5" />
          {/* Arrhenius straight line ln(Is) vs 1000/T right */}
          <rect x="82" y="10" width="84" height="48" rx="4" fill="#020617" stroke="#334155" strokeWidth="1.2" />
          <line x1="92" y1="18" x2="156" y2="50" stroke="#34d399" strokeWidth="1.8" />
          <circle cx="96" cy="20" r="2.3" fill="#f59e0b" />
          <circle cx="116" cy="30" r="2.3" fill="#f59e0b" />
          <circle cx="136" cy="40" r="2.3" fill="#f59e0b" />
          <circle cx="152" cy="48" r="2.3" fill="#f59e0b" />
        </svg>
      );
    case 'hall-effect':
      return (
        <svg viewBox="0 0 180 68" className="w-full h-16" aria-hidden="true">
          {/* Magnet poles + Hall slab left */}
          <rect x="16" y="10" width="54" height="10" rx="2" fill="#7f1d1d" stroke="#f87171" strokeWidth="1.1" />
          <rect x="16" y="48" width="54" height="10" rx="2" fill="#1e3a8a" stroke="#60a5fa" strokeWidth="1.1" />
          <rect x="24" y="27" width="38" height="14" rx="2" fill="#0f172a" stroke="#34d399" strokeWidth="1.4" />
          <line x1="12" y1="34" x2="74" y2="34" stroke="#f59e0b" strokeWidth="1.3" strokeDasharray="3 2" />
          {/* Linear V_H vs B graph right */}
          <rect x="88" y="10" width="78" height="48" rx="4" fill="#020617" stroke="#334155" strokeWidth="1.2" />
          <line x1="96" y1="34" x2="158" y2="34" stroke="#334155" strokeWidth="1" />
          <line x1="98" y1="34" x2="156" y2="18" stroke="#38bdf8" strokeWidth="1.8" />
          <circle cx="116" cy="29" r="2.2" fill="#34d399" />
          <circle cx="136" cy="23.5" r="2.2" fill="#34d399" />
          <circle cx="154" cy="18.5" r="2.2" fill="#34d399" />
        </svg>
      );
    case 'franck-hertz-experiment':
      return (
        <svg viewBox="0 0 180 68" className="w-full h-16" aria-hidden="true">
          {/* Tube with luminous bands left */}
          <rect x="12" y="18" width="60" height="32" rx="12" fill="#0f172a" stroke="#94a3b8" strokeWidth="1.3" />
          <rect x="28" y="22" width="5" height="24" rx="2" fill="#a855f7" fillOpacity="0.45" />
          <rect x="42" y="22" width="5" height="24" rx="2" fill="#a855f7" fillOpacity="0.45" />
          <line x1="20" y1="24" x2="20" y2="44" stroke="#fb923c" strokeWidth="2" />
          <line x1="56" y1="22" x2="56" y2="46" stroke="#38bdf8" strokeWidth="1.5" strokeDasharray="3 2" />
          <rect x="63" y="25" width="3" height="18" fill="#34d399" />
          {/* Periodic peaks & dips curve right */}
          <rect x="82" y="10" width="84" height="48" rx="4" fill="#020617" stroke="#334155" strokeWidth="1.2" />
          <polyline
            fill="none"
            stroke="#38bdf8"
            strokeWidth="1.8"
            points="88,52 100,32 106,44 120,24 128,38 142,18 150,32 160,14"
          />
          <circle cx="100" cy="32" r="2.2" fill="#f59e0b" />
          <circle cx="120" cy="24" r="2.2" fill="#f59e0b" />
          <circle cx="142" cy="18" r="2.2" fill="#f59e0b" />
        </svg>
      );
    case 'e-by-m-electron':
      return (
        <svg viewBox="0 0 180 68" className="w-full h-16" aria-hidden="true">
          {/* Helmholtz coil + glowing circular electron beam left */}
          <circle cx="46" cy="34" r="24" fill="none" stroke="#f59e0b" strokeWidth="2.4" strokeDasharray="5 2" />
          <circle cx="46" cy="34" r="19" fill="#060c1a" stroke="#94a3b8" strokeWidth="1.2" />
          <circle cx="46" cy="31" r="10.5" fill="none" stroke="#38bdf8" strokeWidth="2" />
          <line x1="46" y1="31" x2="56.5" y2="31" stroke="#34d399" strokeWidth="1.2" strokeDasharray="2 1.5" />
          {/* Linear 1/r^2 vs B^2 graph right */}
          <rect x="84" y="10" width="82" height="48" rx="4" fill="#020617" stroke="#334155" strokeWidth="1.2" />
          <line x1="94" y1="50" x2="156" y2="18" stroke="#34d399" strokeWidth="1.8" />
          <circle cx="104" cy="45" r="2.3" fill="#38bdf8" />
          <circle cx="126" cy="33.5" r="2.3" fill="#38bdf8" />
          <circle cx="148" cy="22" r="2.3" fill="#38bdf8" />
        </svg>
      );
    case 'stefan-boltzmann-law':
      return (
        <svg viewBox="0 0 180 68" className="w-full h-16" aria-hidden="true">
          {/* Evacuated chamber with glowing disc left */}
          <rect x="16" y="12" width="56" height="44" rx="6" fill="#060c1a" stroke="#64748b" strokeWidth="1.3" />
          <circle cx="44" cy="34" r="11" fill="#f97316" stroke="#fde047" strokeWidth="1.6" />
          <line x1="25" y1="34" x2="31" y2="34" stroke="#fbbf24" strokeWidth="1.3" strokeDasharray="2 1.5" />
          <line x1="57" y1="34" x2="63" y2="34" stroke="#fbbf24" strokeWidth="1.3" strokeDasharray="2 1.5" />
          <line x1="44" y1="16" x2="44" y2="21" stroke="#fbbf24" strokeWidth="1.3" strokeDasharray="2 1.5" />
          <line x1="44" y1="47" x2="44" y2="52" stroke="#fbbf24" strokeWidth="1.3" strokeDasharray="2 1.5" />
          {/* Log-log slope 4 straight line right */}
          <rect x="84" y="10" width="82" height="48" rx="4" fill="#020617" stroke="#334155" strokeWidth="1.2" />
          <line x1="94" y1="50" x2="156" y2="16" stroke="#f59e0b" strokeWidth="1.8" />
          <circle cx="104" cy="44.5" r="2.3" fill="#38bdf8" />
          <circle cx="126" cy="32.5" r="2.3" fill="#38bdf8" />
          <circle cx="148" cy="20.5" r="2.3" fill="#38bdf8" />
        </svg>
      );
    case 'counter-and-shift-register':
      return (
        <svg viewBox="0 0 180 68" className="w-full h-16" aria-hidden="true">
          {/* 4 JK Flip-Flops + glowing LEDs */}
          {[14, 48, 82, 116].map((x, idx) => (
            <g key={x}>
              <circle cx={x + 12} cy="13" r="4.5" fill={idx % 2 === 0 ? '#10b981' : '#1e293b'} stroke={idx % 2 === 0 ? '#a7f3d0' : '#64748b'} strokeWidth="1.2" />
              <line x1={x + 12} y1="17.5" x2={x + 12} y2="23" stroke="#64748b" strokeWidth="1.2" />
              <rect x={x} y="23" width="24" height="24" rx="3" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.3" />
              <text x={x + 12} y="38" textAnchor="middle" fill="#e2e8f0" fontSize="8" fontFamily="monospace" fontWeight="700">
                Q{3 - idx}
              </text>
              {idx < 3 && <line x1={x + 24} y1="35" x2={x + 34} y2="35" stroke="#f59e0b" strokeWidth="1.4" />}
            </g>
          ))}
          {/* Clock pulse bus */}
          <line x1="26" y1="54" x2="128" y2="54" stroke="#38bdf8" strokeWidth="1.4" />
          <path d="M 146 54 L 152 54 L 152 44 L 159 44 L 159 54 L 166 54 L 166 44 L 172 44" fill="none" stroke="#34d399" strokeWidth="1.5" />
        </svg>
      );
    case 'multiplexer-and-demultiplexer':
      return (
        <svg viewBox="0 0 180 68" className="w-full h-16" aria-hidden="true">
          {/* 4 Input lines into trapezoid 4:1 MUX */}
          {[14, 24, 34, 44].map((y, idx) => (
            <line key={y} x1="18" y1={y} x2="54" y2={y} stroke={idx === 2 ? '#34d399' : '#64748b'} strokeWidth={idx === 2 ? '2' : '1.2'} />
          ))}
          <polygon points="54,10 106,20 106,38 54,48" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.5" />
          <path d="M 54 34 C 74 34, 86 29, 106 29" fill="none" stroke="#34d399" strokeWidth="2.1" />
          <line x1="106" y1="29" x2="140" y2="29" stroke="#34d399" strokeWidth="2" />
          <circle cx="150" cy="29" r="7.5" fill="#10b981" stroke="#a7f3d0" strokeWidth="1.4" />
          {/* Select lines S1 S0 */}
          <line x1="72" y1="45" x2="72" y2="59" stroke="#fbbf24" strokeWidth="1.5" />
          <line x1="88" y1="42" x2="88" y2="59" stroke="#fbbf24" strokeWidth="1.5" />
        </svg>
      );
    case 'adc-and-dac':
      return (
        <svg viewBox="0 0 180 68" className="w-full h-16" aria-hidden="true">
          {/* R-2R Ladder block left */}
          <rect x="14" y="14" width="54" height="40" rx="5" fill="#0f172a" stroke="#fbbf24" strokeWidth="1.3" />
          <line x1="22" y1="24" x2="52" y2="24" stroke="#34d399" strokeWidth="1.4" />
          <line x1="22" y1="34" x2="52" y2="34" stroke="#64748b" strokeWidth="1.4" />
          <line x1="22" y1="44" x2="52" y2="44" stroke="#34d399" strokeWidth="1.4" />
          <line x1="52" y1="20" x2="52" y2="48" stroke="#fbbf24" strokeWidth="1.8" />
          <line x1="68" y1="34" x2="84" y2="34" stroke="#38bdf8" strokeWidth="1.6" />
          {/* Staircase transfer graph right */}
          <rect x="84" y="10" width="82" height="48" rx="4" fill="#020617" stroke="#334155" strokeWidth="1.2" />
          <path d="M 92 50 L 104 50 L 104 42 L 118 42 L 118 34 L 132 34 L 132 26 L 146 26 L 146 18 L 158 18" fill="none" stroke="#38bdf8" strokeWidth="1.8" />
          <line x1="92" y1="50" x2="158" y2="18" stroke="#fbbf24" strokeWidth="1.1" strokeDasharray="3 2" />
        </svg>
      );
    case 'op-amp-inverting-non-inverting':
      return (
        <svg viewBox="0 0 180 76" className="w-full h-[76px]" aria-hidden="true">
          {/* Left: IC 741 Op-Amp with R1 & Rf feedback loop */}
          <line x1="12" y1="30" x2="26" y2="30" stroke="#38bdf8" strokeWidth="1.5" />
          <rect x="26" y="25" width="18" height="10" rx="2" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.2" />
          <line x1="44" y1="30" x2="56" y2="30" stroke="#38bdf8" strokeWidth="1.5" />
          <path d="M 50 30 L 50 13 L 62 13" fill="none" stroke="#fbbf24" strokeWidth="1.3" />
          <rect x="62" y="8" width="20" height="10" rx="2" fill="#0f172a" stroke="#fbbf24" strokeWidth="1.2" />
          <path d="M 82 13 L 94 13 L 94 38" fill="none" stroke="#fbbf24" strokeWidth="1.3" />
          <polygon points="56,22 56,54 88,38" fill="#0f172a" stroke="#34d399" strokeWidth="1.6" />
          <text x="61" y="33" fill="#fbbf24" fontSize="8" fontFamily="IBM Plex Mono, monospace" fontWeight="700">−</text>
          <text x="61" y="48" fill="#38bdf8" fontSize="8" fontFamily="IBM Plex Mono, monospace" fontWeight="700">+</text>
          <line x1="88" y1="38" x2="100" y2="38" stroke="#34d399" strokeWidth="1.6" />
          <text x="52" y="67" textAnchor="middle" fill="#bae6fd" fontSize="6.6" fontFamily="IBM Plex Mono, monospace">IC 741 · R_f/R₁</text>
          {/* Right: Dual-trace 180° inverted sine waves */}
          <rect x="104" y="10" width="66" height="56" rx="5" fill="#041512" stroke="#10b981" strokeWidth="1.3" />
          <line x1="108" y1="38" x2="166" y2="38" stroke="#115e59" strokeWidth="1" />
          <path d="M 110 38 Q 124 24 138 38 Q 152 52 166 38" fill="none" stroke="#38bdf8" strokeWidth="1.4" strokeDasharray="3 2" />
          <path d="M 110 38 Q 124 58 138 38 Q 152 18 166 38" fill="none" stroke="#fbbf24" strokeWidth="2" />
          <text x="137" y="62" textAnchor="middle" fill="#fde68a" fontSize="6.5" fontFamily="IBM Plex Mono, monospace">180° / 0°</text>
        </svg>
      );
    case 'op-amp-integrator-differentiator':
      return (
        <svg viewBox="0 0 180 76" className="w-full h-[76px]" aria-hidden="true">
          {/* Left: Op-Amp with R input & C feedback */}
          <line x1="12" y1="30" x2="24" y2="30" stroke="#38bdf8" strokeWidth="1.5" />
          <rect x="24" y="25" width="18" height="10" rx="2" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.2" />
          <line x1="42" y1="30" x2="54" y2="30" stroke="#38bdf8" strokeWidth="1.5" />
          <path d="M 48 30 L 48 13 L 66 13" fill="none" stroke="#fbbf24" strokeWidth="1.3" />
          <line x1="66" y1="7" x2="66" y2="19" stroke="#fbbf24" strokeWidth="2.1" />
          <line x1="72" y1="7" x2="72" y2="19" stroke="#fbbf24" strokeWidth="2.1" />
          <path d="M 72 13 L 92 13 L 92 38" fill="none" stroke="#fbbf24" strokeWidth="1.3" />
          <polygon points="54,22 54,54 86,38" fill="#0f172a" stroke="#34d399" strokeWidth="1.6" />
          <line x1="86" y1="38" x2="98" y2="38" stroke="#34d399" strokeWidth="1.6" />
          <text x="52" y="67" textAnchor="middle" fill="#fde68a" fontSize="6.6" fontFamily="IBM Plex Mono, monospace">∫ / d/dt · RC</text>
          {/* Right: Dual-trace Square -> Triangle waveform */}
          <rect x="104" y="10" width="66" height="56" rx="5" fill="#041512" stroke="#38bdf8" strokeWidth="1.3" />
          <line x1="108" y1="38" x2="166" y2="38" stroke="#1e293b" strokeWidth="1" />
          <path d="M 110 24 L 128 24 L 128 52 L 146 52 L 146 24 L 164 24" fill="none" stroke="#38bdf8" strokeWidth="1.3" strokeDasharray="3 2" />
          <path d="M 110 22 L 128 54 L 146 22 L 164 54" fill="none" stroke="#fbbf24" strokeWidth="2" strokeLinejoin="round" />
          <text x="137" y="62" textAnchor="middle" fill="#6ee7b7" fontSize="6.3" fontFamily="IBM Plex Mono, monospace">Sq ↔ Tri</text>
        </svg>
      );
    case 'numerical-differentiation-interpolation':
      return (
        <svg viewBox="0 0 180 76" className="w-full h-[76px]" aria-hidden="true">
          {/* Left: Finite-difference secant vs curve */}
          <rect x="10" y="10" width="76" height="56" rx="5" fill="#041512" stroke="#34d399" strokeWidth="1.2" />
          <path d="M 18 54 Q 44 18 78 24" fill="none" stroke="#94a3b8" strokeWidth="1.4" />
          <line x1="28" y1="44" x2="68" y2="23" stroke="#10b981" strokeWidth="2" />
          <line x1="46" y1="31" x2="68" y2="23" stroke="#38bdf8" strokeWidth="1.5" strokeDasharray="3 2" />
          <circle cx="28" cy="44" r="2.4" fill="#10b981" />
          <circle cx="46" cy="31" r="2.6" fill="#fbbf24" />
          <circle cx="68" cy="23" r="2.4" fill="#38bdf8" />
          <text x="48" y="62" textAnchor="middle" fill="#6ee7b7" fontSize="6.4" fontFamily="IBM Plex Mono, monospace">D_f / D_c</text>
          {/* Right: Lagrange curve through tabulated nodes */}
          <rect x="94" y="10" width="76" height="56" rx="5" fill="#0b1120" stroke="#fbbf24" strokeWidth="1.2" />
          <path d="M 102 52 C 118 22, 142 46, 162 18" fill="none" stroke="#fbbf24" strokeWidth="1.9" />
          <circle cx="102" cy="52" r="2.3" fill="#38bdf8" />
          <circle cx="120" cy="34" r="2.3" fill="#38bdf8" />
          <circle cx="142" cy="36" r="2.3" fill="#38bdf8" />
          <circle cx="162" cy="18" r="2.3" fill="#38bdf8" />
          <circle cx="131" cy="34" r="3" fill="#10b981" stroke="#f8fafc" strokeWidth="0.9" />
          <text x="132" y="62" textAnchor="middle" fill="#fde68a" fontSize="6.4" fontFamily="IBM Plex Mono, monospace">Lagrange P_n(x)</text>
        </svg>
      );
    case 'gauss-elimination-linear-equations':
      return (
        <svg viewBox="0 0 180 76" className="w-full h-[76px]" aria-hidden="true">
          {/* Left: Augmented matrix [A|b] -> Upper triangular [U|c] */}
          <rect x="10" y="10" width="90" height="56" rx="5" fill="#0b1120" stroke="#38bdf8" strokeWidth="1.2" />
          <line x1="74" y1="16" x2="74" y2="54" stroke="#fbbf24" strokeWidth="1.1" strokeDasharray="2 2" />
          {/* Pivot diagonal */}
          <rect x="18" y="18" width="14" height="9" rx="1.5" fill="#78350f" stroke="#fbbf24" strokeWidth="0.8" />
          <rect x="36" y="30" width="14" height="9" rx="1.5" fill="#78350f" stroke="#fbbf24" strokeWidth="0.8" />
          <rect x="54" y="42" width="14" height="9" rx="1.5" fill="#78350f" stroke="#fbbf24" strokeWidth="0.8" />
          {/* Eliminated zeros below diagonal */}
          <text x="25" y="37" textAnchor="middle" fill="#34d399" fontSize="7.5" fontFamily="IBM Plex Mono, monospace" fontWeight="700">0</text>
          <text x="25" y="49" textAnchor="middle" fill="#34d399" fontSize="7.5" fontFamily="IBM Plex Mono, monospace" fontWeight="700">0</text>
          <text x="43" y="49" textAnchor="middle" fill="#34d399" fontSize="7.5" fontFamily="IBM Plex Mono, monospace" fontWeight="700">0</text>
          {/* Upper entries & b */}
          <text x="86" y="25" textAnchor="middle" fill="#7dd3fc" fontSize="7" fontFamily="IBM Plex Mono, monospace">c₁</text>
          <text x="86" y="37" textAnchor="middle" fill="#7dd3fc" fontSize="7" fontFamily="IBM Plex Mono, monospace">c₂</text>
          <text x="86" y="49" textAnchor="middle" fill="#7dd3fc" fontSize="7" fontFamily="IBM Plex Mono, monospace">c₃</text>
          <text x="55" y="62" textAnchor="middle" fill="#bae6fd" fontSize="6.3" fontFamily="IBM Plex Mono, monospace">[U | c] Pivot</text>
          {/* Right: Solution verification bars */}
          <rect x="108" y="10" width="62" height="56" rx="5" fill="#041512" stroke="#10b981" strokeWidth="1.2" />
          <rect x="116" y="30" width="9" height="22" rx="1.5" fill="#38bdf8" />
          <rect x="126" y="30" width="9" height="22" rx="1.5" fill="#10b981" />
          <rect x="142" y="20" width="9" height="32" rx="1.5" fill="#38bdf8" />
          <rect x="152" y="20" width="9" height="32" rx="1.5" fill="#10b981" />
          <text x="139" y="62" textAnchor="middle" fill="#6ee7b7" fontSize="6.4" fontFamily="IBM Plex Mono, monospace">Ax = b</text>
        </svg>
      );
    case 'ode-runge-kutta':
      return (
        <svg viewBox="0 0 180 76" className="w-full h-[76px]" aria-hidden="true">
          {/* Left: RK4 4-slope stage block */}
          <rect x="10" y="10" width="70" height="56" rx="5" fill="#0b1120" stroke="#34d399" strokeWidth="1.2" />
          <text x="45" y="23" textAnchor="middle" fill="#7dd3fc" fontSize="6.6" fontFamily="IBM Plex Mono, monospace" fontWeight="700">k₁ k₂ k₃ k₄</text>
          <rect x="18" y="28" width="12" height="16" rx="2" fill="#0c4a6e" stroke="#38bdf8" strokeWidth="0.9" />
          <rect x="33" y="25" width="12" height="19" rx="2" fill="#064e3b" stroke="#10b981" strokeWidth="0.9" />
          <rect x="48" y="25" width="12" height="19" rx="2" fill="#064e3b" stroke="#10b981" strokeWidth="0.9" />
          <rect x="63" y="28" width="10" height="16" rx="2" fill="#78350f" stroke="#fbbf24" strokeWidth="0.9" />
          <text x="45" y="59" textAnchor="middle" fill="#6ee7b7" fontSize="6.3" fontFamily="IBM Plex Mono, monospace">RK4 O(h⁴)</text>
          {/* Right: Euler vs RK4 vs Exact solution curves */}
          <rect x="88" y="10" width="82" height="56" rx="5" fill="#041512" stroke="#fbbf24" strokeWidth="1.2" />
          <path d="M 96 54 Q 124 48 162 18" fill="none" stroke="#fbbf24" strokeWidth="2.4" strokeDasharray="3 2" />
          <path d="M 96 54 Q 124 48 162 18" fill="none" stroke="#10b981" strokeWidth="1.6" />
          <path d="M 96 54 L 118 50 L 140 42 L 162 30" fill="none" stroke="#38bdf8" strokeWidth="1.5" strokeDasharray="4 2" />
          <circle cx="162" cy="18" r="2.6" fill="#10b981" />
          <circle cx="162" cy="30" r="2.4" fill="#38bdf8" />
          <text x="129" y="62" textAnchor="middle" fill="#fde68a" fontSize="6.3" fontFamily="IBM Plex Mono, monospace">Euler vs RK4</text>
        </svg>
      );
    case 'curve-fitting-least-squares':
      return (
        <svg viewBox="0 0 180 76" className="w-full h-[76px]" aria-hidden="true">
          {/* Left: Scatter points + fitted curve + vertical residual stems */}
          <rect x="10" y="10" width="90" height="56" rx="5" fill="#0b1120" stroke="#10b981" strokeWidth="1.2" />
          <path d="M 18 52 Q 55 44 92 18" fill="none" stroke="#10b981" strokeWidth="2" />
          {[
            { x: 22, y: 47, yh: 50 },
            { x: 38, y: 49, yh: 45 },
            { x: 54, y: 36, yh: 39 },
            { x: 70, y: 34, yh: 31 },
            { x: 86, y: 20, yh: 22 },
          ].map((p, i) => (
            <g key={i}>
              <line x1={p.x} y1={p.y} x2={p.x} y2={p.yh} stroke="#f43f5e" strokeWidth="1.1" strokeDasharray="2 1" />
              <circle cx={p.x} cy={p.y} r="2.4" fill="#fbbf24" />
            </g>
          ))}
          <text x="55" y="62" textAnchor="middle" fill="#6ee7b7" fontSize="6.3" fontFamily="IBM Plex Mono, monospace">ŷ(x) · R²</text>
          {/* Right: Residual plot around zero */}
          <rect x="108" y="10" width="62" height="56" rx="5" fill="#041512" stroke="#38bdf8" strokeWidth="1.2" />
          <line x1="114" y1="36" x2="164" y2="36" stroke="#fbbf24" strokeWidth="1.1" strokeDasharray="3 2" />
          {[
            { x: 119, y: 27 },
            { x: 130, y: 44 },
            { x: 141, y: 29 },
            { x: 152, y: 43 },
            { x: 161, y: 31 },
          ].map((r, i) => (
            <g key={i}>
              <line x1={r.x} y1="36" x2={r.x} y2={r.y} stroke="#38bdf8" strokeWidth="1.4" />
              <circle cx={r.x} cy={r.y} r="2.2" fill="#38bdf8" />
            </g>
          ))}
          <text x="139" y="62" textAnchor="middle" fill="#bae6fd" fontSize="6.3" fontFamily="IBM Plex Mono, monospace">Residuals rᵢ</text>
        </svg>
      );
    case 'four-probe-resistivity':
      return (
        <svg viewBox="0 0 180 76" className="w-full h-[76px]" aria-hidden="true">
          {/* Left: Collinear 4 probes on semiconductor wafer */}
          <rect x="10" y="10" width="90" height="56" rx="5" fill="#0b1120" stroke="#38bdf8" strokeWidth="1.2" />
          {/* Probe bridge + 4 equally spaced needles */}
          <rect x="24" y="20" width="62" height="7" rx="2" fill="#1e293b" stroke="#64748b" strokeWidth="1" />
          {[32, 47, 63, 78].map((px, i) => (
            <line
              key={px}
              x1={px}
              y1="27"
              x2={px}
              y2="43"
              stroke={i === 0 || i === 3 ? '#38bdf8' : '#fbbf24'}
              strokeWidth="1.8"
            />
          ))}
          {/* Semiconductor wafer + insulating base */}
          <rect x="20" y="43" width="70" height="9" rx="1.5" fill="#1e293b" stroke="#10b981" strokeWidth="1.2" />
          <rect x="16" y="52" width="78" height="4" rx="1" fill="#334155" />
          <text x="55" y="63" textAnchor="middle" fill="#6ee7b7" fontSize="6.1" fontFamily="IBM Plex Mono, monospace">4-Probe · W/s</text>
          {/* Right: Linear V vs I plot */}
          <rect x="106" y="10" width="64" height="56" rx="5" fill="#041512" stroke="#10b981" strokeWidth="1.2" />
          <line x1="114" y1="52" x2="162" y2="52" stroke="#475569" strokeWidth="1" />
          <line x1="114" y1="18" x2="114" y2="52" stroke="#475569" strokeWidth="1" />
          <line x1="118" y1="48" x2="158" y2="20" stroke="#38bdf8" strokeWidth="1.9" />
          {[
            { x: 124, y: 44 },
            { x: 138, y: 34 },
            { x: 152, y: 24 },
          ].map((p, i) => (
            <circle key={i} cx={p.x} cy={p.y} r="2.4" fill="#fbbf24" />
          ))}
          <text x="138" y="62" textAnchor="middle" fill="#fde68a" fontSize="6.1" fontFamily="IBM Plex Mono, monospace">V vs I · ρ, σ</text>
        </svg>
      );
    case 'bh-curve-hysteresis':
      return (
        <svg viewBox="0 0 180 76" className="w-full h-[76px]" aria-hidden="true">
          {/* Left: AC Solenoid with Ferromagnetic Core & RC Integrator */}
          <rect x="10" y="10" width="84" height="56" rx="5" fill="#0b1120" stroke="#38bdf8" strokeWidth="1.2" />
          {/* Core bar */}
          <rect x="20" y="28" width="64" height="14" rx="2" fill="#334155" stroke="#94a3b8" strokeWidth="1.2" />
          {/* Primary coil turns */}
          {[26, 33, 40, 47, 54, 61, 68, 75].map((cx) => (
            <line key={cx} x1={cx} y1="24" x2={cx + 3} y2="46" stroke="#f59e0b" strokeWidth="1.6" strokeLinecap="round" />
          ))}
          <text x="52" y="60" textAnchor="middle" fill="#7dd3fc" fontSize="6.1" fontFamily="IBM Plex Mono, monospace">Solenoid + Core</text>
          {/* Right: X-Y Oscilloscope B-H Hysteresis Loop */}
          <rect x="100" y="10" width="70" height="56" rx="5" fill="#041512" stroke="#10b981" strokeWidth="1.2" />
          <line x1="106" y1="36" x2="164" y2="36" stroke="#334155" strokeWidth="0.9" />
          <line x1="135" y1="15" x2="135" y2="56" stroke="#334155" strokeWidth="0.9" />
          {/* Closed S-shaped hysteresis loop */}
          <path
            d="M 159 19 C 145 19, 134 21, 126 36 C 122 44, 117 51, 111 53 C 125 53, 136 51, 144 36 C 148 28, 153 21, 159 19 Z"
            fill="#10b981"
            fillOpacity="0.22"
            stroke="#34d399"
            strokeWidth="1.7"
          />
          <circle cx="135" cy="24" r="2" fill="#fbbf24" />
          <circle cx="144" cy="36" r="2" fill="#38bdf8" />
          <text x="135" y="62" textAnchor="middle" fill="#6ee7b7" fontSize="6.1" fontFamily="IBM Plex Mono, monospace">B–H · ∮ H dB</text>
        </svg>
      );
    case 'dielectric-constant-capacitor':
      return (
        <svg viewBox="0 0 180 76" className="w-full h-[76px]" aria-hidden="true">
          {/* Left: Parallel Plates + Dielectric Slab + Micrometer */}
          <rect x="10" y="10" width="84" height="56" rx="5" fill="#0b1120" stroke="#38bdf8" strokeWidth="1.2" />
          {/* Two vertical brass plates */}
          <rect x="26" y="18" width="5" height="32" rx="1" fill="#d97706" stroke="#fde68a" strokeWidth="0.9" />
          <rect x="52" y="18" width="5" height="32" rx="1" fill="#d97706" stroke="#fde68a" strokeWidth="0.9" />
          {/* Dielectric slab snugly between plates */}
          <rect x="32" y="17" width="19" height="34" rx="1.5" fill="#b45309" fillOpacity="0.75" stroke="#fbbf24" strokeWidth="1" />
          {/* Micrometer thimble on right plate */}
          <line x1="57" y1="34" x2="70" y2="34" stroke="#94a3b8" strokeWidth="2.4" />
          <rect x="70" y="28" width="16" height="12" rx="2" fill="#334155" stroke="#fbbf24" strokeWidth="1" />
          <text x="52" y="61" textAnchor="middle" fill="#7dd3fc" fontSize="6.1" fontFamily="IBM Plex Mono, monospace">C = K ε₀ A / d</text>
          {/* Right: Dual C vs 1/d lines (with & without dielectric) */}
          <rect x="100" y="10" width="70" height="56" rx="5" fill="#041512" stroke="#10b981" strokeWidth="1.2" />
          <line x1="108" y1="51" x2="162" y2="51" stroke="#475569" strokeWidth="1" />
          <line x1="108" y1="16" x2="108" y2="51" stroke="#475569" strokeWidth="1" />
          {/* Steeper dielectric line */}
          <line x1="112" y1="47" x2="158" y2="18" stroke="#10b981" strokeWidth="1.9" />
          <circle cx="122" cy="40.5" r="2.1" fill="#10b981" />
          <circle cx="140" cy="29.5" r="2.1" fill="#10b981" />
          <circle cx="155" cy="20" r="2.1" fill="#10b981" />
          {/* Lower air line */}
          <line x1="112" y1="49.5" x2="158" y2="39" stroke="#38bdf8" strokeWidth="1.6" />
          <circle cx="122" cy="47.2" r="1.9" fill="#38bdf8" />
          <circle cx="140" cy="43.1" r="1.9" fill="#38bdf8" />
          <circle cx="155" cy="39.7" r="1.9" fill="#38bdf8" />
          <text x="135" y="62" textAnchor="middle" fill="#6ee7b7" fontSize="6.0" fontFamily="IBM Plex Mono, monospace">C vs 1/d · K</text>
        </svg>
      );
    case 'x-ray-diffraction-bragg-law':
      return (
        <svg viewBox="0 0 180 76" className="w-full h-[76px]" aria-hidden="true">
          {/* Left: Bragg theta-2theta diffractometer */}
          <rect x="10" y="10" width="84" height="56" rx="5" fill="#0b1120" stroke="#38bdf8" strokeWidth="1.2" />
          <circle cx="54" cy="40" r="18" fill="none" stroke="#334155" strokeWidth="1" strokeDasharray="2 2" />
          {/* Incident & diffracted X-ray rays */}
          <line x1="16" y1="40" x2="54" y2="40" stroke="#38bdf8" strokeWidth="1.8" />
          <line x1="54" y1="40" x2="72" y2="22" stroke="#10b981" strokeWidth="2.1" />
          {/* Tilted crystal sample */}
          <rect x="44" y="37" width="20" height="6" rx="1.2" fill="#1e293b" stroke="#fbbf24" strokeWidth="1.2" transform="rotate(-22 54 40)" />
          <rect x="70" y="17" width="9" height="7" rx="1.5" fill="#0f172a" stroke="#10b981" strokeWidth="1.2" transform="rotate(-45 74 20)" />
          <text x="52" y="62" textAnchor="middle" fill="#7dd3fc" fontSize="6.2" fontFamily="IBM Plex Mono, monospace">2d sin θ = nλ</text>
          {/* Right: Intensity vs 2-theta Bragg peaks */}
          <rect x="100" y="10" width="70" height="56" rx="5" fill="#041512" stroke="#fbbf24" strokeWidth="1.2" />
          <path d="M 106 52 L 114 52 L 119 18 L 124 52 L 135 52 L 140 28 L 145 52 L 154 52 L 158 38 L 164 52" fill="none" stroke="#38bdf8" strokeWidth="1.6" />
          <circle cx="119" cy="18" r="2.2" fill="#fbbf24" />
          <circle cx="140" cy="28" r="2.2" fill="#fbbf24" />
          <circle cx="158" cy="38" r="2.2" fill="#fbbf24" />
          <text x="135" y="62" textAnchor="middle" fill="#fde68a" fontSize="6.2" fontFamily="IBM Plex Mono, monospace">I vs 2θ Peaks</text>
        </svg>
      );
    case 'solar-cell-characteristics':
      return (
        <svg viewBox="0 0 180 76" className="w-full h-[76px]" aria-hidden="true">
          <rect x="10" y="10" width="84" height="56" rx="5" fill="#0b1120" stroke="#fbbf24" strokeWidth="1.2" />
          <circle cx="28" cy="34" r="9" fill="#f59e0b" fillOpacity="0.85" stroke="#fde68a" strokeWidth="1" />
          <line x1="39" y1="28" x2="56" y2="24" stroke="#fbbf24" strokeWidth="1.2" strokeDasharray="3 2" />
          <line x1="39" y1="34" x2="56" y2="34" stroke="#fbbf24" strokeWidth="1.2" strokeDasharray="3 2" />
          <line x1="39" y1="40" x2="56" y2="44" stroke="#fbbf24" strokeWidth="1.2" strokeDasharray="3 2" />
          <rect x="58" y="18" width="24" height="32" rx="2" fill="#0284c7" fillOpacity="0.6" stroke="#7dd3fc" strokeWidth="1.1" />
          <text x="52" y="62" textAnchor="middle" fill="#fde68a" fontSize="6.1" fontFamily="IBM Plex Mono, monospace">Solar Cell · FF</text>
          <rect x="100" y="10" width="70" height="56" rx="5" fill="#041512" stroke="#10b981" strokeWidth="1.2" />
          <path d="M 108 22 L 142 23 Q 154 24 158 50" fill="none" stroke="#10b981" strokeWidth="1.9" />
          <path d="M 108 50 Q 144 18 158 50" fill="none" stroke="#f59e0b" strokeWidth="1.6" />
          <circle cx="144" cy="27" r="2.2" fill="#fbbf24" />
          <text x="135" y="62" textAnchor="middle" fill="#6ee7b7" fontSize="6.0" fontFamily="IBM Plex Mono, monospace">I–V &amp; P–V</text>
        </svg>
      );
    case 'thermistor-temperature-coefficient':
      return (
        <svg viewBox="0 0 180 76" className="w-full h-[76px]" aria-hidden="true">
          <rect x="10" y="10" width="84" height="56" rx="5" fill="#0b1120" stroke="#f97316" strokeWidth="1.2" />
          <rect x="24" y="24" width="44" height="28" rx="2" fill="#0284c7" fillOpacity="0.3" stroke="#94a3b8" strokeWidth="1.2" />
          <rect x="32" y="16" width="5" height="30" rx="2" fill="#ef4444" />
          <circle cx="52" cy="40" r="4" fill="#10b981" stroke="#e2e8f0" strokeWidth="1" />
          <line x1="22" y1="53" x2="70" y2="53" stroke="#f97316" strokeWidth="2.5" />
          <text x="52" y="63" textAnchor="middle" fill="#fdba74" fontSize="6.0" fontFamily="IBM Plex Mono, monospace">NTC Bath · R(T)</text>
          <rect x="100" y="10" width="70" height="56" rx="5" fill="#041512" stroke="#10b981" strokeWidth="1.2" />
          <line x1="108" y1="50" x2="162" y2="50" stroke="#475569" strokeWidth="1" />
          <line x1="112" y1="46" x2="158" y2="18" stroke="#10b981" strokeWidth="1.9" />
          <circle cx="118" cy="42" r="2.1" fill="#38bdf8" />
          <circle cx="136" cy="31" r="2.1" fill="#38bdf8" />
          <circle cx="154" cy="20" r="2.1" fill="#38bdf8" />
          <text x="135" y="62" textAnchor="middle" fill="#6ee7b7" fontSize="6.0" fontFamily="IBM Plex Mono, monospace">ln(R) vs 1/T</text>
        </svg>
      );
    case 'beer-lambert-law-spectrophotometer':
      return (
        <svg viewBox="0 0 180 76" className="w-full h-[76px]" aria-hidden="true">
          <rect x="10" y="10" width="84" height="56" rx="5" fill="#0b1120" stroke="#c026d3" strokeWidth="1.2" />
          <rect x="16" y="31" width="24" height="6" fill="#22c55e" fillOpacity="0.85" />
          <rect x="40" y="20" width="22" height="30" rx="2" fill="#c026d3" fillOpacity="0.55" stroke="#e2e8f0" strokeWidth="1.1" />
          <rect x="62" y="31" width="24" height="6" fill="#22c55e" fillOpacity="0.35" />
          <text x="52" y="62" textAnchor="middle" fill="#e879f9" fontSize="6.0" fontFamily="IBM Plex Mono, monospace">A = ε c l</text>
          <rect x="100" y="10" width="70" height="56" rx="5" fill="#041512" stroke="#10b981" strokeWidth="1.2" />
          <line x1="110" y1="50" x2="160" y2="18" stroke="#10b981" strokeWidth="1.9" />
          <circle cx="120" cy="43.5" r="2" fill="#38bdf8" />
          <circle cx="136" cy="33.5" r="2" fill="#fbbf24" />
          <circle cx="152" cy="23" r="2" fill="#38bdf8" />
          <text x="135" y="62" textAnchor="middle" fill="#6ee7b7" fontSize="6.0" fontFamily="IBM Plex Mono, monospace">A vs c · c_x</text>
        </svg>
      );
    case 'atomic-spectra-hydrogen-balmer':
      return (
        <svg viewBox="0 0 180 76" className="w-full h-[76px]" aria-hidden="true">
          <rect x="10" y="10" width="84" height="56" rx="5" fill="#0b1120" stroke="#ec4899" strokeWidth="1.2" />
          <rect x="18" y="20" width="8" height="30" rx="3" fill="#ec4899" stroke="#fbcfe8" strokeWidth="1" />
          <line x1="26" y1="35" x2="54" y2="35" stroke="#f472b6" strokeWidth="1.6" />
          <rect x="52" y="22" width="4" height="26" fill="#38bdf8" />
          <line x1="56" y1="35" x2="86" y2="20" stroke="#ef4444" strokeWidth="1.5" />
          <line x1="56" y1="35" x2="86" y2="30" stroke="#06b6d4" strokeWidth="1.5" />
          <line x1="56" y1="35" x2="86" y2="42" stroke="#6366f1" strokeWidth="1.5" />
          <text x="52" y="62" textAnchor="middle" fill="#f9a8d4" fontSize="6.0" fontFamily="IBM Plex Mono, monospace">H-α H-β H-γ</text>
          <rect x="100" y="10" width="70" height="56" rx="5" fill="#041512" stroke="#10b981" strokeWidth="1.2" />
          <line x1="112" y1="48" x2="158" y2="18" stroke="#10b981" strokeWidth="1.9" />
          <circle cx="118" cy="44" r="2.2" fill="#ef4444" />
          <circle cx="136" cy="32.5" r="2.2" fill="#06b6d4" />
          <circle cx="152" cy="22" r="2.2" fill="#6366f1" />
          <text x="135" y="62" textAnchor="middle" fill="#6ee7b7" fontSize="6.0" fontFamily="IBM Plex Mono, monospace">1/λ · R_H</text>
        </svg>
      );
    case 'crystal-structure-cubic-lattice':
      return (
        <svg viewBox="0 0 180 76" className="w-full h-[76px]" aria-hidden="true">
          <rect x="10" y="10" width="84" height="56" rx="5" fill="#0b1120" stroke="#10b981" strokeWidth="1.2" />
          <rect x="28" y="24" width="28" height="26" fill="none" stroke="#94a3b8" strokeWidth="1.2" />
          <rect x="40" y="16" width="28" height="26" fill="none" stroke="#475569" strokeWidth="1" strokeDasharray="2 2" />
          <line x1="28" y1="24" x2="40" y2="16" stroke="#94a3b8" strokeWidth="1" />
          <line x1="56" y1="24" x2="68" y2="16" stroke="#94a3b8" strokeWidth="1" />
          <line x1="56" y1="50" x2="68" y2="42" stroke="#94a3b8" strokeWidth="1" />
          <circle cx="28" cy="24" r="3" fill="#10b981" />
          <circle cx="56" cy="24" r="3" fill="#10b981" />
          <circle cx="28" cy="50" r="3" fill="#10b981" />
          <circle cx="56" cy="50" r="3" fill="#10b981" />
          <circle cx="48" cy="33" r="3.4" fill="#fbbf24" />
          <text x="52" y="62" textAnchor="middle" fill="#6ee7b7" fontSize="6.0" fontFamily="IBM Plex Mono, monospace">SC · BCC · FCC</text>
          <rect x="100" y="10" width="70" height="56" rx="5" fill="#041512" stroke="#38bdf8" strokeWidth="1.2" />
          <line x1="112" y1="48" x2="158" y2="18" stroke="#10b981" strokeWidth="1.9" />
          <circle cx="118" cy="44" r="2.1" fill="#38bdf8" />
          <circle cx="136" cy="32.5" r="2.1" fill="#38bdf8" />
          <circle cx="154" cy="20.5" r="2.1" fill="#38bdf8" />
          <text x="135" y="62" textAnchor="middle" fill="#7dd3fc" fontSize="6.0" fontFamily="IBM Plex Mono, monospace">ρ vs 1/a³</text>
        </svg>
      );
    case 'laser-wavelength-diffraction-grating':
      return (
        <svg viewBox="0 0 180 76" className="w-full h-[76px]" aria-hidden="true">
          <rect x="10" y="10" width="84" height="56" rx="5" fill="#0b1120" stroke="#ef4444" strokeWidth="1.2" />
          <rect x="15" y="30" width="16" height="10" rx="2" fill="#334155" stroke="#94a3b8" strokeWidth="1" />
          <line x1="31" y1="35" x2="52" y2="35" stroke="#ef4444" strokeWidth="2.2" />
          <rect x="52" y="21" width="4" height="28" fill="#38bdf8" />
          <line x1="56" y1="35" x2="86" y2="35" stroke="#ef4444" strokeWidth="1.6" />
          <line x1="56" y1="35" x2="86" y2="23" stroke="#ef4444" strokeWidth="1.3" />
          <line x1="56" y1="35" x2="86" y2="47" stroke="#ef4444" strokeWidth="1.3" />
          <circle cx="86" cy="35" r="2.3" fill="#ef4444" />
          <circle cx="86" cy="23" r="1.9" fill="#ef4444" />
          <circle cx="86" cy="47" r="1.9" fill="#ef4444" />
          <text x="52" y="62" textAnchor="middle" fill="#fca5a5" fontSize="6.0" fontFamily="IBM Plex Mono, monospace">d sin θ = mλ</text>
          <rect x="100" y="10" width="70" height="56" rx="5" fill="#041512" stroke="#10b981" strokeWidth="1.2" />
          <line x1="112" y1="48" x2="158" y2="18" stroke="#10b981" strokeWidth="1.9" />
          <circle cx="120" cy="43" r="2.1" fill="#ef4444" />
          <circle cx="136" cy="32.5" r="2.1" fill="#ef4444" />
          <circle cx="152" cy="22" r="2.1" fill="#ef4444" />
          <text x="135" y="62" textAnchor="middle" fill="#6ee7b7" fontSize="6.0" fontFamily="IBM Plex Mono, monospace">sin θ vs m</text>
        </svg>
      );
    case 'ultrasonic-velocity-liquid':
      return (
        <svg viewBox="0 0 180 76" className="w-full h-[76px]" aria-hidden="true">
          <rect x="10" y="10" width="84" height="56" rx="5" fill="#0b1120" stroke="#38bdf8" strokeWidth="1.2" />
          <rect x="38" y="20" width="28" height="32" rx="2" fill="#0284c7" fillOpacity="0.3" stroke="#94a3b8" strokeWidth="1.2" />
          <line x1="52" y1="13" x2="52" y2="28" stroke="#e2e8f0" strokeWidth="2" />
          <line x1="42" y1="28" x2="62" y2="28" stroke="#fbbf24" strokeWidth="2.4" />
          <path d="M 48 31 Q 56 36 48 41 Q 56 45 48 49" fill="none" stroke="#34d399" strokeWidth="1.4" />
          <rect x="43" y="49" width="18" height="3" fill="#38bdf8" />
          <text x="52" y="62" textAnchor="middle" fill="#7dd3fc" fontSize="6.0" fontFamily="IBM Plex Mono, monospace">v = f · λ</text>
          <rect x="100" y="10" width="70" height="56" rx="5" fill="#041512" stroke="#10b981" strokeWidth="1.2" />
          <path d="M 106 49 L 114 48 L 119 20 L 124 48 L 135 48 L 140 22 L 145 48 L 155 48 L 160 25 L 165 48" fill="none" stroke="#38bdf8" strokeWidth="1.6" />
          <circle cx="119" cy="20" r="2.1" fill="#fbbf24" />
          <circle cx="140" cy="22" r="2.1" fill="#fbbf24" />
          <circle cx="160" cy="25" r="2.1" fill="#fbbf24" />
          <text x="135" y="62" textAnchor="middle" fill="#fde68a" fontSize="6.0" fontFamily="IBM Plex Mono, monospace">I vs x · λ/2</text>
        </svg>
      );
    case 'magnetic-field-solenoid-hall-probe':
      return (
        <svg viewBox="0 0 180 76" className="w-full h-[76px]" aria-hidden="true">
          <rect x="10" y="10" width="84" height="56" rx="5" fill="#0b1120" stroke="#f59e0b" strokeWidth="1.2" />
          <rect x="22" y="24" width="52" height="22" rx="3" fill="#020617" stroke="#f59e0b" strokeWidth="1.4" strokeDasharray="3 2" />
          <line x1="16" y1="35" x2="86" y2="35" stroke="#38bdf8" strokeWidth="1.3" strokeDasharray="3 2" />
          <line x1="48" y1="35" x2="84" y2="35" stroke="#e2e8f0" strokeWidth="2.2" />
          <rect x="45" y="31" width="6" height="8" rx="1" fill="#10b981" />
          <text x="52" y="62" textAnchor="middle" fill="#fde68a" fontSize="6.0" fontFamily="IBM Plex Mono, monospace">B = μ₀ n I</text>
          <rect x="100" y="10" width="70" height="56" rx="5" fill="#041512" stroke="#10b981" strokeWidth="1.2" />
          <path d="M 106 49 Q 116 47 122 24 L 148 24 Q 154 47 164 49" fill="none" stroke="#38bdf8" strokeWidth="1.8" />
          <circle cx="135" cy="24" r="2.2" fill="#fbbf24" />
          <text x="135" y="62" textAnchor="middle" fill="#6ee7b7" fontSize="6.0" fontFamily="IBM Plex Mono, monospace">B vs x &amp; I</text>
        </svg>
      );
    case 'gm-efficiency-beta':
      return (
        <svg viewBox="0 0 180 76" className="w-full h-[76px]" aria-hidden="true">
          {/* EHT Scaler unit on left */}
          <rect x="14" y="20" width="44" height="44" rx="4" fill="#0f172a" stroke="#10b981" strokeWidth="1.3" />
          <rect x="20" y="27" width="32" height="12" rx="2" fill="#020617" stroke="#334155" strokeWidth="0.9" />
          <line x1="25" y1="33" x2="47" y2="33" stroke="#fbbf24" strokeWidth="1.8" />
          <circle cx="24" cy="50" r="3" fill="#10b981" />
          {/* Coax cable */}
          <path d="M 58 26 L 78 26 L 78 12 L 106 12" fill="none" stroke="#38bdf8" strokeWidth="1.6" />
          {/* End-window G-M tube + solid-angle cone + beta disc */}
          <rect x="98" y="8" width="28" height="20" rx="3" fill="#475569" stroke="#cbd5e1" strokeWidth="1.1" />
          <rect x="102" y="27" width="20" height="3.5" fill="#38bdf8" />
          <polygon points="112,58 102,31 122,31" fill="#38bdf8" fillOpacity="0.24" />
          <line x1="112" y1="58" x2="102" y2="31" stroke="#38bdf8" strokeWidth="1.2" strokeDasharray="3 2" />
          <line x1="112" y1="58" x2="122" y2="31" stroke="#38bdf8" strokeWidth="1.2" strokeDasharray="3 2" />
          <rect x="94" y="60" width="36" height="4" rx="1" fill="#64748b" />
          <rect x="104" y="56" width="16" height="4" rx="1" fill="#f59e0b" />
          {/* Distance bracket d */}
          <line x1="138" y1="30" x2="138" y2="57" stroke="#fbbf24" strokeWidth="1.3" />
          <line x1="134" y1="30" x2="142" y2="30" stroke="#fbbf24" strokeWidth="1.1" />
          <line x1="134" y1="57" x2="142" y2="57" stroke="#fbbf24" strokeWidth="1.1" />
        </svg>
      );
    case 'beta-max-energy-foil':
      return (
        <svg viewBox="0 0 180 76" className="w-full h-[76px]" aria-hidden="true">
          {/* G-M Tube at top */}
          <rect x="38" y="8" width="28" height="19" rx="3" fill="#475569" stroke="#cbd5e1" strokeWidth="1.1" />
          <rect x="42" y="26" width="20" height="3.5" fill="#38bdf8" />
          {/* Stacked Aluminium Foils */}
          <rect x="30" y="38" width="44" height="4" rx="1" fill="#cbd5e1" stroke="#38bdf8" strokeWidth="0.7" />
          <rect x="30" y="43" width="44" height="4" rx="1" fill="#94a3b8" stroke="#38bdf8" strokeWidth="0.7" />
          {/* Beta source below */}
          <rect x="34" y="61" width="36" height="4" rx="1" fill="#64748b" />
          <rect x="44" y="57" width="16" height="4" rx="1" fill="#f59e0b" />
          <line x1="52" y1="56" x2="52" y2="48" stroke="#fbbf24" strokeWidth="1.8" strokeDasharray="2 2" />
          <line x1="52" y1="37" x2="52" y2="30" stroke="#38bdf8" strokeWidth="1.4" strokeDasharray="2 2" />
          {/* Mini semi-log absorption curve on right */}
          <line x1="94" y1="16" x2="94" y2="62" stroke="#64748b" strokeWidth="1.2" />
          <line x1="94" y1="62" x2="164" y2="62" stroke="#64748b" strokeWidth="1.2" />
          <line x1="94" y1="54" x2="162" y2="54" stroke="#f43f5e" strokeWidth="1.1" strokeDasharray="3 2" />
          <line x1="98" y1="20" x2="144" y2="54" stroke="#34d399" strokeWidth="2" />
          <circle cx="144" cy="54" r="3" fill="#fbbf24" />
        </svg>
      );
    case 'programming-environment':
      return (
        <svg viewBox="0 0 180 76" className="w-full h-[76px]" aria-hidden="true">
          {/* Code Editor block */}
          <rect x="10" y="16" width="44" height="44" rx="4" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.2" />
          <line x1="16" y1="26" x2="40" y2="26" stroke="#a78bfa" strokeWidth="2" />
          <line x1="16" y1="35" x2="46" y2="35" stroke="#38bdf8" strokeWidth="2" />
          <line x1="16" y1="44" x2="36" y2="44" stroke="#fbbf24" strokeWidth="2" />
          <line x1="16" y1="52" x2="32" y2="52" stroke="#34d399" strokeWidth="2" />
          {/* Arrow to GCC Compiler/Linker */}
          <line x1="55" y1="38" x2="67" y2="38" stroke="#34d399" strokeWidth="1.6" />
          <rect x="69" y="20" width="44" height="36" rx="4" fill="#1e293b" stroke="#f59e0b" strokeWidth="1.2" />
          <text x="91" y="36" textAnchor="middle" fill="#fbbf24" fontSize="8.5" fontFamily="monospace" fontWeight="700">GCC</text>
          <text x="91" y="48" textAnchor="middle" fill="#cbd5e1" fontSize="7" fontFamily="monospace">cc + ld</text>
          {/* Arrow to Terminal Console */}
          <line x1="114" y1="38" x2="126" y2="38" stroke="#34d399" strokeWidth="1.6" />
          <rect x="128" y="16" width="42" height="44" rx="4" fill="#060b16" stroke="#34d399" strokeWidth="1.2" />
          <text x="134" y="31" fill="#34d399" fontSize="8" fontFamily="monospace">$ ./a</text>
          <text x="134" y="44" fill="#e2e8f0" fontSize="7.5" fontFamily="monospace">Hello!</text>
          <text x="134" y="54" fill="#38bdf8" fontSize="7" fontFamily="monospace">exit 0</text>
        </svg>
      );
    case 'io-library-functions':
      return (
        <svg viewBox="0 0 180 76" className="w-full h-[76px]" aria-hidden="true">
          {/* stdin -> math.h -> stdout */}
          <rect x="10" y="18" width="42" height="40" rx="4" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.2" />
          <text x="31" y="35" textAnchor="middle" fill="#38bdf8" fontSize="8" fontFamily="monospace" fontWeight="700">scanf</text>
          <text x="31" y="48" textAnchor="middle" fill="#fbbf24" fontSize="8" fontFamily="monospace">%lf</text>
          <line x1="53" y1="38" x2="65" y2="38" stroke="#34d399" strokeWidth="1.5" />
          <rect x="67" y="14" width="48" height="48" rx="4" fill="#1e293b" stroke="#f59e0b" strokeWidth="1.2" />
          <text x="91" y="29" textAnchor="middle" fill="#fbbf24" fontSize="7.5" fontFamily="monospace" fontWeight="700">math.h</text>
          <text x="91" y="42" textAnchor="middle" fill="#e2e8f0" fontSize="7.5" fontFamily="monospace">sqrt pow</text>
          <text x="91" y="54" textAnchor="middle" fill="#34d399" fontSize="7.5" fontFamily="monospace">sin log</text>
          <line x1="116" y1="38" x2="128" y2="38" stroke="#34d399" strokeWidth="1.5" />
          <rect x="130" y="18" width="40" height="40" rx="4" fill="#060b16" stroke="#34d399" strokeWidth="1.2" />
          <text x="150" y="35" textAnchor="middle" fill="#34d399" fontSize="8" fontFamily="monospace" fontWeight="700">printf</text>
          <text x="150" y="48" textAnchor="middle" fill="#e2e8f0" fontSize="8" fontFamily="monospace">%.4f</text>
        </svg>
      );
    case 'selection-logic-functions':
      return (
        <svg viewBox="0 0 180 76" className="w-full h-[76px]" aria-hidden="true">
          {/* Decision diamond */}
          <polygon points="36,16 62,38 36,60 10,38" fill="#0f172a" stroke="#fbbf24" strokeWidth="1.4" />
          <text x="36" y="41" textAnchor="middle" fill="#fde68a" fontSize="8" fontFamily="monospace" fontWeight="700">if/sw</text>
          {/* Branch lines */}
          <line x1="62" y1="38" x2="80" y2="20" stroke="#34d399" strokeWidth="1.4" />
          <line x1="62" y1="38" x2="80" y2="38" stroke="#38bdf8" strokeWidth="1.4" />
          <line x1="62" y1="38" x2="80" y2="56" stroke="#c084fc" strokeWidth="1.4" />
          {/* Branch boxes */}
          <rect x="80" y="12" width="42" height="14" rx="3" fill="#063d2d" stroke="#34d399" strokeWidth="1" />
          <text x="101" y="22" textAnchor="middle" fill="#d1fae5" fontSize="7" fontFamily="monospace">case 1</text>
          <rect x="80" y="31" width="42" height="14" rx="3" fill="#0c273b" stroke="#38bdf8" strokeWidth="1" />
          <text x="101" y="41" textAnchor="middle" fill="#e0f2fe" fontSize="7" fontFamily="monospace">case 2</text>
          <rect x="80" y="50" width="42" height="14" rx="3" fill="#1e1b4b" stroke="#c084fc" strokeWidth="1" />
          <text x="101" y="60" textAnchor="middle" fill="#e9d5ff" fontSize="7" fontFamily="monospace">else</text>
          {/* Function return box */}
          <line x1="122" y1="38" x2="134" y2="38" stroke="#fbbf24" strokeWidth="1.5" />
          <rect x="134" y="18" width="38" height="40" rx="4" fill="#060b16" stroke="#34d399" strokeWidth="1.2" />
          <text x="153" y="35" textAnchor="middle" fill="#34d399" fontSize="7.5" fontFamily="monospace" fontWeight="700">fn(x)</text>
          <text x="153" y="48" textAnchor="middle" fill="#e2e8f0" fontSize="7.5" fontFamily="monospace">return</text>
        </svg>
      );
    case 'loops-array-string-pointer':
      return (
        <svg viewBox="0 0 180 76" className="w-full h-[76px]" aria-hidden="true">
          {/* Contiguous array memory cells */}
          <rect x="14" y="14" width="34" height="22" rx="3" fill="#0f172a" stroke="#475569" strokeWidth="1.1" />
          <text x="31" y="29" textAnchor="middle" fill="#cbd5e1" fontSize="8.5" fontFamily="monospace">12</text>
          <rect x="52" y="14" width="34" height="22" rx="3" fill="#0c273b" stroke="#38bdf8" strokeWidth="1.6" />
          <text x="69" y="29" textAnchor="middle" fill="#e0f2fe" fontSize="8.5" fontFamily="monospace" fontWeight="700">25</text>
          <rect x="90" y="14" width="34" height="22" rx="3" fill="#063d2d" stroke="#34d399" strokeWidth="1.4" />
          <text x="107" y="29" textAnchor="middle" fill="#d1fae5" fontSize="8.5" fontFamily="monospace" fontWeight="700">34</text>
          <rect x="128" y="14" width="38" height="22" rx="3" fill="#1e1b4b" stroke="#c084fc" strokeWidth="1.1" />
          <text x="147" y="29" textAnchor="middle" fill="#e9d5ff" fontSize="8" fontFamily="monospace">str\0</text>
          {/* Pointer arrow to cell 1 */}
          <line x1="69" y1="54" x2="69" y2="39" stroke="#38bdf8" strokeWidth="1.8" />
          <polygon points="69,36 65,42 73,42" fill="#38bdf8" />
          <rect x="18" y="54" width="144" height="16" rx="4" fill="#060b16" stroke="#38bdf8" strokeWidth="1" />
          <text x="90" y="65" textAnchor="middle" fill="#7dd3fc" fontSize="8" fontFamily="monospace" fontWeight="700">
            for/while · *(p+k) = arr[k]
          </text>
        </svg>
      );
    case 'c-structure':
      return (
        <svg viewBox="0 0 180 76" className="w-full h-[76px]" aria-hidden="true">
          {/* struct Student card */}
          <rect x="10" y="12" width="70" height="52" rx="4" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.2" />
          <text x="45" y="24" textAnchor="middle" fill="#38bdf8" fontSize="7.5" fontFamily="monospace" fontWeight="700">struct Student</text>
          <text x="16" y="36" fill="#cbd5e1" fontSize="7" fontFamily="monospace">char name[]</text>
          <text x="16" y="47" fill="#fbbf24" fontSize="7" fontFamily="monospace">int roll, m</text>
          <text x="16" y="58" fill="#34d399" fontSize="7" fontFamily="monospace">double avg</text>
          {/* Arrow to sorted array */}
          <line x1="81" y1="38" x2="93" y2="38" stroke="#34d399" strokeWidth="1.5" />
          <rect x="95" y="12" width="75" height="15" rx="3" fill="#063d2d" stroke="#34d399" strokeWidth="1.1" />
          <text x="132" y="22" textAnchor="middle" fill="#d1fae5" fontSize="7.5" fontFamily="monospace" fontWeight="700">s[0] 91.3 A+</text>
          <rect x="95" y="31" width="75" height="15" rx="3" fill="#0c273b" stroke="#38bdf8" strokeWidth="1" />
          <text x="132" y="41" textAnchor="middle" fill="#e0f2fe" fontSize="7.5" fontFamily="monospace">s[1] 85.3 A+</text>
          <rect x="95" y="50" width="75" height="15" rx="3" fill="#0f172a" stroke="#475569" strokeWidth="1" />
          <text x="132" y="60" textAnchor="middle" fill="#cbd5e1" fontSize="7.5" fontFamily="monospace">s[2] 75.0 A</text>
        </svg>
      );
    case 'text-file-handling':
      return (
        <svg viewBox="0 0 180 76" className="w-full h-[76px]" aria-hidden="true">
          {/* fopen mode box */}
          <rect x="10" y="14" width="52" height="48" rx="4" fill="#0f172a" stroke="#fbbf24" strokeWidth="1.2" />
          <text x="36" y="28" textAnchor="middle" fill="#fbbf24" fontSize="7.5" fontFamily="monospace" fontWeight="700">fopen()</text>
          <text x="36" y="42" textAnchor="middle" fill="#38bdf8" fontSize="7.5" fontFamily="monospace">&quot;w&quot; &quot;a&quot;</text>
          <text x="36" y="54" textAnchor="middle" fill="#34d399" fontSize="7.5" fontFamily="monospace">&quot;r&quot; EOF</text>
          {/* Stream arrow */}
          <line x1="63" y1="38" x2="77" y2="38" stroke="#34d399" strokeWidth="1.5" />
          {/* Text file sheet */}
          <rect x="79" y="12" width="91" height="52" rx="4" fill="#060b16" stroke="#34d399" strokeWidth="1.2" />
          <text x="86" y="24" fill="#38bdf8" fontSize="7.5" fontFamily="monospace" fontWeight="700">lab_data.txt</text>
          <line x1="86" y1="33" x2="158" y2="33" stroke="#94a3b8" strokeWidth="1.8" />
          <line x1="86" y1="42" x2="146" y2="42" stroke="#cbd5e1" strokeWidth="1.8" />
          <line x1="86" y1="51" x2="134" y2="51" stroke="#34d399" strokeWidth="1.8" />
          <text x="164" y="60" textAnchor="end" fill="#c084fc" fontSize="6.8" fontFamily="monospace">L/W/C ✓</text>
        </svg>
      );
    case 'rc-wave-shaping-op-amp':
      return (
        <svg viewBox="0 0 180 76" className="w-full h-[76px]" aria-hidden="true">
          {/* Square wave input */}
          <rect x="8" y="14" width="44" height="48" rx="4" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.2" />
          <path d="M 14 48 L 14 28 L 28 28 L 28 48 L 42 48 L 42 28 L 46 28" fill="none" stroke="#38bdf8" strokeWidth="1.6" />
          <text x="30" y="59" textAnchor="middle" fill="#7dd3fc" fontSize="6.5" fontFamily="monospace">V_in</text>
          {/* RC + Op-Amp triangle */}
          <line x1="52" y1="38" x2="64" y2="38" stroke="#94a3b8" strokeWidth="1.4" />
          <rect x="64" y="33" width="16" height="10" rx="2" fill="#1e293b" stroke="#fbbf24" strokeWidth="1.2" />
          <line x1="80" y1="38" x2="90" y2="38" stroke="#94a3b8" strokeWidth="1.4" />
          <polygon points="90,23 90,53 116,38" fill="#161f38" stroke="#a78bfa" strokeWidth="1.3" />
          <text x="100" y="40.5" textAnchor="middle" fill="#e2e8f0" fontSize="6.5" fontFamily="monospace">741</text>
          <line x1="116" y1="38" x2="124" y2="38" stroke="#34d399" strokeWidth="1.4" />
          {/* Shaped output oscilloscope box */}
          <rect x="124" y="14" width="48" height="48" rx="4" fill="#060d18" stroke="#34d399" strokeWidth="1.2" />
          <path d="M 130 38 L 132 22 Q 137 36 146 38 L 148 54 Q 153 40 166 38" fill="none" stroke="#10b981" strokeWidth="1.7" />
          <text x="148" y="59" textAnchor="middle" fill="#6ee7b7" fontSize="6.5" fontFamily="monospace">τ = RC</text>
        </svg>
      );
    case 'pulse-generators-astable-monostable':
      return (
        <svg viewBox="0 0 180 76" className="w-full h-[76px]" aria-hidden="true">
          {/* IC 555 Chip */}
          <rect x="12" y="14" width="48" height="48" rx="4" fill="#182238" stroke="#a78bfa" strokeWidth="1.3" />
          <text x="36" y="34" textAnchor="middle" fill="#f8fafc" fontSize="8.5" fontFamily="monospace" fontWeight="700">NE555</text>
          <text x="36" y="47" textAnchor="middle" fill="#c4b5fd" fontSize="6.5" fontFamily="monospace">AST / MONO</text>
          <text x="36" y="57" textAnchor="middle" fill="#fbbf24" fontSize="6" fontFamily="monospace">R_A R_B C</text>
          {/* Output link */}
          <line x1="60" y1="38" x2="72" y2="38" stroke="#34d399" strokeWidth="1.5" />
          {/* Timing Oscilloscope Box */}
          <rect x="72" y="12" width="98" height="52" rx="4" fill="#060d18" stroke="#34d399" strokeWidth="1.2" />
          {/* Square pulse train */}
          <path d="M 78 46 L 78 24 L 106 24 L 106 46 L 122 46 L 122 24 L 150 24 L 150 46 L 164 46" fill="none" stroke="#10b981" strokeWidth="1.7" />
          {/* Capacitor sawtooth */}
          <path d="M 78 44 Q 92 31 106 29 Q 114 39 122 44 Q 136 31 150 29 Q 158 39 164 44" fill="none" stroke="#fbbf24" strokeWidth="1.2" strokeDasharray="3 2" />
          <text x="121" y="59" textAnchor="middle" fill="#bae6fd" fontSize="6.5" fontFamily="monospace">f · Duty · T_W</text>
        </svg>
      );
    case 'boolean-minimization-kmap':
      return (
        <svg viewBox="0 0 180 76" className="w-full h-[76px]" aria-hidden="true">
          {/* Left: 2x4 Gray-Code K-Map Grid with highlighted Quad + Pair */}
          <rect x="12" y="14" width="76" height="48" rx="4" fill="#09101f" stroke="#a78bfa" strokeWidth="1.2" />
          {/* Grid dividers */}
          <line x1="12" y1="38" x2="88" y2="38" stroke="#334155" strokeWidth="0.9" />
          <line x1="31" y1="14" x2="31" y2="62" stroke="#334155" strokeWidth="0.9" />
          <line x1="50" y1="14" x2="50" y2="62" stroke="#334155" strokeWidth="0.9" />
          <line x1="69" y1="14" x2="69" y2="62" stroke="#334155" strokeWidth="0.9" />
          {/* Highlighted group boxes */}
          <rect x="14.5" y="17" width="14" height="42" rx="3" fill="#10b981" fillOpacity="0.2" stroke="#10b981" strokeWidth="1.3" strokeDasharray="2 1.5" />
          <rect x="71.5" y="17" width="14" height="42" rx="3" fill="#10b981" fillOpacity="0.2" stroke="#10b981" strokeWidth="1.3" strokeDasharray="2 1.5" />
          <rect x="15" y="40.5" width="32" height="19" rx="3" fill="#38bdf8" fillOpacity="0.2" stroke="#38bdf8" strokeWidth="1.3" />
          {/* Cell 1s */}
          <text x="21.5" y="29" textAnchor="middle" fill="#34d399" fontSize="8" fontFamily="monospace" fontWeight="700">1</text>
          <text x="78.5" y="29" textAnchor="middle" fill="#34d399" fontSize="8" fontFamily="monospace" fontWeight="700">1</text>
          <text x="21.5" y="53" textAnchor="middle" fill="#34d399" fontSize="8" fontFamily="monospace" fontWeight="700">1</text>
          <text x="40.5" y="53" textAnchor="middle" fill="#38bdf8" fontSize="8" fontFamily="monospace" fontWeight="700">1</text>
          <text x="78.5" y="53" textAnchor="middle" fill="#34d399" fontSize="8" fontFamily="monospace" fontWeight="700">1</text>
          {/* Arrow to Minimized SOP */}
          <line x1="90" y1="38" x2="104" y2="38" stroke="#34d399" strokeWidth="1.5" />
          <polygon points="104,35 109,38 104,41" fill="#34d399" />
          {/* Right: Minimized SOP Gate Box */}
          <rect x="111" y="14" width="59" height="48" rx="4" fill="#060d18" stroke="#10b981" strokeWidth="1.2" />
          <text x="140.5" y="31" textAnchor="middle" fill="#fde68a" fontSize="7" fontFamily="monospace">K-MAP SOP</text>
          <text x="140.5" y="45" textAnchor="middle" fill="#34d399" fontSize="8.5" fontFamily="monospace" fontWeight="700">C&apos; + AB&apos;</text>
          <text x="140.5" y="56" textAnchor="middle" fill="#94a3b8" fontSize="6" fontFamily="monospace">8/8 Verified</text>
        </svg>
      );
    case 'combinational-logic-circuits':
      return (
        <svg viewBox="0 0 180 76" className="w-full h-[76px]" aria-hidden="true">
          {/* Left: Input Switches A, B, Cin */}
          <rect x="10" y="14" width="38" height="48" rx="4" fill="#09101f" stroke="#38bdf8" strokeWidth="1.2" />
          <text x="29" y="28" textAnchor="middle" fill="#bae6fd" fontSize="7" fontFamily="monospace" fontWeight="700">A = 1</text>
          <text x="29" y="40" textAnchor="middle" fill="#bae6fd" fontSize="7" fontFamily="monospace" fontWeight="700">B = 1</text>
          <text x="29" y="52" textAnchor="middle" fill="#fde68a" fontSize="7" fontFamily="monospace" fontWeight="700">C = 0</text>
          <line x1="48" y1="38" x2="58" y2="38" stroke="#38bdf8" strokeWidth="1.4" />
          {/* Middle: Full Adder / MUX / Encoder IC Block */}
          <rect x="58" y="14" width="60" height="48" rx="4" fill="#182238" stroke="#a78bfa" strokeWidth="1.3" />
          <text x="88" y="31" textAnchor="middle" fill="#f8fafc" fontSize="7.5" fontFamily="monospace" fontWeight="700">FA / FS</text>
          <text x="88" y="43" textAnchor="middle" fill="#c4b5fd" fontSize="6.8" fontFamily="monospace">MUX · ENC</text>
          <text x="88" y="55" textAnchor="middle" fill="#94a3b8" fontSize="6" fontFamily="monospace">74xx TTL</text>
          <line x1="118" y1="38" x2="128" y2="38" stroke="#34d399" strokeWidth="1.4" />
          {/* Right: Output LEDs S, Cout */}
          <rect x="128" y="14" width="42" height="48" rx="4" fill="#060d18" stroke="#10b981" strokeWidth="1.2" />
          <circle cx="141" cy="30" r="4.5" fill="#111c33" stroke="#64748b" strokeWidth="1.2" />
          <text x="150" y="32.5" fill="#cbd5e1" fontSize="6.8" fontFamily="monospace">S=0</text>
          <circle cx="141" cy="48" r="4.5" fill="#10b981" stroke="#6ee7b7" strokeWidth="1.2" />
          <text x="150" y="50.5" fill="#34d399" fontSize="6.8" fontFamily="monospace" fontWeight="700">C=1</text>
        </svg>
      );
    case 'ic-555-timer':
      return (
        <svg viewBox="0 0 180 76" className="w-full h-[76px]" aria-hidden="true">
          {/* Left: 8-pin DIP IC-555 */}
          <rect x="14" y="14" width="46" height="48" rx="4" fill="#111c33" stroke="#a78bfa" strokeWidth="1.3" />
          <path d="M 31 14 A 6 6 0 0 0 43 14" fill="#09101f" stroke="#a78bfa" strokeWidth="1.2" />
          <text x="37" y="38" textAnchor="middle" fill="#f8fafc" fontSize="8.5" fontFamily="monospace" fontWeight="700">NE555</text>
          <text x="37" y="50" textAnchor="middle" fill="#c4b5fd" fontSize="6" fontFamily="monospace">Pins 1–8</text>
          {/* Output arrow */}
          <line x1="60" y1="38" x2="72" y2="38" stroke="#10b981" strokeWidth="1.4" />
          <polygon points="71,35 76,38 71,41" fill="#10b981" />
          {/* Right: Oscilloscope output waveform with timing marks */}
          <rect x="78" y="12" width="90" height="52" rx="4" fill="#050b16" stroke="#10b981" strokeWidth="1.2" />
          <line x1="84" y1="28" x2="162" y2="28" stroke="#f59e0b" strokeOpacity="0.3" strokeDasharray="2 2" />
          <line x1="84" y1="44" x2="162" y2="44" stroke="#f59e0b" strokeOpacity="0.3" strokeDasharray="2 2" />
          <path
            d="M 84 48 L 84 22 L 108 22 L 108 48 L 122 48 L 122 22 L 146 22 L 146 48 L 160 48"
            fill="none"
            stroke="#10b981"
            strokeWidth="1.8"
          />
          <text x="96" y="19" textAnchor="middle" fill="#34d399" fontSize="6" fontFamily="monospace">T_H</text>
          <text x="115" y="58" textAnchor="middle" fill="#38bdf8" fontSize="6" fontFamily="monospace">T_L</text>
          <text x="142" y="58" textAnchor="middle" fill="#fde68a" fontSize="6" fontFamily="monospace">f · D%</text>
        </svg>
      );
    case 'digital-logic-families':
      return (
        <svg viewBox="0 0 180 76" className="w-full h-[76px]" aria-hidden="true">
          {/* Left: Family Selector Badges */}
          <rect x="10" y="13" width="46" height="50" rx="4" fill="#09101f" stroke="#a78bfa" strokeWidth="1.2" />
          <text x="33" y="27" textAnchor="middle" fill="#38bdf8" fontSize="7" fontFamily="monospace" fontWeight="700">TTL</text>
          <text x="33" y="40" textAnchor="middle" fill="#34d399" fontSize="7" fontFamily="monospace" fontWeight="700">CMOS</text>
          <text x="33" y="53" textAnchor="middle" fill="#fbbf24" fontSize="7" fontFamily="monospace" fontWeight="700">ECL</text>
          {/* Arrow */}
          <line x1="56" y1="38" x2="68" y2="38" stroke="#38bdf8" strokeWidth="1.4" />
          <polygon points="67,35 72,38 67,41" fill="#38bdf8" />
          {/* Right: Voltage Transfer Curve V_out vs V_in */}
          <rect x="74" y="12" width="96" height="52" rx="4" fill="#050b16" stroke="#10b981" strokeWidth="1.2" />
          <line x1="84" y1="54" x2="162" y2="54" stroke="#334155" strokeWidth="1" />
          <line x1="84" y1="18" x2="84" y2="54" stroke="#334155" strokeWidth="1" />
          <path
            d="M 86 22 L 106 22 C 118 22, 120 50, 134 50 L 160 50"
            fill="none"
            stroke="#10b981"
            strokeWidth="2"
          />
          <circle cx="106" cy="22" r="2.2" fill="#38bdf8" />
          <circle cx="134" cy="50" r="2.2" fill="#fbbf24" />
          <text x="123" y="21" textAnchor="middle" fill="#94a3b8" fontSize="6" fontFamily="monospace">VTC · NM_H/L</text>
          <text x="150" y="61" textAnchor="middle" fill="#cbd5e1" fontSize="5.8" fontFamily="monospace">V_in</text>
        </svg>
      );
    case 'strain-williamson-hall':
      return (
        <svg viewBox="0 0 180 76" className="w-full h-[76px]" aria-hidden="true">
          <rect x="14" y="10" width="152" height="56" rx="4" fill="#050b16" stroke="#334155" strokeWidth="1.2" />
          <line x1="28" y1="56" x2="156" y2="56" stroke="#475569" strokeWidth="1.1" />
          <line x1="28" y1="16" x2="28" y2="56" stroke="#475569" strokeWidth="1.1" />
          <line x1="34" y1="48" x2="148" y2="22" stroke="#10b981" strokeWidth="2" />
          <circle cx="48" cy="44" r="2.6" fill="#38bdf8" />
          <circle cx="72" cy="39" r="2.6" fill="#38bdf8" />
          <circle cx="98" cy="33" r="2.6" fill="#38bdf8" />
          <circle cx="122" cy="28" r="2.6" fill="#38bdf8" />
          <circle cx="142" cy="23" r="2.6" fill="#38bdf8" />
          <text x="92" y="21" textAnchor="middle" fill="#6ee7b7" fontSize="6.5" fontFamily="monospace">
            β cos θ vs 4 sin θ
          </text>
        </svg>
      );
    case 'heat-flow-phase-transitions':
      return (
        <svg viewBox="0 0 180 76" className="w-full h-[76px]" aria-hidden="true">
          {/* Composite bar top */}
          <rect x="16" y="12" width="18" height="20" rx="2" fill="#dc2626" />
          <rect x="34" y="16" width="52" height="12" fill="#d97706" />
          <rect x="86" y="16" width="52" height="12" fill="#94a3b8" />
          <rect x="138" y="12" width="24" height="20" rx="2" fill="#0284c7" />
          {/* Heating curve with melting plateau bottom */}
          <rect x="16" y="38" width="146" height="30" rx="3" fill="#050b16" stroke="#334155" strokeWidth="1" />
          <polyline
            points="26,62 62,51 114,51 152,42"
            fill="none"
            stroke="#fbbf24"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <text x="88" y="48" textAnchor="middle" fill="#fde68a" fontSize="6" fontFamily="monospace">
            Plateau Tm
          </text>
        </svg>
      );
    case 'ftir-force-constant':
      return (
        <svg viewBox="0 0 180 76" className="w-full h-[76px]" aria-hidden="true">
          <rect x="14" y="10" width="152" height="56" rx="4" fill="#050b16" stroke="#334155" strokeWidth="1.2" />
          <path
            d="M 22 20 L 42 20 Q 50 48 58 20 L 68 20 L 73 36 L 78 20 L 96 20 L 103 56 L 110 20 L 128 20 L 134 40 L 140 20 L 158 20"
            fill="none"
            stroke="#38bdf8"
            strokeWidth="1.8"
          />
          <circle cx="103" cy="56" r="2.6" fill="#10b981" />
          <text x="103" y="64" textAnchor="middle" fill="#6ee7b7" fontSize="6" fontFamily="monospace">
            C=O
          </text>
          <text x="90" y="17" textAnchor="middle" fill="#94a3b8" fontSize="5.8" fontFamily="monospace">
            4000 → 400 cm⁻¹
          </text>
        </svg>
      );
    case 'thin-film-thickness-uv-vis':
      return (
        <svg viewBox="0 0 180 76" className="w-full h-[76px]" aria-hidden="true">
          <rect x="14" y="10" width="152" height="56" rx="4" fill="#050b16" stroke="#334155" strokeWidth="1.2" />
          <path
            d="M 22 48 Q 30 22 38 48 Q 48 22 58 48 Q 70 22 84 48 Q 100 22 118 48 Q 138 22 158 44"
            fill="none"
            stroke="#38bdf8"
            strokeWidth="1.8"
          />
          <circle cx="48" cy="35" r="2.2" fill="#10b981" />
          <circle cx="71" cy="35" r="2.2" fill="#10b981" />
          <circle cx="101" cy="35" r="2.2" fill="#10b981" />
          <text x="90" y="62" textAnchor="middle" fill="#94a3b8" fontSize="6" fontFamily="monospace">
            %T Fringes (2nd = mλ)
          </text>
        </svg>
      );
    default:
      return null;
  }
};

export const HomePage: React.FC<HomePageProps> = ({ onSelectExperiment }) => {
  const [searchQuery, setSearchQuery] = useState('');

  const visibleCourseSections = useMemo(
    () => buildCourseSections(COURSES, EXPERIMENTS_REGISTRY, searchQuery),
    [searchQuery]
  );

  const readyExperiments = useMemo(() => getReadyExperiments(), []);
  const featuredExperiment = useMemo(
    () => selectDailyFeaturedExperiment(readyExperiments),
    [readyExperiments]
  );

  const isSearching = searchQuery.trim().length > 0;

  const renderCard = (entry: ExperimentRegistryEntry) => {
    const isReady = entry.status === 'ready';

    if (!isReady) {
      return (
        <article
          key={entry.id}
          data-testid={`card-${entry.id}`}
          data-status="coming-soon"
          aria-disabled="true"
          className="flex flex-col justify-between gap-3.5 rounded-xl border border-slate-800/70 bg-[#0e1525] p-4 sm:p-5 opacity-65 select-none"
        >
          <div className="space-y-1.5">
            <h3 className="text-[15px] sm:text-base font-bold text-slate-300 leading-snug">
              {entry.englishName}
            </h3>
            <p className="text-xs text-slate-500 leading-relaxed pt-0.5">
              {entry.descriptionEn}
            </p>
          </div>

          <div className="pt-2.5 border-t border-slate-800/60 flex flex-wrap items-center justify-between gap-2">
            {entry.formula ? (
              <span className="text-[11px] font-mono text-slate-500 break-words">
                {entry.formula}
              </span>
            ) : (
              <span />
            )}
            <span
              data-testid={`badge-coming-soon-${entry.id}`}
              className="inline-flex items-center px-2.5 py-1 rounded border border-slate-700/80 bg-slate-800/60 text-xs font-medium text-slate-300 whitespace-nowrap shrink-0"
            >
              {HOME_TEXTS.comingSoon}
            </span>
          </div>
        </article>
      );
    }

    const experimentPath = `/${entry.id}`;
    const handleOpenLink = (e: React.MouseEvent<HTMLAnchorElement>) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
        return;
      }
      e.preventDefault();
      e.stopPropagation();
      onSelectExperiment(entry.id);
    };

    return (
      <article
        key={entry.id}
        data-testid={`card-${entry.id}`}
        data-status="ready"
        onClick={() => onSelectExperiment(entry.id)}
        className="flex flex-col justify-between gap-4 rounded-xl border border-amber-500/35 bg-[#111827] p-4 sm:p-5 hover:border-amber-400/70 transition-colors cursor-pointer"
      >
        <div className="space-y-3.5">
          <div className="rounded-lg bg-[#0b1120] border border-slate-800/80 p-3">
            <MiniDiagram id={entry.id} />
          </div>
          <div className="space-y-1">
            <h3 className="text-[15px] sm:text-base font-bold text-slate-50 leading-snug">
              <a
                href={experimentPath}
                onClick={handleOpenLink}
                className="hover:text-amber-300 transition-colors focus:outline-none focus:underline"
              >
                {entry.englishName}
              </a>
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed pt-0.5">
              {entry.descriptionEn}
            </p>
          </div>
        </div>

        <div className="pt-3 border-t border-slate-800/80 space-y-2.5">
          {entry.formula && (
            <div className="text-xs font-mono text-slate-400 leading-relaxed break-words">
              {entry.formula}
            </div>
          )}
          <div className="flex items-center justify-end">
            <a
              href={experimentPath}
              onClick={handleOpenLink}
              data-testid={`open-${entry.id}`}
              className="inline-flex items-center gap-1.5 min-h-[40px] sm:min-h-0 px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-lg bg-amber-500 text-slate-950 hover:bg-amber-400 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <span>{HOME_TEXTS.startButton}</span>
              <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            </a>
          </div>
        </div>
      </article>
    );
  };

  return (
    <div className="min-h-screen bg-[#0b1120] text-slate-100 flex flex-col overflow-x-clip">
      <SiteHeader activeRoute="home" />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-8 sm:space-y-10">
        {/* Lab of the Day — Daily Rotating Featured Ready Experiment (hidden during zero-match search) */}
        {featuredExperiment && !(isSearching && visibleCourseSections.length === 0) && (
          <section
            data-testid="todays-lab-card"
            aria-label="Lab of the Day"
            className="rounded-2xl border border-sky-500/30 bg-[#111827] p-5 sm:p-7"
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-center">
              <div className="lg:col-span-8 space-y-3">
                <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-sky-300">
                  <span className="font-semibold text-amber-400">Lab of the Day</span>
                  <span className="text-slate-600" aria-hidden="true">·</span>
                  <span className="text-slate-300">
                    Learn instruments, take readings, plot graphs, download PDF reports.
                  </span>
                </div>

                <div className="space-y-1.5">
                  <h1 className="text-xl sm:text-2xl md:text-3xl font-bold text-slate-50 tracking-tight leading-snug">
                    <a
                      href={`/${featuredExperiment.id}`}
                      onClick={(e) => {
                        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
                          return;
                        }
                        e.preventDefault();
                        onSelectExperiment(featuredExperiment.id);
                      }}
                      className="hover:text-amber-300 transition-colors"
                    >
                      {featuredExperiment.englishName}
                    </a>
                  </h1>
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-2xl">
                    {featuredExperiment.descriptionEn}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-4 pt-1">
                  <a
                    href={`/${featuredExperiment.id}`}
                    onClick={(e) => {
                      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
                        return;
                      }
                      e.preventDefault();
                      onSelectExperiment(featuredExperiment.id);
                    }}
                    data-testid="todays-lab-cta"
                    className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-lg bg-amber-500 text-slate-950 font-semibold text-sm hover:bg-amber-400 transition-colors whitespace-nowrap"
                  >
                    <span>{HOME_TEXTS.startButton}</span>
                    <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                  </a>
                  {featuredExperiment.formula && (
                    <span className="text-xs font-mono text-slate-400 break-words">
                      {featuredExperiment.formula}
                    </span>
                  )}
                </div>
              </div>

              <div className="lg:col-span-4 rounded-xl border border-slate-800 bg-[#0b1120] p-4 sm:p-5 flex items-center justify-center">
                <div className="w-full max-w-[220px]">
                  <MiniDiagram id={featuredExperiment.id} />
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Search Bar Row */}
        <section className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-800/80 pb-5">
          <div className="space-y-0.5">
            <h2 className="text-lg sm:text-xl font-semibold text-slate-50 tracking-tight">
              All Practical Experiments
            </h2>
            <p className="text-xs sm:text-sm text-slate-400">
              Honours Physics lab catalogue organized by course
            </p>
          </div>

          <div className="relative w-full md:w-96 shrink-0">
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="text"
              role="searchbox"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={HOME_TEXTS.searchPlaceholder}
              aria-label={HOME_TEXTS.searchPlaceholder}
              data-testid="experiment-search-input"
              className="w-full min-h-[44px] h-11 pl-10 pr-10 rounded-lg border border-slate-700 bg-[#111827] text-sm text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-amber-500/70 focus:ring-1 focus:ring-amber-500/40 transition-colors"
            />
            {isSearching && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                data-testid="clear-search-btn"
                className="inline-flex items-center justify-center w-8 h-8 rounded text-slate-400 hover:text-slate-100 absolute right-1.5 top-1/2 -translate-y-1/2 cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            )}
          </div>
        </section>

        {visibleCourseSections.length === 0 ? (
          <section
            data-testid="search-empty-state"
            className="rounded-xl border border-slate-800 bg-[#111827]/70 px-6 py-10 text-center space-y-3"
          >
            <p className="text-sm text-slate-300">
              No matching experiments for{' '}
              <span className="font-mono text-slate-100">"{searchQuery.trim()}"</span>
            </p>
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="inline-flex items-center gap-1.5 min-h-[40px] px-4 py-1.5 rounded-lg border border-slate-700 bg-slate-900 text-xs font-medium text-slate-200 hover:border-amber-500/50 hover:text-amber-300 transition-colors cursor-pointer"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
              Clear
            </button>
          </section>
        ) : (
          visibleCourseSections.map((section) => (
            <section
              key={section.sectionId}
              id={section.sectionId}
              data-testid={`section-${section.sectionId}`}
              className="scroll-mt-20 space-y-4"
            >
              <div className="border-b border-slate-800 pb-2.5">
                <h2 className="text-lg sm:text-xl font-semibold text-slate-100 leading-snug">
                  {section.course.englishName}
                </h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
                {section.experiments.map(renderCard)}
              </div>
            </section>
          ))
        )}
      </main>

      <SiteFooter />
    </div>
  );
};
