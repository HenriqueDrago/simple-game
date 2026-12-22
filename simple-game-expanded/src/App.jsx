/* eslint-disable react-hooks/exhaustive-deps */
import Header from "./components/Header.jsx";
import GamePanel from "./components/GamePanel.jsx";
import ActionPanel from "./components/ActionPanel.jsx";
import TooltipDisplay from "./components/TooltipDisplay.jsx";
import Glossary from "./components/Glossary.jsx";
import Modal from "./components/Modal.jsx";
import ContinueModal from "./components/ContinueModal.jsx";
import History from "./components/History.jsx";
import PlannerPanel from "./components/PlannerPanel.jsx";
import Backdrop from "./components/Backdrop.jsx";

import "./App.css";

import { GameContext, useGame } from "./contexts/GameContext.js";
import { useUI } from "./contexts/UIContext.js";
import { INITIAL_GLOSSARY_SPECS } from "./utils/constants.js";
import { speedKeys, turnStatus } from "./utils/enums.js";
import { isDeathmatchOn } from "./utils/entities.js";
import { releaseKeys } from "./utils/cells.js";
import { useEffect } from "react";
import NewcomerModal from "./components/NewcomerModal.jsx";
import InsertCode from "./components/InsertCode.jsx";
import Footer from "./components/Footer.jsx";
import CompletionModal from "./components/CompletionModal.jsx";
import SettingsPanel from "./components/SettingsPanel.jsx";
import ShortcutsPanel from "./components/ShortcutsPanel.jsx";
import TimerPanel from "./components/TimerPanel.jsx";
import DeathmatchPanel from "./components/DeathmatchPanel.jsx";
import MatchStatsModal from "./components/MatchStatsModal.jsx";

