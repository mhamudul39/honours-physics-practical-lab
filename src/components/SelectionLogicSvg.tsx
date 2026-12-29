import React from 'react';
import { HighlightGroup } from './ExperimentShell';
import type {
  SelectionModeSpec,
  SelectionRunResult,
  SelectionSetup,
} from '../utils/selectionLogicFunctions';

export interface SelectionLogicSvgProps {
  powerOn: boolean;
  modeSpec: SelectionModeSpec;
  setup: SelectionSetup;
  primaryInputText: string;
  runResult: SelectionRunResult | null;
}

export const SelectionLogicSvg: React.FC<SelectionLogicSvgProps> = ({
  powerOn,
  modeSpec,
  setup,
  primaryInputText,
  runResult,
}) => {
  const ranOk = Boolean(powerOn && runResult && runResult.ok);
  const ranErr = Boolean(powerOn && runResult && !runResult.ok);

  const argDisplay = modeSpec.usesBC
    ? `a=${primaryInputText || '?'}, b=${setup.paramB}, c=${setup.paramC}`
    : `${modeSpec.inputSymbol} = ${primaryInputText || '?'}`;

  const branchItems =
    modeSpec.id === 'grade'
      ? [
          { key: 'tier-1', label: 'case 1: m ≥ 80 (A+)' },
          { key: 'tier-2', label: 'case 2: 70–79 (A)' },
          { key: 'tier-3', label: 'case 3: 60–69 (B)' },
          { key: 'tier-4', label: 'case 4: 50–59 (C)' },
          { key: 'tier-5', label: 'case 5: 40–49 (D)' },
          { key: 'tier-0', label: 'default: m < 40 (F)' },
        ]
      : modeSpec.id === 'max3'
        ? [
            { key: 'branch-a', label: 'if (a ≥ b && a ≥ c)' },
            { key: 'branch-b', label: 'else if (b ≥ a && b ≥ c)' },
            { key: 'branch-c', label: 'else → c is max' },
          ]
        : [
            { key: 'base-case', label: 'if (n ≤ 1) → return 1' },
            { key: 'loop-branch', label: 'else → multiply 2..n' },
          ];

  return (
    <div className="rounded-xl border border-slate-800 bg-[#0b1120] p-3 sm:p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-slate-400 border-b border-slate-800/80 pb-2">
        <span className="text-slate-300 font-semibold tracking-wider uppercase">
          C Selection Flow (<span className="normal-case">if-else / switch</span>) &amp; Function Call Stack
        </span>
        <span>
          {modeSpec.fileName} · {modeSpec.functionName}
        </span>
      </div>

      <svg
        viewBox="0 0 820 356"
        className="w-full h-auto block select-none"
        role="img"
        aria-label="C selection logic and user-defined function architecture showing workstation input, decision node, conditional branches, function stack frame, and stdout console"
      >
        <defs>
          <marker
            id="sl-arrow-idle"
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
            id="sl-arrow-ok"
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
            id="sl-arrow-err"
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

        {/* Outer Chassis */}
        <rect
          x="14"
          y="12"
          width="792"
          height="332"
          rx="14"
          fill="#0d1526"
          stroke={powerOn ? '#1e3a5f' : '#1e293b'}
          strokeWidth="2"
        />

        {/* Top Workstation Header */}
        <HighlightGroup partKey="workstation">
          <rect x="28" y="24" width="764" height="34" rx="7" fill="#09101d" stroke="#1e293b" />
          <circle cx="46" cy="41" r="5" fill={powerOn ? '#34d399' : '#475569'} />
          <text
            x="60"
            y="45"
            fill={powerOn ? '#e2e8f0' : '#64748b'}
            fontSize="11.5"
            fontFamily="monospace"
            fontWeight="700"
          >
            {powerOn
              ? `gcc -std=c11 -Wall ${modeSpec.fileName} -o app && ./app`
              : 'LAB WORKSTATION POWER OFF'}
          </text>
          <text
            x="778"
            y="45"
            textAnchor="end"
            fill={ranOk ? '#34d399' : ranErr ? '#fb7185' : powerOn ? '#fbbf24' : '#64748b'}
            fontSize="11.5"
            fontFamily="monospace"
            fontWeight="700"
          >
            {!powerOn ? 'STANDBY' : ranOk ? 'BRANCH VERIFIED' : ranErr ? 'CHECK ERRORS' : 'READY'}
          </text>
        </HighlightGroup>

        {/* 1. main() Arguments & Decision Node */}
        <HighlightGroup partKey="decision">
          <rect
            x="30"
            y="76"
            width="162"
            height="190"
            rx="10"
            fill={powerOn ? '#0f1c31' : '#0b1220'}
            stroke={ranErr ? '#f43f5e' : powerOn ? '#38bdf8' : '#334155'}
            strokeWidth="2"
          />
          <text
            x="111"
            y="97"
            textAnchor="middle"
            fill="#38bdf8"
            fontSize="11.5"
            fontFamily="monospace"
            fontWeight="700"
          >
            DECISION NODE
          </text>
          <text
            x="111"
            y="114"
            textAnchor="middle"
            fill="#94a3b8"
            fontSize="10"
            fontFamily="monospace"
          >
            {modeSpec.id === 'grade' ? 'if/else if + switch' : 'if / else if / else'}
          </text>

          {/* Diamond */}
          <polygon
            points="111,126 168,162 111,198 54,162"
            fill={ranOk ? '#0c2736' : '#08101e'}
            stroke={ranOk ? '#34d399' : '#fbbf24'}
            strokeWidth="2"
          />
          <text
            x="111"
            y="159"
            textAnchor="middle"
            fill="#fde68a"
            fontSize="10.5"
            fontFamily="monospace"
            fontWeight="700"
          >
            TEST COND
          </text>
          <text
            x="111"
            y="174"
            textAnchor="middle"
            fill="#e2e8f0"
            fontSize="9.5"
            fontFamily="monospace"
          >
            {modeSpec.usesBC ? 'a, b, c' : `${modeSpec.inputSymbol} = ${primaryInputText || '?'}`}
          </text>

          {/* Argument Pill Box */}
          <rect x="40" y="212" width="142" height="40" rx="6" fill="#060c18" stroke="#1e293b" />
          <text
            x="111"
            y="228"
            textAnchor="middle"
            fill="#94a3b8"
            fontSize="9.5"
            fontFamily="monospace"
          >
            stdin arguments
          </text>
          <text
            x="111"
            y="244"
            textAnchor="middle"
            fill="#fbbf24"
            fontSize="10.5"
            fontFamily="monospace"
            fontWeight="700"
          >
            {argDisplay}
          </text>
        </HighlightGroup>

        {/* Arrow Decision -> Branches */}
        <line
          x1="192"
          y1="171"
          x2="218"
          y2="171"
          stroke={ranErr ? '#f43f5e' : ranOk ? '#34d399' : '#475569'}
          strokeWidth="2.5"
          markerEnd={
            ranErr ? 'url(#sl-arrow-err)' : ranOk ? 'url(#sl-arrow-ok)' : 'url(#sl-arrow-idle)'
          }
        />

        {/* 2. Conditional Branch Paths */}
        <HighlightGroup partKey="branches">
          <rect
            x="224"
            y="76"
            width="216"
            height="190"
            rx="10"
            fill="#0f172a"
            stroke={ranOk ? '#34d399' : '#475569'}
            strokeWidth="2"
          />
          <text
            x="332"
            y="97"
            textAnchor="middle"
            fill="#fbbf24"
            fontSize="11.5"
            fontFamily="monospace"
            fontWeight="700"
          >
            CONDITIONAL BRANCHES
          </text>

          {branchItems.map((b, idx) => {
            const count = branchItems.length;
            const rowH = count <= 3 ? 40 : 23;
            const gap = count <= 3 ? 10 : 4;
            const totalH = count * rowH + (count - 1) * gap;
            const startY = 108 + Math.max(0, (148 - totalH) / 2);
            const y = startY + idx * (rowH + gap);
            const isActive = ranOk && runResult?.branchKey === b.key;

            return (
              <g key={b.key}>
                <rect
                  x="236"
                  y={y}
                  width="192"
                  height={rowH}
                  rx="5"
                  fill={isActive ? '#064e3b' : '#070d1a'}
                  stroke={isActive ? '#34d399' : '#1e293b'}
                  strokeWidth={isActive ? '1.8' : '1'}
                />
                <circle
                  cx="248"
                  cy={y + rowH / 2}
                  r="3.5"
                  fill={isActive ? '#34d399' : '#475569'}
                />
                <text
                  x="258"
                  y={y + rowH / 2 + 3.5}
                  fill={isActive ? '#d1fae5' : '#94a3b8'}
                  fontSize={count <= 3 ? '10.5' : '9.5'}
                  fontFamily="monospace"
                  fontWeight={isActive ? '700' : '400'}
                >
                  {b.label}
                </text>
              </g>
            );
          })}
        </HighlightGroup>

        {/* Arrow Branches -> Function Stack Frame */}
        <line
          x1="440"
          y1="171"
          x2="466"
          y2="171"
          stroke={ranOk ? '#34d399' : '#475569'}
          strokeWidth="2.5"
          markerEnd={ranOk ? 'url(#sl-arrow-ok)' : 'url(#sl-arrow-idle)'}
        />

        {/* 3. User-Defined Function Stack Frame */}
        <HighlightGroup partKey="functionFrame">
          <rect
            x="472"
            y="76"
            width="162"
            height="190"
            rx="10"
            fill={ranOk ? '#0c2330' : '#0f172a'}
            stroke={ranOk ? '#38bdf8' : '#475569'}
            strokeWidth="2"
          />
          <text
            x="553"
            y="97"
            textAnchor="middle"
            fill="#c084fc"
            fontSize="11"
            fontFamily="monospace"
            fontWeight="700"
          >
            FUNCTION FRAME
          </text>
          <text
            x="553"
            y="116"
            textAnchor="middle"
            fill="#38bdf8"
            fontSize="10.5"
            fontFamily="monospace"
            fontWeight="700"
          >
            {modeSpec.functionName}
          </text>

          <rect x="484" y="130" width="138" height="50" rx="6" fill="#060c18" stroke="#1e293b" />
          <text
            x="553"
            y="148"
            textAnchor="middle"
            fill="#94a3b8"
            fontSize="9.5"
            fontFamily="monospace"
          >
            Pass-by-value call
          </text>
          <text
            x="553"
            y="168"
            textAnchor="middle"
            fill="#e2e8f0"
            fontSize="10.5"
            fontFamily="monospace"
            fontWeight="700"
          >
            {modeSpec.id === 'grade'
              ? `tier → switch()`
              : modeSpec.id === 'max3'
                ? `compare(a,b,c)`
                : `product 1..n`}
          </text>

          <rect x="484" y="192" width="138" height="58" rx="6" fill="#060c18" stroke="#1e293b" />
          <text
            x="553"
            y="211"
            textAnchor="middle"
            fill="#94a3b8"
            fontSize="9.5"
            fontFamily="monospace"
          >
            return value
          </text>
          <text
            x="553"
            y="236"
            textAnchor="middle"
            fill={ranOk ? '#34d399' : '#64748b'}
            fontSize="13"
            fontFamily="monospace"
            fontWeight="700"
          >
            {ranOk && runResult ? runResult.returnDisplay : '---'}
          </text>
        </HighlightGroup>

        {/* Arrow Function Frame -> Console */}
        <line
          x1="634"
          y1="171"
          x2="658"
          y2="171"
          stroke={ranOk ? '#34d399' : '#475569'}
          strokeWidth="2.5"
          markerEnd={ranOk ? 'url(#sl-arrow-ok)' : 'url(#sl-arrow-idle)'}
        />

        {/* 4. Runtime Console (stdout) */}
        <HighlightGroup partKey="console">
          <rect
            x="664"
            y="76"
            width="128"
            height="190"
            rx="10"
            fill={ranOk ? '#0c2330' : '#0b1220'}
            stroke={ranOk ? '#34d399' : '#334155'}
            strokeWidth="2"
          />
          <text
            x="728"
            y="97"
            textAnchor="middle"
            fill="#34d399"
            fontSize="11.5"
            fontFamily="monospace"
            fontWeight="700"
          >
            stdout
          </text>
          <text
            x="728"
            y="114"
            textAnchor="middle"
            fill="#94a3b8"
            fontSize="9.5"
            fontFamily="monospace"
          >
            main() Output
          </text>

          <rect x="674" y="130" width="108" height="86" rx="6" fill="#040812" stroke="#1e293b" />
          <text
            x="728"
            y="156"
            textAnchor="middle"
            fill="#64748b"
            fontSize="9.5"
            fontFamily="monospace"
          >
            printf()
          </text>
          <text
            x="728"
            y="182"
            textAnchor="middle"
            fill={ranOk ? '#34d399' : '#64748b'}
            fontSize="12"
            fontFamily="monospace"
            fontWeight="700"
          >
            {ranOk && runResult ? runResult.returnDisplay : '---'}
          </text>
          <text
            x="728"
            y="204"
            textAnchor="middle"
            fill={ranOk ? '#94a3b8' : '#475569'}
            fontSize="9"
            fontFamily="monospace"
          >
            {ranOk ? 'exit code: 0' : 'awaiting run'}
          </text>

          <text
            x="728"
            y="246"
            textAnchor="middle"
            fill={ranOk ? '#fbbf24' : '#64748b'}
            fontSize="9.5"
            fontFamily="monospace"
            fontWeight="700"
          >
            {ranOk ? 'VERIFIED' : 'IDLE'}
          </text>
        </HighlightGroup>

        {/* Bottom Formula Strip */}
        <rect x="30" y="280" width="762" height="50" rx="8" fill="#09101d" stroke="#1e293b" />
        <text x="46" y="300" fill="#fbbf24" fontSize="10.5" fontFamily="monospace" fontWeight="700">
          SELECTION &amp; FUNCTION RULES
        </text>
        <text x="46" y="320" fill="#e2e8f0" fontSize="11" fontFamily="monospace">
          Grade Boundaries (if/else if + switch)  |  max(a, b, c)  |  Factorial n! = 1 (n ≤ 1), n·(n−1)!
        </text>
      </svg>

      {/* 4-Card Readout Strip directly below diagram */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs font-mono">
        <div className="rounded-lg border border-slate-800 bg-[#0f172a] px-3 py-2">
          <div className="text-[10px] text-slate-400">Workstation Power</div>
          <div className={`font-bold mt-0.5 ${powerOn ? 'text-emerald-400' : 'text-slate-400'}`}>
            {powerOn ? 'ON · gcc Ready' : 'OFF (Standby)'}
          </div>
        </div>
        <div className="rounded-lg border border-slate-800 bg-[#0f172a] px-3 py-2">
          <div className="text-[10px] text-slate-400">Active C Function</div>
          <div className="font-bold text-amber-300 mt-0.5 truncate">{modeSpec.functionName}</div>
        </div>
        <div className="rounded-lg border border-slate-800 bg-[#0f172a] px-3 py-2">
          <div className="text-[10px] text-slate-400">Branch Taken</div>
          <div className="font-bold text-sky-300 mt-0.5 truncate">
            {ranOk && runResult ? runResult.branchLabel : '— (Run Case)'}
          </div>
        </div>
        <div className="rounded-lg border border-slate-800 bg-[#0f172a] px-3 py-2">
          <div className="text-[10px] text-slate-400">Function Return</div>
          <div className="font-bold text-emerald-300 mt-0.5 truncate">
            {ranOk && runResult ? runResult.returnDisplay : '— (Run Case)'}
          </div>
        </div>
      </div>
    </div>
  );
};
