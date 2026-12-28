/* eslint-disable react-hooks/exhaustive-deps */
import Header from "./components/Header.jsx";
import GamePanel from "./components/GamePanel.jsx";
import ActionPanel from "./components/ActionPanel.jsx";
import HoverName from "./components/HoverName.jsx";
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
import {
    CELESTIAL_KEYS,
    FREE_ACTIONS,
    INITIAL_GLOSSARY_SPECS,
    MAX_IMPORT_SIZE,
    NUMBER_ROW,
    coloredStars,
    presetAi,
    ATTRIBUTE_NAMES,
} from "./utils/constants.js";
import { interfaceText } from "./utils/language.js";
import {
    actionKeys,
    effectKeys,
    entityKeys,
    numberModeKeys,
    sdmKeys,
    setupOptionKeys,
    turnStatus,
} from "./utils/enums.js";
import {
    canUseAction,
    canUseCombatInteractions,
    canUseNumberTarget,
    extractEntity,
    getCurrActivePlayer,
    getNumberMode,
    getNumberModes,
    getNumberTargets,
    getOtherEntity,
    getSetupCursor,
    getSetupOptions,
    getSetupValues,
    getUndefeatedOpponents,
    isDeathmatchOn,
    isTurnTimerOn,
    isMatchOver,
} from "./utils/entities.js";
import { releaseKeys } from "./utils/cells.js";
import { useEffect, useRef } from "react";
import { pickTextFile } from "./utils/general.js";
import NewcomerModal from "./components/NewcomerModal.jsx";
import InsertCode from "./components/InsertCode.jsx";
import Footer from "./components/Footer.jsx";
import CompletionModal from "./components/CompletionModal.jsx";
import SettingsPanel from "./components/SettingsPanel.jsx";
import ShortcutsPanel from "./components/ShortcutsPanel.jsx";
import TimerPanel from "./components/TimerPanel.jsx";
import DeathmatchPanel from "./components/DeathmatchPanel.jsx";
import MatchStatsModal from "./components/MatchStatsModal.jsx";

// Ctrl and Cmd do the same, so one can cover for the other
const isOtherCtrlHeld = (e) => (e.key === "Control" ? e.metaKey : e.ctrlKey);

