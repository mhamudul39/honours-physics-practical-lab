import React from 'react';
import { HighlightGroup } from './ExperimentShell';
import type {
  IoCompileRunResult,
  MathFuncSpec,
  PrintfFormatId,
} from '../utils/ioLibraryFunctions';

export interface IoLibraryFunctionsSvgProps {
  powerOn: boolean;
  funcSpec: MathFuncSpec;
  primaryInputText: string;
  secondaryBText: string;
  formatSpec: PrintfFormatId;
  linkMathFlag: boolean;
  runResult: IoCompileRunResult | null;
}

export const IoLibraryFunctionsSvg: React.FC<IoLibraryFunctionsSvgProps> = ({
  powerOn,
  funcSpec,
  primaryInputText,
  secondaryBText,
  formatSpec,
  linkMathFlag,
  runResult,
}) => {
  const ranOk = Boolean(powerOn && runResult && runResult.ok);
  const ranErr = Boolean(powerOn && runResult && !runResult.ok);

  const inputSummary = funcSpec.usesSecondaryB
    ? `a=${primaryInputText || '?'}, b=${secondaryBText || '?'}`
    : `${funcSpec.inputSymbol}=${primaryInputText || '?'}`;

  const scanfFmt = funcSpec.usesSecondaryB ? '"%lf %lf"' : '"%lf"';

  return (
    <div className="rounded-xl border border-slate-800 bg-[#0b1120] p-3 sm:p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-slate-400 border-b border-slate-800/80 pb-2">
        <span className="text-slate-300 font-semibold tracking-wider uppercase">
          C STANDARD I/O (scanf / printf) &amp; &lt;math.h&gt; DATAFLOW ARCHITECTURE
        </span>
        <span>
          {funcSpec.fileName} · {linkMathFlag ? '-lm linked' : '-lm OFF'} · {formatSpec}
        </span>
      </div>

      <svg
        viewBox="0 0 820 336"
        className="w-full h-auto block select-none"
        role="img"
        aria-label="C input/output and math library architecture showing stdin, scanf, math.h computation, printf formatting, and stdout"
      >
        <defs>
          <marker
            id="io-arrow-idle"
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#475569" />
          </marker>
          <marker
            id="io-arrow-ok"
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#34d399" />
          </marker>
          <marker
            id="io-arrow-err"
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#f43f5e" />
          </marker>
        </defs>

        {/* Outer Container */}
        <rect
          x="16"
          y="14"
          width="788"
          height="308"
          rx="14"
          fill="#0d1526"
          stroke={powerOn ? '#1e3a5f' : '#1e293b'}
          strokeWidth="2"
        />

        {/* Top Bar */}
        <rect x="30" y="26" width="760" height="32" rx="7" fill="#09101d" stroke="#1e293b" />
        <circle cx="48" cy="42" r="5" fill={powerOn ? '#34d399' : '#475569'} />
        <text
          x="62"
          y="46"
          fill={powerOn ? '#e2e8f0' : '#64748b'}
          fontSize="11.5"
          fontFamily="monospace"
          fontWeight="700"
        >
          {powerOn
            ? `gcc -std=c11 ${funcSpec.fileName} ${linkMathFlag ? '-lm ' : ''}-o app`
            : 'WORKSTATION POWER OFF'}
        </text>
        <text
          x="776"
          y="46"
          textAnchor="end"
          fill={ranOk ? '#34d399' : ranErr ? '#fb7185' : powerOn ? '#fbbf24' : '#64748b'}
          fontSize="11.5"
          fontFamily="monospace"
          fontWeight="700"
        >
          {!powerOn ? 'STANDBY' : ranOk ? 'EXECUTION OK' : ranErr ? 'CHECK DIAGNOSTICS' : 'READY TO RUN'}
        </text>

        {/* 1. stdin Buffer */}
        <HighlightGroup partKey="stdin">
          <rect
            x="34"
            y="84"
            width="132"
            height="140"
            rx="10"
            fill={powerOn ? '#0f1c31' : '#0b1220'}
            stroke={powerOn ? '#38bdf8' : '#334155'}
            strokeWidth="2"
          />
          <text x="100" y="106" textAnchor="middle" fill="#38bdf8" fontSize="11.5" fontFamily="monospace" fontWeight="700">
            stdin BUFFER
          </text>
          <text x="100" y="124" textAnchor="middle" fill="#94a3b8" fontSize="10" fontFamily="monospace">
            Keyboard Input
          </text>
          <rect x="46" y="138" width="108" height="44" rx="5" fill="#060c18" stroke="#1e293b" />
          <text x="100" y="164" textAnchor="middle" fill="#fbbf24" fontSize="11" fontFamily="monospace" fontWeight="700">
            {inputSummary}
          </text>
          <text x="100" y="206" textAnchor="middle" fill="#94a3b8" fontSize="9.5" fontFamily="monospace">
            {funcSpec.inputUnit ? `unit: ${funcSpec.inputUnit}` : 'dimensionless'}
          </text>
        </HighlightGroup>

        {/* Arrow stdin -> scanf */}
        <line
          x1="166"
          y1="154"
          x2="192"
          y2="154"
          stroke={ranOk ? '#34d399' : '#475569'}
          strokeWidth="2.5"
          markerEnd={ranOk ? 'url(#io-arrow-ok)' : 'url(#io-arrow-idle)'}
        />

        {/* 2. scanf() */}
        <HighlightGroup partKey="scanf">
          <rect
            x="198"
            y="84"
            width="118"
            height="140"
            rx="10"
            fill={ranOk ? '#0c2330' : '#0f172a'}
            stroke={ranOk ? '#34d399' : '#475569'}
            strokeWidth="2"
          />
          <text x="257" y="106" textAnchor="middle" fill="#c084fc" fontSize="11.5" fontFamily="monospace" fontWeight="700">
            scanf()
          </text>
          <text x="257" y="124" textAnchor="middle" fill="#cbd5e1" fontSize="10" fontFamily="monospace">
            &lt;stdio.h&gt;
          </text>
          <text x="257" y="154" textAnchor="middle" fill="#fbbf24" fontSize="11" fontFamily="monospace" fontWeight="700">
            {scanfFmt}
          </text>
          <text x="257" y="176" textAnchor="middle" fill="#94a3b8" fontSize="10" fontFamily="monospace">
            {funcSpec.usesSecondaryB ? '&a, &b (double)' : `&${funcSpec.inputSymbol} (double)`}
          </text>
          <text x="257" y="206" textAnchor="middle" fill={ranOk ? '#34d399' : '#64748b'} fontSize="10" fontFamily="monospace" fontWeight="700">
            {ranOk ? 'PARSED' : 'IDLE'}
          </text>
        </HighlightGroup>

        {/* Arrow scanf -> math.h */}
        <line
          x1="316"
          y1="154"
          x2="342"
          y2="154"
          stroke={ranErr ? '#f43f5e' : ranOk ? '#34d399' : '#475569'}
          strokeWidth="2.5"
          markerEnd={ranErr ? 'url(#io-arrow-err)' : ranOk ? 'url(#io-arrow-ok)' : 'url(#io-arrow-idle)'}
        />

        {/* 3. C Program & <math.h> Engine */}
        <HighlightGroup partKey="mathLib">
          <rect
            x="348"
            y="84"
            width="162"
            height="140"
            rx="10"
            fill={ranErr ? '#2a121d' : ranOk ? '#0c2330' : '#0f172a'}
            stroke={ranErr ? '#f43f5e' : ranOk ? '#34d399' : '#38bdf8'}
            strokeWidth="2"
          />
          <text x="429" y="106" textAnchor="middle" fill="#fbbf24" fontSize="11.5" fontFamily="monospace" fontWeight="700">
            &lt;math.h&gt; ENGINE
          </text>
          <text x="429" y="124" textAnchor="middle" fill="#38bdf8" fontSize="11" fontFamily="monospace" fontWeight="700">
            {funcSpec.callName} {linkMathFlag ? '(-lm ON)' : '(-lm OFF!)'}
          </text>
          <rect x="358" y="138" width="142" height="44" rx="5" fill="#060c18" stroke="#1e293b" />
          <text x="429" y="164" textAnchor="middle" fill="#e2e8f0" fontSize="10.5" fontFamily="monospace">
            {funcSpec.formulaLabel}
          </text>
          <text
            x="429"
            y="206"
            textAnchor="middle"
            fill={ranErr ? '#fb7185' : ranOk ? '#34d399' : '#94a3b8'}
            fontSize="10"
            fontFamily="monospace"
            fontWeight="700"
          >
            {ranErr ? 'ERR / CHECK -lm' : ranOk ? 'IEEE-754 DOUBLE' : 'AWAITING RUN'}
          </text>
        </HighlightGroup>

        {/* Arrow math.h -> printf */}
        <line
          x1="510"
          y1="154"
          x2="536"
          y2="154"
          stroke={ranOk ? '#34d399' : '#475569'}
          strokeWidth="2.5"
          markerEnd={ranOk ? 'url(#io-arrow-ok)' : 'url(#io-arrow-idle)'}
        />

        {/* 4. printf() */}
        <HighlightGroup partKey="printf">
          <rect
            x="542"
            y="84"
            width="106"
            height="140"
            rx="10"
            fill={ranOk ? '#0c2330' : '#0f172a'}
            stroke={ranOk ? '#34d399' : '#475569'}
            strokeWidth="2"
          />
          <text x="595" y="106" textAnchor="middle" fill="#38bdf8" fontSize="11.5" fontFamily="monospace" fontWeight="700">
            printf()
          </text>
          <text x="595" y="124" textAnchor="middle" fill="#cbd5e1" fontSize="10" fontFamily="monospace">
            Formatter
          </text>
          <text x="595" y="156" textAnchor="middle" fill="#fbbf24" fontSize="13" fontFamily="monospace" fontWeight="700">
            {formatSpec}
          </text>
          <text x="595" y="178" textAnchor="middle" fill="#94a3b8" fontSize="9.5" fontFamily="monospace">
            Format Spec
          </text>
          <text x="595" y="206" textAnchor="middle" fill={ranOk ? '#34d399' : '#64748b'} fontSize="10" fontFamily="monospace" fontWeight="700">
            {ranOk ? 'FORMATTED' : 'IDLE'}
          </text>
        </HighlightGroup>

        {/* Arrow printf -> stdout */}
        <line
          x1="648"
          y1="154"
          x2="674"
          y2="154"
          stroke={ranOk ? '#34d399' : '#475569'}
          strokeWidth="2.5"
          markerEnd={ranOk ? 'url(#io-arrow-ok)' : 'url(#io-arrow-idle)'}
        />

        {/* 5. stdout Console */}
        <HighlightGroup partKey="stdout">
          <rect
            x="680"
            y="84"
            width="106"
            height="140"
            rx="10"
            fill={ranOk ? '#0c2330' : '#0b1220'}
            stroke={ranOk ? '#34d399' : '#334155'}
            strokeWidth="2"
          />
          <text x="733" y="106" textAnchor="middle" fill="#34d399" fontSize="11.5" fontFamily="monospace" fontWeight="700">
            stdout
          </text>
          <text x="733" y="124" textAnchor="middle" fill="#94a3b8" fontSize="10" fontFamily="monospace">
            Console
          </text>
          <rect x="688" y="138" width="90" height="44" rx="5" fill="#050a14" stroke="#1e293b" />
          <text
            x="733"
            y="164"
            textAnchor="middle"
            fill={ranOk ? '#34d399' : '#64748b'}
            fontSize={formatSpec === '%e' ? '9.5' : '11.5'}
            fontFamily="monospace"
            fontWeight="700"
          >
            {ranOk && runResult ? runResult.formattedOutput : '---'}
          </text>
          <text x="733" y="206" textAnchor="middle" fill="#94a3b8" fontSize="9.5" fontFamily="monospace">
            {funcSpec.outputUnit || 'value'}
          </text>
        </HighlightGroup>

        {/* Bottom Formula Reference Strip */}
        <HighlightGroup partKey="codeEditor">
          <rect x="34" y="244" width="752" height="62" rx="8" fill="#09101d" stroke="#1e293b" />
          <text x="52" y="266" fill="#fbbf24" fontSize="11" fontFamily="monospace" fontWeight="700">
            KEY FORMULAS &amp; SPECIFIERS
          </text>
          <text x="52" y="289" fill="#e2e8f0" fontSize="11.5" fontFamily="monospace">
            Circle Area: A = π·pow(r, 2)  |  Hypotenuse: h = sqrt(a² + b²)  |  sin(rad), log(x)
          </text>
        </HighlightGroup>
      </svg>

      {/* Readout Strip directly below diagram */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs font-mono">
        <div className="rounded-lg border border-slate-800 bg-[#0f172a] px-3 py-2">
          <div className="text-[10px] text-slate-400">Workstation Power</div>
          <div className={`font-bold mt-0.5 ${powerOn ? 'text-emerald-400' : 'text-slate-400'}`}>
            {powerOn ? 'ON · gcc + -lm' : 'OFF (Standby)'}
          </div>
        </div>
        <div className="rounded-lg border border-slate-800 bg-[#0f172a] px-3 py-2">
          <div className="text-[10px] text-slate-400">Active &lt;math.h&gt; Call</div>
          <div className="font-bold text-amber-300 mt-0.5 truncate">{funcSpec.callName}</div>
        </div>
        <div className="rounded-lg border border-slate-800 bg-[#0f172a] px-3 py-2">
          <div className="text-[10px] text-slate-400">Format Specifier</div>
          <div className="font-bold text-sky-300 mt-0.5">
            scanf({scanfFmt}) → printf(&quot;{formatSpec}&quot;)
          </div>
        </div>
        <div className="rounded-lg border border-slate-800 bg-[#0f172a] px-3 py-2">
          <div className="text-[10px] text-slate-400">Formatted stdout</div>
          <div className="font-bold text-emerald-300 mt-0.5 truncate">
            {ranOk && runResult ? runResult.formattedOutput : '— (Run Program)'}
          </div>
        </div>
      </div>
    </div>
  );
};
