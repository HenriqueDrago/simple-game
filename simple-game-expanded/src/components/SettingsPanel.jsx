import { useEffect } from "react";
import { useGame } from "../contexts/GameContext";
import { useUI } from "../contexts/UIContext";
import Backdrop from "./Backdrop";
import Switch from "./Switch";
import { createInitialGameState } from "../utils/entities";
import "./SettingsPanel.css";

export default function SettingsPanel() {
    const { UIElements, setUIElements, persistentUI, setPersistentUI } =
        useUI();
    const { gameSettings, setGameSettings } = useGame();

    const toggleUI = (key) => () =>
        setPersistentUI((prev) => ({ ...prev, [key]: !prev[key] }));
    const toggleGame = (key) => () =>
        setGameSettings((prev) => ({ ...prev, [key]: !prev[key] }));

    const sections = [
        {
            title: "Previews",
            rows: [
                {
                    label: "Hover simulations",
                    desc: "Hovering an action, a blasphemy or a Timeline phase simulates it",
                    checked: gameSettings.hoverSimulations,
                    toggle: toggleGame("hoverSimulations"),
                },
                {
                    label: "Toggle Shift",
                    desc: "Shift turns its simulation on and off instead of being held",
                    checked: persistentUI.shiftToggle,
                    toggle: toggleUI("shiftToggle"),
                },
                {
                    label: "Toggle Ctrl / Cmd",
                    desc: "Ctrl / Cmd turns the next round on and off instead of being held",
                    checked: persistentUI.ctrlToggle,
                    toggle: toggleUI("ctrlToggle"),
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
            ],
        },
        {
            title: "Display",
            rows: [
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
                        className="settings-close-button"
                        onClick={handleClose}
                    >
                        &times;
                    </button>
                </div>

                {sections.map((section) => (
                    <div key={section.title} className="settings-section">
                        <span className="settings-section-title">
                            {section.title}
                        </span>
                        {section.rows.map((row) => (
                            <div key={row.label} className="settings-row">
                                <div className="settings-row-text">
                                    <span className="settings-row-label">
                                        {row.label}
                                    </span>
                                    <span className="settings-row-desc">
                                        {row.desc}
                                    </span>
                                </div>
                                <Switch
                                    checked={row.checked}
                                    handleToggle={row.toggle}
                                />
                            </div>
                        ))}
                    </div>
                ))}

                <div className="settings-section">
                    <span className="settings-version">
                        Version {createInitialGameState().ivn}
                    </span>
                    <button
                        className="settings-hard-reset-button"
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
