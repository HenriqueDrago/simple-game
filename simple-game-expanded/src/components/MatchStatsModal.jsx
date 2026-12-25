/* eslint-disable react-hooks/exhaustive-deps */
import { useEffect, useMemo } from "react";
import { useGame } from "../contexts/GameContext";
import { useUI } from "../contexts/UIContext";
import { DESCRIPTIONS } from "../utils/dictionary";
import { entityKeys, turnStatus } from "../utils/enums";
import { getEntityLabel } from "../utils/entities";
import { formatStat } from "../utils/general";
import {
    FIELD_KEY,
    getMatchStats,
    getStatGroup,
    getStatTitle,
    isPercentStat,
} from "../utils/planner";
import Backdrop from "./Backdrop";
import MatchStatsTimeline from "./MatchStatsTimeline";
import "./MatchStatsModal.css";
import { interfaceText } from "../utils/constants";

const PLAYERS = [
    {
        key: entityKeys.PLAYER_ONE,
        short: interfaceText.common.playerOneShort,
        color: "#fbbf24",
        dashed: false,
    },
    {
        key: entityKeys.PLAYER_TWO,
        short: interfaceText.common.playerTwoShort,
        color: "#c084fc",
        dashed: true,
    },
];
const FIELD = {
    key: FIELD_KEY,
    short: interfaceText.statistics.battlefieldShort,
    label: interfaceText.statistics.battlefield,
    color: "#e5e7eb",
    dashed: false,
};

const RESULT_TEXT = {
    [turnStatus.VICTORY]: interfaceText.statistics.playerOneWins,
    [turnStatus.DEFEAT]: interfaceText.statistics.playerTwoWins,
    [turnStatus.DRAW]: interfaceText.statistics.draw,
};

const VALUE_GROUPS = [
    interfaceText.statistics.resources,
    interfaceText.statistics.stars,
    interfaceText.statistics.combat,
];

const titleOf = (key) => DESCRIPTIONS[key]?.title ?? key;

