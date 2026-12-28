import { useState, useEffect } from "react";
import { Check, Copy } from "lucide-react";
import { useGame } from "../contexts/GameContext";

import { applyProgressUnlock } from "../utils/entities";
import { useUI } from "../contexts/UIContext";
import Backdrop from "./Backdrop";
import "./InsertCode.css";
import {
    CHRONOMANCER_CODE,
    presetAi,
    progressUnlockMap,
} from "../utils/constants";
import { interfaceText } from "../utils/language";
import { DESCRIPTIONS } from "../utils/dictionary";
import { progKeys } from "../utils/enums";
import { createSetupCode, isSetupCode } from "../utils/planner";
import { formatText } from "../utils/general";

// What the code unlocks in the current progress
function getUnlockMessage(game, aiKey) {
    const { progressStatus } = applyProgressUnlock(
        game,
        aiKey,
        progKeys.SKIPPED,
    );
    const unlocked = [];
    if (progressStatus[aiKey] !== game.progressStatus[aiKey]) {
        unlocked.push(
            formatText(interfaceText.codes.unlockedActions, {
                controller: DESCRIPTIONS[aiKey].title,
            }),
        );
    }
    for (const key of Object.keys(presetAi)) {
        if (
            game.progressStatus[key] === progKeys.LOCKED &&
            progressStatus[key] !== progKeys.LOCKED
        ) {
            unlocked.push(
                formatText(interfaceText.codes.unlockedOpponent, {
                    controller: DESCRIPTIONS[key].title,
                }),
            );
        }
    }
    if (unlocked.length === 0) {
        return interfaceText.codes.nothingToUnlock;
    }

    return formatText(interfaceText.codes.skipped, {
        controller: DESCRIPTIONS[aiKey].title,
        unlocked: unlocked.join(", "),
    });
}

export default function InsertCode() {
    const { game, setGame, handleSetupCode } = useGame();
    const { UIElements, setUIElements, persistentUI, setPersistentUI } =
        useUI();
    const [codeValue, setCodeValue] = useState("");
    const [errorMessage, setErrorMessage] = useState("");
    const [successMessage, setSuccessMessage] = useState("");
    const [copiedCode, setCopiedCode] = useState(null);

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
            setCopiedCode(null);
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [UIElements?.insertCode]);

    if (!UIElements?.insertCode) {
        return null;
    }

    const setupCode = game.progressMode ? null : createSetupCode(game);
    const isCopied = copiedCode === setupCode;

    const handleCopy = async () => {
        try {
            await navigator.clipboard.writeText(setupCode);
            setCopiedCode(setupCode);
            setErrorMessage("");
        } catch {
            setSuccessMessage("");
            setErrorMessage(interfaceText.codes.copyFailed);
        }
    };

    const handleCodeChange = (e) => {
        setCodeValue(e.target.value.toUpperCase());
        setErrorMessage("");
        setSuccessMessage("");
    };

    const handleCodeString = () => {
        const normalizedCode = codeValue.trim().toUpperCase();
        if (!normalizedCode) {
            return;
        }

        if (isSetupCode(normalizedCode)) {
            const error = handleSetupCode(normalizedCode);
            if (error) {
                setErrorMessage(error);
                return;
            }
            setSuccessMessage(
                game.progressMode
                    ? interfaceText.codes.setupLoadedProgressionOff
                    : interfaceText.codes.setupLoaded,
            );
            setCodeValue("");
            setErrorMessage("");
        } else if (normalizedCode === CHRONOMANCER_CODE) {
            setSuccessMessage(
                persistentUI.chronomancerUnlocked
                    ? interfaceText.codes.nothingToUnlock
                    : interfaceText.codes.chronomancerUnlocked,
            );
            setPersistentUI((prev) => ({
                ...prev,
                chronomancerUnlocked: true,
            }));
            setCodeValue("");
            setErrorMessage("");
        } else if (Object.keys(progressUnlockMap).includes(normalizedCode)) {
            const aiKey = progressUnlockMap[normalizedCode];
            setSuccessMessage(getUnlockMessage(game, aiKey));
            setGame((prev) =>
                applyProgressUnlock(prev, aiKey, progKeys.SKIPPED),
            );
            setCodeValue("");
            setErrorMessage("");
        } else {
            setErrorMessage(interfaceText.codes.invalid);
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
                            placeholder={interfaceText.codes.placeholder}
                        />
                        <button
                            className="btn-main insert-code-button"
                            onClick={handleCodeString}
                        >
                            {interfaceText.codes.submit}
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
                    {setupCode && (
                        <div className="insert-code-setup">
                            <span className="insert-code-setup-label">
                                {interfaceText.codes.currentSetup}
                            </span>
                            <div className="insert-code-setup-row">
                                <span className="insert-code-setup-value">
                                    {setupCode}
                                </span>
                                <button
                                    className="btn-main insert-code-copy"
                                    aria-label={
                                        isCopied
                                            ? interfaceText.codes.copied
                                            : interfaceText.codes.copy
                                    }
                                    data-hover-name
                                    onClick={handleCopy}
                                >
                                    {isCopied ? (
                                        <Check size={18} />
                                    ) : (
                                        <Copy size={18} />
                                    )}
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </Backdrop>
    );
}
