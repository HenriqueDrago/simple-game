import { useState } from "react";
import { coloredStars } from "../utils/constants";
import { interfaceText } from "../utils/language";
import { effectKeys } from "../utils/enums";
import {
    getStatTitle,
    isPercentStat,
    JOINT_KEY,
    STAR_KEYS,
    STAR_TOTAL_KEY,
} from "../utils/planner";
import StatsChart from "./StatsChart";
import StatsStrips from "./StatsStrips";
import "./MatchStatsTimeline.css";
import { DESCRIPTIONS } from "../utils/dictionary";
import { formatText } from "../utils/general";

const TABS = [
    {
        key: "damage",
        name: interfaceText.statistics.damage,
        views: [
            { key: "perStep", name: interfaceText.statistics.perStep },
            { key: "total", name: interfaceText.statistics.cumulative },
        ],
    },
    {
        key: "resources",
        name: interfaceText.statistics.resources,
        views: [
            { key: "current", name: interfaceText.statistics.current },
            { key: "gained", name: interfaceText.statistics.totalGained },
            { key: "lost", name: interfaceText.statistics.totalLost },
        ],
    },
    {
        key: "stars",
        name: interfaceText.statistics.stars,
        views: [
            {
                key: "perStarfall",
                name: DESCRIPTIONS[effectKeys.STARFALL].title,
            },
            { key: "cumulative", name: interfaceText.statistics.cumulative },
        ],
    },
    { key: "combat", name: interfaceText.statistics.combat, views: [] },
    { key: "persistent", name: interfaceText.statistics.persistent, views: [] },
];
const JOINT_LINES = [
    { key: effectKeys.PROVIDENCE, color: "#e5c158", dashed: false },
    { key: effectKeys.DEFILEMENT, color: "#ff3b56", dashed: false },
];
const STAR_COLORS = {
    [effectKeys.WHITE_STAR]: "#ffffff",
    [effectKeys.GRAY_STAR]: "#9ca3af",
    ...Object.fromEntries(coloredStars.map((s) => [s.star, s.color])),
};
const BOTH_PLAYERS = "both";
const COLOR_KEYS = coloredStars.map((s) => s.star);
const STAR_GROUPS = [
    { key: "all", name: interfaceText.common.all, stars: STAR_KEYS },
    { key: "colors", name: interfaceText.statistics.colors, stars: COLOR_KEYS },
    {
        key: STAR_TOTAL_KEY,
        name: interfaceText.statistics.total,
        stars: [STAR_TOTAL_KEY],
    },
];

