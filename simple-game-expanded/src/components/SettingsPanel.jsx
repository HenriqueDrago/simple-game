import { useEffect } from "react";
import { useUI } from "../contexts/UIContext";
import { shortcutList } from "../utils/constants";
import Backdrop from "./Backdrop";
import "./SettingsPanel.css";

export default function SettingsPanel() {
    const { UIElements, setUIElements } = useUI();

    const handleClose = () => {
        setUIElements((prev) => ({
            ...prev,
            settingsPanel: false,
        }));
    };

    // Close on Escape, unless the hard reset confirmation is on top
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

                <div className="settings-section settings-shortcuts-section">
                    <span className="settings-section-title">Shortcuts</span>
                    <div
                        className="settings-shortcut-list"
                        style={{
                            "--shortcut-rows": Math.ceil(
                                shortcutList.length / 2,
                            ),
                        }}
                    >
                        {shortcutList.map((s) => (
                            <div key={s.keys} className="settings-shortcut-row">
                                <span className="settings-shortcut-keys">
                                    {s.keys}
                                </span>
                                <span className="settings-shortcut-desc">
                                    {s.description}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="settings-section">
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
