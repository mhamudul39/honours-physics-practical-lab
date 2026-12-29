import React from 'react';
import { HighlightGroup } from './ExperimentShell';
import type {
  FileTargetId,
  FopenModeSpec,
  TextFileRunResult,
} from '../utils/textFileHandling';

export interface TextFileHandlingSvgProps {
  powerOn: boolean;
  targetFile: FileTargetId;
  modeSpec: FopenModeSpec;
  virtualLines: string[];
  runResult: TextFileRunResult | null;
}

export const TextFileHandlingSvg: React.FC<TextFileHandlingSvgProps> = ({
  powerOn,
  targetFile,
  modeSpec,
  virtualLines,
  runResult,
}) => {
  const ranOk = Boolean(powerOn && runResult && runResult.ok);
  const ranErr = Boolean(powerOn && runResult && !runResult.ok);

  const displayedLines = ranOk && runResult ? runResult.resultingLines : virtualLines;
  const visibleSlice = displayedLines.slice(0, 4);

  return (
    <div className="rounded-xl border border-slate-800 bg-[#0b1120] p-3 sm:p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-slate-400 border-b border-slate-800/80 pb-2">
        <span className="text-slate-300 font-semibold tracking-wider uppercase">
          C Text File I/O Stream (<span className="normal-case">FILE *fp, fopen, fprintf, fgets, fclose</span>)
        </span>
        <span>
          {targetFile} · mode {modeSpec.code}
        </span>
      </div>

      <svg
        viewBox="0 0 820 368"
        className="w-full h-auto block select-none"
        role="img"
        aria-label="C text file handling stream diagram showing FILE pointer, fopen modes r w a, virtual text file buffer, line word char counters, and stdout verification"
      >
        <defs>
          <marker
            id="tfh-arrow-idle"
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
            id="tfh-arrow-ok"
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
            id="tfh-arrow-err"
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

        {/* Outer Frame */}
        <rect
          x="14"
          y="12"
          width="792"
          height="344"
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
              ? `gcc -std=c11 -Wall file_io_${modeSpec.id}.c -o app && ./app`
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
            {!powerOn ? 'STANDBY' : ranOk ? 'STREAM CLOSED OK' : ranErr ? 'NULL / CHECK CODE' : 'READY'}
          </text>
        </HighlightGroup>

        {/* 1. FILE *fp & fopen() Mode Unit */}
        <HighlightGroup partKey="fopenUnit">
          <rect
            x="28"
            y="72"
            width="196"
            height="202"
            rx="10"
            fill={powerOn ? '#0f1c31' : '#0b1220'}
            stroke={ranErr ? '#f43f5e' : powerOn ? '#38bdf8' : '#334155'}
            strokeWidth="2"
          />
          <text
            x="126"
            y="93"
            textAnchor="middle"
            fill="#38bdf8"
            fontSize="11.5"
            fontFamily="monospace"
            fontWeight="700"
          >
            FILE *fp STREAM
          </text>
          <text
            x="126"
            y="110"
            textAnchor="middle"
            fill="#94a3b8"
            fontSize="9.5"
            fontFamily="monospace"
          >
            fopen(&quot;{targetFile.slice(0, 14)}&quot;, {modeSpec.code})
          </text>

          {[
            { id: 'w', text: '"w"  Create / Write', col: '#38bdf8' },
            { id: 'a', text: '"a"  Append at EOF', col: '#fbbf24' },
            { id: 'r', text: '"r"  Read via fgets', col: '#34d399' },
          ].map((m, idx) => {
            const active = modeSpec.id === m.id;
            return (
              <g key={m.id}>
                <rect
                  x="40"
                  y={122 + idx * 34}
                  width="172"
                  height="26"
                  rx="5"
                  fill={active ? '#0c273b' : '#060c18'}
                  stroke={active ? m.col : '#1e293b'}
                  strokeWidth={active ? '1.8' : '1'}
                />
                <text
                  x="52"
                  y={139 + idx * 34}
                  fill={active ? m.col : '#64748b'}
                  fontSize="10"
                  fontFamily="monospace"
                  fontWeight={active ? '700' : '400'}
                >
                  {active ? '▶ ' : '  '}
                  {m.text}
                </text>
              </g>
            );
          })}

          <text
            x="126"
            y="246"
            textAnchor="middle"
            fill={ranErr ? '#fb7185' : ranOk ? '#34d399' : '#94a3b8'}
            fontSize="10"
            fontFamily="monospace"
            fontWeight="700"
          >
            {ranErr ? 'fp == NULL !' : ranOk ? 'fp != NULL · fclose()' : 'if (fp == NULL)'}
          </text>
        </HighlightGroup>

        {/* Arrow fopen -> Virtual File Buffer */}
        <line
          x1="224"
          y1="173"
          x2="250"
          y2="173"
          stroke={ranErr ? '#f43f5e' : ranOk ? '#34d399' : '#475569'}
          strokeWidth="2.4"
          markerEnd={
            ranErr ? 'url(#tfh-arrow-err)' : ranOk ? 'url(#tfh-arrow-ok)' : 'url(#tfh-arrow-idle)'
          }
        />

        {/* 2. Virtual Text File Buffer */}
        <HighlightGroup partKey="fileBuffer">
          <rect
            x="256"
            y="72"
            width="320"
            height="202"
            rx="10"
            fill="#0b1324"
            stroke={displayedLines.length > 0 ? '#34d399' : '#334155'}
            strokeWidth="2"
          />
          <text
            x="272"
            y="93"
            fill="#fbbf24"
            fontSize="11.5"
            fontFamily="monospace"
            fontWeight="700"
          >
            VIRTUAL FILE — {targetFile}
          </text>
          <text
            x="562"
            y="93"
            textAnchor="end"
            fill="#94a3b8"
            fontSize="9.5"
            fontFamily="monospace"
          >
            {displayedLines.length} line(s)
          </text>

          <rect x="268" y="104" width="296" height="154" rx="6" fill="#050a14" stroke="#1e293b" />
          {visibleSlice.length === 0 ? (
            <>
              <text
                x="416"
                y="174"
                textAnchor="middle"
                fill="#64748b"
                fontSize="10.5"
                fontFamily="monospace"
              >
                (file not created yet — empty)
              </text>
              <text
                x="416"
                y="194"
                textAnchor="middle"
                fill="#475569"
                fontSize="9.5"
                fontFamily="monospace"
              >
                Run Write (&quot;w&quot;) to create {targetFile}
              </text>
            </>
          ) : (
            <>
              {visibleSlice.map((ln, idx) => (
                <g key={`ln-${idx}`}>
                  <text
                    x="278"
                    y={128 + idx * 28}
                    fill="#38bdf8"
                    fontSize="10"
                    fontFamily="monospace"
                    fontWeight="700"
                  >
                    {idx + 1}:
                  </text>
                  <text
                    x="298"
                    y={128 + idx * 28}
                    fill="#e2e8f0"
                    fontSize="10"
                    fontFamily="monospace"
                  >
                    {ln.length > 36 ? `${ln.slice(0, 35)}…` : ln}
                  </text>
                </g>
              ))}
              {displayedLines.length > 4 && (
                <text x="298" y="236" fill="#94a3b8" fontSize="9.5" fontFamily="monospace">
                  ... (+{displayedLines.length - 4} more line(s))
                </text>
              )}
              <text
                x="554"
                y="248"
                textAnchor="end"
                fill="#c084fc"
                fontSize="9.5"
                fontFamily="monospace"
                fontWeight="700"
              >
                EOF
              </text>
            </>
          )}
        </HighlightGroup>

        {/* Arrow File Buffer -> Counters & Console */}
        <line
          x1="576"
          y1="173"
          x2="602"
          y2="173"
          stroke={ranOk ? '#34d399' : '#475569'}
          strokeWidth="2.4"
          markerEnd={ranOk ? 'url(#tfh-arrow-ok)' : 'url(#tfh-arrow-idle)'}
        />

        {/* 3. Stream Counters & Verification */}
        <HighlightGroup partKey="counters">
          <rect
            x="608"
            y="72"
            width="184"
            height="202"
            rx="10"
            fill={ranOk ? '#0c2330' : '#0b1220'}
            stroke={ranOk ? '#34d399' : '#334155'}
            strokeWidth="2"
          />
          <text
            x="700"
            y="93"
            textAnchor="middle"
            fill="#34d399"
            fontSize="11"
            fontFamily="monospace"
            fontWeight="700"
          >
            STREAM COUNTERS
          </text>

          {[
            {
              label: 'Lines Read Back',
              val: ranOk && runResult ? String(runResult.linesReadBack) : '---',
              col: '#38bdf8',
            },
            {
              label: 'Word Count (W)',
              val: ranOk && runResult ? String(runResult.wordCount) : '---',
              col: '#fbbf24',
            },
            {
              label: 'Char Count (C)',
              val: ranOk && runResult ? String(runResult.charCount) : '---',
              col: '#c084fc',
            },
            {
              label: 'Integrity Check',
              val: ranOk && runResult?.contentMatches ? 'EXACT MATCH ✓' : '---',
              col: '#34d399',
            },
          ].map((c, idx) => (
            <g key={c.label}>
              <rect
                x="620"
                y={104 + idx * 38}
                width="160"
                height="31"
                rx="5"
                fill="#050a14"
                stroke="#1e293b"
              />
              <text x="628" y={117 + idx * 38} fill="#94a3b8" fontSize="8.5" fontFamily="monospace">
                {c.label}
              </text>
              <text
                x="772"
                y={128 + idx * 38}
                textAnchor="end"
                fill={ranOk ? c.col : '#64748b'}
                fontSize="10.5"
                fontFamily="monospace"
                fontWeight="700"
              >
                {c.val}
              </text>
            </g>
          ))}
        </HighlightGroup>

        {/* Bottom Console / Formula Strip */}
        <HighlightGroup partKey="console">
          <rect x="28" y="290" width="764" height="52" rx="8" fill="#09101d" stroke="#1e293b" />
          <text x="44" y="310" fill="#fbbf24" fontSize="10.5" fontFamily="monospace" fontWeight="700">
            TEXT FILE COUNTING FORMULAS &amp; MODES
          </text>
          <text x="44" y="330" fill="#e2e8f0" fontSize="11" fontFamily="monospace">
            Line Count L = Σ lines  |  Word Count W = Σ tokens  |  Char Count C = Σ (len + 1)  |  fopen(&quot;w&quot; / &quot;a&quot; / &quot;r&quot;)
          </text>
        </HighlightGroup>
      </svg>

      {/* 4-Card Readout Strip directly below diagram */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs font-mono">
        <div className="rounded-lg border border-slate-800 bg-[#0f172a] px-3 py-2">
          <div className="text-[10px] text-slate-400">Workstation &amp; Mode</div>
          <div className={`font-bold mt-0.5 ${powerOn ? 'text-emerald-400' : 'text-slate-400'}`}>
            {powerOn ? `ON · fopen(${modeSpec.code})` : 'OFF (Standby)'}
          </div>
        </div>
        <div className="rounded-lg border border-slate-800 bg-[#0f172a] px-3 py-2">
          <div className="text-[10px] text-slate-400">Lines (Written / Total)</div>
          <div className="font-bold text-amber-300 mt-0.5">
            {ranOk && runResult
              ? `${runResult.linesWritten} / ${runResult.linesReadBack} lines`
              : '— (Run File I/O)'}
          </div>
        </div>
        <div className="rounded-lg border border-slate-800 bg-[#0f172a] px-3 py-2">
          <div className="text-[10px] text-slate-400">Words / Characters</div>
          <div className="font-bold text-sky-300 mt-0.5">
            {ranOk && runResult
              ? `${runResult.wordCount} W · ${runResult.charCount} C`
              : '— (Run File I/O)'}
          </div>
        </div>
        <div className="rounded-lg border border-slate-800 bg-[#0f172a] px-3 py-2">
          <div className="text-[10px] text-slate-400">Content Integrity</div>
          <div className="font-bold text-emerald-300 mt-0.5">
            {ranOk && runResult?.contentMatches ? 'Exact Match ✓' : '— (Run File I/O)'}
          </div>
        </div>
      </div>
    </div>
  );
};
