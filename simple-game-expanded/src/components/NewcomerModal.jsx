import { useEffect } from "react";
import MenuKeyHint from "./MenuKeyHint";
import { useGame } from "../contexts/GameContext";
import { useUI } from "../contexts/UIContext";
import "./NewcomerModal.css";

export default function NewcomerModal() {
    const { handleSetupProgression, setGame } = useGame();
    const { setUIElements } = useUI();

    function handlePlayProgression() {
        setUIElements((prev) => ({
            ...prev,
            newcomerModal: false,
        }));
        handleSetupProgression();
    }

    function handlePlayCustom() {
        setUIElements((prev) => ({
            ...prev,
            newcomerModal: false,
        }));
        setGame((prev) => ({
            ...prev,
            newcomer: false,
            progressMode: false,
        }));
    }

    // Keys of the buttons
    useEffect(() => {
        function handleKeyDown(e) {
            // A focused button keeps its own Space
            if (
                e.repeat ||
                e.ctrlKey ||
                e.metaKey ||
                (e.code === "Space" && e.target.tagName === "BUTTON")
            ) {
                return;
            }

            if (e.code === "Space") {
                e.preventDefault();
                e.stopImmediatePropagation();
                handlePlayProgression();
            } else if (!e.altKey && e.key.toLowerCase() === "m") {
                e.preventDefault();
                e.stopImmediatePropagation();
                handlePlayCustom();
            }
        }

        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    });

    return (
        <div className="newcomer-modal-overlay">
            <div className="newcomer-modal-container">
                <div className="newcomer-header">
                    <span className="newcomer-subtitle">Welcome to</span>
                    <h1 className="newcomer-title">Simple Game</h1>
                </div>

                <div className="newcomer-divider" />

                <p className="newcomer-introduction">
                    A turn-based combat game. Distribute attributes, execute
                    tactical choices, and defeat autonomous AI opponents in
                    battle.
                </p>

                <div className="newcomer-divider" />

                <div className="newcomer-modes-container">
                    <div className="newcomer-mode-card newcomer-recommended">
                        <span className="newcomer-mode-badge">Recommended</span>
                        <h2 className="newcomer-mode-title">Progression</h2>
                        <p className="newcomer-mode-description">
                            Battle autonomous AIs and unlock new abilities after
                            every victory. Recommended for first-time players.
                        </p>
                        <button
                            className="btn-main newcomer-sharp-btn newcomer-primary-btn"
                            onClick={handlePlayProgression}
                        >
                            Play Progression
                            <MenuKeyHint label="Space" />
                        </button>
                    </div>

                    <div className="newcomer-mode-card">
                        <h2 className="newcomer-mode-title">Custom</h2>
                        <p className="newcomer-mode-description">
                            Jump straight into sandbox matches with full freedom
                            to configure attributes and match conditions.
                        </p>
                        <button
                            className="btn-main newcomer-sharp-btn"
                            onClick={handlePlayCustom}
                        >
                            Play Custom
                            <MenuKeyHint label="M" />
                        </button>
                    </div>
                </div>

                <div className="newcomer-footer">
                    <span className="newcomer-fun">Good Luck & Have Fun</span>
                </div>
            </div>
        </div>
    );
}
