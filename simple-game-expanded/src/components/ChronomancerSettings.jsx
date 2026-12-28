import { useGame } from "../contexts/GameContext";
import { CHRONO_TYPES } from "../utils/constants";
import { interfaceText } from "../utils/language";
import { DESCRIPTIONS } from "../utils/dictionary";
import { isTimeImmemorialAvailable } from "../utils/entities";
import { chronoModeKeys, effectKeys } from "../utils/enums";
import { roundNumber } from "../utils/general";
import Switch from "./Switch";
import "./ChronomancerSettings.css";

const MODE_LABELS = {
    [chronoModeKeys.BANK]: interfaceText.timer.bank.label,
    [chronoModeKeys.TURN]: interfaceText.timer.perTurn.label,
    [chronoModeKeys.BOTH]: interfaceText.chronomancer.both,
};

const SWITCHES = [
    {
        key: "enabled",
        label: interfaceText.common.enabled,
        desc: interfaceText.chronomancer.enabledDesc,
    },
    {
        key: "timeSteal",
        label: interfaceText.chronomancer.timeSteal.label,
        desc: interfaceText.chronomancer.timeSteal.desc,
    },
    {
        key: "timeImmemorial",
        label: DESCRIPTIONS[effectKeys.TIME_IMMEMORIAL].title,
        desc: interfaceText.chronomancer.timeImmemorialDesc,
        descKey: effectKeys.TIME_IMMEMORIAL,
    },
];

// Tab of the turn timer panel
export default function ChronomancerSettings({ isHidden }) {
    const { game, handleChronomancerChange } = useGame();
    const config = game.chronomancer;

    const isBlocked = (key) =>
        key === "timeImmemorial" && !isTimeImmemorialAvailable(game);

    const readMultiplier = (e) =>
        Math.max(0, roundNumber(Number(e.target.value) || 0, 1));

    return (
        <div
            className={`timer-panel-section chronomancer-settings${isHidden ? " is-hidden" : ""}`}
        >
            {SWITCHES.map(({ key, label, desc, descKey }) => (
                <div
                    key={key}
                    className={`timer-panel-row${isBlocked(key) ? " is-disabled" : ""}`}
                >
                    <div
                        className="timer-panel-row-text"
                        data-tooltip={descKey}
                    >
                        <span className="timer-panel-row-label">{label}</span>
                        <span className="timer-panel-row-desc">{desc}</span>
                    </div>
                    <Switch
                        label={label}
                        checked={config[key] && !isBlocked(key)}
                        disabled={isBlocked(key)}
                        handleToggle={() =>
                            handleChronomancerChange({ [key]: !config[key] })
                        }
                    />
                </div>
            ))}

            <div className="timer-panel-row">
                <div className="timer-panel-row-text">
                    <span className="timer-panel-row-label">
                        {interfaceText.chronomancer.mode.label}
                    </span>
                    <span className="timer-panel-row-desc">
                        {interfaceText.chronomancer.mode.desc}
                    </span>
                </div>
                <select
                    className="timer-panel-input chronomancer-mode"
                    aria-label={interfaceText.chronomancer.mode.label}
                    value={config.mode}
                    onChange={(e) =>
                        handleChronomancerChange({ mode: e.target.value })
                    }
                >
                    {Object.entries(MODE_LABELS).map(([key, label]) => (
                        <option key={key} value={key}>
                            {label}
                        </option>
                    ))}
                </select>
            </div>

            <div className="chronomancer-multipliers">
                <span className="timer-panel-row-label">
                    {interfaceText.chronomancer.secondsPerPoint}
                </span>
                <div className="chronomancer-multiplier-grid">
                    {CHRONO_TYPES.map((type) => (
                        <label key={type} className="chronomancer-multiplier">
                            <span data-tooltip={type}>
                                {DESCRIPTIONS[type].title}
                            </span>
                            <input
                                className="timer-panel-input"
                                type="number"
                                min={0}
                                step={0.1}
                                value={config.multipliers[type]}
                                onChange={(e) =>
                                    handleChronomancerChange({
                                        multipliers: {
                                            ...config.multipliers,
                                            [type]: readMultiplier(e),
                                        },
                                    })
                                }
                            />
                        </label>
                    ))}
                </div>
            </div>
        </div>
    );
}
