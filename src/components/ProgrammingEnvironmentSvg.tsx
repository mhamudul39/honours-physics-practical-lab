import React from 'react';
import { HighlightGroup } from './ExperimentShell';
import type {
  CompileResult,
  CompilerStandard,
  ProgTaskSpec,
  RunResult,
} from '../utils/programmingEnvironment';

export interface ProgrammingEnvironmentSvgProps {
  powerOn: boolean;
  standard: CompilerStandard;
  task: ProgTaskSpec;
  compileResult: CompileResult | null;
  runResult: RunResult | null;
  errorsFoundCount: number;
  activeErrorCount: number;
  recordedCount: number;
}

export const ProgrammingEnvironmentSvg: React.FC<ProgrammingEnvironmentSvgProps> = ({
  powerOn,
  standard,
  task,
  compileResult,
  runResult,
  errorsFoundCount,
  activeErrorCount,
  recordedCount,
}) => {
  const prepOk = Boolean(powerOn && compileResult && compileResult.stagesPassed >= 1);
  const compOk = Boolean(powerOn && compileResult && compileResult.stagesPassed >= 2);
  const linkOk = Boolean(powerOn && compileResult && compileResult.stagesPassed >= 3);
  const runOk = Boolean(powerOn && runResult && runResult.executed);
  const hasErr = Boolean(powerOn && compileResult && !compileResult.success);

  const stageLabel = !powerOn
    ? 'POWER OFF'
    : runOk
      ? runResult?.outputMatched
        ? 'EXECUTED · MATCHED'
        : 'EXECUTED · CHECK OUT'
      : compileResult
        ? compileResult.success
          ? 'LINKED · READY TO RUN'
          : `BUILD FAILED (${compileResult.diagnostics.length} ERR)`
        : 'EDITOR READY';

  const stageColor = !powerOn
    ? '#94a3b8'
    : hasErr
      ? '#fb7185'
      : runOk
        ? '#34d399'
        : linkOk
          ? '#38bdf8'
          : '#fbbf24';

  const boxFill = (ok: boolean, errHere: boolean) => {
    if (!powerOn) return '#0b1220';
    if (errHere) return '#2a121d';
    if (ok) return '#0c2330';
    return '#0f172a';
  };

  const boxStroke = (ok: boolean, errHere: boolean) => {
    if (!powerOn) return '#334155';
    if (errHere) return '#f43f5e';
    if (ok) return '#34d399';
    return '#475569';
  };

  const prepErr = Boolean(
    hasErr && compileResult?.diagnostics.some((d) => d.stage === 'Preprocessor')
  );
  const compErr = Boolean(
    hasErr && compileResult?.diagnostics.some((d) => d.stage === 'Compiler')
  );
  const linkErr = Boolean(
    hasErr && compileResult?.diagnostics.some((d) => d.stage === 'Linker')
  );

  return (
    <div className="rounded-xl border border-slate-800 bg-[#0b1120] p-3 sm:p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-slate-400 border-b border-slate-800/80 pb-2">
        <span className="text-slate-300 font-semibold tracking-wider uppercase">
          C PROGRAMMING TOOLCHAIN &amp; WORKSTATION PIPELINE
        </span>
        <span>
          {task.fileName} · {standard.id.toUpperCase()} · {task.executableName}
        </span>
      </div>

      <svg
        viewBox="0 0 820 340"
        className="w-full h-auto block select-none"
        role="img"
        aria-label="C programming environment pipeline showing Source Editor, Preprocessor, Compiler, Linker, and Runtime Console"
      >
        <defs>
          <marker
            id="pe-arrow-idle"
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
            id="pe-arrow-ok"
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
            id="pe-arrow-err"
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

        {/* Outer Workstation Chassis */}
        <HighlightGroup partKey="workstation">
          <rect
            x="16"
            y="14"
            width="788"
            height="312"
            rx="14"
            fill="#0d1526"
            stroke={powerOn ? '#1e3a5f' : '#1e293b'}
            strokeWidth="2"
          />
          {/* Top Status Bar inside workstation */}
          <rect x="30" y="26" width="760" height="32" rx="7" fill="#09101d" stroke="#1e293b" />
          <circle cx="48" cy="42" r="5" fill={powerOn ? '#34d399' : '#475569'} />
          <text x="62" y="46" fill={powerOn ? '#e2e8f0' : '#64748b'} fontSize="11.5" fontFamily="monospace" fontWeight="700">
            {powerOn ? `WORKSTATION ON · ${standard.flags}` : 'WORKSTATION POWER OFF'}
          </text>
          <text
            x="776"
            y="46"
            textAnchor="end"
            fill={stageColor}
            fontSize="11.5"
            fontFamily="monospace"
            fontWeight="700"
          >
            {stageLabel}
          </text>
        </HighlightGroup>

        {/* 1. Source Code Editor */}
        <HighlightGroup partKey="editor">
          <rect
            x="34"
            y="84"
            width="136"
            height="136"
            rx="10"
            fill={powerOn ? '#0f1c31' : '#0b1220'}
            stroke={powerOn ? '#38bdf8' : '#334155'}
            strokeWidth="2"
          />
          <text x="102" y="106" textAnchor="middle" fill="#38bdf8" fontSize="11.5" fontFamily="monospace" fontWeight="700">
            1. EDITOR
          </text>
          <text x="102" y="123" textAnchor="middle" fill="#e2e8f0" fontSize="11" fontFamily="monospace">
            {task.fileName}
          </text>
          <rect x="46" y="134" width="112" height="72" rx="5" fill="#070d18" stroke="#1e293b" />
          <text x="53" y="150" fill="#a78bfa" fontSize="9.5" fontFamily="monospace">#include</text>
          <text x="53" y="166" fill="#38bdf8" fontSize="9.5" fontFamily="monospace">int main()</text>
          <text x="53" y="182" fill="#fbbf24" fontSize="9.5" fontFamily="monospace">  printf(...)</text>
          <text x="53" y="198" fill="#34d399" fontSize="9.5" fontFamily="monospace">  return 0;</text>
        </HighlightGroup>

        {/* Arrow Editor -> Preprocessor */}
        <line
          x1="170"
          y1="152"
          x2="196"
          y2="152"
          stroke={prepErr ? '#f43f5e' : prepOk ? '#34d399' : '#475569'}
          strokeWidth="2.5"
          markerEnd={prepErr ? 'url(#pe-arrow-err)' : prepOk ? 'url(#pe-arrow-ok)' : 'url(#pe-arrow-idle)'}
        />

        {/* 2. Preprocessor */}
        <HighlightGroup partKey="preprocessor">
          <rect
            x="202"
            y="84"
            width="124"
            height="136"
            rx="10"
            fill={boxFill(prepOk, prepErr)}
            stroke={boxStroke(prepOk, prepErr)}
            strokeWidth="2"
          />
          <text x="264" y="106" textAnchor="middle" fill="#c084fc" fontSize="11" fontFamily="monospace" fontWeight="700">
            2. PREPROCESS
          </text>
          <text x="264" y="123" textAnchor="middle" fill="#cbd5e1" fontSize="10.5" fontFamily="monospace">
            cpp (.i)
          </text>
          <text x="264" y="152" textAnchor="middle" fill="#94a3b8" fontSize="10" fontFamily="monospace">
            &lt;stdio.h&gt;
          </text>
          <text x="264" y="170" textAnchor="middle" fill="#94a3b8" fontSize="10" fontFamily="monospace">
            Header Expand
          </text>
          <text
            x="264"
            y="202"
            textAnchor="middle"
            fill={prepErr ? '#fb7185' : prepOk ? '#34d399' : '#64748b'}
            fontSize="10.5"
            fontFamily="monospace"
            fontWeight="700"
          >
            {prepErr ? 'ERR: HEADER' : prepOk ? 'OK' : 'IDLE'}
          </text>
        </HighlightGroup>

        {/* Arrow Preprocessor -> Compiler */}
        <line
          x1="326"
          y1="152"
          x2="352"
          y2="152"
          stroke={compErr ? '#f43f5e' : compOk ? '#34d399' : '#475569'}
          strokeWidth="2.5"
          markerEnd={compErr ? 'url(#pe-arrow-err)' : compOk ? 'url(#pe-arrow-ok)' : 'url(#pe-arrow-idle)'}
        />

        {/* 3. Compiler */}
        <HighlightGroup partKey="compiler">
          <rect
            x="358"
            y="84"
            width="124"
            height="136"
            rx="10"
            fill={boxFill(compOk, compErr)}
            stroke={boxStroke(compOk, compErr)}
            strokeWidth="2"
          />
          <text x="420" y="106" textAnchor="middle" fill="#fbbf24" fontSize="11" fontFamily="monospace" fontWeight="700">
            3. COMPILER
          </text>
          <text x="420" y="123" textAnchor="middle" fill="#cbd5e1" fontSize="10.5" fontFamily="monospace">
            gcc (.o)
          </text>
          <text x="420" y="152" textAnchor="middle" fill="#94a3b8" fontSize="10" fontFamily="monospace">
            Syntax &amp; Types
          </text>
          <text x="420" y="170" textAnchor="middle" fill="#94a3b8" fontSize="10" fontFamily="monospace">
            Object Code
          </text>
          <text
            x="420"
            y="202"
            textAnchor="middle"
            fill={compErr ? '#fb7185' : compOk ? '#34d399' : '#64748b'}
            fontSize="10.5"
            fontFamily="monospace"
            fontWeight="700"
          >
            {compErr ? 'SYNTAX ERR' : compOk ? 'OK (.o)' : 'IDLE'}
          </text>
        </HighlightGroup>

        {/* Arrow Compiler -> Linker */}
        <line
          x1="482"
          y1="152"
          x2="508"
          y2="152"
          stroke={linkErr ? '#f43f5e' : linkOk ? '#34d399' : '#475569'}
          strokeWidth="2.5"
          markerEnd={linkErr ? 'url(#pe-arrow-err)' : linkOk ? 'url(#pe-arrow-ok)' : 'url(#pe-arrow-idle)'}
        />

        {/* 4. Linker */}
        <HighlightGroup partKey="linker">
          <rect
            x="514"
            y="84"
            width="124"
            height="136"
            rx="10"
            fill={boxFill(linkOk, linkErr)}
            stroke={boxStroke(linkOk, linkErr)}
            strokeWidth="2"
          />
          <text x="576" y="106" textAnchor="middle" fill="#38bdf8" fontSize="11" fontFamily="monospace" fontWeight="700">
            4. LINKER
          </text>
          <text x="576" y="123" textAnchor="middle" fill="#cbd5e1" fontSize="10.5" fontFamily="monospace">
            ld + libc
          </text>
          <text x="576" y="152" textAnchor="middle" fill="#94a3b8" fontSize="10" fontFamily="monospace">
            Resolve printf
          </text>
          <text x="576" y="170" textAnchor="middle" fill="#94a3b8" fontSize="10" fontFamily="monospace">
            {task.executableName}
          </text>
          <text
            x="576"
            y="202"
            textAnchor="middle"
            fill={linkErr ? '#fb7185' : linkOk ? '#34d399' : '#64748b'}
            fontSize="10.5"
            fontFamily="monospace"
            fontWeight="700"
          >
            {linkErr ? 'UNDEF REF' : linkOk ? 'LINKED' : 'IDLE'}
          </text>
        </HighlightGroup>

        {/* Arrow Linker -> Console */}
        <line
          x1="638"
          y1="152"
          x2="664"
          y2="152"
          stroke={runOk ? '#34d399' : '#475569'}
          strokeWidth="2.5"
          markerEnd={runOk ? 'url(#pe-arrow-ok)' : 'url(#pe-arrow-idle)'}
        />

        {/* 5. Runtime Console */}
        <HighlightGroup partKey="console">
          <rect
            x="670"
            y="84"
            width="116"
            height="136"
            rx="10"
            fill={boxFill(runOk, false)}
            stroke={boxStroke(runOk, false)}
            strokeWidth="2"
          />
          <text x="728" y="106" textAnchor="middle" fill="#34d399" fontSize="11" fontFamily="monospace" fontWeight="700">
            5. CONSOLE
          </text>
          <text x="728" y="123" textAnchor="middle" fill="#cbd5e1" fontSize="10.5" fontFamily="monospace">
            stdout
          </text>
          <rect x="680" y="135" width="96" height="44" rx="4" fill="#050a14" stroke="#1e293b" />
          <text x="728" y="155" textAnchor="middle" fill={runOk ? '#34d399' : '#64748b'} fontSize="9.5" fontFamily="monospace">
            {runOk ? 'Exit Code: 0' : 'Waiting...'}
          </text>
          <text x="728" y="170" textAnchor="middle" fill={runOk ? '#e2e8f0' : '#475569'} fontSize="9" fontFamily="monospace">
            {runOk ? (runResult?.outputMatched ? 'MATCH OK' : 'CHECK OUT') : 'No Binary'}
          </text>
          <text x="728" y="202" textAnchor="middle" fill={runOk ? '#34d399' : '#64748b'} fontSize="10" fontFamily="monospace" fontWeight="700">
            {runOk ? 'RAN OK' : 'STOPPED'}
          </text>
        </HighlightGroup>

        {/* Bottom Program Structure Strip */}
        <rect x="34" y="242" width="752" height="66" rx="8" fill="#09101d" stroke="#1e293b" />
        <text x="52" y="264" fill="#fbbf24" fontSize="11" fontFamily="monospace" fontWeight="700">
          CANONICAL C PROGRAM STRUCTURE
        </text>
        <text x="52" y="288" fill="#e2e8f0" fontSize="12" fontFamily="monospace">
          #include &lt;stdio.h&gt;  →  int main(void) &#123; statements; &#125;  →  return 0;
        </text>
        <text x="770" y="288" textAnchor="end" fill="#94a3b8" fontSize="11" fontFamily="monospace">
          Recorded Tasks: {recordedCount}
        </text>
      </svg>

      {/* Readout Strip directly below diagram */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs font-mono">
        <div className="rounded-lg border border-slate-800 bg-[#0f172a] px-3 py-2">
          <div className="text-[10px] text-slate-400">Workstation Power</div>
          <div className={`font-bold mt-0.5 ${powerOn ? 'text-emerald-400' : 'text-slate-400'}`}>
            {powerOn ? 'ON · GCC Ready' : 'OFF (Standby)'}
          </div>
        </div>
        <div className="rounded-lg border border-slate-800 bg-[#0f172a] px-3 py-2">
          <div className="text-[10px] text-slate-400">Active Source File</div>
          <div className="font-bold text-amber-300 mt-0.5 truncate">{task.fileName}</div>
        </div>
        <div className="rounded-lg border border-slate-800 bg-[#0f172a] px-3 py-2">
          <div className="text-[10px] text-slate-400">Errors Found / Active</div>
          <div className="font-bold text-sky-300 mt-0.5" data-testid="pe-active-errors-readout">
            {errorsFoundCount} found · {activeErrorCount} active
          </div>
        </div>
        <div className="rounded-lg border border-slate-800 bg-[#0f172a] px-3 py-2">
          <div className="text-[10px] text-slate-400">Console Output</div>
          <div className="font-bold text-emerald-300 mt-0.5 truncate">
            {powerOn && runResult?.executed ? runResult.stdout : '— (Not Run)'}
          </div>
        </div>
      </div>
    </div>
  );
};
