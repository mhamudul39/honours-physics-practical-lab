import React from 'react';
import { HighlightGroup } from './ExperimentShell';
import {
  SIZEOF_STUDENT_STRUCT,
  type CStructRunResult,
  type StructSortModeSpec,
  type StudentStructReading,
} from '../utils/cStructure';

export interface CStructureSvgProps {
  powerOn: boolean;
  sortSpec: StructSortModeSpec;
  nameText: string;
  rollText: string;
  m1Text: string;
  m2Text: string;
  m3Text: string;
  runResult: CStructRunResult | null;
  sortedReadings: StudentStructReading[];
}

export const CStructureSvg: React.FC<CStructureSvgProps> = ({
  powerOn,
  sortSpec,
  nameText,
  rollText,
  m1Text,
  m2Text,
  m3Text,
  runResult,
  sortedReadings,
}) => {
  const ranOk = Boolean(powerOn && runResult && runResult.ok);
  const ranErr = Boolean(powerOn && runResult && !runResult.ok);
  const previewSlots = sortedReadings.slice(0, 4);

  return (
    <div className="rounded-xl border border-slate-800 bg-[#0b1120] p-3 sm:p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-slate-400 border-b border-slate-800/80 pb-2">
        <span className="text-slate-300 font-semibold tracking-wider uppercase">
          C <span className="normal-case">struct Student</span> Memory Layout &amp; Array of Structures
        </span>
        <span>
          {sortSpec.fileName} · sizeof(struct Student) = {SIZEOF_STUDENT_STRUCT} B
        </span>
      </div>

      <svg
        viewBox="0 0 820 368"
        className="w-full h-auto block select-none"
        role="img"
        aria-label="C struct Student record layout showing heterogeneous fields, array of structures in memory, sorting engine, and stdout display"
      >
        <defs>
          <marker
            id="cs-arrow-idle"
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
            id="cs-arrow-ok"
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
              ? `gcc -std=c11 -Wall ${sortSpec.fileName} -o app && ./app`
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
            {!powerOn ? 'STANDBY' : ranOk ? 'STRUCT EVALUATED' : ranErr ? 'CHECK FIELDS' : 'READY'}
          </text>
        </HighlightGroup>

        {/* 1. struct Student Member Blueprint */}
        <HighlightGroup partKey="structDef">
          <rect
            x="28"
            y="72"
            width="238"
            height="204"
            rx="10"
            fill={powerOn ? '#0f1c31' : '#0b1220'}
            stroke={ranErr ? '#f43f5e' : powerOn ? '#38bdf8' : '#334155'}
            strokeWidth="2"
          />
          <text
            x="147"
            y="93"
            textAnchor="middle"
            fill="#38bdf8"
            fontSize="11.5"
            fontFamily="monospace"
            fontWeight="700"
          >
            struct Student (60 B)
          </text>

          {[
            { field: 'char name[32]', val: powerOn ? nameText || '—' : '—', col: '#e2e8f0' },
            { field: 'int roll', val: powerOn ? rollText || '—' : '—', col: '#fbbf24' },
            {
              field: 'int m1, m2, m3',
              val: powerOn ? `${m1Text || '?'}, ${m2Text || '?'}, ${m3Text || '?'}` : '—',
              col: '#cbd5e1',
            },
            {
              field: 'int total',
              val: ranOk && runResult ? String(runResult.total) : '---',
              col: ranOk ? '#34d399' : '#64748b',
            },
            {
              field: 'double avg',
              val: ranOk && runResult ? runResult.average.toFixed(2) : '---',
              col: ranOk ? '#34d399' : '#64748b',
            },
            {
              field: 'char grade[4]',
              val: ranOk && runResult ? runResult.grade : '---',
              col: ranOk ? '#fbbf24' : '#64748b',
            },
          ].map((row, idx) => (
            <g key={row.field}>
              <rect
                x="40"
                y={104 + idx * 27}
                width="214"
                height="22"
                rx="4"
                fill="#060c18"
                stroke="#1e293b"
              />
              <text x="48" y={119 + idx * 27} fill="#94a3b8" fontSize="9.5" fontFamily="monospace">
                {row.field}
              </text>
              <text
                x="246"
                y={119 + idx * 27}
                textAnchor="end"
                fill={row.col}
                fontSize="10"
                fontFamily="monospace"
                fontWeight="700"
              >
                {row.val.slice(0, 14)}
              </text>
            </g>
          ))}
        </HighlightGroup>

        {/* Arrow Blueprint -> Array */}
        <line
          x1="266"
          y1="174"
          x2="294"
          y2="174"
          stroke={ranOk ? '#34d399' : '#475569'}
          strokeWidth="2.4"
          markerEnd={ranOk ? 'url(#cs-arrow-ok)' : 'url(#cs-arrow-idle)'}
        />

        {/* 2. Array of Structures (struct Student s[]) */}
        <HighlightGroup partKey="structArray">
          <rect
            x="300"
            y="72"
            width="284"
            height="204"
            rx="10"
            fill="#0b1324"
            stroke={sortedReadings.length > 0 ? '#34d399' : '#334155'}
            strokeWidth="2"
          />
          <text
            x="442"
            y="93"
            textAnchor="middle"
            fill="#fbbf24"
            fontSize="11.5"
            fontFamily="monospace"
            fontWeight="700"
          >
            ARRAY OF STRUCTURES s[{sortedReadings.length}]
          </text>
          <text
            x="442"
            y="109"
            textAnchor="middle"
            fill="#94a3b8"
            fontSize="9.5"
            fontFamily="monospace"
          >
            Contiguous records · {sortedReadings.length * SIZEOF_STUDENT_STRUCT} bytes allocated
          </text>

          {previewSlots.length === 0 ? (
            <g>
              <rect
                x="316"
                y="128"
                width="252"
                height="128"
                rx="7"
                fill="#060c18"
                stroke="#1e293b"
                strokeDasharray="4 4"
              />
              <text
                x="442"
                y="186"
                textAnchor="middle"
                fill="#64748b"
                fontSize="10.5"
                fontFamily="monospace"
              >
                s[ ] is empty
              </text>
              <text
                x="442"
                y="206"
                textAnchor="middle"
                fill="#475569"
                fontSize="9.5"
                fontFamily="monospace"
              >
                Evaluate &amp; add ≥ 3 student records
              </text>
            </g>
          ) : (
            previewSlots.map((stu, idx) => (
              <g key={stu.id}>
                <rect
                  x="314"
                  y={120 + idx * 36}
                  width="256"
                  height="30"
                  rx="5"
                  fill={idx === 0 ? '#063d2d' : '#070e1d'}
                  stroke={idx === 0 ? '#34d399' : '#1e293b'}
                  strokeWidth={idx === 0 ? '1.6' : '1'}
                />
                <text
                  x="324"
                  y={139 + idx * 36}
                  fill="#38bdf8"
                  fontSize="10"
                  fontFamily="monospace"
                  fontWeight="700"
                >
                  s[{idx}]
                </text>
                <text
                  x="360"
                  y={139 + idx * 36}
                  fill="#f8fafc"
                  fontSize="10"
                  fontFamily="monospace"
                  fontWeight="700"
                >
                  #{stu.roll} {stu.name.slice(0, 9)}
                </text>
                <text
                  x="562"
                  y={139 + idx * 36}
                  textAnchor="end"
                  fill="#34d399"
                  fontSize="10"
                  fontFamily="monospace"
                  fontWeight="700"
                >
                  {stu.average.toFixed(1)} ({stu.grade})
                </text>
              </g>
            ))
          )}
        </HighlightGroup>

        {/* Arrow Array -> Console */}
        <line
          x1="584"
          y1="174"
          x2="608"
          y2="174"
          stroke={ranOk ? '#34d399' : '#475569'}
          strokeWidth="2.4"
          markerEnd={ranOk ? 'url(#cs-arrow-ok)' : 'url(#cs-arrow-idle)'}
        />

        {/* 3. Sort Engine & Formatted Output */}
        <HighlightGroup partKey="console">
          <rect
            x="614"
            y="72"
            width="178"
            height="204"
            rx="10"
            fill={ranOk ? '#0c2330' : '#0b1220'}
            stroke={ranOk ? '#34d399' : '#334155'}
            strokeWidth="2"
          />
          <text
            x="703"
            y="93"
            textAnchor="middle"
            fill="#34d399"
            fontSize="11.5"
            fontFamily="monospace"
            fontWeight="700"
          >
            RECORD OUTPUT
          </text>
          <text
            x="703"
            y="110"
            textAnchor="middle"
            fill="#94a3b8"
            fontSize="9.5"
            fontFamily="monospace"
          >
            assignGrade(&amp;st)
          </text>

          <rect x="626" y="122" width="154" height="92" rx="6" fill="#050a14" stroke="#1e293b" />
          <text
            x="703"
            y="146"
            textAnchor="middle"
            fill="#94a3b8"
            fontSize="9.5"
            fontFamily="monospace"
          >
            Total / Average
          </text>
          <text
            x="703"
            y="170"
            textAnchor="middle"
            fill={ranOk ? '#34d399' : '#64748b'}
            fontSize="13"
            fontFamily="monospace"
            fontWeight="700"
          >
            {ranOk && runResult ? `${runResult.total} / ${runResult.average.toFixed(2)}` : '---'}
          </text>
          <text
            x="703"
            y="198"
            textAnchor="middle"
            fill={ranOk ? '#fbbf24' : '#64748b'}
            fontSize="12"
            fontFamily="monospace"
            fontWeight="700"
          >
            {ranOk && runResult ? `Grade: ${runResult.grade}` : 'Grade: ---'}
          </text>

          <text
            x="703"
            y="246"
            textAnchor="middle"
            fill={ranOk ? '#38bdf8' : '#64748b'}
            fontSize="9.5"
            fontFamily="monospace"
            fontWeight="700"
          >
            {ranOk ? 'READY TO STORE' : 'AWAITING RUN'}
          </text>
        </HighlightGroup>

        {/* Bottom Sort Engine Strip */}
        <HighlightGroup partKey="sortEngine">
          <rect x="28" y="290" width="764" height="52" rx="8" fill="#09101d" stroke="#1e293b" />
          <text x="44" y="310" fill="#fbbf24" fontSize="10.5" fontFamily="monospace" fontWeight="700">
            STRUCT SORTING RULE ({sortSpec.title.toUpperCase()})
          </text>
          <text x="44" y="330" fill="#e2e8f0" fontSize="11" fontFamily="monospace">
            {sortSpec.ruleLabel}   |   Total = m₁+m₂+m₃, Avg = Total/3.0
          </text>
        </HighlightGroup>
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
          <div className="text-[10px] text-slate-400">Stored Records</div>
          <div className="font-bold text-amber-300 mt-0.5">
            {sortedReadings.length} struct(s) · {sortedReadings.length * SIZEOF_STUDENT_STRUCT} B
          </div>
        </div>
        <div className="rounded-lg border border-slate-800 bg-[#0f172a] px-3 py-2">
          <div className="text-[10px] text-slate-400">Evaluated Total / Avg</div>
          <div className="font-bold text-sky-300 mt-0.5 truncate">
            {ranOk && runResult
              ? `${runResult.total} / ${runResult.average.toFixed(2)}`
              : '— (Evaluate Record)'}
          </div>
        </div>
        <div className="rounded-lg border border-slate-800 bg-[#0f172a] px-3 py-2">
          <div className="text-[10px] text-slate-400">Assigned Grade</div>
          <div className="font-bold text-emerald-300 mt-0.5 truncate">
            {ranOk && runResult
              ? `${runResult.grade} (GPA ${runResult.gpa.toFixed(2)})`
              : '— (Evaluate Record)'}
          </div>
        </div>
      </div>
    </div>
  );
};