// App Component
function App() {
    const gameContext = useGame();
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
        handleTurnTimerToggle,
        handleDeathmatchToggle,
        handleResetProgression,
        handleTimelineStep,
        plan,
        handlePlanStart,
        isStateView,
        timelineSwapped,
    } = gameContext;
    const {
        UIElements,
        setUIElements,
        tooltipStack,
        handleClearTooltip,
        setGlossarySpecs,
        isAnyOverlayOpen,
        persistentUI,
        setPersistentUI,
    } = useUI();
    const { shiftToggle, ctrlToggle, pauseOnBlur } = persistentUI;
    const realGame = gameContext.realGame;
    const shiftOn = !!realGame?.simSpecs?.shift;
    const ctrlOn = !!realGame?.simSpecs?.ctrl;
    const turnStamp = `${realGame?.roundCount}|${realGame?.roundIndex}`;

    // Toggled Shift and Ctrl end with the turn
    useEffect(() => {
        if (
            (shiftToggle && shiftOn) ||
            (ctrlToggle && realGame?.simSpecs?.ctrl)
        ) {
            setGame((prev) =>
                releaseKeys(prev, {
                    ...(shiftToggle ? { shift: false } : {}),
                    ...(ctrlToggle ? { ctrl: false } : {}),
                }),
            );
        }
    }, [turnStamp]);

    // Event Listeners
    useEffect(() => {
        // Release held keys whose keyup was missed (context menu, other window)
        function syncHeldKeys(e) {
            const released = {
                ...(!shiftToggle && shiftOn && !e.shiftKey
                    ? { shift: false }
                    : {}),
                ...(!ctrlToggle && ctrlOn && !e.ctrlKey && !e.metaKey
                    ? { ctrl: false }
                    : {}),
            };
            if (Object.keys(released).length > 0) {
                setGame((prev) => releaseKeys(prev, released));
            }
        }

        function handleKeyDown(e) {
            syncHeldKeys(e);

            // Disable shortcuts when typing inside input/textarea bars
            const isInputFocused =
                e.target.tagName === "INPUT" ||
                e.target.tagName === "TEXTAREA" ||
                e.target.isContentEditable;

            if (isInputFocused) {
                return;
            }

            if (e.key === "Control" || e.key === "Meta") {
                if (!e.repeat) {
                    setGame((prev) =>
                        ctrlToggle && prev.simSpecs?.ctrl
                            ? releaseKeys(prev, { ctrl: false })
                            : {
                                  ...prev,
                                  simSpecs: { ...prev.simSpecs, ctrl: true },
                              },
                    );
                }
                return;
            }

            if ((e.ctrlKey || e.metaKey) && e.key !== "Shift") {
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
                if (e.code === "KeyW" || e.key === "w" || e.key === "W") {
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
                if (e.key === "Shift" && !timelineSwapped) {
                    if (e.repeat) {
                        return;
                    }

                    e.preventDefault();
                    setGame((prev) =>
                        shiftToggle && prev.simSpecs?.shift
                            ? releaseKeys(prev, { shift: false })
                            : {
                                  ...prev,
                                  simSpecs: { ...prev.simSpecs, shift: true },
                              },
                    );
                }

                // Move the Shift target
                if (
                    (e.shiftKey || (shiftToggle && shiftOn)) &&
                    (e.key === "ArrowLeft" || e.key === "ArrowRight")
                ) {
                    e.preventDefault();
                    handleTimelineStep(e.key === "ArrowLeft" ? -1 : 1);
                }
            }

            if (
                game.status !== turnStatus.SETUP &&
                !isAnyOverlayOpen(["history"]) &&
                (e.code === "KeyP" || e.key === "p" || e.key === "P")
            ) {
                if (!plan) {
                    handlePlanStart();
                }
                setPersistentUI((prev) => ({
                    ...prev,
                    planner: !prev.planner,
                }));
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

            // Turn timer: T toggles it, Shift + T opens or closes its panel
            if (
                (e.code === "KeyT" || e.key === "t" || e.key === "T") &&
                game.status === turnStatus.SETUP &&
                !isAnyOverlayOpen(["history", "timerPanel"])
            ) {
                if (!e.shiftKey) {
                    handleTurnTimerToggle();
                } else if (!game.progressMode) {
                    setUIElements((prev) => ({
                        ...prev,
                        timerPanel: !prev.timerPanel,
                    }));
                }
            }

            // Deathmatch: D toggles it, Shift + D or D in a match its panel
            if (
                (e.code === "KeyD" || e.key === "d" || e.key === "D") &&
                !isAnyOverlayOpen(["history", "deathmatchPanel"])
            ) {
                if (!e.shiftKey && game.status === turnStatus.SETUP) {
                    handleDeathmatchToggle();
                } else if (
                    game.status === turnStatus.SETUP
                        ? !game.progressMode
                        : isDeathmatchOn(game)
                ) {
                    setUIElements((prev) => ({
                        ...prev,
                        deathmatchPanel: !prev.deathmatchPanel,
                    }));
                }
            }

            // Shortcuts
            if (
                (e.code === "KeyK" || e.key === "k" || e.key === "K") &&
                !isAnyOverlayOpen(["history", "shortcutsPanel"])
            ) {
                setUIElements((prev) => ({
                    ...prev,
                    shortcutsPanel: !prev.shortcutsPanel,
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
            const isCtrl = e.key === "Control" || e.key === "Meta";
            if (e.key !== "Shift" && !isCtrl) {
                return;
            }

            if (isCtrl ? ctrlToggle : shiftToggle) {
                return;
            }

            e.preventDefault();
            setGame((prev) =>
                releaseKeys(prev, isCtrl ? { ctrl: false } : { shift: false }),
            );
        }

        function handleBlur() {
            setGame((prev) => ({
                ...prev,
                paused:
                    pauseOnBlur && game.status !== turnStatus.SETUP
                        ? true
                        : prev.paused,
                simSpecs: {
                    ...prev.simSpecs,
                    ...(shiftToggle ? {} : { shift: false }),
                    ...(ctrlToggle ? {} : { ctrl: false }),
                    hoverCell: null,
                    action: null,
                    blasphemy: null,
                },
            }));
        }

        // Add listeners
        window.addEventListener("keydown", handleKeyDown);
        window.addEventListener("keyup", handleKeyUp);
        window.addEventListener("blur", handleBlur);
        window.addEventListener("mousemove", syncHeldKeys);
        window.addEventListener("mousedown", syncHeldKeys);

        return () => {
            window.removeEventListener("keydown", handleKeyDown);
            window.removeEventListener("keyup", handleKeyUp);
            window.removeEventListener("blur", handleBlur);
            window.removeEventListener("mousemove", syncHeldKeys);
            window.removeEventListener("mousedown", syncHeldKeys);
        };
    }, [
        game.status,
        game.speed,
        game.progressMode,
        setGame,
        setUIElements,
        isAnyOverlayOpen,
        handleTimelineStep,
        plan,
        timelineSwapped,
        shiftToggle,
        ctrlToggle,
        pauseOnBlur,
        shiftOn,
        ctrlOn,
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
            <ShortcutsPanel />
            <TimerPanel />
            <DeathmatchPanel />
            <MatchStatsModal />
            <TooltipDisplay />

            <Header />
            <div className="app-main-layout">
                <PlannerPanel />
                <div
                    className={`game-panels-container${isStateView ? " is-state-view" : ""}${timelineSwapped ? " is-timeline-swapped" : ""}`}
                >
                    <GamePanel />
                    <div className="action-panel-slot" inert={isStateView}>
                        <GameContext.Provider
                            value={
                                isStateView
                                    ? {
                                          ...gameContext,
                                          game: {
                                              ...gameContext.realGame,
                                              simGame: null,
                                          },
                                          actionWarnings:
                                              gameContext.realActionWarnings,
                                      }
                                    : gameContext
                            }
                        >
                            <ActionPanel />
                        </GameContext.Provider>
                    </div>
                    <Footer />
                </div>
                <History />
            </div>
        </div>
    );
}

export default App;
