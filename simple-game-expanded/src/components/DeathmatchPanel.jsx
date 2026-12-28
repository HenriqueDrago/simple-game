import { useEffect } from "react";
import { useGame } from "../contexts/GameContext";
import { useUI } from "../contexts/UIContext";
import { DEATHMATCH_PENALTIES } from "../utils/constants";
import { interfaceText } from "../utils/language";
import { getDeathmatchLimit } from "../utils/entities";
import { turnStatus, effectKeys } from "../utils/enums";
import Backdrop from "./Backdrop";
import DeathmatchStatus from "./DeathmatchStatus";
import Switch from "./Switch";
import "./DeathmatchPanel.css";
import { DESCRIPTIONS } from "../utils/dictionary";

const FIELDS = ["start", "amount", "step", "gap", "max"];

export default function DeathmatchPanel() {
    const { UIElements, setUIElements, tooltipStack, handleClearTooltip } =
        useUI();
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
            min={field === "start" ? 1 : 0}
            max={getDeathmatchLimit(key, field)}
            step={1}
            value={config[key][field]}
            disabled={!config[key].enabled}
            onChange={(e) =>
                handleDeathmatchChange(key, {
                    [field]: Math.min(
                        getDeathmatchLimit(key, field),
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
                    <option value="fixed">
                        {interfaceText.deathmatch.fixed}
                    </option>
                    <option value="multiplier">
                        {interfaceText.deathmatch.multiplier}
                    </option>
                </select>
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
                    <span>{DESCRIPTIONS[effectKeys.DEATHMATCH].title}</span>
                    {isSetup && (
                        <button
                            className="btn-secondary deathmatch-panel-reset-button"
                            onClick={handleDeathmatchReset}
                        >
                            {interfaceText.common.resetDefaults}
                        </button>
                    )}
                    <button
                        className="btn-secondary btn-close"
                        aria-label={interfaceText.common.close}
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
                                    {interfaceText.common.enabled}
                                </span>
                                <span className="deathmatch-panel-desc">
                                    {interfaceText.deathmatch.enabledDesc}
                                </span>
                            </div>
                            <Switch
                                label={interfaceText.common.enabled}
                                checked={config.enabled}
                                handleToggle={handleDeathmatchToggle}
                            />
                        </div>

                        <table className="deathmatch-panel-table">
                            <thead>
                                <tr>
                                    <th>{interfaceText.deathmatch.penalty}</th>
                                    <th>{interfaceText.deathmatch.on}</th>
                                    <th>
                                        {interfaceText.deathmatch.startRound}
                                    </th>
                                    <th>
                                        {interfaceText.deathmatch.startAmount}
                                    </th>
                                    <th>{interfaceText.deathmatch.step}</th>
                                    <th>{interfaceText.deathmatch.gap}</th>
                                    <th>{interfaceText.deathmatch.max}</th>
                                    <th>{interfaceText.deathmatch.option}</th>
                                </tr>
                            </thead>
                            <tbody>
                                {DEATHMATCH_PENALTIES.map((penalty) => {
                                    const { key } = penalty;

                                    return (
                                        <tr key={key}>
                                            <td data-tooltip={penalty.descKey}>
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
                                                    label={penalty.label}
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