// App Component
function App() {
    const gameContext = useGame();
    const {
        game,
        gameSettings,
        setGame,
        handleHardResetGame,
        handleSpeed,
        handleInfSpeed,
        handleAction,
        handleElementChange,
        handleStarChange,
        handleConstellation,
        handleEdict,
        handleBlasphemy,
        handleCelestialStars,
        handleKeySim,
        handleUndo,
        handleRedo,
        handleStart,
        handleRetry,
        handleResetGame,
        handleWhoStartsToggle,
        handleAiChange,
        handleDistributionModeChange,
        handleRandomizeStats,
        handleUpdateStatsPoints,
        handleTurnTimerToggle,
        handleDeathmatchToggle,
        handleResetProgression,
        handleTimelineStep,
        plan,
        handlePlanStart,
        handlePlanSelect,
        handleStepBrowse,
        handleContinue,
        handleProgressToggle,
        isStateView,
        timelineSwapped,
        canImportMatch,
        canPlayFromHere,
        restoresTimes,
        handleMatchExport,
        handlePlanExport,
        handlePlayback,
        stopPlayback,
        handlePlayFromHere,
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
        numberModes,
        handleNumberMode,
        selectedStars,
        handleStarSelect,
        setupCursor,
        setSetupCursor,
        heldKeys,
    } = useUI();
    const {
        shiftToggle,
        ctrlToggle,
        pauseOnBlur,
        numberShortcuts,
        actionShortcuts,
        ascendShortcut,
    } = persistentUI;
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

    // Held Alt or Ctrl simulates batches of celestial stars
    const batchOn = !!realGame?.simSpecs?.batch;
    const batchHeld = heldKeys.alt || heldKeys.ctrl;
    useEffect(() => {
        if (batchOn !== batchHeld) {
            setGame((prev) => ({
                ...prev,
                simSpecs: { ...prev.simSpecs, batch: batchHeld },
            }));
        }
    }, [batchOn, batchHeld]);

    // Unavailable number modes are replaced
    useEffect(() => {
        const entityKey = getCurrActivePlayer(realGame);
        if (!entityKey || !canUseCombatInteractions(realGame, entityKey)) {
            return;
        }

        const selected = numberModes[entityKey];
        const mode = getNumberMode(
            realGame,
            entityKey,
            selected,
            actionShortcuts,
        );
        if (mode && mode !== selected) {
            handleNumberMode(entityKey, mode);
        }
    }, [realGame, numberModes, actionShortcuts]);

    // Continue after a victory in Progression Mode
    function handleNextOpponent() {
        const { controller } = extractEntity(realGame, entityKeys.PLAYER_TWO);
        // The last opponent, or the win that leaves no opponents
        const isComplete =
            Object.keys(presetAi).at(-1) === controller ||
            (!!realGame.matchStart &&
                getUndefeatedOpponents(realGame).length === 0 &&
                getUndefeatedOpponents(realGame.matchStart).length > 0);

        setUIElements((prev) => ({
            ...prev,
            continueModal: false,
            ...(isComplete ? { completionModal: true } : {}),
        }));

        if (isComplete) {
            handleResetGame();
        } else {
            handleContinue(entityKeys.PLAYER_TWO);
        }
    }

    // The match can change while a file is picked
    const gameContextRef = useRef(gameContext);
    useEffect(() => {
        gameContextRef.current = gameContext;
    });

    function importFile(handlerName, onLoad) {
        const maxSize = gameSettings.largeImports ? Infinity : MAX_IMPORT_SIZE;
        pickTextFile((text) => {
            const error =
                text === null
                    ? interfaceText.errors.fileTooLarge
                    : gameContextRef.current[handlerName](text);
            if (error) {
                setUIElements((prev) => ({ ...prev, fileModal: error }));
            } else {
                onLoad?.();
            }
        }, maxSize);
    }

    function handleMatchImport() {
        importFile("handleMatchImport", () =>
            setPersistentUI((prev) => ({ ...prev, history: true })),
        );
    }

    function handlePlanImport() {
        importFile("handlePlanImport");
    }

    // Loaded setups and matches unlock Chronomancer
    const usesChronomancer = !!realGame.chronomancer?.enabled;
    useEffect(() => {
        if (usesChronomancer) {
            setPersistentUI((prev) => ({
                ...prev,
                chronomancerUnlocked: true,
            }));
        }
    }, [usesChronomancer]);

    // Focusing a select hides the setup cursor
    useEffect(() => {
        function handleFocusIn(e) {
            if (e.target.tagName === "SELECT") {
                setSetupCursor(null);
            }
        }

        window.addEventListener("focusin", handleFocusIn);
        return () => window.removeEventListener("focusin", handleFocusIn);
    }, []);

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

        function playAction(action, entityKey) {
            if (!canUseAction(game, entityKey, action)) {
                return;
            }

            handleAction(action, entityKey);
            setGame((prev) => ({
                ...prev,
                simSpecs: {
                    ...prev.simSpecs,
                    ...(FREE_ACTIONS.includes(action) ? {} : { action: null }),
                    blasphemy: null,
                    celestialStar: null,
                },
            }));
        }

        function handleStarsKey(e, index, target, entityKey) {
            const label = NUMBER_ROW[index].label;

            // Add or subtract the selected color
            if (label === "-" || label === "=") {
                const starKey = selectedStars[entityKey];
                const { stars } = extractEntity(game, entityKey);
                const isAdding = label === "=";
                const source = isAdding ? effectKeys.WHITE_STAR : starKey;

                if (
                    stars[source] > 0 &&
                    canUseCombatInteractions(game, entityKey, false)
                ) {
                    const amount = e.altKey ? 10 : 1;
                    handleStarChange(
                        entityKey,
                        starKey,
                        isAdding ? amount : -amount,
                    );
                }
                return;
            }

            if (e.repeat || !target) {
                return;
            }

            if (coloredStars.some(({ star }) => star === target)) {
                handleStarSelect(entityKey, target);
            } else {
                handleConstellation(entityKey, target);
            }
        }

        function handleCombatKey(e) {
            const entityKey = getCurrActivePlayer(game);
            if (
                !numberShortcuts ||
                !entityKey ||
                !canUseCombatInteractions(game, entityKey)
            ) {
                return;
            }

            const mode = getNumberMode(
                game,
                entityKey,
                numberModes[entityKey],
                actionShortcuts,
            );
            const index = NUMBER_ROW.findIndex(({ codes }) =>
                codes.includes(e.code),
            );
            const target = getNumberTargets(
                game,
                entityKey,
                mode,
                actionShortcuts,
            )[index];

            // Alt only makes star batches
            const isStarStep =
                mode === numberModeKeys.STARS &&
                ["-", "="].includes(NUMBER_ROW[index]?.label);
            const isCelestial = CELESTIAL_KEYS.includes(target);

            // Windows hides Shift from the numpad numbers
            const isNumpadShift =
                /^Numpad\d$/.test(e.code) &&
                !/^\d$/.test(e.key) &&
                e.getModifierState("NumLock");
            const isShiftHeld = e.shiftKey || isNumpadShift;
            const isSimulating =
                (shiftToggle && gameSettings.shiftSimulations
                    ? shiftOn
                    : isShiftHeld) && mode === numberModeKeys.ACTIONS;
            if (
                (e.altKey && !isStarStep && !isCelestial) ||
                (e.repeat && !isStarStep)
            ) {
                return;
            }

            // Cycle Modes
            if (e.key.toLowerCase() === "e") {
                const modes = getNumberModes(game, entityKey, actionShortcuts);
                if (modes.length > 0) {
                    const step = e.shiftKey ? modes.length - 1 : 1;
                    handleNumberMode(
                        entityKey,
                        modes[(modes.indexOf(mode) + step) % modes.length],
                    );
                }
                return;
            }

            // Ascend
            if (e.key.toLowerCase() === "a") {
                if (ascendShortcut) {
                    playAction(actionKeys.ASCEND, entityKey);
                }
                return;
            }

            if (index === -1 || !mode) {
                return;
            }

            e.preventDefault();

            if (mode === numberModeKeys.STARS) {
                handleStarsKey(e, index, target, entityKey);
                return;
            }

            if (target === undefined) {
                return;
            }

            if (isSimulating) {
                if (
                    gameSettings.shiftSimulations &&
                    canUseNumberTarget(game, entityKey, target)
                ) {
                    handleKeySim(entityKey, target);
                }
                return;
            }

            if (mode === numberModeKeys.ELEMENTS) {
                handleElementChange(entityKey, target);
            } else if (mode === numberModeKeys.EDICTS) {
                handleEdict(entityKey, target);
            } else if (isCelestial) {
                handleCelestialStars(entityKey, e.altKey ? 10 : 1, target);
            } else if (typeof target === "number") {
                handleBlasphemy(entityKey, getOtherEntity(entityKey), target);
            } else {
                playAction(target, entityKey);
            }
        }

        function changeSetupOption({ entityKey, option }, direction) {
            if (ATTRIBUTE_NAMES.includes(option)) {
                handleUpdateStatsPoints(entityKey, option, direction);
                return;
            }

            const isController = option === setupOptionKeys.CONTROLLER;
            const { controller, statDistributionMode } = extractEntity(
                game,
                entityKey,
            );
            const values = getSetupValues(game, entityKey, option);
            const index = values.indexOf(
                isController ? controller : statDistributionMode,
            );
            const value =
                values[(index + direction + values.length) % values.length];

            if (isController) {
                handleAiChange(value, entityKey);
            } else {
                handleDistributionModeChange(value, entityKey);
            }
        }

        function handleSetupKey(e) {
            const key = e.key.toLowerCase();
            const isArrow = key.startsWith("arrow");
            // A select focused by the mouse keeps its own arrows
            if (
                e.shiftKey ||
                e.altKey ||
                !(isArrow || key === "e" || key === "r") ||
                (isArrow && e.target.tagName === "SELECT")
            ) {
                return;
            }

            const cursor = getSetupCursor(game, setupCursor);
            if (key === "r" && !cursor) {
                return;
            }

            e.preventDefault();
            if (e.target.tagName === "SELECT") {
                e.target.blur();
            }

            // The first press only shows the cursor
            if (!cursor) {
                setSetupCursor({
                    entityKey: entityKeys.PLAYER_ONE,
                    option: null,
                });
                return;
            }

            const { entityKey, option } = cursor;
            const options = getSetupOptions(game, entityKey);

            if (key === "e") {
                if (!e.repeat) {
                    setSetupCursor({
                        entityKey: getOtherEntity(entityKey),
                        option,
                    });
                }
            } else if (key === "r") {
                if (
                    extractEntity(game, entityKey).statDistributionMode ===
                    sdmKeys.CUSTOM
                ) {
                    handleRandomizeStats(entityKey);
                }
            } else if (key === "arrowup" || key === "arrowdown") {
                const index =
                    options.indexOf(option) + (key === "arrowup" ? -1 : 1);
                if (options[index]) {
                    setSetupCursor({ entityKey, option: options[index] });
                }
            } else {
                changeSetupOption(cursor, key === "arrowleft" ? -1 : 1);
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
                if (!e.repeat && !isOtherCtrlHeld(e)) {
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

            // Leave the selected step, then the key simulation
            if (e.key === "Escape" && !isAnyOverlayOpen(["history"])) {
                if (getSetupCursor(game, setupCursor)) {
                    setSetupCursor(null);
                } else if (timelineSwapped) {
                    handlePlanSelect(null);
                } else if (realGame.simSpecs?.keySim) {
                    setGame((prev) => ({
                        ...prev,
                        simSpecs: { ...prev.simSpecs, keySim: null },
                    }));
                }
                return;
            }

            // Enable Game Shortcuts only when all overlays are disabled
            if (!isAnyOverlayOpen(["history"])) {
                // Start, Pause / Unpause & Continue
                if (e.code === "Space" || e.key === " ") {
                    e.preventDefault();
                    if (e.repeat) {
                        return;
                    }

                    if (realGame.status === turnStatus.SETUP) {
                        handleStart();
                    } else if (isMatchOver(realGame)) {
                        if (
                            realGame.progressMode &&
                            realGame.status === turnStatus.VICTORY
                        ) {
                            handleNextOpponent();
                        }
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

                // Setup Options
                if (game.status === turnStatus.SETUP) {
                    handleSetupKey(e);
                }

                // Speed Controls
                if (game.status !== turnStatus.SETUP) {
                    if (e.code === "KeyF" || e.key === "f" || e.key === "F") {
                        handleSpeed(e.shiftKey ? -1 : 1);
                    } else if (e.key.toLowerCase() === "v" && !e.repeat) {
                        handleInfSpeed();
                    }
                }

                // Number Modes & Ascend
                handleCombatKey(e);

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
                if (
                    e.key === "Shift" &&
                    gameSettings.shiftSimulations &&
                    !timelineSwapped
                ) {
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

                // Browse the Planner or History steps
                if (
                    (e.key === "ArrowUp" || e.key === "ArrowDown") &&
                    !e.shiftKey &&
                    !e.altKey &&
                    e.target.tagName !== "SELECT" &&
                    realGame.status !== turnStatus.SETUP &&
                    ((gameSettings.planner && persistentUI.planner) ||
                        persistentUI.history)
                ) {
                    e.preventDefault();
                    handleStepBrowse(e.key === "ArrowUp" ? -1 : 1, {
                        plannerOpen:
                            gameSettings.planner && persistentUI.planner,
                        historyOpen: persistentUI.history,
                    });
                }

                // First or last step of the Planner or History
                if (
                    (e.key === "Home" || e.key === "End") &&
                    e.target.tagName !== "SELECT" &&
                    realGame.status !== turnStatus.SETUP &&
                    ((gameSettings.planner && persistentUI.planner) ||
                        persistentUI.history)
                ) {
                    e.preventDefault();
                    handleStepBrowse(e.key === "Home" ? -Infinity : Infinity, {
                        plannerOpen:
                            gameSettings.planner && persistentUI.planner,
                        historyOpen: persistentUI.history,
                    });
                }

                // Playback and Play from here
                if (
                    !e.repeat &&
                    !e.shiftKey &&
                    !e.altKey &&
                    realGame.status !== turnStatus.SETUP &&
                    persistentUI.history
                ) {
                    if (e.key.toLowerCase() === "l") {
                        handlePlayback();
                    } else if (e.key.toLowerCase() === "b" && canPlayFromHere) {
                        stopPlayback();
                        setUIElements((prev) => ({
                            ...prev,
                            playFromHereModal: true,
                        }));
                    }
                }

                // Import and export matches, or plans with Shift
                if (
                    ["i", "o"].includes(e.key.toLowerCase()) &&
                    !e.repeat &&
                    !e.altKey
                ) {
                    const isImport = e.key.toLowerCase() === "i";
                    const isPlannerOpen =
                        realGame.status !== turnStatus.SETUP &&
                        gameSettings.planner &&
                        persistentUI.planner;

                    if (!e.shiftKey) {
                        if (!isImport) {
                            handleMatchExport();
                        } else if (canImportMatch) {
                            handleMatchImport();
                        }
                    } else if (isPlannerOpen) {
                        if (!isImport) {
                            handlePlanExport();
                        } else if (!realGame.progressMode) {
                            handlePlanImport();
                        }
                    }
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
                gameSettings.planner &&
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

            // Progression Mode
            if (
                e.key.toLowerCase() === "m" &&
                !e.repeat &&
                game.status === turnStatus.SETUP &&
                !isAnyOverlayOpen(["history"])
            ) {
                handleProgressToggle();
            }

            // Match Statistics
            if (
                e.key.toLowerCase() === "s" &&
                !e.repeat &&
                isMatchOver(realGame) &&
                !isAnyOverlayOpen(["history", "matchStats"])
            ) {
                setUIElements((prev) => ({
                    ...prev,
                    matchStats: !prev.matchStats,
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

            if (isCtrl ? ctrlToggle || isOtherCtrlHeld(e) : shiftToggle) {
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
                    celestialStar: null,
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
        game,
        numberModes,
        selectedStars,
        numberShortcuts,
        actionShortcuts,
        ascendShortcut,
        persistentUI,
        gameContext,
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
        setupCursor,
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
            {UIElements?.resetModal && (
                <Modal
                    mainText={interfaceText.dialogs.resetProgress}
                    subText={interfaceText.dialogs.irreversible}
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
                    confirmText={interfaceText.common.continue}
                    rejectText={interfaceText.common.cancel}
                />
            )}

            {UIElements?.hardResetModal && (
                <Modal
                    mainText={interfaceText.dialogs.hardReset}
                    subText={interfaceText.dialogs.hardResetNote}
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
                            settingsPanel: false,
                        }));
                    }}
                    confirmText={interfaceText.common.continue}
                    rejectText={interfaceText.common.cancel}
                />
            )}

            {UIElements?.fileModal && (
                <Modal
                    mainText={interfaceText.dialogs.importFailed}
                    subText={UIElements.fileModal}
                    confirmAction={() => {
                        setUIElements((prev) => ({ ...prev, fileModal: null }));
                    }}
                />
            )}

            {UIElements?.playFromHereModal && (
                <Modal
                    mainText={interfaceText.dialogs.playFromHere}
                    subText={
                        !isTurnTimerOn(realGame)
                            ? interfaceText.dialogs.playFromHereNote
                            : restoresTimes
                              ? interfaceText.dialogs.playFromHereTimersReturn
                              : interfaceText.dialogs.playFromHereTimersFull
                    }
                    isConfirmOnly={false}
                    rejectAction={() => {
                        setUIElements((prev) => ({
                            ...prev,
                            playFromHereModal: false,
                        }));
                    }}
                    confirmAction={() => {
                        handlePlayFromHere();

                        setUIElements((prev) => ({
                            ...prev,
                            playFromHereModal: false,
                        }));
                    }}
                    confirmText={interfaceText.common.continue}
                    rejectText={interfaceText.common.cancel}
                    hasKeys
                />
            )}

            <Glossary />
            <InsertCode />
            <SettingsPanel />
            <ShortcutsPanel />
            <TimerPanel />
            <DeathmatchPanel />
            <MatchStatsModal />
            {tooltipStack?.length > 0 && (
                <Backdrop onClick={handleClearTooltip} />
            )}
            <TooltipDisplay />
            <HoverName />

            <Header handleMatchImport={handleMatchImport} />
            <div className="app-main-layout">
                <PlannerPanel handlePlanImport={handlePlanImport} />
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
                                          game: gameContext.panelGame,
                                          actionWarnings:
                                              gameContext.panelActionWarnings,
                                      }
                                    : gameContext
                            }
                        >
                            <ActionPanel
                                handleNextOpponent={handleNextOpponent}
                                handleMatchImport={handleMatchImport}
                            />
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
