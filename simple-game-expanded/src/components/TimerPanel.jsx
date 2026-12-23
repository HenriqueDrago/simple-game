import { useEffect } from "react";
import { TriangleAlert } from "lucide-react";
import { useGame } from "../contexts/GameContext";
import { useUI } from "../contexts/UIContext";
import Backdrop from "./Backdrop";
import Switch from "./Switch";
import { INITIAL_TURN_TIMER } from "../utils/constants";
import "./TimerPanel.css";

export default function TimerPanel() {
    const { UIElements, setUIElements } = useUI();
    const { game, handleTurnTimerChange, handleTurnTimerToggle } = useGame();
    const config = game.turnTimer;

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

    const isBankInfinite =
        config.bank > 0 &&
        config.perTurn > 0 &&
        config.increment >= config.perTurn;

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
                            handleTurnTimerChange({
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

                <div className="timer-panel-section">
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

                {isBankInfinite && (
                    <div className="timer-panel-warning">
                        <TriangleAlert size={16} />
                        <span>
                            The bank never runs out, since the increment covers
                            a whole turn.
                        </span>
                    </div>
                )}
            </div>
        </Backdrop>
    );
}
