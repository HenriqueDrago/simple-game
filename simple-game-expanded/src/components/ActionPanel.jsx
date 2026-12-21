import "./ActionPanel.css";
import { ChartColumn } from "lucide-react";

import {
    actionKeys,
    aiKeys,
    effectKeys,
    entityKeys,
    roundPhases,
    runeKeys,
    turnStatus,
} from "../utils/enums";
import {
    FREE_ACTIONS,
    OVERHEAT_GRADIENT,
    constants,
    presetAi,
} from "../utils/constants";
import { sampleGradient } from "../utils/general";
import {
    getActions,
    canUseAction,
    canUseCombatInteractions,
    getEntityLabel,
    getCurrActivePlayer,
    getOtherEntity,
    extractEntity,
} from "../utils/entities";
import { DESCRIPTIONS } from "../utils/descriptions";
import FlameBar from "./FlameBar";
import { useGame } from "../contexts/GameContext";
import { useUI } from "../contexts/UIContext";

const actionClassMap = {
    [actionKeys.HEAL]: "action-verdandi",
    [actionKeys.GUARD]: "action-urd",
    [actionKeys.SPECIAL_ATTACK]: "action-skuld",
    [actionKeys.DA_CAPO]: "action-sonority",
    [actionKeys.SOUND_OF_SILENCE]: "action-sonority",
    [actionKeys.LASER]: "action-overheat",
    [actionKeys.MELTDOWN]: "meltdown-button",
    [actionKeys.BABEL]: "action-sonority",
    [actionKeys.LUNAR_STRIKE]: "action-lunar lunar-scorch",
    [actionKeys.LUNAR_SHED]: "action-lunar lunar-wither",
    [actionKeys.LUNAR_GROWTH]: "action-lunar lunar-nature",
    [actionKeys.LUNAR_SMITE]: "action-lunar lunar-ash",
    [actionKeys.LUNAR_TIDE]: "action-lunar lunar-ocean",
    [actionKeys.LUNAR_SHROUD]: "action-lunar lunar-frost",
    [actionKeys.SHATTER]: "action-lunar lunar-albedo",
    [actionKeys.CHALK]: "action-lunar lunar-shattered",
    [actionKeys.CURSE]: "action-runes",
    [actionKeys.ASCEND]: "action-ascend",
    [actionKeys.JUDGEMENT]: "action-judgement",
};

