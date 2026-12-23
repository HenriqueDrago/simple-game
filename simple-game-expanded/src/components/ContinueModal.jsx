import { useEffect } from "react";
import MenuKeyHint from "./MenuKeyHint";
import { useGame } from "../contexts/GameContext";
import { useUI } from "../contexts/UIContext";
import "./ContinueModal.css";

export default function ContinueModal() {
    const { handleResetGame, handleHardResetGame, setGame } = useGame();
    const { setUIElements } = useUI();

    function handleContinueMatch() {
        setUIElements((prev) => {
            return {
                ...prev,
                continueModal: false,
            };
        });

        setGame((prev) => {
            return {
                ...prev,
                paused: false,
            };
        });
    }

    function handleReset() {
        setUIElements((prev) => {
            return {
                ...prev,
                continueModal: false,
            };
        });

        handleResetGame();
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
                handleContinueMatch();
            } else if (e.altKey && e.key.toLowerCase() === "r") {
                e.preventDefault();
                e.stopImmediatePropagation();
                handleReset();
            }
        }

        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    });

    return (
        <div className="continue-modal-container">
            <div className="continue-modal-section">
                <span className="continue-modal-main-text">
                    An ongoing game state was found. Do you wish to continue the
                    match?
                </span>
                <div className="continue-modal-buttons">
                    <button
                        className="btn-main continue-modal-btn"
                        onClick={handleContinueMatch}
                    >
                        Continue
                        <MenuKeyHint label="Space" />
                    </button>
                    <button
                        className="btn-main continue-modal-btn"
                        onClick={handleReset}
                    >
                        Reset
                        <MenuKeyHint label="Alt+R" />
                    </button>
                </div>
            </div>

            <div className="continue-modal-divider"></div>

            <div className="continue-modal-section danger-section">
                <span className="continue-modal-secondary-text">
                    If your game is currently broken, you may also try a Hard
                    Reset.
                </span>
                <span className="continue-modal-sub-text">
                    Warning: This will clear all your progress and settings.
                </span>
                <button
                    className="btn-danger continue-modal-btn"
                    onClick={() => {
                        setUIElements((prev) => {
                            return {
                                ...prev,
                                continueModal: false,
                            };
                        });

                        handleHardResetGame();
                    }}
                >
                    Hard Reset
                </button>
            </div>
        </div>
    );
}
