import { useState, useEffect } from "react";
import { useGame } from "../contexts/GameContext";

import { applyProgressUnlock } from "../utils/entities";
import { useUI } from "../contexts/UIContext";
import Backdrop from "./Backdrop";
import "./InsertCode.css";
import { presetAi, progressUnlockMap } from "../utils/constants";
import { DESCRIPTIONS } from "../utils/descriptions";
import { progKeys } from "../utils/enums";

// What the code unlocks in the current progress
function getUnlockMessage(game, aiKey) {
    const { progressStatus } = applyProgressUnlock(
        game,
        aiKey,
        progKeys.SKIPPED,
    );
    const unlocked = [];
    if (progressStatus[aiKey] !== game.progressStatus[aiKey]) {
        unlocked.push(`${DESCRIPTIONS[aiKey].title} actions`);
    }
    for (const key of Object.keys(presetAi)) {
        if (
            game.progressStatus[key] === progKeys.LOCKED &&
            progressStatus[key] !== progKeys.LOCKED
        ) {
            unlocked.push(`${DESCRIPTIONS[key].title} as an opponent`);
        }
    }
    if (unlocked.length === 0) {
        return "This code has nothing to unlock";
    }

    return `${DESCRIPTIONS[aiKey].title} skipped. Unlocked in Progression Mode: ${unlocked.join(", ")}`;
}

export default function InsertCode() {
    const { game, setGame } = useGame();
    const { UIElements, setUIElements } = useUI();
    const [codeValue, setCodeValue] = useState("");
    const [errorMessage, setErrorMessage] = useState("");
    const [successMessage, setSuccessMessage] = useState("");

    const handleClose = () => {
        setUIElements((prev) => ({
            ...prev,
            insertCode: false,
        }));
    };

    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.key === "Escape") {
                handleClose();
            }
        };

        if (UIElements?.insertCode) {
            window.addEventListener("keydown", handleKeyDown);
        }

        return () => {
            window.removeEventListener("keydown", handleKeyDown);
            setCodeValue("");
            setErrorMessage("");
            setSuccessMessage("");
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [UIElements?.insertCode]);

    if (!UIElements?.insertCode) {
        return null;
    }

    const handleCodeChange = (e) => {
        setCodeValue(e.target.value.toUpperCase());
        setErrorMessage("");
        setSuccessMessage("");
    };

    const handleCodeString = () => {
        const normalizedCode = codeValue.toUpperCase();
        if (!normalizedCode) {
            return;
        }

        if (Object.keys(progressUnlockMap).includes(normalizedCode)) {
            const aiKey = progressUnlockMap[normalizedCode];
            setSuccessMessage(getUnlockMessage(game, aiKey));
            setGame((prev) =>
                applyProgressUnlock(prev, aiKey, progKeys.SKIPPED),
            );
            setCodeValue("");
            setErrorMessage("");
        } else {
            setErrorMessage("INVALID CODE");
        }
    };

    const handleInputKeyDown = (e) => {
        if (e.key === "Enter") {
            e.stopPropagation();
            handleCodeString();
        }
    };

    return (
        <Backdrop onClick={handleClose}>
            <div
                className="insert-code-container"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="insert-code-wrapper">
                    <div className="insert-code-input-row">
                        <input
                            type="text"
                            className={`insert-code-input ${
                                errorMessage ? "error" : ""
                            }`}
                            value={codeValue}
                            onChange={handleCodeChange}
                            onKeyDown={handleInputKeyDown}
                            placeholder="ENTER CODE..."
                        />
                        <button
                            className="btn-main insert-code-button"
                            onClick={handleCodeString}
                        >
                            Submit
                        </button>
                    </div>
                    {errorMessage && (
                        <span className="insert-code-error">
                            {errorMessage}
                        </span>
                    )}
                    {successMessage && (
                        <span className="insert-code-success">
                            {successMessage}
                        </span>
                    )}
                </div>
            </div>
        </Backdrop>
    );
}