export default function MatchStatsModal() {
    const { game } = useGame();
    const { UIElements, setUIElements } = useUI();
    const isOpen = !!UIElements.matchStats;

    const stats = useMemo(
        () => (isOpen ? getMatchStats(game) : null),
        [isOpen, game.matchStart, game.inputLog, game.history],
    );

    const handleClose = () => {
        setUIElements((prev) => ({ ...prev, matchStats: false }));
    };

    // Close on Escape
    useEffect(() => {
        function handleKeyDown(e) {
            if (e.key === "Escape") {
                handleClose();
            }
        }

        if (isOpen) {
            window.addEventListener("keydown", handleKeyDown);
        }

        return () => {
            window.removeEventListener("keydown", handleKeyDown);
        };
    }, [isOpen]);

    if (!isOpen || !stats) {
        return null;
    }

    const series = PLAYERS.map((p) => ({
        ...p,
        label: getEntityLabel(game, p.key),
    }));

    // Players, then the Battlefield
    const sections = [
        ...series.map((p) => ({ ...p, stats: stats.players[p.key] })),
        ...(Object.keys(stats.field.values).length > 0 ||
        stats.field.choices.length > 0
            ? [{ ...FIELD, stats: stats.field }]
            : []),
    ];

    return (
        <Backdrop onClick={handleClose}>
            <div
                className="match-stats-container"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="match-stats-header">
                    <span>{interfaceText.statistics.title}</span>
                    <button
                        className="btn-secondary btn-close"
                        aria-label={interfaceText.common.close}
                        onClick={handleClose}
                    >
                        &times;
                    </button>
                </div>

                <div className="match-stats-body">
                    <div className="match-stats-summary">
                        <span className="match-stats-result">
                            {RESULT_TEXT[game.status] ?? ""}
                        </span>
                        <span>
                            {stats.roundCount}{" "}
                            {stats.roundCount === 1 ? "round" : "rounds"}
                        </span>
                    </div>

                    <div className="match-stats-section">
                        <span className="match-stats-section-title">
                            {interfaceText.statistics.timeline}
                        </span>
                        <MatchStatsTimeline
                            stats={stats}
                            players={series}
                            owners={[...series, FIELD]}
                        />
                        {!stats.replayValid && (
                            <span className="match-stats-note">
                                {interfaceText.statistics.notReplayed}
                            </span>
                        )}
                    </div>

                    <div className="match-stats-players">
                        {sections.map((p) => {
                            const player = p.stats;
                            const isField = p.key === FIELD_KEY;
                            const actions = Object.entries(
                                player.actions ?? {},
                            ).sort((a, b) => b[1] - a[1]);
                            const damageTypes = Object.entries(
                                player.damage?.byType ?? {},
                            ).sort((a, b) => b[1] - a[1]);
                            const values = Object.entries(player.values);

                            return (
                                <div
                                    key={p.key}
                                    className={`match-stats-player${isField ? " is-field" : ""}`}
                                >
                                    <span
                                        className="match-stats-player-name"
                                        style={{ color: p.color }}
                                    >
                                        {p.label}
                                    </span>

                                    {!isField && (
                                        <>
                                            <div className="match-stats-block">
                                                <span className="match-stats-section-title">
                                                    {
                                                        interfaceText.statistics
                                                            .damageTaken
                                                    }
                                                </span>
                                                <div className="match-stats-row is-total">
                                                    <span>
                                                        {
                                                            interfaceText
                                                                .statistics
                                                                .total
                                                        }
                                                    </span>
                                                    <span>
                                                        {formatStat(
                                                            player.damage.total,
                                                        )}
                                                    </span>
                                                </div>
                                                <div className="match-stats-row">
                                                    <span>
                                                        {
                                                            interfaceText
                                                                .statistics
                                                                .largestHit
                                                        }
                                                    </span>
                                                    <span>
                                                        {formatStat(
                                                            player.damage
                                                                .largest,
                                                        )}
                                                    </span>
                                                </div>
                                                {damageTypes.map(
                                                    ([type, amount]) => (
                                                        <div
                                                            key={type}
                                                            className="match-stats-row"
                                                        >
                                                            <span>
                                                                {titleOf(type)}
                                                            </span>
                                                            <span>
                                                                {formatStat(
                                                                    amount,
                                                                )}
                                                            </span>
                                                        </div>
                                                    ),
                                                )}
                                            </div>

                                            <div className="match-stats-block">
                                                <span className="match-stats-section-title">
                                                    {
                                                        interfaceText.statistics
                                                            .actions
                                                    }
                                                </span>
                                                {actions.length === 0 && (
                                                    <span className="match-stats-note">
                                                        {
                                                            interfaceText
                                                                .statistics.none
                                                        }
                                                    </span>
                                                )}
                                                {actions.map(
                                                    ([action, count]) => (
                                                        <div
                                                            key={action}
                                                            className="match-stats-row"
                                                        >
                                                            <span>
                                                                {titleOf(
                                                                    action,
                                                                )}
                                                            </span>
                                                            <span>{count}</span>
                                                        </div>
                                                    ),
                                                )}
                                                {player.failed > 0 && (
                                                    <div className="match-stats-row">
                                                        <span>
                                                            {
                                                                interfaceText
                                                                    .statistics
                                                                    .failed
                                                            }
                                                        </span>
                                                        <span>
                                                            {player.failed}
                                                        </span>
                                                    </div>
                                                )}
                                            </div>
                                        </>
                                    )}

                                    {VALUE_GROUPS.map((group) => {
                                        const rows = values.filter(
                                            ([key]) =>
                                                getStatGroup(key) === group,
                                        );
                                        if (rows.length === 0) {
                                            return null;
                                        }
                                        return (
                                            <div
                                                key={group}
                                                className="match-stats-block"
                                            >
                                                <span className="match-stats-section-title">
                                                    {group}
                                                </span>
                                                <div className="match-stats-row match-stats-values-head">
                                                    <span></span>
                                                    <span>
                                                        {
                                                            interfaceText
                                                                .statistics
                                                                .gained
                                                        }
                                                    </span>
                                                    <span>
                                                        {
                                                            interfaceText
                                                                .statistics.lost
                                                        }
                                                    </span>
                                                    <span>
                                                        {
                                                            interfaceText
                                                                .statistics.peak
                                                        }
                                                    </span>
                                                    <span>
                                                        {
                                                            interfaceText
                                                                .statistics.end
                                                        }
                                                    </span>
                                                </div>
                                                {rows.map(([key, stat]) => {
                                                    const unit = isPercentStat(
                                                        key,
                                                    )
                                                        ? "%"
                                                        : "";
                                                    return (
                                                        <div
                                                            key={key}
                                                            className="match-stats-row match-stats-values-row"
                                                        >
                                                            <span>
                                                                {getStatTitle(
                                                                    key,
                                                                )}
                                                            </span>
                                                            {[
                                                                stat.gained,
                                                                stat.lost,
                                                                stat.peak,
                                                                stat.end,
                                                            ].map(
                                                                (value, i) => (
                                                                    <span
                                                                        key={i}
                                                                    >
                                                                        {formatStat(
                                                                            value,
                                                                        )}
                                                                        {unit}
                                                                    </span>
                                                                ),
                                                            )}
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        );
                                    })}

                                    {player.choices.length > 0 && (
                                        <div className="match-stats-block">
                                            <span className="match-stats-section-title">
                                                {
                                                    interfaceText.statistics
                                                        .persistent
                                                }
                                            </span>
                                            <div className="match-stats-row match-stats-choices-head">
                                                <span></span>
                                                <span>
                                                    {
                                                        interfaceText.statistics
                                                            .rounds
                                                    }
                                                </span>
                                            </div>
                                            {player.choices.map((choice) => (
                                                <div
                                                    key={choice.label}
                                                    className="match-stats-row"
                                                >
                                                    <span>{choice.label}</span>
                                                    <span>{choice.rounds}</span>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>
        </Backdrop>
    );
}