// Tabs of match charts
export default function MatchStatsTimeline({ stats, players, owners }) {
    const [tabKey, setTabKey] = useState("damage");
    const [valueKeys, setValueKeys] = useState({});
    const [views, setViews] = useState({});
    const [chosenStarPlayer, setStarPlayer] = useState(null);
    const [starGroupKey, setStarGroupKey] = useState("colors");

    const { charts } = stats;

    // Default to the only player using Stars
    const starUsers = players.filter((p) =>
        COLOR_KEYS.some((star) => stats.players[p.key].values[star]),
    );
    const starPlayer =
        chosenStarPlayer ??
        (starUsers.length === 1 ? starUsers[0].key : BOTH_PLAYERS);
    const tabs = TABS.filter((tab) =>
        tab.key === "stars"
            ? !!charts.stars
            : tab.key === "persistent"
              ? stats.replayValid && stats.tracks.length > 0
              : tab.key === "damage" || Object.keys(charts[tab.key]).length > 0,
    );
    const tab = tabs.find((t) => t.key === tabKey) ?? tabs[0];

    // Value shown in the tab
    const valueOptions = ["resources", "combat"].includes(tab.key)
        ? Object.keys(charts[tab.key])
        : [];
    const valueKey = valueOptions.includes(valueKeys[tab.key])
        ? valueKeys[tab.key]
        : valueOptions[0];
    const view = views[tab.key] ?? tab.views[0]?.key;

    let points;
    let lines = players;
    if (tab.key === "damage") {
        points = charts.damage[view];
    } else if (tab.key === "resources") {
        points = charts.resources[valueKey][view];
        if (valueKey === JOINT_KEY) {
            lines = JOINT_LINES.map((line) => ({
                ...line,
                label: getStatTitle(line.key),
            }));
        }
    } else if (tab.key === "stars") {
        const group = STAR_GROUPS.find((g) => g.key === starGroupKey);
        points = charts.stars[view];
        lines = players
            .filter((p) => starPlayer === BOTH_PLAYERS || starPlayer === p.key)
            .flatMap((p) =>
                group.stars.map((star) =>
                    star === STAR_TOTAL_KEY
                        ? {
                              key: `${p.key}-${star}`,
                              label: formatText(
                                  interfaceText.statistics.playerTotal,
                                  { player: p.label },
                              ),
                              color: p.color,
                              dashed: p.dashed,
                          }
                        : {
                              key: `${p.key}-${star}`,
                              label: `${p.short} ${getStatTitle(star)}`,
                              color: STAR_COLORS[star],
                              dashed: p.dashed,
                          },
                ),
            );
    } else if (tab.key === "combat") {
        points = charts.combat[valueKey];
    }

    const turnColors = Object.fromEntries(players.map((p) => [p.key, p.color]));

    const starPlayers = [
        ...players.map((p) => ({ key: p.key, name: p.label })),
        { key: BOTH_PLAYERS, name: interfaceText.statistics.both },
    ];

    return (
        <div className="stats-timeline">
            <div className="stats-timeline-tabs">
                {tabs.map((t) => (
                    <button
                        key={t.key}
                        className={`btn-item stats-timeline-tab${t.key === tab.key ? " is-active" : ""}`}
                        onClick={() => setTabKey(t.key)}
                    >
                        {t.name}
                    </button>
                ))}
            </div>

            {valueOptions.length > 0 && (
                <div className="stats-timeline-row">
                    <span className="stats-timeline-row-name">
                        {interfaceText.statistics.value}
                    </span>
                    <div className="stats-timeline-chips">
                        {valueOptions.map((key) => (
                            <button
                                key={key}
                                className={`btn-item stats-timeline-chip${key === valueKey ? " is-active" : ""}`}
                                onClick={() =>
                                    setValueKeys((prev) => ({
                                        ...prev,
                                        [tab.key]: key,
                                    }))
                                }
                            >
                                {getStatTitle(key)}
                            </button>
                        ))}
                    </div>
                </div>
            )}

            {tab.views.length > 0 && (
                <div className="stats-timeline-row">
                    <span className="stats-timeline-row-name">
                        {interfaceText.statistics.view}
                    </span>
                    <div className="stats-timeline-chips">
                        {tab.views.map((v) => (
                            <button
                                key={v.key}
                                className={`btn-item stats-timeline-chip${v.key === view ? " is-active" : ""}`}
                                onClick={() =>
                                    setViews((prev) => ({
                                        ...prev,
                                        [tab.key]: v.key,
                                    }))
                                }
                            >
                                {v.name}
                            </button>
                        ))}
                    </div>
                </div>
            )}

            {tab.key === "stars" && (
                <div className="stats-timeline-row">
                    <span className="stats-timeline-row-name">
                        {interfaceText.statistics.stars}
                    </span>
                    <div className="stats-timeline-chips">
                        {STAR_GROUPS.map((g) => (
                            <button
                                key={g.key}
                                className={`btn-item stats-timeline-chip${g.key === starGroupKey ? " is-active" : ""}`}
                                onClick={() => setStarGroupKey(g.key)}
                            >
                                {g.name}
                            </button>
                        ))}
                    </div>
                </div>
            )}

            {tab.key === "stars" && (
                <div className="stats-timeline-row">
                    <span className="stats-timeline-row-name">
                        {interfaceText.statistics.player}
                    </span>
                    <div className="stats-timeline-chips">
                        {starPlayers.map((p) => (
                            <button
                                key={p.key}
                                className={`btn-item stats-timeline-chip${p.key === starPlayer ? " is-active" : ""}`}
                                onClick={() => setStarPlayer(p.key)}
                            >
                                {p.name}
                            </button>
                        ))}
                    </div>
                </div>
            )}

            {tab.key === "persistent" ? (
                <StatsStrips
                    points={stats.replayValid ? charts.damage.perStep : []}
                    tracks={stats.tracks}
                    owners={owners}
                />
            ) : (
                <StatsChart
                    key={`${tab.key}-${valueKey}-${view}-${starPlayer}-${starGroupKey}`}
                    points={points}
                    series={lines}
                    turnColors={turnColors}
                    unit={
                        ["resources", "combat"].includes(tab.key) &&
                        isPercentStat(valueKey)
                            ? "%"
                            : ""
                    }
                />
            )}
        </div>
    );
}
