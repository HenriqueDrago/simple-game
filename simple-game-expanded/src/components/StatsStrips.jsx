import { useState } from "react";
import {
    getRoundLabelIndices,
    getRoundStartIndices,
    getTurnRuns,
} from "../utils/planner";
import "./StatsStrips.css";

const WIDTH = 640;
const LABEL_WIDTH = 150;
const PAD_RIGHT = 16;
const ROW_HEIGHT = 14;
const BAR_HEIGHT = 11;
const HEADER_HEIGHT = 18;
const GROUP_GAP = 8;
const AXIS_HEIGHT = 20;
const STRIP_COLORS = [
    "#60a5fa",
    "#f87171",
    "#34d399",
    "#fbbf24",
    "#c084fc",
    "#f472b6",
    "#a3e635",
    "#fb923c",
    "#22d3ee",
];

// Text of a choice value
function valueText(value) {
    return Array.isArray(value) ? value.join(", ") : value;
}

// Colored runs of equal values
function getTrackRuns(track, onColor) {
    const colors = new Map();
    const runs = [];
    track.values.forEach((value, i) => {
        if (value === null) {
            return;
        }
        const id = JSON.stringify(value);
        if (!colors.has(id)) {
            colors.set(
                id,
                value === true
                    ? onColor
                    : STRIP_COLORS[colors.size % STRIP_COLORS.length],
            );
        }
        const last = runs.at(-1);
        if (last && last.id === id && last.end === i - 1) {
            last.end = i;
        } else {
            runs.push({ id, start: i, end: i, color: colors.get(id) });
        }
    });
    return runs;
}

// Strips of the match choices
export default function StatsStrips({
    points,
    tracks,
    owners,
    turnColors = {},
}) {
    const [hoverIndex, setHoverIndex] = useState(null);

    if (points.length === 0 || tracks.length === 0) {
        return <div className="stats-strips-empty">Nothing to show</div>;
    }

    // Owner groups and their positions
    let top = 0;
    const groups = [];
    for (const owner of owners) {
        const ownTracks = tracks.filter((t) => t.owner === owner.key);
        if (ownTracks.length === 0) {
            continue;
        }
        if (groups.length > 0) {
            top += GROUP_GAP;
        }
        groups.push({ owner, tracks: ownTracks, top });
        top += HEADER_HEIGHT + ownTracks.length * ROW_HEIGHT;
    }
    const plotBottom = top;
    const height = plotBottom + AXIS_HEIGHT;

    const plotLeft = LABEL_WIDTH;
    const plotWidth = WIDTH - plotLeft - PAD_RIGHT;
    const step = points.length > 1 ? plotWidth / (points.length - 1) : 0;
    const x = (i) => plotLeft + (points.length > 1 ? i * step : plotWidth / 2);
    const runStart = (i) => (i === 0 ? plotLeft : x(i) - step / 2);
    const runEnd = (i) =>
        i === points.length - 1 ? WIDTH - PAD_RIGHT : x(i) + step / 2;
    const labelled = getRoundLabelIndices(points);
    const roundStarts = getRoundStartIndices(points).filter((i) => i > 0);
    const turnRuns = getTurnRuns(points);
    const hovered = hoverIndex !== null ? points[hoverIndex] : null;

    return (
        <div className="stats-strips">
            <svg
                viewBox={`0 0 ${WIDTH} ${height}`}
                onMouseLeave={() => setHoverIndex(null)}
            >
                {turnRuns.map((run) => (
                    <rect
                        key={run.start}
                        className="stats-strips-turn"
                        x={runStart(run.start)}
                        y={0}
                        width={runEnd(run.end) - runStart(run.start)}
                        height={plotBottom}
                        fill={turnColors[run.turn]}
                    />
                ))}

                {groups.map((group, g) => (
                    <g key={group.owner.key}>
                        {g > 0 && (
                            <line
                                className="stats-strips-divider"
                                x1={0}
                                x2={WIDTH}
                                y1={group.top - GROUP_GAP / 2}
                                y2={group.top - GROUP_GAP / 2}
                            />
                        )}
                        <text
                            className="stats-strips-owner"
                            x={0}
                            y={group.top + HEADER_HEIGHT / 2}
                            dominantBaseline="middle"
                            fill={group.owner.color}
                        >
                            {group.owner.label}
                        </text>
                        {group.tracks.map((track, row) => {
                            const rowTop =
                                group.top + HEADER_HEIGHT + row * ROW_HEIGHT;
                            return (
                                <g key={track.key}>
                                    <text
                                        className="stats-strips-label"
                                        x={plotLeft - 8}
                                        y={rowTop + BAR_HEIGHT / 2}
                                        textAnchor="end"
                                        dominantBaseline="middle"
                                    >
                                        {track.label}
                                    </text>
                                    <rect
                                        className="stats-strips-row"
                                        x={plotLeft}
                                        y={rowTop}
                                        width={plotWidth}
                                        height={BAR_HEIGHT}
                                    />
                                    {getTrackRuns(track, group.owner.color).map(
                                        (run) => (
                                            <rect
                                                key={run.start}
                                                x={runStart(run.start)}
                                                y={rowTop}
                                                width={
                                                    runEnd(run.end) -
                                                    runStart(run.start)
                                                }
                                                height={BAR_HEIGHT}
                                                fill={run.color}
                                            />
                                        ),
                                    )}
                                </g>
                            );
                        })}
                    </g>
                ))}

                {roundStarts.map((i) => (
                    <line
                        key={i}
                        className="stats-strips-round"
                        x1={runStart(i)}
                        x2={runStart(i)}
                        y1={0}
                        y2={plotBottom}
                    />
                ))}

                {points.map((p, i) =>
                    labelled.has(i) ? (
                        <text
                            key={i}
                            className="stats-strips-tick"
                            x={x(i)}
                            y={height - 6}
                            textAnchor="middle"
                        >
                            {p.round}
                        </text>
                    ) : null,
                )}

                {hovered && (
                    <line
                        className="stats-strips-crosshair"
                        x1={x(hoverIndex)}
                        x2={x(hoverIndex)}
                        y1={0}
                        y2={plotBottom}
                    />
                )}

                {points.map((_, i) => (
                    <rect
                        key={i}
                        className="stats-strips-hit"
                        x={x(i) - (points.length > 1 ? step : plotWidth) / 2}
                        y={0}
                        width={points.length > 1 ? step : plotWidth}
                        height={plotBottom}
                        onMouseEnter={() => setHoverIndex(i)}
                    />
                ))}
            </svg>

            {hovered && (
                <div
                    className="stats-strips-tooltip"
                    style={{
                        left: `${(x(hoverIndex) / WIDTH) * 100}%`,
                        transform:
                            hoverIndex > points.length / 2
                                ? "translateX(calc(-100% - 10px))"
                                : "translateX(10px)",
                    }}
                >
                    <span className="stats-strips-tooltip-title">
                        {hovered.label ?? `Round ${hovered.round}`}
                    </span>
                    {groups.map((group) =>
                        group.tracks
                            .filter((t) => t.values[hoverIndex] !== null)
                            .map((track) => (
                                <span key={`${group.owner.key}-${track.key}`}>
                                    <span style={{ color: group.owner.color }}>
                                        {group.owner.short}
                                    </span>{" "}
                                    {track.values[hoverIndex] === true
                                        ? track.label
                                        : `${track.label}: ${valueText(track.values[hoverIndex])}`}
                                </span>
                            )),
                    )}
                </div>
            )}
        </div>
    );
}
