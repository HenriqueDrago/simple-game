import "./ActionPanel.css";
import { ChartColumn, Download, Upload } from "lucide-react";

import {
    actionKeys,
    aiKeys,
    effectKeys,
    numberModeKeys,
    roundPhases,
    turnStatus,
} from "../utils/enums";
import { FREE_ACTIONS, actionClassMap } from "../utils/constants";
import { interfaceText } from "../utils/language";
import {
    getActionStyle,
    getActions,
    getButtonColors,
    getShownWarning,
    getKeySim,
    canUseAction,
    canUseCombatInteractions,
    getEntityLabel,
    getCurrActivePlayer,
    getOtherEntity,
} from "../utils/entities";
import { DESCRIPTIONS } from "../utils/dictionary";
import FlameBar from "./FlameBar";
import KeyHint from "./KeyHint";
import MenuKeyHint from "./MenuKeyHint";
import NumberModeDisplay from "./NumberModeDisplay";
import { useGame } from "../contexts/GameContext";
import { useUI } from "../contexts/UIContext";

function ActionPanel({ handleNextOpponent, handleMatchImport }) {
    const {
        game,
        actionWarnings,
        handleAction,
        setGame,
        handleRetry,
        handleResetGame,
        handleMatchExport,
    } = useGame();
    const { handleClearTooltip, setUIElements, persistentUI } = useUI();
    const colors = getButtonColors(persistentUI);

    const battleState = game.status;

    if (
        [turnStatus.VICTORY, turnStatus.DEFEAT, turnStatus.DRAW].includes(
            battleState,
        )
    ) {
        return (
            <div className="action-panel-end-match-buttons">
                <button
                    className="btn-main"
                    onClick={() => {
                        setUIElements((prev) => ({
                            ...prev,

                            continueModal: false,
                        }));
                        handleResetGame();
                    }}
                >
                    {interfaceText.common.reset}
                    <MenuKeyHint label="Alt+R" />
                </button>
                {game?.progressMode &&
                    [turnStatus.DEFEAT, turnStatus.DRAW].includes(
                        battleState,
                    ) && (
                        <button
                            className="btn-main"
                            onClick={() => {
                                setUIElements((prev) => ({
                                    ...prev,
                                    continueModal: false,
                                }));
                                handleRetry();
                            }}
                        >
                            {interfaceText.common.retry}
                            <MenuKeyHint label="Shift+R" />
                        </button>
                    )}
                {game?.progressMode &&
                    [turnStatus.VICTORY].includes(battleState) && (
                        <button
                            className="btn-main"
                            onClick={handleNextOpponent}
                        >
                            {interfaceText.common.continue}
                            <MenuKeyHint label="Space" />
                        </button>
                    )}
                <button
                    className="btn-main action-panel-icon-button"
                    aria-label={interfaceText.statistics.title}
                    data-hover-name
                    onClick={() => {
                        setUIElements((prev) => ({
                            ...prev,
                            matchStats: true,
                        }));
                    }}
                >
                    <ChartColumn size={24} />
                    <MenuKeyHint label="S" />
                </button>
                <button
                    aria-label={interfaceText.common.exportMatch}
                    data-hover-name
                    className="btn-main action-panel-icon-button"
                    onClick={handleMatchExport}
                >
                    <Download size={24} />
                    <MenuKeyHint label="O" />
                </button>
                <button
                    aria-label={interfaceText.common.importMatch}
                    data-hover-name
                    className="btn-main action-panel-icon-button"
                    onClick={handleMatchImport}
                >
                    <Upload size={24} />
                    <MenuKeyHint label="I" />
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
        waitLabel = DESCRIPTIONS[effectKeys.STARFALL].title;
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
        waitLabel = DESCRIPTIONS[effectKeys.STARFALL].title;
    } else if (currPhase === roundPhases.MOON_TURN) {
        waitLabel = DESCRIPTIONS[effectKeys.MOON_PHASE].title;
    } else if (currPhase === roundPhases.ANOINTMENT) {
        waitLabel = DESCRIPTIONS[roundPhases.ANOINTMENT].title;
    } else if (currPhase === roundPhases.RECKONING) {
        waitLabel = DESCRIPTIONS[roundPhases.RECKONING].title;
    }

    // Process Action List & Classes dynamically via shared state logic
    let currentActions = [];
    let showHelperText = false;
    let containerClass = "button-grid";

    if (showButtons) {
        const keySim = getKeySim(game, currPlayerKey);
        currentActions = getActions(game, currPlayerKey).map((key) => {
            const mapInfo = {
                name: DESCRIPTIONS[key]?.title ?? key,
                specialClass: colors.isColored(key)
                    ? (actionClassMap[key] ?? "")
                    : "",
            };
            const isAgentInfo = actionWarnings?.agentKey === currPlayerKey;
            const warning = isAgentInfo
                ? getShownWarning(actionWarnings.warnings[key], colors)
                : null;
            const isFree = isAgentInfo && actionWarnings.free[key];
            return {
                key: key,
                label: mapInfo.name,
                style: colors.isColored(key)
                    ? getActionStyle(key, currEntity)
                    : undefined,
                specialClass: [
                    mapInfo.specialClass,
                    warning ? `action-${warning}` : "",
                    isFree ? "action-free" : "",
                    keySim === key ? "key-simulated" : "",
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
            containerClass = colors.isColored(currentActions[0]?.key)
                ? "single-button-container"
                : "button-grid is-single";
        } else if (currEntity.states[effectKeys.UMBRAL_CORE]) {
            containerClass = colors.isColored(actionKeys.BLACK_MAYHEM)
                ? "shadow-button-grid"
                : "button-grid is-shadow";
        } else if (currEntity.states[effectKeys.BOUNDARY_OF_SELF]) {
            containerClass = colors.isColored(actionKeys.TRANSCEND)
                ? "ascended-button-grid boundary-button-grid"
                : "button-grid is-boundary";
        } else if (currEntity.states[effectKeys.ASCENDANCE_OF_SPIRIT]) {
            containerClass = colors.isColored(actionKeys.CHASTEN)
                ? "ascended-button-grid"
                : "button-grid is-ascended";
        } else {
            showHelperText = true;
        }
    }

    return (
        <div className="action-panel-container">
            {showButtons && (
                <div className="action-panel-turn-announcer">
                    <span>{currActorLabel}</span>
                    <NumberModeDisplay entityKey={currPlayerKey} />
                </div>
            )}

            {showButtons && (
                <div
                    className={`actions-buttons-text-container ${currEntity.states[effectKeys.VISIONARY] ? "is-visionary" : ""}`}
                >
                    {showHelperText && (
                        <span className="actions-mouse-wheel-explainer">
                            {interfaceText.match.tooltipTip}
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
                                data-tooltip={action.key}
                                data-quiet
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
                                <KeyHint
                                    entityKey={currPlayerKey}
                                    mode={numberModeKeys.ACTIONS}
                                    target={action.key}
                                />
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