function ActionPanel() {
    const {
        game,
        actionWarnings,
        handleAction,
        setGame,
        handleContinue,
        handleRetry,
        handleResetGame,
    } = useGame();
    const { handleClearTooltip, handleSetTooltip, setUIElements } = useUI();

    const battleState = game.status;

    if (
        [turnStatus.VICTORY, turnStatus.DEFEAT, turnStatus.DRAW].includes(
            battleState,
        )
    ) {
        return (
            <div className="action-panel-end-match-buttons">
                <button
                    onClick={() => {
                        setUIElements((prev) => ({
                            ...prev,

                            continueModal: false,
                        }));
                        handleResetGame();
                    }}
                >
                    Reset
                </button>
                {game?.progressMode &&
                    [turnStatus.DEFEAT, turnStatus.DRAW].includes(
                        battleState,
                    ) && (
                        <button
                            onClick={() => {
                                setUIElements((prev) => ({
                                    ...prev,
                                    continueModal: false,
                                }));
                                handleRetry();
                            }}
                        >
                            Retry
                        </button>
                    )}
                {game?.progressMode &&
                    [turnStatus.VICTORY].includes(battleState) && (
                        <button
                            onClick={() => {
                                const oldController = extractEntity(
                                    game,
                                    entityKeys.PLAYER_TWO,
                                ).controller;
                                const keys = Object.keys(presetAi);
                                const index = keys.indexOf(oldController);

                                console.log(keys.length - 1);

                                if (index >= keys.length - 1) {
                                    setUIElements((prev) => ({
                                        ...prev,

                                        continueModal: false,
                                        completionModal: true,
                                    }));
                                    handleResetGame();
                                } else {
                                    setUIElements((prev) => ({
                                        ...prev,

                                        continueModal: false,
                                    }));
                                    handleContinue(entityKeys.PLAYER_TWO);
                                }
                            }}
                        >
                            Continue
                        </button>
                    )}
                <button
                    className="action-panel-icon-button"
                    onClick={() => {
                        setUIElements((prev) => ({
                            ...prev,
                            matchStats: true,
                        }));
                    }}
                >
                    <ChartColumn size={24} />
                </button>
            </div>
        );
    }

    const currPhase =
        game.roundQueue && game.roundQueue.length > 0
            ? game.roundQueue[game.roundIndex]
            : null;

    const currPlayerKey = getCurrActivePlayer(game);
    const currEntity = game?.entities?.[currPlayerKey];

    // Visibility Constraints
    const showButtons =
        currPlayerKey &&
        canUseCombatInteractions(game, currPlayerKey, true, true);
    const currActorLabel = getEntityLabel(game, currPlayerKey);

    let waitLabel = null;
    if (battleState === turnStatus.STARFALL_TRANSITION) {
        waitLabel = "Starfall";
    } else if (battleState !== turnStatus.ONGOING) {
        waitLabel = null;
    } else if (
        currEntity &&
        canUseCombatInteractions(game, currPlayerKey, true, false) &&
        currEntity.controller !== aiKeys.HUMAN
    ) {
        waitLabel = `${currActorLabel}`;
    } else if (
        currPhase === roundPhases.P1_STARS_TURN ||
        currPhase === roundPhases.P2_STARS_TURN
    ) {
        waitLabel = "Starfall";
    } else if (currPhase === roundPhases.MOON_TURN) {
        waitLabel = "Moon Phase";
    } else if (currPhase === roundPhases.ANOINTMENT) {
        waitLabel = "Anointment";
    } else if (currPhase === roundPhases.RECKONING) {
        waitLabel = "Reckoning";
    }

    // Process Action List & Classes dynamically via shared state logic
    let currentActions = [];
    let showHelperText = false;
    let containerClass = "button-grid";

    if (showButtons) {
        currentActions = getActions(game, currPlayerKey).map((key) => {
            const mapInfo = {
                name: DESCRIPTIONS[key]?.title ?? key,
                specialClass: actionClassMap[key] ?? "",
            };
            const isAgentInfo = actionWarnings?.agentKey === currPlayerKey;
            const warning = isAgentInfo ? actionWarnings.warnings[key] : null;
            const isFree = isAgentInfo && actionWarnings.free[key];
            // Sonority tint
            let style = undefined;
            if (mapInfo.specialClass?.includes("action-sonority")) {
                const sonority = currEntity[effectKeys.SONORITY] ?? 0;
                const limit =
                    sonority > 0
                        ? constants.SONORITY_HIGHER_LIMIT
                        : -constants.SONORITY_LOWER_LIMIT;
                style = {
                    "--sonority-target":
                        sonority > 0
                            ? "var(--harmony-color)"
                            : "var(--dissonance-color)",
                    "--sonority-pct": `${Math.min(100, (Math.abs(sonority) * 100) / limit)}%`,
                };
            }

            // Laser tint
            if (mapInfo.specialClass?.includes("action-overheat")) {
                style = {
                    "--overheat-color": sampleGradient(
                        OVERHEAT_GRADIENT,
                        (currEntity[effectKeys.OVERHEAT] ?? 0) /
                            constants.MAX_OVERHEAT,
                    ),
                };
            }

            // Curse shows runes to detonate
            if (mapInfo.specialClass?.includes("action-runes")) {
                const runes = currEntity[effectKeys.RUNIC_ARRAY] || [];
                const slots = [0, 1, 2].map((i) => runes[i] || runeKeys.EMPTY);
                style = Object.fromEntries(
                    slots.map((rune, i) => [
                        `--rune-${i + 1}`,
                        rune === runeKeys.EMPTY
                            ? "var(--color-rune-empty)"
                            : `var(--color-rune-${rune})`,
                    ]),
                );
            }

            return {
                key: key,
                label: mapInfo.name,
                style,
                specialClass: [
                    mapInfo.specialClass,
                    warning ? `action-${warning}` : "",
                    isFree ? "action-free" : "",
                ]
                    .filter(Boolean)
                    .join(" "),
                disabled: !canUseAction(game, currPlayerKey, key),
            };
        });

        if (
            currEntity.states[effectKeys.THERMAL_OVERLOAD] ||
            currEntity.states[effectKeys.ANOINTED_PROXY]
        ) {
            containerClass = "single-button-container";
        } else if (currEntity.states[effectKeys.UMBRAL_CORE]) {
            containerClass = "shadow-button-grid";
        } else if (currEntity.states[effectKeys.BOUNDARY_OF_SELF]) {
            containerClass = "ascended-button-grid boundary-button-grid";
        } else if (currEntity.states[effectKeys.ASCENDANCE_OF_SPIRIT]) {
            containerClass = "ascended-button-grid";
        } else {
            showHelperText = true;
        }
    }

    return (
        <div className="action-panel-container">
            {showButtons && (
                <div className="action-panel-turn-announcer">
                    <span>{currActorLabel}</span>
                </div>
            )}

            {showButtons && (
                <div
                    className={`actions-buttons-text-container ${currEntity.states[effectKeys.VISIONARY] ? "is-visionary" : ""}`}
                >
                    {showHelperText && (
                        <span className="actions-mouse-wheel-explainer">
                            Tip: You can mouse-wheel click on most things to see
                            their tooltips...
                        </span>
                    )}
                    <FlameBar entityKey={currPlayerKey} />
                    <div className={containerClass}>
                        {currentActions.map((action) => (
                            <button
                                key={action.key}
                                onClick={() => {
                                    handleClearTooltip();
                                    handleAction(
                                        action.key,
                                        currPlayerKey,
                                        getOtherEntity(currPlayerKey),
                                    );
                                    if (FREE_ACTIONS.includes(action.key)) {
                                        setGame((prev) => {
                                            return {
                                                ...prev,
                                                simSpecs: {
                                                    ...prev.simSpecs,
                                                    action: action.key,
                                                },
                                            };
                                        });
                                    } else {
                                        setGame((prev) => {
                                            return {
                                                ...prev,
                                                simSpecs: {
                                                    ...prev.simSpecs,
                                                    action: null,
                                                },
                                            };
                                        });
                                    }
                                }}
                                onMouseDown={(e) => {
                                    if (e.button === 1) {
                                        e.preventDefault();
                                        const entry =
                                            DESCRIPTIONS?.[action.key];
                                        if (entry) {
                                            handleSetTooltip({
                                                keyword: entry.name,
                                                type: entry.type,
                                                description: entry.description,
                                                x: e.clientX,
                                                y: e.clientY - 30,
                                            });
                                        }
                                    }
                                }}
                                onMouseEnter={() => {
                                    setGame((prev) => {
                                        return {
                                            ...prev,
                                            simSpecs: {
                                                ...prev.simSpecs,
                                                action: action.key,
                                            },
                                        };
                                    });
                                }}
                                onMouseLeave={() => {
                                    setGame((prev) => {
                                        return {
                                            ...prev,
                                            simSpecs: {
                                                ...prev.simSpecs,
                                                action: null,
                                            },
                                        };
                                    });
                                }}
                                disabled={action.disabled}
                                className={action.specialClass || ""}
                                style={action.style}
                            >
                                {action.label}
                            </button>
                        ))}
                    </div>
                </div>
            )}

            {waitLabel && <span className="enemy-wait">{waitLabel}</span>}
        </div>
    );
}

export default ActionPanel;
