import { useEffect } from "react";
import MenuKeyHint from "./MenuKeyHint";
import { useGame } from "../contexts/GameContext";
import { useUI } from "../contexts/UIContext";
import "./ContinueModal.css";
import { interfaceText } from "../utils/constants";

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
                    {interfaceText.screens.continue.found}
                </span>
                <div className="continue-modal-buttons">
                    <button
                        className="btn-main continue-modal-btn"
                        onClick={handleContinueMatch}
                    >
                        {interfaceText.common.continue}
                        <MenuKeyHint label="Space" />
                    </button>
                    <button
                        className="btn-main continue-modal-btn"
                        onClick={handleReset}
                    >
                        {interfaceText.common.reset}
                        <MenuKeyHint label="Alt+R" />
                    </button>
                </div>
            </div>

            <div className="continue-modal-divider"></div>

            <div className="continue-modal-section danger-section">
                <span className="continue-modal-secondary-text">
                    {interfaceText.screens.continue.hardResetTip}
                </span>
                <span className="continue-modal-sub-text">
                    {interfaceText.screens.continue.hardResetWarning}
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
                    {interfaceText.common.hardReset}
                </button>
            </div>
        </div>
    );
}
