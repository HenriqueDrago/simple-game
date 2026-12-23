import { useEffect } from "react";
import { useGame } from "../contexts/GameContext";
import { useUI } from "../contexts/UIContext";
import { DEATHMATCH_CAPPED, DEATHMATCH_PENALTIES } from "../utils/constants";
import { turnStatus } from "../utils/enums";
import Backdrop from "./Backdrop";
import DeathmatchStatus from "./DeathmatchStatus";
import Switch from "./Switch";
import "./DeathmatchPanel.css";

// Highest value of a field
function getFieldLimit(key, field) {
    return DEATHMATCH_CAPPED.includes(key) &&
        ["amount", "step", "max"].includes(field)
        ? 100
        : Infinity;
}

const FIELDS = ["start", "amount", "step", "gap", "max"];

export default function DeathmatchPanel() {
    const {
        UIElements,
        setUIElements,
        tooltipStack,
        handleSpawnTooltip,
        handleClearTooltip,
    } = useUI();
    const hasTooltip = tooltipStack.length > 0;
    const {
        game,
        handleDeathmatchChange,
        handleDeathmatchToggle,
        handleDeathmatchReset,
    } = useGame();
    const config = game.deathmatch;
    const isSetup = game.status === turnStatus.SETUP;

    const handleClose = () => {
        setUIElements((prev) => ({
            ...prev,
            deathmatchPanel: false,
        }));
    };

    // Close on Escape, the tooltip first
    useEffect(() => {
        function handleKeyDown(e) {
            if (e.key === "Escape") {
                hasTooltip ? handleClearTooltip() : handleClose();
            }
        }

        if (UIElements.deathmatchPanel) {
            window.addEventListener("keydown", handleKeyDown);
        }

        return () => {
            window.removeEventListener("keydown", handleKeyDown);
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [UIElements.deathmatchPanel, hasTooltip]);

    if (!UIElements.deathmatchPanel) {
        return null;
    }

    const renderInput = (key, field) => (
        <input
            className="deathmatch-panel-input"
            type="number"
            min={field === "start" || field === "minTime" ? 1 : 0}
            max={getFieldLimit(key, field)}
            step={1}
            value={config[key][field]}
            disabled={!config[key].enabled}
            onChange={(e) =>
                handleDeathmatchChange(key, {
                    [field]: Math.min(
                        getFieldLimit(key, field),
                        Math.max(0, Math.floor(Number(e.target.value)) || 0),
                    ),
                })
            }
        />
    );

    const renderOption = (key) => {
        if (config[key].multiplier !== undefined) {
            return (
                <select
                    className="deathmatch-panel-input"
                    value={config[key].multiplier ? "multiplier" : "fixed"}
                    disabled={!config[key].enabled}
                    onChange={(e) =>
                        handleDeathmatchChange(key, {
                            multiplier: e.target.value === "multiplier",
                        })
                    }
                >
                    <option value="fixed">Fixed</option>
                    <option value="multiplier">Multiplier</option>
                </select>
            );
        }
        if (config[key].minTime !== undefined) {
            return (
                <label className="deathmatch-panel-min-time">
                    <span>Min (s)</span>
                    {renderInput(key, "minTime")}
                </label>
            );
        }
        return null;
    };

    return (
        <Backdrop onClick={handleClose}>
            <div
                className={`deathmatch-panel-container${isSetup ? "" : " is-status"}`}
                onClick={(e) => e.stopPropagation()}
            >
                <div className="deathmatch-panel-header">
                    <span>Deathmatch</span>
                    {isSetup && (
                        <button
                            className="btn-secondary deathmatch-panel-reset-button"
                            onClick={handleDeathmatchReset}
                        >
                            Reset to defaults
                        </button>
                    )}
                    <button
                        className="btn-secondary btn-close"
                        onClick={handleClose}
                    >
                        &times;
                    </button>
                </div>

                {isSetup ? (
                    <>
                        <div className="deathmatch-panel-master">
                            <div className="deathmatch-panel-text">
                                <span className="deathmatch-panel-label">
                                    Enabled
                                </span>
                                <span className="deathmatch-panel-desc">
                                    Penalties apply at every round start from
                                    their start round. They begin at the start
                                    amount and grow by the step every gap rounds
                                    (step or gap 0: never grows, max 0: no
                                    limit)
                                </span>
                            </div>
                            <Switch
                                checked={config.enabled}
                                handleToggle={handleDeathmatchToggle}
                            />
                        </div>

                        <table className="deathmatch-panel-table">
                            <thead>
                                <tr>
                                    <th>Penalty</th>
                                    <th>On</th>
                                    <th>Start round</th>
                                    <th>Start amount</th>
                                    <th>Step</th>
                                    <th>Gap</th>
                                    <th>Max</th>
                                    <th>Option</th>
                                </tr>
                            </thead>
                            <tbody>
                                {DEATHMATCH_PENALTIES.map((penalty) => {
                                    const { key } = penalty;

                                    return (
                                        <tr key={key}>
                                            <td
                                                onMouseDown={(e) =>
                                                    handleSpawnTooltip(
                                                        e,
                                                        penalty.descKey,
                                                    )
                                                }
                                            >
                                                <div className="deathmatch-panel-text">
                                                    <span className="deathmatch-panel-label">
                                                        {penalty.label}
                                                    </span>
                                                    <span className="deathmatch-panel-desc">
                                                        {penalty.desc}
                                                    </span>
                                                </div>
                                            </td>
                                            <td>
                                                <Switch
                                                    checked={
                                                        config[key].enabled
                                                    }
                                                    handleToggle={() =>
                                                        handleDeathmatchChange(
                                                            key,
                                                            {
                                                                enabled:
                                                                    !config[key]
                                                                        .enabled,
                                                            },
                                                        )
                                                    }
                                                />
                                            </td>
                                            {FIELDS.map((field) => (
                                                <td key={field}>
                                                    {config[key][field] !==
                                                        undefined &&
                                                        renderInput(key, field)}
                                                </td>
                                            ))}
                                            <td>{renderOption(key)}</td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </>
                ) : (
                    <DeathmatchStatus />
                )}
            </div>
        </Backdrop>
    );
}
