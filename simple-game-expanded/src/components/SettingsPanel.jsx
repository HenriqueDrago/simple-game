import { useEffect, useState } from "react";
import { useGame } from "../contexts/GameContext";
import { useUI } from "../contexts/UIContext";
import Backdrop from "./Backdrop";
import ButtonColorPicker from "./ButtonColorPicker";
import OptionSwitch from "./OptionSwitch";
import Switch from "./Switch";
import { releaseKeys } from "../utils/cells";
import { createInitialGameState } from "../utils/entities";
import { keyHintKeys, effectKeys } from "../utils/enums";
import "./SettingsPanel.css";
import {
    LANGUAGE_OPTIONS,
    LANGUAGE_STORAGE_KEY,
    interfaceText,
    language,
} from "../utils/constants";
import { DESCRIPTIONS } from "../utils/dictionary";
import { formatText } from "../utils/general";

const KEY_HINT_OPTIONS = [
    { key: keyHintKeys.OFF, label: interfaceText.settings.off },
    { key: keyHintKeys.CTRL, label: interfaceText.settings.onCtrl },
    { key: keyHintKeys.MODE, label: interfaceText.settings.onMode },
];

// The texts are read when the page loads
function handleLanguage(key) {
    if (key === language) {
        return;
    }
    try {
        localStorage.setItem(LANGUAGE_STORAGE_KEY, key);
        window.location.reload();
    } catch (error) {
        console.error("Failed to save language:", error);
    }
}

