import { useUI } from "../contexts/UIContext";
import {
    BUTTON_COLOR_GROUPS,
    BUTTON_COLOR_SAMPLES,
    actionClassMap,
} from "../utils/constants";
import { DESCRIPTIONS } from "../utils/descriptions";
import { actionKeys } from "../utils/enums";
import { getActionStyle, getButtonColors } from "../utils/entities";
import Switch from "./Switch";
import "./ActionPanel.css";
import "./DivineBar.css";
import "./ButtonColorPicker.css";

// Every action with its own colors, each can be turned off
export default function ButtonColorPicker() {
    const { persistentUI, setPersistentUI } = useUI();
    const { isColored } = getButtonColors(persistentUI);
    const isOff = !persistentUI.coloredButtons;
    const { plainActions } = persistentUI;

    // Turns the colors of these actions on or off
    const setColored = (actions, colored) =>
        setPersistentUI((prev) => ({
            ...prev,
            plainActions: [
                ...prev.plainActions.filter((key) => !actions.includes(key)),
                ...(colored ? [] : actions),
            ],
        }));

    return (
        <div className="color-picker">
            {BUTTON_COLOR_GROUPS.map((group) => {
                const isGroupOn = group.actions.some(
                    (key) => !plainActions.includes(key),
                );

                return (
                    <div key={group.title} className="color-picker-group">
                        <div className="color-picker-header">
                            <span>{group.title}</span>
                            <Switch
                                label={group.title}
                                checked={isGroupOn}
                                handleToggle={() =>
                                    setColored(group.actions, !isGroupOn)
                                }
                                disabled={isOff}
                            />
                        </div>
                        <div className="color-picker-buttons actions-buttons-text-container is-visionary">
                            {group.actions.map((key) => {
                                const isOn = isColored(key);
                                const isAscend = key === actionKeys.ASCEND;
                                const container = isAscend
                                    ? "divine-bar"
                                    : isOn && group.container
                                      ? group.container
                                      : isOn && group.singles?.includes(key)
                                        ? "single-button-container"
                                        : "button-grid";
                                const colorClass = isAscend
                                    ? `ascend-enabled ${isOn ? "" : "is-plain"}`
                                    : isOn
                                      ? (actionClassMap[key] ?? "")
                                      : "";

                                return (
                                    <div
                                        key={key}
                                        className={`color-picker-cell ${container}`}
                                    >
                                        <button
                                            className={colorClass}
                                            style={
                                                isOn
                                                    ? getActionStyle(
                                                          key,
                                                          BUTTON_COLOR_SAMPLES[
                                                              key
                                                          ],
                                                      )
                                                    : undefined
                                            }
                                            aria-pressed={
                                                !plainActions.includes(key)
                                            }
                                            disabled={isOff}
                                            onClick={() =>
                                                setColored(
                                                    group.isWhole
                                                        ? group.actions
                                                        : [key],
                                                    plainActions.includes(key),
                                                )
                                            }
                                        >
                                            {DESCRIPTIONS[key].title}
                                        </button>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                );
            })}
        </div>
    );
}
