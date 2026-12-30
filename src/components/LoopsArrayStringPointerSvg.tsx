import React from 'react';
import { HighlightGroup } from './ExperimentShell';
import {
  formatHexAddress,
  parseArrayInput,
  type LoopConstructSpec,
  type LoopsAspRunResult,
} from '../utils/loopsArrayStringPointer';

export interface LoopsArrayStringPointerSvgProps {
  powerOn: boolean;
  loopSpec: LoopConstructSpec;
  arrayText: string;
  stringText: string;
  ptrIndex: number;
  runResult: LoopsAspRunResult | null;
}

export const LoopsArrayStringPointerSvg: React.FC<LoopsArrayStringPointerSvgProps> = ({
  powerOn,
  loopSpec,
  arrayText,
  stringText,
  ptrIndex,
  runResult,
}) => {
  const ranOk = Boolean(powerOn && runResult && runResult.ok);
  const ranErr = Boolean(powerOn && runResult && !runResult.ok);

  const previewParsed = parseArrayInput(arrayText);
  const previewValues =
    ranOk && runResult
      ? runResult.values
      : previewParsed.values.length > 0
        ? previewParsed.values
        : [12, 25, 18, 34, 21];

  // Fit up to 10 cells comfortably inside x=42..778 (width=736)
  const cellCount = previewValues.length;
  const maxBoxW = 104;
  const gap = 8;
  const cellW = Math.min(maxBoxW, Math.floor((736 - (cellCount - 1) * gap) / Math.max(1, cellCount)));
  const totalRowW = cellCount * cellW + (cellCount - 1) * gap;
  const startX = 410 - totalRowW / 2;

  const clampedK = Math.max(0, Math.min(cellCount - 1, Number.isInteger(ptrIndex) ? ptrIndex : 0));
  const ptrCenterX = startX + clampedK * (cellW + gap) + cellW / 2;

  const trimmedStr = (ranOk && runResult ? runResult.stringInput : stringText.trim()) || 'PHYSICS';
  const maxVisibleChars = 11;
  const charSlice = trimmedStr.slice(0, maxVisibleChars).split('');
  const strBoxInnerX = 424;
  const strBoxInnerW = 356;
  const totalStrCells = charSlice.length + 1; // characters + '\0'
  const strCellGap = totalStrCells > 9 ? 3 : 5;
  const strCellW = Math.min(
    32,
    Math.floor((strBoxInnerW - (totalStrCells - 1) * strCellGap) / Math.max(1, totalStrCells))
  );
  const nullCellW = Math.min(34, Math.max(strCellW, 24));
  const strRowTotalW =
    charSlice.length * strCellW + nullCellW + charSlice.length * strCellGap;
  const strStartX = strBoxInnerX + Math.max(0, Math.floor((strBoxInnerW - strRowTotalW) / 2));

  return (
    <div className="rounded-xl border border-slate-800 bg-[#0b1120] p-3 sm:p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-slate-400 border-b border-slate-800/80 pb-2">
        <span className="text-slate-300 font-semibold tracking-wider uppercase">
          C Memory Architecture — Loops (<span className="normal-case">for / while</span>), Array, String &amp; Pointer
        </span>
        <span>
          {loopSpec.fileName} · sizeof(int) = 4 B · k = {clampedK}
        </span>
      </div>

      <svg
        viewBox="0 0 820 388"
        className="w-full h-auto block select-none"
        role="img"
        aria-label="C memory architecture showing contiguous integer array cells with hex addresses, pointer offset p plus k, loop control unit, and null-terminated string buffer"
      >
        <defs>
          <marker
            id="lasp-arrow-ptr"
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#38bdf8" />
          </marker>
          <marker
            id="lasp-arrow-ok"
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#34d399" />
          </marker>
        </defs>

        {/* Outer Chassis */}
        <rect
          x="14"
          y="12"
          width="792"
          height="364"
          rx="14"
          fill="#0d1526"
          stroke={powerOn ? '#1e3a5f' : '#1e293b'}
          strokeWidth="2"
        />

        {/* Top Workstation Bar */}
        <HighlightGroup partKey="workstation">
          <rect x="28" y="24" width="764" height="32" rx="7" fill="#09101d" stroke="#1e293b" />
          <circle cx="46" cy="40" r="5" fill={powerOn ? '#34d399' : '#475569'} />
          <text
            x="60"
            y="44"
            fill={powerOn ? '#e2e8f0' : '#64748b'}
            fontSize="11.5"
            fontFamily="monospace"
            fontWeight="700"
          >
            {powerOn
              ? `gcc -std=c11 -Wall ${loopSpec.fileName} -o app && ./app`
              : 'LAB WORKSTATION POWER OFF'}
          </text>
          <text
            x="778"
            y="44"
            textAnchor="end"
            fill={ranOk ? '#34d399' : ranErr ? '#fb7185' : powerOn ? '#fbbf24' : '#64748b'}
            fontSize="11.5"
            fontFamily="monospace"
            fontWeight="700"
          >
            {!powerOn ? 'STANDBY' : ranOk ? 'MEMORY VERIFIED' : ranErr ? 'CHECK ERRORS' : 'READY'}
          </text>
        </HighlightGroup>

        {/* Contiguous Integer Array Memory Block */}
        <HighlightGroup partKey="arrayMemory">
          <rect
            x="28"
            y="70"
            width="764"
            height="122"
            rx="10"
            fill="#0b1324"
            stroke={ranOk ? '#34d399' : '#334155'}
            strokeWidth="1.8"
          />
          <text
            x="44"
            y="90"
            fill="#fbbf24"
            fontSize="11"
            fontFamily="monospace"
            fontWeight="700"
          >
            CONTIGUOUS STACK ARRAY — int arr[{cellCount}] (4 bytes / int)
          </text>
          <text
            x="778"
            y="90"
            textAnchor="end"
            fill="#94a3b8"
            fontSize="10"
            fontFamily="monospace"
          >
            int *p = arr (base {formatHexAddress(0)})
          </text>

          {previewValues.map((val, idx) => {
            const x = startX + idx * (cellW + gap);
            const isPtr = idx === clampedK;
            const isMax = ranOk && runResult?.maxIndex === idx;
            return (
              <g key={`cell-${idx}`}>
                <text
                  x={x + cellW / 2}
                  y={109}
                  textAnchor="middle"
                  fill={isPtr ? '#38bdf8' : '#94a3b8'}
                  fontSize="10"
                  fontFamily="monospace"
                  fontWeight={isPtr ? '700' : '400'}
                >
                  arr[{idx}]
                </text>
                <rect
                  x={x}
                  y={115}
                  width={cellW}
                  height={42}
                  rx="6"
                  fill={isPtr ? '#0c273b' : isMax ? '#063d2d' : '#060c18'}
                  stroke={isPtr ? '#38bdf8' : isMax ? '#34d399' : '#334155'}
                  strokeWidth={isPtr || isMax ? '2.2' : '1.2'}
                />
                <text
                  x={x + cellW / 2}
                  y={141}
                  textAnchor="middle"
                  fill={powerOn ? '#f8fafc' : '#64748b'}
                  fontSize={cellW < 72 ? '11.5' : '13.5'}
                  fontFamily="monospace"
                  fontWeight="700"
                >
                  {powerOn ? val : '—'}
                </text>
                <text
                  x={x + cellW / 2}
                  y={174}
                  textAnchor="middle"
                  fill={isPtr ? '#7dd3fc' : '#64748b'}
                  fontSize={cellW < 76 ? '8.5' : '9.5'}
                  fontFamily="monospace"
                >
                  {formatHexAddress(idx)}
                </text>
              </g>
            );
          })}
        </HighlightGroup>

        {/* Pointer Register & Dereference Arrow */}
        <HighlightGroup partKey="pointerReg">
          <line
            x1={ptrCenterX}
            y1="214"
            x2={ptrCenterX}
            y2="180"
            stroke={ranOk ? '#34d399' : '#38bdf8'}
            strokeWidth="2.4"
            markerEnd={ranOk ? 'url(#lasp-arrow-ok)' : 'url(#lasp-arrow-ptr)'}
          />
          <rect
            x="28"
            y="214"
            width="764"
            height="42"
            rx="8"
            fill={ranOk ? '#0c2330' : '#0f172a'}
            stroke={ranOk ? '#38bdf8' : '#334155'}
            strokeWidth="1.8"
          />
          <text
            x="46"
            y="239"
            fill="#38bdf8"
            fontSize="11.5"
            fontFamily="monospace"
            fontWeight="700"
          >
            POINTER: p + {clampedK} = {formatHexAddress(clampedK)}
          </text>
          <text
            x="774"
            y="239"
            textAnchor="end"
            fill={ranOk ? '#34d399' : '#94a3b8'}
            fontSize="11.5"
            fontFamily="monospace"
            fontWeight="700"
          >
            {ranOk && runResult
              ? `*(p + ${runResult.ptrIndex}) = ${runResult.ptrDerefValue}  (=== arr[${runResult.ptrIndex}] ✓)`
              : `*(p + ${clampedK}) = --- (run to dereference)`}
          </text>
        </HighlightGroup>

        {/* Bottom Left: Loop Control Unit */}
        <HighlightGroup partKey="loopCounter">
          <rect
            x="28"
            y="270"
            width="364"
            height="94"
            rx="10"
            fill="#0b1324"
            stroke={ranOk ? '#fbbf24' : '#334155'}
            strokeWidth="1.8"
          />
          <text
            x="44"
            y="291"
            fill="#fbbf24"
            fontSize="11"
            fontFamily="monospace"
            fontWeight="700"
          >
            LOOP CONTROL UNIT ({loopSpec.id} loop)
          </text>
          <text x="44" y="312" fill="#e2e8f0" fontSize="11" fontFamily="monospace">
            {loopSpec.syntaxLabel}
          </text>
          <text
            x="44"
            y="334"
            fill={ranOk ? '#34d399' : '#64748b'}
            fontSize="11"
            fontFamily="monospace"
            fontWeight="700"
          >
            {ranOk && runResult
              ? `Iterations: ${runResult.arrayIterations} | Sum=${runResult.sum} | Avg=${runResult.average.toFixed(2)}`
              : 'Iterations: --- | Sum=--- | Avg=---'}
          </text>
          <text
            x="44"
            y="352"
            fill={ranOk ? '#7dd3fc' : '#64748b'}
            fontSize="10.5"
            fontFamily="monospace"
          >
            {ranOk && runResult
              ? `Max Element: arr[${runResult.maxIndex}] = ${runResult.maxValue}`
              : 'Max Element: --- (awaiting execution)'}
          </text>
        </HighlightGroup>

        {/* Bottom Right: Null-Terminated C String Buffer */}
        <HighlightGroup partKey="stringMemory">
          <rect
            x="408"
            y="270"
            width="384"
            height="94"
            rx="10"
            fill="#0b1324"
            stroke={ranOk ? '#c084fc' : '#334155'}
            strokeWidth="1.8"
          />
          <text
            x="424"
            y="291"
            fill="#c084fc"
            fontSize="11"
            fontFamily="monospace"
            fontWeight="700"
          >
            C STRING BUFFER (char str[] + &apos;\0&apos;)
          </text>

          {/* Character boxes dynamically fitted with generous padding so first/last chars never clip */}
          {charSlice.map((ch, idx) => {
            const cx = strStartX + idx * (strCellW + strCellGap);
            return (
              <g key={`ch-${idx}`}>
                <rect
                  x={cx}
                  y={302}
                  width={strCellW}
                  height="25"
                  rx="4"
                  fill="#060c18"
                  stroke="#334155"
                />
                <text
                  x={cx + strCellW / 2}
                  y={319}
                  textAnchor="middle"
                  fill={powerOn ? '#e2e8f0' : '#64748b'}
                  fontSize={strCellW < 26 ? '10' : '11.5'}
                  fontFamily="monospace"
                  fontWeight="700"
                >
                  {powerOn ? ch : '?'}
                </text>
              </g>
            );
          })}
          {/* Null terminator cell */}
          <rect
            x={strStartX + charSlice.length * (strCellW + strCellGap)}
            y={302}
            width={nullCellW}
            height="25"
            rx="4"
            fill="#1e1b4b"
            stroke="#818cf8"
          />
          <text
            x={strStartX + charSlice.length * (strCellW + strCellGap) + nullCellW / 2}
            y={319}
            textAnchor="middle"
            fill="#c7d2fe"
            fontSize="10"
            fontFamily="monospace"
            fontWeight="700"
          >
            \0
          </text>

          <text
            x="424"
            y="349"
            fill={ranOk ? '#34d399' : '#64748b'}
            fontSize="10.5"
            fontFamily="monospace"
            fontWeight="700"
          >
            {ranOk && runResult
              ? `strlen = ${runResult.stringLength}  |  reverse = "${runResult.reversedString}"`
              : `str = "${trimmedStr}"  |  reverse = "---"`}
          </text>
        </HighlightGroup>
      </svg>

      {/* 4-Card Readout Strip directly below diagram */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs font-mono">
        <div className="rounded-lg border border-slate-800 bg-[#0f172a] px-3 py-2">
          <div className="text-[10px] text-slate-400">Workstation &amp; Loop</div>
          <div className={`font-bold mt-0.5 ${powerOn ? 'text-emerald-400' : 'text-slate-400'}`}>
            {powerOn ? `ON · ${loopSpec.id} loop` : 'OFF (Standby)'}
          </div>
        </div>
        <div className="rounded-lg border border-slate-800 bg-[#0f172a] px-3 py-2">
          <div className="text-[10px] text-slate-400">Array Sum / Avg / Max</div>
          <div className="font-bold text-amber-300 mt-0.5 truncate">
            {ranOk && runResult
              ? `${runResult.sum} / ${runResult.average.toFixed(2)} / ${runResult.maxValue}`
              : '— (Run Code)'}
          </div>
        </div>
        <div className="rounded-lg border border-slate-800 bg-[#0f172a] px-3 py-2">
          <div className="text-[10px] text-slate-400">String Len &amp; Reverse</div>
          <div className="font-bold text-purple-300 mt-0.5 truncate">
            {ranOk && runResult
              ? `L=${runResult.stringLength} · ${runResult.reversedString}`
              : '— (Run Code)'}
          </div>
        </div>
        <div className="rounded-lg border border-slate-800 bg-[#0f172a] px-3 py-2">
          <div className="text-[10px] text-slate-400">Pointer *(p + k)</div>
          <div className="font-bold text-sky-300 mt-0.5 truncate">
            {ranOk && runResult
              ? `${runResult.ptrDerefValue} @ ${runResult.ptrAddress}`
              : '— (Run Code)'}
          </div>
        </div>
      </div>
    </div>
  );
};
