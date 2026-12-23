import { useEffect } from "react";
import MenuKeyHint from "./MenuKeyHint";
import { useGame } from "../contexts/GameContext";
import { useUI } from "../contexts/UIContext";
import "./CompletionModal.css";

export default function CompletionModal() {
    const { setGame, handleResetProgression } = useGame();
    const { setUIElements } = useUI();

    function handlePlayCustom() {
        setUIElements((prev) => ({
            ...prev,
            completionModal: false,
        }));

        setGame((prev) => ({
            ...prev,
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
                handlePlayCustom();
            }
        }

        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    });

    return (
        <div className="completion-modal-overlay">
            <div className="completion-modal-container">
                <div className="completion-header">
                    <span className="completion-subtitle">
                        Campaign Complete
                    </span>
                    <h1 className="completion-title">Congratulations!</h1>
                </div>

                <div className="completion-divider" />

                <p className="completion-description">
                    You have conquered every opponent and mastered all paths.
                </p>

                <div className="completion-divider" />

                <div className="completion-actions">
                    <button
                        className="btn-main completion-sharp-btn completion-primary-btn"
                        onClick={handlePlayCustom}
                    >
                        Play Custom
                        <MenuKeyHint label="Space" />
                    </button>
                    <button
                        className="btn-main completion-sharp-btn"
                        onClick={() => {
                            setUIElements((prev) => ({
                                ...prev,
                                completionModal: false,
                            }));

                            handleResetProgression();
                        }}
                    >
                        Reset Progress
                    </button>
                </div>
            </div>
        </div>
    );
}
