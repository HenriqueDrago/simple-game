import { useEffect, useState } from "react";
import { useGame } from "../contexts/GameContext";
import { useUI } from "../contexts/UIContext";
import Backdrop from "./Backdrop";
import ButtonColorPicker from "./ButtonColorPicker";
import OptionSwitch from "./OptionSwitch";
import Switch from "./Switch";
import { releaseKeys } from "../utils/cells";
import { createInitialGameState } from "../utils/entities";
import { keyHintKeys } from "../utils/enums";
import "./SettingsPanel.css";

const KEY_HINT_OPTIONS = [
    { key: keyHintKeys.OFF, label: "Off" },
    { key: keyHintKeys.CTRL, label: "On Ctrl" },
    { key: keyHintKeys.MODE, label: "On mode" },
];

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
            title: "Previews",
            rows: [
                {
                    label: "Hover simulations",
                    desc: "Hovering an action, a blasphemy or a celestial star simulates it",
                    checked: gameSettings.hoverSimulations,
                    toggle: toggleGame("hoverSimulations"),
                },
                {
                    label: "Timeline simulations",
                    desc: "Hovering a Timeline phase simulates up to it",
                    checked: gameSettings.timelineSimulations,
                    toggle: toggleGame("timelineSimulations"),
                },
                {
                    label: "Shift simulations",
                    desc: "Shift simulates up to the selected phase, and Shift + a number key simulates its action",
                    checked: gameSettings.shiftSimulations,
                    toggle: toggleShift,
                },
                {
                    label: "Toggle Shift",
                    desc: "Shift turns its simulation on and off instead of being held",
                    checked: persistentUI.shiftToggle,
                    toggle: toggleUI("shiftToggle"),
                    isSub: true,
                    disabled: !gameSettings.shiftSimulations,
                },
                {
                    label: "Next round",
                    desc: "Ctrl / Cmd shows the next round on the Timeline",
                    checked: gameSettings.nextRound,
                    toggle: toggleGame("nextRound"),
                },
                {
                    label: "Toggle Ctrl / Cmd",
                    desc: "Ctrl / Cmd turns on and off instead of being held",
                    checked: persistentUI.ctrlToggle,
                    toggle: toggleUI("ctrlToggle"),
                    isSub: true,
                    disabled: !gameSettings.nextRound && !hasCtrlHints,
                },
            ],
        },
        {
            title: "Shortcuts",
            rows: [
                {
                    label: "Number shortcuts",
                    desc: "The number keys act on the current mode, and E changes the mode",
                    checked: persistentUI.numberShortcuts,
                    toggle: toggleUI("numberShortcuts"),
                },
                {
                    label: "Action shortcuts",
                    desc: "The number keys have a mode for actions",
                    checked: persistentUI.actionShortcuts,
                    toggle: toggleUI("actionShortcuts"),
                    isSub: true,
                    disabled: !persistentUI.numberShortcuts,
                },
                {
                    label: "Ascend shortcut",
                    desc: "A uses Ascend in any mode",
                    checked: persistentUI.ascendShortcut,
                    toggle: toggleUI("ascendShortcut"),
                    isSub: true,
                    disabled: !persistentUI.numberShortcuts,
                },
                {
                    label: "Keys on actions",
                    desc: "Actions show their keys",
                    value: persistentUI.actionKeyHints,
                    options: KEY_HINT_OPTIONS,
                    select: setUI("actionKeyHints"),
                    isSub: true,
                    disabled: !persistentUI.numberShortcuts,
                },
                {
                    label: "Keys on other interactions",
                    desc: "Elements, stars, edicts and other interactions show their keys",
                    value: persistentUI.interactionKeyHints,
                    options: KEY_HINT_OPTIONS,
                    select: setUI("interactionKeyHints"),
                    isSub: true,
                    disabled: !persistentUI.numberShortcuts,
                },
                {
                    label: "Keys on menu buttons",
                    desc: "The buttons outside of the combat show their keys",
                    checked: persistentUI.menuKeyHints,
                    toggle: toggleUI("menuKeyHints"),
                },
            ],
        },
        {
            title: "Match",
            rows: [
                {
                    label: "Pause on focus loss",
                    desc: "The match pauses when the window loses focus",
                    checked: persistentUI.pauseOnBlur,
                    toggle: toggleUI("pauseOnBlur"),
                },
                {
                    label: "Pause stops the turn timer",
                    desc: "The turn timer stops while the match is paused",
                    checked: gameSettings.pauseStopsTimer,
                    toggle: toggleGame("pauseStopsTimer"),
                },
                {
                    label: "Controller change",
                    desc: "Controllers can be changed during the match while it's paused",
                    checked: gameSettings.controllerChange,
                    toggle: toggleGame("controllerChange"),
                },
                {
                    label: "Unpaused controller change",
                    desc: "The controller of a human player can be changed during the match without pausing it",
                    checked: gameSettings.humanControllerChange,
                    toggle: toggleGame("humanControllerChange"),
                    isSub: true,
                    disabled: !gameSettings.controllerChange,
                },
                {
                    label: "Large import files",
                    desc: "Match and plan files over 1 MB can be imported",
                    checked: gameSettings.largeImports,
                    toggle: toggleGame("largeImports"),
                },
            ],
        },
        {
            title: "Planner",
            rows: [
                {
                    label: "Planner",
                    desc: "The Planner is available during the match",
                    checked: gameSettings.planner,
                    toggle: togglePlanner("planner"),
                },
                {
                    label: "Auto-play",
                    desc: "The Planner can play its steps in the match",
                    checked: gameSettings.plannerAutoPlay,
                    toggle: togglePlanner("plannerAutoPlay"),
                    isSub: true,
                    disabled: !gameSettings.planner,
                },
                {
                    label: "AI steps",
                    desc: "The Planner can let an AI choose the next steps",
                    checked: gameSettings.plannerAi,
                    toggle: togglePlanner("plannerAi"),
                    isSub: true,
                    disabled: !gameSettings.planner,
                },
            ],
        },
        {
            title: "Colors",
            rows: [
                {
                    label: "Colorful text",
                    desc: "The Glossary, History and Planner show their terms in color",
                    checked: persistentUI.colorfulText,
                    toggle: toggleUI("colorfulText"),
                },
                {
                    label: "Colored buttons",
                    desc: "Actions show their colors",
                    checked: persistentUI.coloredButtons,
                    toggle: toggleUI("coloredButtons"),
                },
                {
                    label: "Lethal",
                    desc: "Actions that kill their user are red",
                    checked: persistentUI.lethalColors,
                    toggle: toggleUI("lethalColors"),
                    isSub: true,
                    disabled: !persistentUI.coloredButtons,
                },
                {
                    label: "Abandoned and tainted",
                    desc: "Actions that abandon or taint their user are red or purple",
                    checked: persistentUI.graceColors,
                    toggle: toggleUI("graceColors"),
                    isSub: true,
                    disabled: !persistentUI.coloredButtons,
                },
            ],
            extra: <ButtonColorPicker />,
        },
        {
            title: "Display",
            rows: [
                {
                    label: "Hover names",
                    desc: "Hovering an element shows its name, and if it has a tooltip",
                    checked: persistentUI.hoverNames,
                    toggle: toggleUI("hoverNames"),
                },
                {
                    label: "Show GitHub link",
                    desc: "The GitHub link appears at the bottom of the page",
                    checked: persistentUI.showGithub,
                    toggle: toggleUI("showGithub"),
                },
                {
                    label: "Show game version",
                    desc: "The game version appears at the bottom of the page",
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
                    <span>Settings</span>
                    <button
                        className="btn-secondary btn-close"
                        aria-label="Close"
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
                        Version {createInitialGameState().ivn}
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
                        Hard Reset
                    </button>
                </div>
            </div>
        </Backdrop>
    );
}
