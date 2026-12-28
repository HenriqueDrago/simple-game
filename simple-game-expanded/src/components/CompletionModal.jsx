import { useEffect } from "react";
import MenuKeyHint from "./MenuKeyHint";
import { useGame } from "../contexts/GameContext";
import { useUI } from "../contexts/UIContext";
import { DESCRIPTIONS } from "../utils/dictionary";
import { getUndefeatedOpponents } from "../utils/entities";
import { CHRONOMANCER_CODE } from "../utils/constants";
import { interfaceText } from "../utils/language";
import { entityKeys } from "../utils/enums";
import "./CompletionModal.css";
import { formatText } from "../utils/general";

export default function CompletionModal() {
    const { game, setGame, handleAiChange, handleResetProgression } = useGame();
    const { setUIElements } = useUI();

    const undefeated = getUndefeatedOpponents(game);
    const opponentsLeft = undefeated
        .map((key) => DESCRIPTIONS[key].title)
        .join(", ");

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
                        {opponentsLeft
                            ? interfaceText.screens.completion.opponentDefeated
                            : interfaceText.screens.completion.campaignComplete}
                    </span>
                    <h1 className="completion-title">
                        {interfaceText.screens.completion.congratulations}
                    </h1>
                </div>

                <div className="completion-divider" />

                <p className="completion-description">
                    {opponentsLeft
                        ? formatText(
                              interfaceText.screens.completion.opponentsLeft,
                              { opponents: opponentsLeft },
                          )
                        : interfaceText.screens.completion.allDefeated}
                </p>

                <p className="completion-description">
                    {opponentsLeft ? (
                        interfaceText.screens.completion.defeatAll
                    ) : (
                        <>
                            {interfaceText.screens.completion.secretCode}{" "}
                            <span className="completion-code">
                                {CHRONOMANCER_CODE}
                            </span>
                        </>
                    )}
                </p>

                <div className="completion-divider" />

                <div className="completion-actions">
                    <button
                        className="btn-main completion-sharp-btn completion-primary-btn"
                        onClick={handlePlayCustom}
                    >
                        {interfaceText.common.playCustom}
                        <MenuKeyHint label="Space" />
                    </button>
                    <button
                        className="btn-main completion-sharp-btn"
                        onClick={() => {
                            setUIElements((prev) => ({
                                ...prev,
                                completionModal: false,
                            }));

                            // Continues with the first opponent left
                            if (opponentsLeft) {
                                handleAiChange(
                                    undefeated[0],
                                    entityKeys.PLAYER_TWO,
                                );
                            } else {
                                handleResetProgression();
                            }
                        }}
                    >
                        {opponentsLeft
                            ? interfaceText.common.continue
                            : interfaceText.screens.completion.resetProgress}
                    </button>
                </div>
            </div>
        </div>
    );
}