export default function SettingsPanel() {
    const { UIElements, setUIElements, persistentUI, setPersistentUI } =
        useUI();
    const { setGame, gameSettings, setGameSettings, handlePlanDisable } =
        useGame();
    const [tab, setTab] = useState(0);

    const toggleUI = (key) => () =>
        setPersistentUI((prev) => ({ ...prev, [key]: !prev[key] }));
    const setUI = (key) => (value) =>
        setPersistentUI((prev) => ({ ...prev, [key]: value }));
    const toggleGame = (key) => () =>
        setGameSettings((prev) => ({ ...prev, [key]: !prev[key] }));
    const toggleShift = () => {
        if (gameSettings.shiftSimulations) {
            setGame((prev) =>
                releaseKeys(prev, { shift: false, keySim: null }),
            );
        }
        toggleGame("shiftSimulations")();
    };
    const togglePlanner = (key) => () => {
        if (gameSettings[key]) {
            handlePlanDisable(key);
        }
        toggleGame(key)();
    };

    // Ctrl also shows the keys set to On Ctrl
    const hasCtrlHints =
        persistentUI.numberShortcuts &&
        [
            persistentUI.actionKeyHints,
            persistentUI.interactionKeyHints,
        ].includes(keyHintKeys.CTRL);

    const sections = [
        {
            title: interfaceText.settings.previews,
            rows: [
                {
                    label: interfaceText.settings.hoverSimulations.label,
                    desc: interfaceText.settings.hoverSimulations.desc,
                    checked: gameSettings.hoverSimulations,
                    toggle: toggleGame("hoverSimulations"),
                },
                {
                    label: interfaceText.settings.timelineSimulations.label,
                    desc: interfaceText.settings.timelineSimulations.desc,
                    checked: gameSettings.timelineSimulations,
                    toggle: toggleGame("timelineSimulations"),
                },
                {
                    label: interfaceText.settings.shiftSimulations.label,
                    desc: interfaceText.settings.shiftSimulations.desc,
                    checked: gameSettings.shiftSimulations,
                    toggle: toggleShift,
                },
                {
                    label: interfaceText.settings.shiftToggle.label,
                    desc: interfaceText.settings.shiftToggle.desc,
                    checked: persistentUI.shiftToggle,
                    toggle: toggleUI("shiftToggle"),
                    isSub: true,
                    disabled: !gameSettings.shiftSimulations,
                },
                {
                    label: interfaceText.settings.nextRound.label,
                    desc: interfaceText.settings.nextRound.desc,
                    checked: gameSettings.nextRound,
                    toggle: toggleGame("nextRound"),
                },
                {
                    label: interfaceText.settings.ctrlToggle.label,
                    desc: interfaceText.settings.ctrlToggle.desc,
                    checked: persistentUI.ctrlToggle,
                    toggle: toggleUI("ctrlToggle"),
                    isSub: true,
                    disabled: !gameSettings.nextRound && !hasCtrlHints,
                },
            ],
        },
        {
            title: DESCRIPTIONS[effectKeys.SHORTCUTS].title,
            rows: [
                {
                    label: interfaceText.settings.numberShortcuts.label,
                    desc: interfaceText.settings.numberShortcuts.desc,
                    checked: persistentUI.numberShortcuts,
                    toggle: toggleUI("numberShortcuts"),
                },
                {
                    label: interfaceText.settings.actionShortcuts.label,
                    desc: interfaceText.settings.actionShortcuts.desc,
                    checked: persistentUI.actionShortcuts,
                    toggle: toggleUI("actionShortcuts"),
                    isSub: true,
                    disabled: !persistentUI.numberShortcuts,
                },
                {
                    label: interfaceText.settings.ascendShortcut.label,
                    desc: interfaceText.settings.ascendShortcut.desc,
                    checked: persistentUI.ascendShortcut,
                    toggle: toggleUI("ascendShortcut"),
                    isSub: true,
                    disabled: !persistentUI.numberShortcuts,
                },
                {
                    label: interfaceText.settings.actionKeyHints.label,
                    desc: interfaceText.settings.actionKeyHints.desc,
                    value: persistentUI.actionKeyHints,
                    options: KEY_HINT_OPTIONS,
                    select: setUI("actionKeyHints"),
                    isSub: true,
                    disabled: !persistentUI.numberShortcuts,
                },
                {
                    label: interfaceText.settings.interactionKeyHints.label,
                    desc: interfaceText.settings.interactionKeyHints.desc,
                    value: persistentUI.interactionKeyHints,
                    options: KEY_HINT_OPTIONS,
                    select: setUI("interactionKeyHints"),
                    isSub: true,
                    disabled: !persistentUI.numberShortcuts,
                },
                {
                    label: interfaceText.settings.menuKeyHints.label,
                    desc: interfaceText.settings.menuKeyHints.desc,
                    checked: persistentUI.menuKeyHints,
                    toggle: toggleUI("menuKeyHints"),
                },
            ],
        },
        {
            title: interfaceText.settings.match,
            rows: [
                {
                    label: interfaceText.settings.pauseOnBlur.label,
                    desc: interfaceText.settings.pauseOnBlur.desc,
                    checked: persistentUI.pauseOnBlur,
                    toggle: toggleUI("pauseOnBlur"),
                },
                {
                    label: interfaceText.settings.pauseStopsTimer.label,
                    desc: interfaceText.settings.pauseStopsTimer.desc,
                    checked: gameSettings.pauseStopsTimer,
                    toggle: toggleGame("pauseStopsTimer"),
                },
                {
                    label: interfaceText.settings.controllerChange.label,
                    desc: interfaceText.settings.controllerChange.desc,
                    checked: gameSettings.controllerChange,
                    toggle: toggleGame("controllerChange"),
                },
                {
                    label: interfaceText.settings.unpausedControllerChange
                        .label,
                    desc: interfaceText.settings.unpausedControllerChange.desc,
                    checked: gameSettings.humanControllerChange,
                    toggle: toggleGame("humanControllerChange"),
                    isSub: true,
                    disabled: !gameSettings.controllerChange,
                },
                {
                    label: interfaceText.settings.largeImports.label,
                    desc: interfaceText.settings.largeImports.desc,
                    checked: gameSettings.largeImports,
                    toggle: toggleGame("largeImports"),
                },
            ],
        },
        {
            title: interfaceText.planner.title,
            rows: [
                {
                    label: interfaceText.planner.title,
                    desc: interfaceText.settings.plannerDesc,
                    checked: gameSettings.planner,
                    toggle: togglePlanner("planner"),
                },
                {
                    label: interfaceText.planner.autoPlay,
                    desc: interfaceText.settings.plannerAutoPlayDesc,
                    checked: gameSettings.plannerAutoPlay,
                    toggle: togglePlanner("plannerAutoPlay"),
                    isSub: true,
                    disabled: !gameSettings.planner,
                },
                {
                    label: interfaceText.settings.plannerAi.label,
                    desc: interfaceText.settings.plannerAi.desc,
                    checked: gameSettings.plannerAi,
                    toggle: togglePlanner("plannerAi"),
                    isSub: true,
                    disabled: !gameSettings.planner,
                },
            ],
        },
        {
            title: interfaceText.settings.colors,
            rows: [
                {
                    label: interfaceText.settings.colorfulText.label,
                    desc: interfaceText.settings.colorfulText.desc,
                    checked: persistentUI.colorfulText,
                    toggle: toggleUI("colorfulText"),
                },
                {
                    label: interfaceText.settings.coloredButtons.label,
                    desc: interfaceText.settings.coloredButtons.desc,
                    checked: persistentUI.coloredButtons,
                    toggle: toggleUI("coloredButtons"),
                },
                {
                    label: interfaceText.settings.lethalColor.label,
                    desc: interfaceText.settings.lethalColor.desc,
                    checked: persistentUI.lethalColors,
                    toggle: toggleUI("lethalColors"),
                    isSub: true,
                    disabled: !persistentUI.coloredButtons,
                },
                {
                    label: interfaceText.settings.taintColor.label,
                    desc: interfaceText.settings.taintColor.desc,
                    checked: persistentUI.graceColors,
                    toggle: toggleUI("graceColors"),
                    isSub: true,
                    disabled: !persistentUI.coloredButtons,
                },
            ],
            extra: <ButtonColorPicker />,
        },
        {
            title: interfaceText.settings.display,
            rows: [
                {
                    label: interfaceText.settings.language.label,
                    desc: interfaceText.settings.language.desc,
                    value: language,
                    options: LANGUAGE_OPTIONS,
                    select: handleLanguage,
                },
                {
                    label: interfaceText.settings.hoverNames.label,
                    desc: interfaceText.settings.hoverNames.desc,
                    checked: persistentUI.hoverNames,
                    toggle: toggleUI("hoverNames"),
                },
                {
                    label: interfaceText.settings.showGithub.label,
                    desc: interfaceText.settings.showGithub.desc,
                    checked: persistentUI.showGithub,
                    toggle: toggleUI("showGithub"),
                },
                {
                    label: interfaceText.settings.showVersion.label,
                    desc: interfaceText.settings.showVersion.desc,
                    checked: persistentUI.showVersion,
                    toggle: toggleUI("showVersion"),
                },
            ],
        },
    ];

    const handleClose = () => {
        setUIElements((prev) => ({
            ...prev,
            settingsPanel: false,
        }));
    };

    // Close on Escape
    useEffect(() => {
        function handleKeyDown(e) {
            if (e.key === "Escape" && !UIElements.hardResetModal) {
                handleClose();
            }
        }

        if (UIElements.settingsPanel) {
            window.addEventListener("keydown", handleKeyDown);
        }

        return () => {
            window.removeEventListener("keydown", handleKeyDown);
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [UIElements.settingsPanel, UIElements.hardResetModal]);

    if (!UIElements.settingsPanel) {
        return null;
    }

    return (
        <Backdrop onClick={handleClose}>
            <div
                className="settings-container"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="settings-header">
                    <span>{interfaceText.settings.title}</span>
                    <button
                        className="btn-secondary btn-close"
                        aria-label={interfaceText.common.close}
                        onClick={handleClose}
                    >
                        &times;
                    </button>
                </div>

                <div className="settings-tabs">
                    {sections.map((section, index) => (
                        <button
                            key={section.title}
                            className={`btn-item settings-tab${index === tab ? " is-active" : ""}`}
                            onClick={() => setTab(index)}
                        >
                            {section.title}
                        </button>
                    ))}
                </div>

                <div className="settings-body">
                    {sections.map((section, index) => (
                        <div
                            key={section.title}
                            className={`settings-section${index === tab ? "" : " is-hidden"}${section.extra ? " is-scrolled" : ""}`}
                        >
                            {section.rows.map((row) => (
                                <div
                                    key={row.label}
                                    className={`settings-row ${row.isSub ? "settings-sub-row" : ""}`}
                                >
                                    <div className="settings-row-text">
                                        <span className="settings-row-label">
                                            {row.label}
                                        </span>
                                        <span className="settings-row-desc">
                                            {row.desc}
                                        </span>
                                    </div>
                                    {row.options ? (
                                        <OptionSwitch
                                            value={row.value}
                                            options={row.options}
                                            handleSelect={row.select}
                                            disabled={row.disabled}
                                        />
                                    ) : (
                                        <Switch
                                            label={row.label}
                                            checked={row.checked}
                                            handleToggle={row.toggle}
                                            disabled={row.disabled}
                                        />
                                    )}
                                </div>
                            ))}
                            {section.extra}
                        </div>
                    ))}
                </div>

                <div className="settings-footer">
                    <span className="settings-version">
                        {formatText(interfaceText.settings.version, {
                            version: createInitialGameState().ivn,
                        })}
                    </span>
                    <button
                        className="btn-danger settings-hard-reset-button"
                        onClick={() => {
                            setUIElements((prev) => ({
                                ...prev,
                                hardResetModal: true,
                            }));
                        }}
                    >
                        {interfaceText.common.hardReset}
                    </button>
                </div>
            </div>
        </Backdrop>
    );
}
