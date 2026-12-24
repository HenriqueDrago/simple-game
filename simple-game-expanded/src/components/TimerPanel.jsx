import { useEffect, useState } from "react";
import { TriangleAlert } from "lucide-react";
import { useGame } from "../contexts/GameContext";
import { useUI } from "../contexts/UIContext";
import Backdrop from "./Backdrop";
import ChronomancerSettings from "./ChronomancerSettings";
import Switch from "./Switch";
import { INITIAL_CHRONOMANCER, INITIAL_TURN_TIMER } from "../utils/constants";
import { isChronomancerOn, isTimeImmemorialAvailable } from "../utils/entities";
import { chronoModeKeys } from "../utils/enums";
import "./TimerPanel.css";

const TABS = { TIMER: "timer", CHRONOMANCER: "chronomancer" };

function getWarnings(game) {
    const { bank, perTurn, increment } = game.turnTimer;
    const { timeImmemorial, mode } = game.chronomancer;
    const isChronoOn = isChronomancerOn(game);

    return [
        bank > 0 &&
            perTurn > 0 &&
            increment >= perTurn &&
            !(isChronoOn && mode !== chronoModeKeys.TURN) &&
            "The bank never runs out, since the increment covers a whole turn.",
        game.chronomancer.enabled &&
            !isChronoOn &&
            "Chronomancer only works with the turn timer on.",
        isChronoOn &&
            timeImmemorial &&
            !isTimeImmemorialAvailable(game) &&
            "Time Immemorial is off, since damage can't take time from the bank.",
    ].filter(Boolean);
}

export default function TimerPanel() {
    const { UIElements, setUIElements, persistentUI } = useUI();
    const {
        game,
        handleTurnTimerChange,
        handleTurnTimerToggle,
        handleChronomancerChange,
    } = useGame();
    const [tab, setTab] = useState(TABS.TIMER);
    const config = game.turnTimer;
    const hasChronomancer =
        persistentUI.chronomancerUnlocked || game.chronomancer.enabled;

    const handleClose = () => {
        setUIElements((prev) => ({
            ...prev,
            timerPanel: false,
        }));
    };

    // Close on Escape
    useEffect(() => {
        function handleKeyDown(e) {
            if (e.key === "Escape") {
                handleClose();
            }
        }

        if (UIElements.timerPanel) {
            window.addEventListener("keydown", handleKeyDown);
        }

        return () => {
            window.removeEventListener("keydown", handleKeyDown);
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [UIElements.timerPanel]);

    if (!UIElements.timerPanel) {
        return null;
    }

    const isChronoTab = hasChronomancer && tab === TABS.CHRONOMANCER;
    const warnings = getWarnings(game);

    const fields = [
        {
            key: "perTurn",
            label: "Time per turn",
            desc: "Seconds for each turn; running out skips the action (0: no limit)",
        },
        {
            key: "bank",
            label: "Time bank",
            desc: "Seconds for the whole match; running out loses the match (0: no bank)",
        },
        {
            key: "increment",
            label: "Bank increment",
            desc: "Seconds added to the bank at turn start",
            disabled: !(config.bank > 0),
        },
        {
            key: "minTime",
            label: "Minimum time per turn",
            desc: "The fewest seconds a turn can be reduced to",
            disabled: !(config.perTurn > 0),
        },
        {
            key: "extraMinTime",
            label: "Minimum time per extra turn",
            desc: "The fewest seconds an extra turn starts with",
            disabled: !(config.perTurn > 0),
        },
    ];

    return (
        <Backdrop onClick={handleClose}>
            <div
                className="timer-panel-container"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="timer-panel-header">
                    <span>Turn Timer</span>
                    <button
                        className="btn-secondary timer-panel-reset-button"
                        onClick={() =>
                            isChronoTab
                                ? handleChronomancerChange({
                                      ...INITIAL_CHRONOMANCER,
                                      enabled: game.chronomancer.enabled,
                                  })
                                : handleTurnTimerChange({
                                      ...INITIAL_TURN_TIMER,
                                      enabled: config.enabled,
                                  })
                        }
                    >
                        Reset to defaults
                    </button>
                    <button
                        className="btn-secondary btn-close"
                        aria-label="Close"
                        onClick={handleClose}
                    >
                        &times;
                    </button>
                </div>

                {hasChronomancer && (
                    <div className="timer-panel-tabs">
                        <button
                            className={`btn-item timer-panel-tab${isChronoTab ? "" : " is-active"}`}
                            onClick={() => setTab(TABS.TIMER)}
                        >
                            Timer
                        </button>
                        <button
                            className={`btn-item timer-panel-tab${isChronoTab ? " is-active" : ""}`}
                            onClick={() => setTab(TABS.CHRONOMANCER)}
                        >
                            Chronomancer
                        </button>
                    </div>
                )}

                <div className="timer-panel-body">
                    <div
                        className={`timer-panel-section${isChronoTab ? " is-hidden" : ""}`}
                    >
                        <div className="timer-panel-row">
                            <div className="timer-panel-row-text">
                                <span className="timer-panel-row-label">
                                    Enabled
                                </span>
                                <span className="timer-panel-row-desc">
                                    Times human players during the match
                                </span>
                            </div>
                            <Switch
                                label="Enabled"
                                checked={config.enabled}
                                handleToggle={handleTurnTimerToggle}
                            />
                        </div>

                        {fields.map((field) => (
                            <div
                                key={field.key}
                                className={`timer-panel-row${
                                    field.disabled ? " is-disabled" : ""
                                }`}
                            >
                                <div className="timer-panel-row-text">
                                    <span className="timer-panel-row-label">
                                        {field.label}
                                    </span>
                                    <span className="timer-panel-row-desc">
                                        {field.desc}
                                    </span>
                                </div>
                                <input
                                    className="timer-panel-input"
                                    type="number"
                                    min={0}
                                    step={1}
                                    value={config[field.key]}
                                    disabled={field.disabled}
                                    onChange={(e) =>
                                        handleTurnTimerChange({
                                            [field.key]: Math.max(
                                                0,
                                                Math.floor(
                                                    Number(e.target.value),
                                                ) || 0,
                                            ),
                                        })
                                    }
                                />
                            </div>
                        ))}
                    </div>

                    {hasChronomancer && (
                        <ChronomancerSettings isHidden={!isChronoTab} />
                    )}
                </div>

                {warnings.length > 0 && (
                    <div className="timer-panel-warnings">
                        {warnings.map((warning) => (
                            <div key={warning} className="timer-panel-warning">
                                <TriangleAlert size={16} />
                                <span>{warning}</span>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </Backdrop>
    );
}
