import { useState } from "react";
import { formatStat, formatText } from "../utils/general";
import {
    getRoundLabelIndices,
    getRoundStartIndices,
    getTurnRuns,
} from "../utils/planner";
import "./StatsChart.css";
import { interfaceText } from "../utils/constants";

const WIDTH = 640;
const HEIGHT = 220;
const PAD = { top: 12, right: 40, bottom: 26, left: 40 };
const TICKS = 4;

// Round step of 1, 2 or 5
function niceStep(value) {
    if (value <= 0) {
        return 1;
    }
    const step = 10 ** Math.floor(Math.log10(value));
    const ratio = value / step;
    const nice = ratio <= 1 ? 1 : ratio <= 2 ? 2 : ratio <= 5 ? 5 : 10;
    return nice * step;
}

// Line chart of the match
export default function StatsChart({
    points,
    series,
    turnColors = {},
    unit = "",
}) {
    const [hoverIndex, setHoverIndex] = useState(null);
    const [hiddenKeys, setHiddenKeys] = useState([]);
    const [focusKey, setFocusKey] = useState(null);

    if (points.length === 0) {
        return (
            <div className="stats-chart-empty">
                {interfaceText.statistics.noData}
            </div>
        );
    }

    const plotWidth = WIDTH - PAD.left - PAD.right;
    const plotHeight = HEIGHT - PAD.top - PAD.bottom;
    const shown = series.filter((s) => !hiddenKeys.includes(s.key));
    const values = points.flatMap((p) => shown.map((s) => p[s.key] ?? 0));
    const low = Math.min(0, ...values);
    const high = Math.max(0, ...values);
    const tickStep = niceStep((high - low) / TICKS);
    const yMin = Math.floor(low / tickStep) * tickStep;
    const yMax = Math.max(
        Math.ceil(high / tickStep) * tickStep,
        yMin + tickStep,
    );
    const ticks = Array.from(
        { length: Math.round((yMax - yMin) / tickStep) + 1 },
        (_, i) => yMin + i * tickStep,
    );
    const step = points.length > 1 ? plotWidth / (points.length - 1) : 0;
    const x = (i) => PAD.left + (points.length > 1 ? i * step : plotWidth / 2);
    const y = (v) =>
        PAD.top + plotHeight - ((v - yMin) / (yMax - yMin)) * plotHeight;
    const labelled = getRoundLabelIndices(points);
    const roundStarts = getRoundStartIndices(points).filter((i) => i > 0);
    const turnRuns = getTurnRuns(points);
    const runStart = (i) => (i === 0 ? PAD.left : x(i) - step / 2);
    const runEnd = (i) =>
        i === points.length - 1 ? WIDTH - PAD.right : x(i) + step / 2;
    const hovered = hoverIndex !== null ? points[hoverIndex] : null;
    const format = (value) => `${formatStat(value)}${unit}`;

    // Draw the focused line last
    const drawn = [
        ...shown.filter((s) => s.key !== focusKey),
        ...shown.filter((s) => s.key === focusKey),
    ];

    const toggleKey = (key) => {
        setHiddenKeys((prev) =>
            prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key],
        );
    };

    return (
        <div className="stats-chart">
            <div className="stats-chart-legend">
                {series.map((s) => (
                    <button
                        key={s.key}
                        className={`stats-chart-legend-item${hiddenKeys.includes(s.key) ? " is-hidden" : ""}`}
                        onClick={() => toggleKey(s.key)}
                        onMouseEnter={() => setFocusKey(s.key)}
                        onMouseLeave={() => setFocusKey(null)}
                    >
                        <svg width="22" height="8">
                            <line
                                x1="1"
                                y1="4"
                                x2="21"
                                y2="4"
                                stroke={s.color}
                                strokeWidth="2"
                                strokeDasharray={s.dashed ? "4 3" : undefined}
                            />
                        </svg>
                        {s.label}
                    </button>
                ))}
            </div>

            <div className="stats-chart-plot">
                <svg
                    viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
                    onMouseLeave={() => setHoverIndex(null)}
                >
                    {turnRuns.map((run) => (
                        <rect
                            key={run.start}
                            className="stats-chart-turn"
                            x={runStart(run.start)}
                            y={PAD.top}
                            width={runEnd(run.end) - runStart(run.start)}
                            height={plotHeight}
                            fill={turnColors[run.turn]}
                        />
                    ))}

                    {roundStarts.map((i) => (
                        <line
                            key={i}
                            className="stats-chart-round"
                            x1={runStart(i)}
                            x2={runStart(i)}
                            y1={PAD.top}
                            y2={PAD.top + plotHeight}
                        />
                    ))}

                    {ticks.map((value) => {
                        return (
                            <g key={value}>
                                <line
                                    className={`stats-chart-grid${value === 0 && yMin < 0 ? " is-zero" : ""}`}
                                    x1={PAD.left}
                                    x2={WIDTH - PAD.right}
                                    y1={y(value)}
                                    y2={y(value)}
                                />
                                <text
                                    className="stats-chart-tick"
                                    x={PAD.left - 6}
                                    y={y(value)}
                                    textAnchor="end"
                                    dominantBaseline="middle"
                                >
                                    {format(value)}
                                </text>
                            </g>
                        );
                    })}

                    {points.map((p, i) =>
                        labelled.has(i) ? (
                            <text
                                key={i}
                                className="stats-chart-tick"
                                x={x(i)}
                                y={HEIGHT - 8}
                                textAnchor="middle"
                            >
                                {p.round}
                            </text>
                        ) : null,
                    )}

                    {hovered && (
                        <line
                            className="stats-chart-crosshair"
                            x1={x(hoverIndex)}
                            x2={x(hoverIndex)}
                            y1={PAD.top}
                            y2={PAD.top + plotHeight}
                        />
                    )}

                    {drawn.map((s) => (
                        <g
                            key={s.key}
                            className={`stats-chart-line${focusKey && focusKey !== s.key ? " is-dimmed" : ""}`}
                        >
                            <polyline
                                fill="none"
                                stroke={s.color}
                                strokeWidth={focusKey === s.key ? 3 : 2}
                                strokeLinejoin="round"
                                strokeDasharray={s.dashed ? "6 4" : undefined}
                                points={points
                                    .map(
                                        (p, i) => `${x(i)},${y(p[s.key] ?? 0)}`,
                                    )
                                    .join(" ")}
                            />
                            {s.short && (
                                <text
                                    className="stats-chart-end-label"
                                    x={x(points.length - 1) + 6}
                                    y={y(points.at(-1)[s.key] ?? 0)}
                                    dominantBaseline="middle"
                                >
                                    {s.short}
                                </text>
                            )}
                            {hovered && (
                                <circle
                                    cx={x(hoverIndex)}
                                    cy={y(hovered[s.key] ?? 0)}
                                    r="4"
                                    fill={s.color}
                                    stroke="#000000"
                                    strokeWidth="2"
                                />
                            )}
                        </g>
                    ))}

                    {points.map((_, i) => (
                        <rect
                            key={i}
                            className="stats-chart-hit"
                            x={
                                x(i) -
                                (points.length > 1 ? step : plotWidth) / 2
                            }
                            y={PAD.top}
                            width={points.length > 1 ? step : plotWidth}
                            height={plotHeight}
                            onMouseEnter={() => setHoverIndex(i)}
                        />
                    ))}
                </svg>

                {hovered && (
                    <div
                        className="stats-chart-tooltip"
                        style={{
                            left: `${(x(hoverIndex) / WIDTH) * 100}%`,
                            transform:
                                hoverIndex > points.length / 2
                                    ? "translateX(calc(-100% - 10px))"
                                    : "translateX(10px)",
                        }}
                    >
                        <span className="stats-chart-tooltip-title">
                            {hovered.label ??
                                formatText(interfaceText.common.round, {
                                    round: hovered.round,
                                })}
                        </span>
                        {shown.map((s) => (
                            <span key={s.key}>
                                {s.label}: {format(hovered[s.key] ?? 0)}
                            </span>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
