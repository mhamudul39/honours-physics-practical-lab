import React from 'react';
import {
  MATLAB_FORMATS,
  type MatlabExecutionResult,
  type MatlabFormatMode,
  type MatlabTaskType,
} from '../utils/matlabEquationsGraphs';

interface MatlabEquationsGraphsSvgProps {
  powerOn: boolean;
  formatMode: MatlabFormatMode;
  taskType: MatlabTaskType;
  result: MatlabExecutionResult | null;
}

export const MatlabEquationsGraphsSvg: React.FC<MatlabEquationsGraphsSvgProps> = ({
  powerOn,
  formatMode,
  taskType,
  result,
}) => {
  const formatSpec = MATLAB_FORMATS[formatMode];
  const taskTitle =
    taskType === 'polynomial'
      ? 'Polynomial Roots · roots(p)'
      : taskType === 'linear-system'
        ? 'Linear System · x = A \\ b'
        : '2D Function Plot · plot(x, y_1, x, y_2)';

  const consoleLines =
    powerOn && result
      ? result.consoleLines.slice(0, 7)
      : powerOn
        ? ['>> % MATLAB R2024b Ready — select a task and run']
        : ['Workstation Power OFF — Press Power ON to boot MATLAB'];

  // Mini figure preview inside the right pane of the workstation monitor
  const preview = powerOn && result?.plotData ? result.plotData : null;
  const figX = 564;
  const figY = 92;
  const figW = 278;
  const figH = 200;

  let path1 = '';
  let path2 = '';
  if (preview && preview.points.length >= 2) {
    const ys: number[] = [];
    for (const pt of preview.points) {
      ys.push(pt.y1);
      if (preview.y2Label) ys.push(pt.y2);
    }
    const yMinRaw = Math.min(...ys, 0);
    const yMaxRaw = Math.max(...ys, 0);
    const ySpan = Math.max(0.5, yMaxRaw - yMinRaw);
    const yLo = yMinRaw - ySpan * 0.1;
    const yHi = yMaxRaw + ySpan * 0.1;
    const xSpan = Math.max(0.01, preview.xMax - preview.xMin);

    const mapX = (x: number) => figX + 26 + ((x - preview.xMin) / xSpan) * (figW - 42);
    const mapY = (y: number) => figY + figH - 28 - ((y - yLo) / (yHi - yLo)) * (figH - 52);

    path1 = preview.points
      .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${mapX(pt.x).toFixed(1)} ${mapY(pt.y1).toFixed(1)}`)
      .join(' ');
    if (preview.y2Label) {
      path2 = preview.points
        .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${mapX(pt.x).toFixed(1)} ${mapY(pt.y2).toFixed(1)}`)
        .join(' ');
    }
  }

  return (
    <div
      data-testid="matlab-apparatus-svg"
      className="rounded-xl border border-slate-800 bg-[#070d1a] p-1.5 sm:p-4 overflow-hidden"
    >
      <svg
        viewBox="0 0 880 410"
        className="w-full h-auto block select-none"
        role="img"
        aria-label="MATLAB desktop laboratory workstation showing Command Window, Workspace Panel, and Figure Window"
      >
        <defs>
          <linearGradient id="mlBg" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0c1528" />
            <stop offset="100%" stopColor="#060b16" />
          </linearGradient>
        </defs>

        {/* Workstation Outer Bezel */}
        <rect
          x="8"
          y="8"
          width="864"
          height="394"
          rx="14"
          fill="url(#mlBg)"
          stroke="#1e293b"
          strokeWidth="1.5"
        />

        {/* Top Desktop Bar */}
        <rect
          x="22"
          y="20"
          width="836"
          height="36"
          rx="8"
          fill="#0f1c34"
          stroke={powerOn ? '#0ea5e9' : '#334155'}
          strokeWidth="1.2"
        />
        <circle
          cx="42"
          cy="38"
          r="6"
          fill={powerOn ? '#10b981' : '#475569'}
          stroke={powerOn ? '#6ee7b7' : '#64748b'}
          strokeWidth="1.5"
        />
        <text
          x="58"
          y="42"
          fill={powerOn ? '#e0f2fe' : '#94a3b8'}
          fontSize="12.5"
          fontFamily="monospace"
          fontWeight="700"
        >
          MATLAB WORKSTATION · {powerOn ? 'ONLINE' : 'POWER OFF (STANDBY)'}
        </text>
        <text
          x="842"
          y="42"
          textAnchor="end"
          fill={powerOn ? '#38bdf8' : '#64748b'}
          fontSize="11.5"
          fontFamily="monospace"
          fontWeight="600"
        >
          {powerOn ? `${formatSpec.command} · ${taskTitle}` : 'BOOT REQUIRED'}
        </text>

        {/* 1. Command Window (Left-Top) */}
        <g data-part="commandWindow">
          <rect
            x="22"
            y="68"
            width="524"
            height="234"
            rx="10"
            fill={powerOn ? '#060d1c' : '#09101f'}
            stroke={powerOn ? '#0284c7' : '#1e293b'}
            strokeWidth="1.4"
          />
          <rect x="22" y="68" width="524" height="26" rx="10" fill="#0f1d36" />
          <text
            x="36"
            y="85"
            fill="#38bdf8"
            fontSize="11.5"
            fontFamily="monospace"
            fontWeight="700"
          >
            COMMAND WINDOW (&gt;&gt;)
          </text>
          <text
            x="534"
            y="85"
            textAnchor="end"
            fill="#94a3b8"
            fontSize="10.5"
            fontFamily="monospace"
          >
            {powerOn ? 'Interactive Solver' : 'Idle'}
          </text>

          {consoleLines.map((line, i) => (
            <text
              key={i}
              x="36"
              y={116 + i * 24}
              fill={
                !powerOn
                  ? '#64748b'
                  : line.startsWith('>>')
                    ? '#38bdf8'
                    : line.startsWith('%')
                      ? '#34d399'
                      : line.startsWith('Warning')
                        ? '#fb7185'
                        : '#e2e8f0'
              }
              fontSize="11.5"
              fontFamily="monospace"
            >
              {line.length > 68 ? `${line.slice(0, 65)}...` : line}
            </text>
          ))}
        </g>

        {/* 2. Workspace & Precision Panel (Bottom Bar) */}
        <g data-part="workspacePanel">
          <rect
            x="22"
            y="314"
            width="836"
            height="74"
            rx="10"
            fill="#0b1528"
            stroke={powerOn ? '#334155' : '#1e293b'}
            strokeWidth="1.3"
          />
          <text
            x="38"
            y="335"
            fill="#fbbf24"
            fontSize="11.5"
            fontFamily="monospace"
            fontWeight="700"
          >
            WORKSPACE &amp; VERIFICATION MONITOR
          </text>

          <text
            x="38"
            y="357"
            fill={powerOn ? '#e2e8f0' : '#64748b'}
            fontSize="11.5"
            fontFamily="monospace"
          >
            {powerOn && result
              ? `Output: ${result.outputDisplay.slice(0, 56)}`
              : 'Variables: (workspace empty — switch workstation ON)'}
          </text>
          <text
            x="38"
            y="376"
            fill={powerOn && result ? (result.passed ? '#34d399' : '#fb7185') : '#64748b'}
            fontSize="11.5"
            fontFamily="monospace"
            fontWeight="700"
          >
            {powerOn && result
              ? `Independent Check: ${result.checkedValue.slice(0, 62)}`
              : `Precision Mode: ${formatSpec.label}`}
          </text>

          <rect
            x="688"
            y="328"
            width="154"
            height="46"
            rx="8"
            fill={powerOn && result?.passed ? '#064e3b' : '#111c33'}
            stroke={powerOn && result?.passed ? '#10b981' : '#334155'}
            strokeWidth="1.2"
          />
          <text
            x="765"
            y="347"
            textAnchor="middle"
            fill="#94a3b8"
            fontSize="10"
            fontFamily="monospace"
          >
            RESIDUAL CHECK
          </text>
          <text
            x="765"
            y="366"
            textAnchor="middle"
            fill={powerOn && result ? (result.passed ? '#6ee7b7' : '#fda4af') : '#64748b'}
            fontSize="12.5"
            fontFamily="monospace"
            fontWeight="700"
          >
            {powerOn && result
              ? result.passed
                ? 'VERIFIED OK'
                : 'CHECK FAILED'
              : 'STANDBY'}
          </text>
        </g>

        {/* 3. Figure Window Preview (Right) */}
        <g data-part="figureWindow">
          <rect
            x="558"
            y="68"
            width="300"
            height="234"
            rx="10"
            fill="#060d1c"
            stroke={powerOn ? '#10b981' : '#1e293b'}
            strokeWidth="1.4"
          />
          <rect x="558" y="68" width="300" height="26" rx="10" fill="#0f1d36" />
          <text
            x="572"
            y="85"
            fill="#34d399"
            fontSize="11.5"
            fontFamily="monospace"
            fontWeight="700"
          >
            FIGURE 1 PREVIEW
          </text>
          <text
            x="846"
            y="85"
            textAnchor="end"
            fill="#94a3b8"
            fontSize="10.5"
            fontFamily="monospace"
          >
            grid on
          </text>

          {/* Axes box inside figure preview */}
          <rect
            x={figX + 20}
            y={figY + 14}
            width={figW - 30}
            height={figH - 36}
            fill="#081124"
            stroke="#1e293b"
            strokeWidth="1"
          />
          {[0.25, 0.5, 0.75].map((f) => (
            <g key={f}>
              <line
                x1={figX + 20}
                y1={figY + 14 + (figH - 36) * f}
                x2={figX + figW - 10}
                y2={figY + 14 + (figH - 36) * f}
                stroke="#1e293b"
                strokeDasharray="3 3"
              />
              <line
                x1={figX + 20 + (figW - 30) * f}
                y1={figY + 14}
                x2={figX + 20 + (figW - 30) * f}
                y2={figY + figH - 22}
                stroke="#1e293b"
                strokeDasharray="3 3"
              />
            </g>
          ))}

          {preview ? (
            <>
              {path1 && (
                <path
                  d={path1}
                  fill="none"
                  stroke="#38bdf8"
                  strokeWidth="2.2"
                  strokeLinejoin="round"
                />
              )}
              {path2 && (
                <path
                  d={path2}
                  fill="none"
                  stroke="#fbbf24"
                  strokeWidth="2"
                  strokeDasharray="5 3"
                  strokeLinejoin="round"
                />
              )}
              <text
                x={figX + figW / 2}
                y={figY + figH - 4}
                textAnchor="middle"
                fill="#94a3b8"
                fontSize="10"
                fontFamily="monospace"
              >
                {preview.xLabel}
              </text>
            </>
          ) : (
            <text
              x={figX + figW / 2}
              y={figY + figH / 2}
              textAnchor="middle"
              fill="#64748b"
              fontSize="11.5"
              fontFamily="monospace"
            >
              {powerOn ? 'Run task to plot figure' : 'Figure Window OFF'}
            </text>
          )}
        </g>
      </svg>
    </div>
  );
};
