import { useEffect } from "react";
import { useUI } from "../contexts/UIContext";
import { shortcutList } from "../utils/constants";
import Backdrop from "./Backdrop";
import "./ShortcutsPanel.css";

export default function ShortcutsPanel() {
    const { UIElements, setUIElements, persistentUI } = useUI();

    const handleClose = () => {
        setUIElements((prev) => ({
            ...prev,
            shortcutsPanel: false,
        }));
    };

    // Close on Escape
    useEffect(() => {
        function handleKeyDown(e) {
            if (e.key === "Escape") {
                handleClose();
            }
        }

        if (UIElements.shortcutsPanel) {
            window.addEventListener("keydown", handleKeyDown);
        }

        return () => {
            window.removeEventListener("keydown", handleKeyDown);
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [UIElements.shortcutsPanel]);

    if (!UIElements.shortcutsPanel) {
        return null;
    }

    return (
        <Backdrop onClick={handleClose}>
            <div
                className="shortcuts-container"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="shortcuts-header">
                    <span>Shortcuts</span>
                    <button
                        className="btn-secondary btn-close"
                        aria-label="Close"
                        onClick={handleClose}
                    >
                        &times;
                    </button>
                </div>

                <div className="shortcuts-section shortcuts-list-section">
                    <div
                        className="shortcuts-list"
                        style={{
                            "--shortcut-rows": Math.ceil(
                                shortcutList.length / 2,
                            ),
                        }}
                    >
                        {shortcutList.map((s) => (
                            <div key={s.keys} className="shortcuts-row">
                                <span className="shortcuts-keys">
                                    {s.toggleSetting
                                        ? `${s.keys} (${persistentUI[s.toggleSetting] ? "Toggle" : "Hold"})`
                                        : s.keys}
                                </span>
                                <span className="shortcuts-desc">
                                    {s.description}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </Backdrop>
    );
}
