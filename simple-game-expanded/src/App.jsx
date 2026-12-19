/* eslint-disable react-hooks/exhaustive-deps */
import Header from "./components/Header.jsx";
import GamePanel from "./components/GamePanel.jsx";
import ActionPanel from "./components/ActionPanel.jsx";
import TooltipDisplay from "./components/TooltipDisplay.jsx";
import Glossary from "./components/Glossary.jsx";
import Modal from "./components/Modal.jsx";
import ContinueModal from "./components/ContinueModal.jsx";
import History from "./components/History.jsx";
import Backdrop from "./components/Backdrop.jsx";

import "./App.css";

import { useGame } from "./contexts/GameContext.js";
import { useUI } from "./contexts/UIContext.js";
import { INITIAL_GLOSSARY_SPECS } from "./utils/constants.js";
import { speedKeys, turnStatus } from "./utils/enums.js";
import { getCell } from "./utils/turnManagement.js";
import { useEffect } from "react";
import NewcomerModal from "./components/NewcomerModal.jsx";
import InsertCode from "./components/InsertCode.jsx";
import Footer from "./components/Footer.jsx";
import CompletionModal from "./components/CompletionModal.jsx";
import SettingsPanel from "./components/SettingsPanel.jsx";

// App Component
function App() {
    const {
        game,
        setGame,
        handleHardResetGame,
        handleSpeed,
        handleSpeedAbs,
        handleUndo,
        handleRedo,
        handleStart,
        handleRetry,
        handleResetGame,
        handleWhoStartsToggle,
        handleResetProgression,
        handleTimelineStep,
    } = useGame();
    const {
        UIElements,
        setUIElements,
        tooltipStack,
        handleClearTooltip,
        setGlossarySpecs,
        isAnyOverlayOpen,
        setPersistentUI
    } = useUI();

    // Event Listeners
    useEffect(() => {
        function handleKeyDown(e) {
            // Disable shortcuts when typing inside input/textarea bars
            const isInputFocused =
                e.target.tagName === "INPUT" ||
                e.target.tagName === "TEXTAREA" ||
                e.target.isContentEditable;

            if (isInputFocused) {
                return;
            }

            // Enable Game Shortcuts only when all overlays are disabled
            if (!isAnyOverlayOpen(["history"])) {
                // Pause / Unpause & Start
                if (e.code === "Space" || e.key === " ") {
                    e.preventDefault();
                    if (game.status === turnStatus.SETUP) {
                        handleStart();
                    } else {
                        setGame((prev) => {
                            return {
                                ...prev,
                                paused: !prev?.paused,
                            };
                        });
                    }
                }

                // Toggle Who Starts
                if (e.code === "KeyP" || e.key === "p" || e.key === "P") {
                    e.preventDefault();
                    if (game.status === turnStatus.SETUP) {
                        handleWhoStartsToggle(1);
                    }
                }

                // Speed Controls
                if (game.status !== turnStatus.SETUP) {
                    if (e.code === "KeyF" || e.key === "f" || e.key === "F") {
                        handleSpeed(1);
                    } else if (
                        e.key === "1" ||
                        e.code === "Digit1" ||
                        e.code === "Numpad1"
                    ) {
                        e.preventDefault();
                        handleSpeedAbs(speedKeys.ONE);
                    } else if (
                        e.key === "2" ||
                        e.code === "Digit2" ||
                        e.code === "Numpad2"
                    ) {
                        e.preventDefault();
                        handleSpeedAbs(speedKeys.ONE_AND_HALF);
                    } else if (
                        e.key === "3" ||
                        e.code === "Digit3" ||
                        e.code === "Numpad3"
                    ) {
                        e.preventDefault();
                        handleSpeedAbs(speedKeys.TWO);
                    } else if (
                        e.key === "4" ||
                        e.code === "Digit4" ||
                        e.code === "Numpad4"
                    ) {
                        e.preventDefault();
                        handleSpeedAbs(speedKeys.FOUR);
                    } else if (
                        e.key === "5" ||
                        e.code === "Digit5" ||
                        e.code === "Numpad5"
                    ) {
                        e.preventDefault();
                        handleSpeedAbs(speedKeys.INF);
                    }
                }

                // Undo / Redo
                if (game.status !== turnStatus.SETUP) {
                    if (e.code === "KeyZ" || e.key === "z" || e.key === "Z") {
                        handleUndo();
                    } else if (
                        e.code === "KeyX" ||
                        e.key === "x" ||
                        e.key === "X"
                    ) {
                        handleRedo();
                    }
                }

                // Reset / Retry
                if (
                    (e.code === "KeyR" || e.key === "r" || e.key === "R") &&
                    game.status !== turnStatus.SETUP
                ) {
                    if (e.shiftKey) {
                        e.preventDefault();
                        handleRetry();
                    } else if (e.altKey) {
                        e.preventDefault();
                        handleResetGame();
                    }
                }

                // Simulate up to the Shift target
                if (e.key === "Shift") {
                    if (e.repeat) {
                        return;
                    }

                    e.preventDefault();
                    setGame((prev) => {
                        return {
                            ...prev,
                            simSpecs: {
                                ...prev.simSpecs,
                                shift: true,
                            },
                        };
                    });
                }

                // Move the Shift target
                if (
                    e.shiftKey &&
                    (e.key === "ArrowLeft" || e.key === "ArrowRight")
                ) {
                    e.preventDefault();
                    handleTimelineStep(e.key === "ArrowLeft" ? -1 : 1);
                }
            }

            // History
            if (
                game.status !== turnStatus.SETUP &&
                !isAnyOverlayOpen(["history"])
            ) {
                if (e.code === "KeyH" || e.key === "h" || e.key === "H") {
                    setPersistentUI((prev) => ({
                        ...prev,
                        history: !prev.history,
                    }));
                }
            }

            // Glossary
            if (
                (e.code === "KeyG" || e.key === "g" || e.key === "G") &&
                !isAnyOverlayOpen(["history", "glossary"])
            ) {
                setGlossarySpecs(INITIAL_GLOSSARY_SPECS);
                setUIElements((prev) => ({
                    ...prev,
                    glossary: !prev.glossary,
                }));
            }

            // Settings
            if (
                (e.code === "KeyQ" || e.key === "q" || e.key === "Q") &&
                !isAnyOverlayOpen(["history", "settingsPanel"])
            ) {
                setUIElements((prev) => ({
                    ...prev,
                    settingsPanel: !prev.settingsPanel,
                }));
            }

            // Code
            if (
                (e.code === "KeyC" || e.key === "c" || e.key === "C") &&
                !isAnyOverlayOpen(["history", "insertCode"]) &&
                game.status === turnStatus.SETUP
            ) {
                setUIElements((prev) => ({
                    ...prev,
                    insertCode: !prev.insertCode,
                }));
            }
        }

        function handleKeyUp(e) {
            if (e.key === "Shift") {
                e.preventDefault();
                setGame((prev) => {
                    return {
                        ...prev,
                        simSpecs: {
                            ...prev.simSpecs,
                            shift: false,
                            // The next round's line hides, so a hover on it ends
                            hoverCell:
                                prev.simSpecs?.hoverCell?.round ===
                                getCell(prev).round
                                    ? prev.simSpecs.hoverCell
                                    : null,
                        },
                    };
                });
            }
        }

        function handleBlur() {
            setGame((prev) => ({
                ...prev,
                paused: game.status !== turnStatus.SETUP ? true : prev.paused,
                simSpecs: {
                    ...prev.simSpecs,
                    shift: false,
                    hoverCell: null,
                },
            }));
        }

        // Add listeners
        window.addEventListener("keydown", handleKeyDown);
        window.addEventListener("keyup", handleKeyUp);
        window.addEventListener("blur", handleBlur);

        return () => {
            window.removeEventListener("keydown", handleKeyDown);
            window.removeEventListener("keyup", handleKeyUp);
            window.removeEventListener("blur", handleBlur);
        };
    }, [
        game.status,
        game.speed,
        setGame,
        setUIElements,
        isAnyOverlayOpen,
        handleTimelineStep,
    ]);

    // Early Return
    if (UIElements.continueModal) {
        return <ContinueModal />;
    }

    if (UIElements.newcomerModal) {
        return <NewcomerModal />;
    }

    if (UIElements.completionModal) {
        return <CompletionModal />;
    }

    return (
        <div className="app-container">
            {tooltipStack?.length > 0 && (
                <Backdrop onClick={handleClearTooltip} />
            )}

            {UIElements?.resetModal && (
                <Modal
                    mainText={"Do you wish to reset your progress?"}
                    subText={"*This action is irreversible."}
                    isConfirmOnly={false}
                    rejectAction={() => {
                        setUIElements((prev) => ({
                            ...prev,
                            resetModal: false,
                        }));
                    }}
                    confirmAction={() => {
                        handleResetProgression();

                        setUIElements((prev) => ({
                            ...prev,
                            resetModal: false,
                        }));
                    }}
                    confirmText="Continue"
                    rejectText={"Cancel"}
                />
            )}

            {UIElements?.hardResetModal && (
                <Modal
                    mainText={"Are you sure you wish to proceed?"}
                    subText={
                        "*This action will delete all game data. This action is irreversible."
                    }
                    isConfirmOnly={false}
                    rejectAction={() => {
                        setUIElements((prev) => ({
                            ...prev,
                            hardResetModal: false,
                        }));
                    }}
                    confirmAction={() => {
                        handleHardResetGame();

                        setUIElements((prev) => ({
                            ...prev,
                            hardResetModal: false,
                        }));
                    }}
                    confirmText="Continue"
                    rejectText={"Cancel"}
                />
            )}

            <Glossary />
            <InsertCode />
            <SettingsPanel />
            <TooltipDisplay />

            <Header />
            <div className="app-main-layout">
                <div className="game-panels-container">
                    <GamePanel />
                    <ActionPanel />
                    <Footer />
                </div>
                <History />
            </div>
        </div>
    );
}

export default App;
