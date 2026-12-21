/* eslint-disable react-hooks/exhaustive-deps */
import { useEffect, useState, useMemo, useRef } from "react";
import {
    canUseCombatInteractions,
    createBaseEntity,
    createInitialGameState,
    distributePoints,
    extractEntity,
    getCurrActivePlayer,
    getActions,
    getOtherEntity,
    processDeathCheck,
    replaceEntity,
    resetPlayerEntity,
} from "../utils/entities";
import {
    actionKeys,
    aiKeys,
    effectKeys,
    entityKeys,
    playerTurnPhases,
    progKeys,
    sdmKeys,
    simSourceKeys,
    speedKeys,
    turnStatus,
    whoStartsKeys,
} from "../utils/enums";
import {
    CHECKPOINT_STATES,
    gameSpeeds,
    INITIAL_GAME_SETTINGS,
    MAX_UNDO_DEPTH,
    playerMap,
    presetAi,
} from "../utils/constants";
import {
    getActionInfo,
    simulatePreview,
    startGame,
    stepTurn,
    DEFAULT_TARGET,
    getDefaultTarget,
    projectTimeline,
} from "../utils/turnManagement";
import {
    applyCommand,
    changeStars,
    enactCelestial,
    expungeAt,
    getCommandDelay,
    takeAction,
    toggleConstellation,
    toggleEdict,
    toggleElement,
} from "../utils/interactions";
import {
    getCell,
    getCellPosition,
    getTimelineCells,
    isSameCell,
    resolveTarget,
} from "../utils/cells";
import { GameContext } from "./GameContext";
import { useHistoryPreview } from "./useHistoryPreview";
import { usePlanner } from "./usePlanner";
import { isSaveCompatible } from "../utils/general";

// Auxiliary Functions
function resetGameState(prev) {
    const playerOne = resetPlayerEntity(prev, entityKeys.PLAYER_ONE);
    const playerTwo = resetPlayerEntity(prev, entityKeys.PLAYER_TWO);

    return {
        ...prev,
        status: turnStatus.SETUP,
        nextStatus: null,
        lastPlayerTurn: null,
        roundCount: 0,
        starQueue: null,
        playerQueue: null,
        roundQueue: null,
        roundIndex: 0,
        history: [],
        phaseLog: [],
        inputLog: [],
        matchStart: null,
        simGame: null,
        paused: false,
        undoPile: [],
        redoPile: [],
        aiQueue: [],
        ivn: createInitialGameState().ivn,
        simSpecs: null,

        entities: {
            [entityKeys.PLAYER_ONE]: playerOne,
            [entityKeys.PLAYER_TWO]: playerTwo,
        },
        btt: {
            ...createInitialGameState().btt,
        },
    };
}

function loadProgress() {
    try {
        const savedProgress = localStorage.getItem("gameProgression");
        if (savedProgress) {
            return {
                ...createInitialGameState().progressStatus,
                ...JSON.parse(savedProgress),
            };
        }
    } catch (error) {
        console.error("Failed to load progression:", error);
    }
    return createInitialGameState().progressStatus;
}

function loadGameSettings() {
    try {
        const savedSettings = localStorage.getItem("gameSettings");
        if (savedSettings) {
            return {
                ...INITIAL_GAME_SETTINGS,
                ...JSON.parse(savedSettings),
            };
        }
    } catch (error) {
        console.error("Failed to load game settings:", error);
    }
    return { ...INITIAL_GAME_SETTINGS };
}

function setupProgression(prev) {
    const p2Controller = extractEntity(prev, entityKeys.PLAYER_TWO).controller;
    const isControllerUnlocked =
        prev?.progressStatus?.[p2Controller] &&
        prev?.progressStatus?.[p2Controller] !== progKeys.LOCKED;
    return {
        ...prev,
        progressMode: true,
        whoStarts: whoStartsKeys.PLAYER_TWO,
        entities: {
            ...prev.entities,
            [entityKeys.PLAYER_ONE]: {
                ...prev.entities[entityKeys.PLAYER_ONE],
                controller: aiKeys.HUMAN,
                statDistributionMode:
                    prev.entities[entityKeys.PLAYER_ONE]
                        .statDistributionMode === sdmKeys.BEST
                        ? sdmKeys.CUSTOM
                        : prev.entities[entityKeys.PLAYER_ONE]
                              .statDistributionMode,
            },
            [entityKeys.PLAYER_TWO]: {
                ...distributePoints(
                    createBaseEntity(),
                    sdmKeys.BEST,
                    presetAi[aiKeys.WARLOCK].best,
                ),
                controller: isControllerUnlocked
                    ? p2Controller
                    : aiKeys.WARLOCK,
                statDistributionMode: sdmKeys.BEST,
            },
        },
    };
}

function changeAI(prev, controllerKey, entityKey) {
    const currentMode = prev.entities[entityKey].statDistributionMode;

    let updatedEntity = {
        ...prev.entities[entityKey],
        controller: controllerKey,
    };

    if (currentMode === sdmKeys.BEST) {
        if (controllerKey === aiKeys.HUMAN) {
            updatedEntity = {
                ...updatedEntity,
                ...distributePoints(
                    updatedEntity,
                    sdmKeys.CUSTOM,
                    presetAi[controllerKey].best,
                ),
                statDistributionMode: sdmKeys.CUSTOM,
            };
        } else {
            updatedEntity = {
                ...updatedEntity,
                ...distributePoints(
                    updatedEntity,
                    currentMode,
                    presetAi[controllerKey].best,
                ),
            };
        }
    }

    return {
        ...prev,
        entities: {
            ...prev.entities,
            [entityKey]: updatedEntity,
        },
    };
}

function addToUndoPile(prev, post) {
    return {
        ...post,
        undoPile: [
            ...(post?.undoPile ?? []),
            {
                ...prev,
                undoPile: [],
                redoPile: [],
                simGame: null,
            },
        ].slice(-MAX_UNDO_DEPTH), // Max actions saved
        redoPile: [],
    };
}

function resetUndoRedoPile(post) {
    return {
        ...post,
        undoPile: [],
        redoPile: [],
    };
}

export default function GameProvider({ children }) {
    const [gameSettings, setGameSettings] = useState(loadGameSettings);

    // Declare Game State
    const [game, setGame] = useState(() => {
        const playerProgress = loadProgress();

        // try getting saved data
        try {
            const savedData = localStorage.getItem("gameCheckpoint");
            if (savedData) {
                const parsed = JSON.parse(savedData);
                let savedGame = {
                    ...createInitialGameState(),
                    ...parsed,
                    progressStatus: playerProgress,
                };

                const toBeResetStatus = [
                    turnStatus.SETUP,
                    turnStatus.VICTORY,
                    turnStatus.DRAW,
                    turnStatus.DEFEAT,
                ];

                // Reset game if it's on setup or finished
                if (
                    toBeResetStatus.includes(savedGame.status) ||
                    !isSaveCompatible(parsed?.ivn, createInitialGameState().ivn)
                ) {
                    savedGame = resetGameState(savedGame);
                } else {
                    savedGame = {
                        ...savedGame,
                        ivn: createInitialGameState().ivn,
                        paused: true,
                    };
                }

                console.log("Saved Data Found!");
                return savedGame;
            }
        } catch (error) {
            console.error("Failed to load saved game data:", error);
        }

        // Fallback if load fails
        return {
            ...createInitialGameState(),
            progressStatus: playerProgress,
        };
    });

    // === Web Workers ===
    // Maintain a ref for the Web Worker instance
    const aiWorkerRef = useRef(null);
    const aiBusyRef = useRef(false);
    const aiRequestRef = useRef(0);

    // Initialize worker on mount and cleanup on unmount
    useEffect(() => {
        aiWorkerRef.current = new Worker(
            new URL("../workers/ai.worker.js", import.meta.url),
            { type: "module" },
        );

        return () => {
            if (aiWorkerRef.current) {
                aiWorkerRef.current.terminate();
            }
        };
    }, []);

    // === Handles ===
    function handleAction(action, agentKey) {
        setGame((prev) => {
            let post = { ...takeAction(prev, agentKey, action), simGame: null };

            // Add gamestate to the pile
            post = canUseCombatInteractions(post, agentKey)
                ? addToUndoPile(prev, post)
                : resetUndoRedoPile(post);

            return {
                ...post,
                paused: false,
            };
        });
    }

    function handleResetProgression() {
        setGame((prev) => {
            let post = {
                ...prev,
                progressStatus: {
                    ...createInitialGameState().progressStatus,
                },
            };

            let p2 = extractEntity(post, entityKeys.PLAYER_TWO);
            p2 = {
                ...p2,
                controller: prev.progressMode ? aiKeys.WARLOCK : p2.controller,
            };

            p2 = distributePoints(
                p2,
                prev.progressMode ? sdmKeys.BEST : p2.statDistributionMode,
                presetAi[prev.progressMode ? aiKeys.WARLOCK : p2.controller]
                    .best,
            );

            post = replaceEntity(post, p2, entityKeys.PLAYER_TWO);

            return post;
        });
    }

    function handleUndo() {
        setGame((prev) => {
            if (!prev?.undoPile || prev.undoPile.length <= 0) {
                return prev;
            }

            const newGame = prev.undoPile[prev.undoPile.length - 1];

            return {
                ...newGame,
                undoPile: prev.undoPile.slice(0, -1),
                redoPile: [
                    ...prev.redoPile,
                    { ...prev, undoPile: [], redoPile: [], simGame: null },
                ],
                simSpecs: prev?.simSpecs
                    ? {
                          ...prev.simSpecs,
                          action: null,
                          blasphemy: null,
                      }
                    : null,
                speed: prev.speed,
                paused: prev.paused,
            };
        });
    }

    function handleRedo() {
        setGame((prev) => {
            if (!prev?.redoPile || prev.redoPile.length <= 0) {
                return prev;
            }

            const newGame = prev.redoPile[prev.redoPile.length - 1];

            return {
                ...newGame,
                redoPile: prev.redoPile.slice(0, -1),
                undoPile: [
                    ...prev.undoPile,
                    { ...prev, undoPile: [], redoPile: [], simGame: null },
                ],
                simSpecs: prev?.simSpecs
                    ? {
                          ...prev.simSpecs,
                          action: null,
                          blasphemy: null,
                      }
                    : null,
                speed: prev.speed,
                paused: prev.paused,
            };
        });
    }

    function handleDistributionModeChange(newMode, entityKey) {
        setGame((prev) => ({
            ...prev,
            entities: {
                ...prev.entities,
                [entityKey]: {
                    ...distributePoints(
                        { ...prev.entities[entityKey] },
                        newMode,
                        presetAi[prev.entities[entityKey].controller].best,
                    ),
                    controller: prev.entities[entityKey].controller,
                    statDistributionMode: newMode,
                },
            },
        }));
    }

    const handleAiChange = (controllerKey, entityKey) => {
        setGame((prev) => {
            return changeAI(prev, controllerKey, entityKey);
        });
    };

    function handleResetGame() {
        setGame((prev) => {
            return resetGameState(prev);
        });
    }

    function handleHardResetGame() {
        localStorage.removeItem("gameProgression");
        localStorage.removeItem("gameCheckpoint");
        localStorage.removeItem("gameSettings");
        setGame(createInitialGameState());
        setGameSettings({ ...INITIAL_GAME_SETTINGS });
    }

    function handleStart() {
        setGame((prev) => {
            return startGame(prev);
        });
    }

    function handleRetry() {
        setGame((prev) => {
            const post = resetGameState(prev);

            return startGame(post);
        });
    }

    function handleContinue(entityKey) {
        setGame((prev) => {
            const post = resetGameState(prev);

            const oldController = extractEntity(prev, entityKey).controller;

            const keys = Object.keys(presetAi);

            const index = keys.indexOf(oldController);
            const newIndex = Math.min(index + 1, keys.length - 1);

            return changeAI(post, keys[newIndex], entityKey);
        });
    }

    function handleWhoStartsChange(value) {
        setGame((prev) => ({
            ...prev,
            whoStarts: value,
        }));
    }

    function handleWhoStartsToggle(value) {
        setGame((prev) => {
            const currStarts = prev?.whoStarts;
            const values = Object.values(whoStartsKeys);
            const index = values.indexOf(currStarts);

            // Fallback
            if (index === -1) {
                return {
                    ...prev,
                    whoStarts: values[0],
                };
            }

            let nextIndex = (index + value) % values.length;

            if (nextIndex < 0) {
                nextIndex += values.length;
            }

            return {
                ...prev,
                whoStarts: values[nextIndex],
            };
        });
    }

    function handleStarChange(targetKey, starKey, value) {
        setGame((prev) => changeStars(prev, targetKey, starKey, value));
    }

    function handleProgressToggle() {
        setGame((prev) => {
            if (prev.status !== turnStatus.SETUP) {
                return prev;
            }

            if (prev.progressMode) {
                return {
                    ...prev,
                    progressMode: false,
                };
            } else {
                return setupProgression(prev);
            }
        });
    }

    function handleSetupProgression() {
        setGame((prev) => {
            return {
                ...setupProgression(prev),
                newcomer: false,
            };
        });
    }

    function handleRandomizeStats(entityKey) {
        setGame((prev) => {
            let draftEntity = prev.entities[entityKey];

            draftEntity = distributePoints(
                draftEntity,
                draftEntity.statDistributionMode,
                presetAi[draftEntity.controller].best,
                true,
            );

            return {
                ...prev,
                entities: {
                    ...prev.entities,
                    [entityKey]: {
                        ...draftEntity,
                    },
                },
            };
        });
    }

    function handleElementChange(entityKey, element) {
        setGame((prev) => {
            const post = toggleElement(prev, entityKey, element);
            if (post === prev) {
                return prev;
            }

            return canUseCombatInteractions(post, entityKey) &&
                (!prev.undoPile || prev.undoPile.length <= 0)
                ? addToUndoPile(prev, post)
                : post;
        });
    }

    function handleUpdateStatsPoints(targetKey, statusKey, value) {
        setGame((prev) => {
            const currUnspent = prev.entities[targetKey].unspentPoints;
            const currAttPoints =
                prev.entities[targetKey].attributes[statusKey].points;

            const spentPoints = Math.min(
                currUnspent,
                Math.max(-currAttPoints, value),
            );
            const newPoints = currUnspent - spentPoints;
            const newAttributePoints = currAttPoints + spentPoints;

            return {
                ...prev,
                entities: {
                    ...prev.entities,
                    [targetKey]: {
                        ...prev.entities[targetKey],
                        unspentPoints: newPoints,
                        attributes: {
                            ...prev.entities[targetKey].attributes,
                            [statusKey]: {
                                ...prev.entities[targetKey].attributes[
                                    statusKey
                                ],
                                value: newAttributePoints,
                                points: newAttributePoints,
                            },
                        },
                    },
                },
            };
        });
    }

    function handleConstellation(entityKey, constellation) {
        setGame((prev) => {
            const post = toggleConstellation(prev, entityKey, constellation);

            return canUseCombatInteractions(post, entityKey) &&
                (!prev.undoPile || prev.undoPile.length <= 0)
                ? addToUndoPile(prev, post)
                : post;
        });
    }

    function handlePause() {
        setGame((prev) => {
            return {
                ...prev,
                paused: !prev?.paused,
            };
        });
    }

    function handleSpeed(value) {
        setGame((prev) => {
            const currSpeed = prev.speed;
            const keys = Object.keys(gameSpeeds);
            const index = keys.indexOf(currSpeed);

            // Fallback
            if (index === -1) {
                return {
                    ...prev,
                    speed: keys[0],
                };
            }

            let nextIndex = (index + value) % keys.length;

            if (nextIndex < 0) {
                nextIndex += keys.length;
            }

            // Skip INF speed
            if (keys[nextIndex] === speedKeys.INF) {
                nextIndex = (nextIndex + value) % keys.length;
            }

            return {
                ...prev,
                speed: keys[nextIndex],
            };
        });
    }

    function handleSpeedAbs(key) {
        setGame((prev) => {
            if (!Object.values(speedKeys).includes(key)) {
                return prev;
            }

            return {
                ...prev,
                speed: key,
            };
        });
    }

    function handleCelestialStars(entityKey, amount, starKey) {
        setGame((prev) => {
            let post = enactCelestial(prev, entityKey, starKey, amount);
            if (post === prev) {
                return prev;
            }
            post = processDeathCheck(post);

            // Undo/Redo logic

            // Reset on death
            if (!canUseCombatInteractions(post, entityKey)) {
                post = resetUndoRedoPile(post);
            }
            // add to pile if empty
            else if (!prev.undoPile || prev.undoPile.length <= 0) {
                post = addToUndoPile(prev, post);
            }
            // add to pile if last action wasn't star use
            else if (
                prev?.undoPile[prev.undoPile.length - 1] &&
                extractEntity(
                    prev?.undoPile[prev.undoPile.length - 1],
                    entityKey,
                )?.[starKey] === extractEntity(prev, entityKey)?.[starKey]
            ) {
                post = addToUndoPile(prev, post);
            }

            return post;
        });
    }

    function handleBlasphemy(agentKey, nonAgentKey, index) {
        setGame((prev) => {
            let post = expungeAt(prev, agentKey, index);
            if (post === prev) {
                return prev;
            }

            post = {
                ...post,
                simSpecs: post.simSpecs
                    ? {
                          ...post.simSpecs,
                          action: null,
                          blasphemy: null,
                      }
                    : null,
            };

            return canUseCombatInteractions(post, agentKey)
                ? addToUndoPile(prev, post)
                : resetUndoRedoPile(post);
        });
    }

    function handleEdict(agentKey, edict) {
        setGame((prev) => {
            const post = toggleEdict(prev, agentKey, edict);
            if (post === prev) {
                return prev;
            }

            return canUseCombatInteractions(post, agentKey) &&
                (!prev.undoPile || prev.undoPile.length <= 0)
                ? addToUndoPile(prev, post)
                : post;
        });
    }

    // === Efeitos ===
    // Turn Management
    useEffect(() => {
        if (game.paused) {
            return;
        }

        const step = stepTurn(game);
        if (!step) {
            return;
        }

        const timer = setTimeout(() => {
            setGame((prev) => ({
                ...step.state,
                speed: prev.speed,
                paused: prev.paused,
                simSpecs: prev.simSpecs,
            }));
        }, step.delay * gameSpeeds[game.speed].mod);

        return () => clearTimeout(timer);
    }, [
        game.status,
        game.roundIndex,
        game.playerQueue,
        game.starQueue,
        game.paused,
    ]);

    // AI Controller
    // AI Controller Effect
    useEffect(() => {
        if (game.paused || !getCurrActivePlayer(game)) {
            return;
        }

        const targetKey = getCurrActivePlayer(game);
        const nonTargetKey = getOtherEntity(targetKey);
        const activePlayer = game.entities[targetKey];

        if (
            canUseCombatInteractions(game, targetKey, true, false) &&
            activePlayer.controller !== aiKeys.HUMAN
        ) {
            const delay = getCommandDelay(activePlayer, game?.aiQueue?.[0]);

            const aiTimer = setTimeout(() => {
                // Replace only a busy worker
                if (aiBusyRef.current || !aiWorkerRef.current) {
                    aiWorkerRef.current?.terminate();
                    aiWorkerRef.current = new Worker(
                        new URL("../workers/ai.worker.js", import.meta.url),
                        { type: "module" },
                    );
                }

                const worker = aiWorkerRef.current;
                const requestId = ++aiRequestRef.current;
                aiBusyRef.current = true;

                worker.onmessage = (event) => {
                    const { success, updatedGame, error } = event.data;
                    if (event.data.requestId !== aiRequestRef.current) {
                        return;
                    }

                    aiBusyRef.current = false;
                    if (success) {
                        setGame((prev) => ({
                            ...updatedGame,
                            speed: prev.speed,
                            paused: prev.paused,
                        }));
                    } else {
                        console.error("AI Worker Error:", error);
                    }
                };

                worker.postMessage({
                    game,
                    targetKey,
                    nonTargetKey,
                    requestId,
                });
            }, delay * gameSpeeds[game.speed].mod);

            return () => {
                clearTimeout(aiTimer);
                // Invalidates the pending request, if any
                aiRequestRef.current++;
            };
        }
    }, [
        game.status,
        game.roundIndex,
        game.paused,
        game.aiQueue,
        game.playerQueue,
        game.entities,
        game.roundQueue,
    ]);

    // Save Game
    useEffect(() => {
        if (game.paused) {
            return;
        }

        // Progression Data
        if (game.progressStatus) {
            try {
                localStorage.setItem(
                    "gameProgression",
                    JSON.stringify(game.progressStatus),
                );
            } catch (error) {
                console.error("Failed to save progression:", error);
            }
        }

        // Match Data
        if (CHECKPOINT_STATES.includes(game.status)) {
            try {
                // Save the state before any undoable action was taken
                const baseGame = game.undoPile?.[0] ?? game;

                localStorage.setItem(
                    "gameCheckpoint",
                    JSON.stringify({
                        ...baseGame,
                        speed: game.speed,
                        paused: game.paused,
                        progressStatus: game.progressStatus,
                        simGame: null,
                        simSpecs: null,
                        undoPile: [],
                        redoPile: [],
                    }),
                );
                console.log("Game Saved!");
            } catch (error) {
                console.error("Failed to save game checkpoint:", error);
            }
        }
    }, [game]);

    // Game settings
    useEffect(() => {
        try {
            localStorage.setItem("gameSettings", JSON.stringify(gameSettings));
        } catch (error) {
            console.error("Failed to save game settings:", error);
        }
    }, [gameSettings]);

    // Timeline hover and Shift target
    const previewAgentKey = getCurrActivePlayer(game);
    const canPreview =
        !!previewAgentKey && canUseCombatInteractions(game, previewAgentKey);
    const turnStamp = `${game.roundCount}|${game.roundIndex}`;
    const hoverSims = gameSettings.hoverSimulations;
    const hoverCell =
        canPreview && hoverSims ? (game.simSpecs?.hoverCell ?? null) : null;
    const hoverAction = hoverSims ? game.simSpecs?.action : null;
    const hoverBlasphemy = hoverSims ? game.simSpecs?.blasphemy : null;

    const timelineLines = useMemo(() => {
        if (game.status === turnStatus.SETUP || !game.roundQueue) {
            return null;
        }
        return projectTimeline(game);
    }, [
        game.entities,
        game.btt,
        game.status,
        game.roundCount,
        game.roundQueue,
        game.roundIndex,
        game.playerQueue,
        game.starQueue,
    ]);

    const timelineCells = useMemo(
        () => (timelineLines ? getTimelineCells(timelineLines) : null),
        [timelineLines],
    );
    const currentPos = timelineCells
        ? getCellPosition(timelineCells, getCell(game), game.status)
        : -1;
    const storedTarget =
        timelineCells &&
        canPreview &&
        game.simSpecs?.target?.setAt === turnStamp
            ? resolveTarget(timelineCells, currentPos, game.simSpecs.target)
            : null;
    const shiftSpec = storedTarget ?? DEFAULT_TARGET;

    const timeline = useMemo(() => {
        if (!timelineLines) {
            return null;
        }

        const cells = timelineCells;
        const shiftTarget = canPreview
            ? (storedTarget ?? getDefaultTarget(game, previewAgentKey))
            : null;
        const previewTarget =
            hoverCell ?? (game.simSpecs?.shift ? shiftTarget : null);

        return {
            lines: timelineLines,
            cells,
            currentPos,
            shiftTarget,
            previewTarget,
            hoverCell,
            canPreview,
        };
    }, [
        timelineLines,
        timelineCells,
        currentPos,
        storedTarget,
        game.status,
        game.roundCount,
        game.roundIndex,
        game.playerQueue,
        game.starQueue,
        game.simSpecs?.shift,
        game.simSpecs?.hoverCell,
        canPreview,
        hoverSims,
    ]);

    function handleTimelineHover(cell) {
        if (!hoverSims) {
            return;
        }

        setGame((prev) => {
            const curr = prev.simSpecs?.hoverCell ?? null;
            if (curr === cell || isSameCell(curr, cell)) {
                return prev;
            }

            return {
                ...prev,
                simSpecs: { ...prev.simSpecs, hoverCell: cell },
            };
        });
    }

    function handleTimelineTarget(cell) {
        const cells = timeline?.cells ?? [];
        const index = cells.findIndex((c) => isSameCell(c, cell));
        const trail = index === -1 ? [cell] : cells.slice(0, index + 1);

        setGame((prev) => ({
            ...prev,
            simSpecs: {
                ...prev.simSpecs,
                target: {
                    cell,
                    trail,
                    setAt: `${prev.roundCount}|${prev.roundIndex}`,
                },
            },
        }));
    }

    // Move the Shift target
    function handleTimelineStep(direction) {
        if (!timeline?.canPreview || !timeline.shiftTarget) {
            return;
        }

        const { cells, currentPos, shiftTarget } = timeline;
        const index = cells.findIndex((cell) => isSameCell(cell, shiftTarget));
        const next = Math.min(
            cells.length - 1,
            Math.max(Math.floor(currentPos) + 1, index + direction),
        );

        if (index !== -1 && next !== index) {
            handleTimelineTarget(cells[next]);
        }
    }

    function applyRealCommand(prev, player, command) {
        const post = {
            ...processDeathCheck(applyCommand(prev, player, command)),
            simGame: null,
        };

        return canUseCombatInteractions(post, player)
            ? addToUndoPile(prev, post)
            : resetUndoRedoPile(post);
    }

    const planner = usePlanner(game, setGame, applyRealCommand);
    const historyPreview = useHistoryPreview(game);

    // Update simulation
    const simGame = useMemo(() => {
        if (planner.planSelectedState) {
            return planner.planSelectedState;
        }
        if (historyPreview.historySelectedState) {
            return historyPreview.historySelectedState;
        }

        const agentKey = getCurrActivePlayer(game);
        const nonAgentKey = !agentKey
            ? null
            : agentKey === entityKeys.PLAYER_ONE
              ? entityKeys.PLAYER_TWO
              : entityKeys.PLAYER_ONE;

        const currPhase = game.roundQueue && game.roundQueue[game.roundIndex];

        if (
            !agentKey ||
            !nonAgentKey ||
            !(
                game?.entities?.[agentKey]?.[effectKeys.CONTROLLER] ===
                aiKeys.HUMAN
            ) ||
            (!game?.playerQueue?.[0] === playerTurnPhases.PLAN &&
                !playerMap?.[agentKey]?.extra?.includes(currPhase))
        ) {
            return null;
        }

        return simulatePreview(game, agentKey, nonAgentKey, {
            action: hoverAction,
            blasphemy: hoverBlasphemy,
            target: hoverCell ?? (game.simSpecs?.shift ? shiftSpec : null),
        });
    }, [
        game,
        planner.planSelectedState,
        historyPreview.historySelectedState,
        hoverSims,
    ]);

    const simSource = planner.planSelectedState
        ? simSourceKeys.PLANNER
        : historyPreview.historySelectedState
          ? simSourceKeys.HISTORY
          : !simGame
            ? null
            : hoverCell
              ? simSourceKeys.TIMELINE
              : hoverAction || hoverBlasphemy
                ? simSourceKeys.ACTION
                : simSourceKeys.SHIFT;

    // Action warnings and free flags
    const actionWarnings = useMemo(() => {
        const agentKey = getCurrActivePlayer(game);
        if (!agentKey || !canUseCombatInteractions(game, agentKey)) {
            return null;
        }

        const nonAgentKey = getOtherEntity(agentKey);
        const specs = { target: game.simSpecs?.shift ? shiftSpec : null };

        const warnings = {};
        const free = {};
        for (const key of [...getActions(game, agentKey), actionKeys.ASCEND]) {
            const info = getActionInfo(game, agentKey, nonAgentKey, key, specs);
            warnings[key] = info.warning;
            free[key] = info.free;
        }

        return { agentKey, warnings, free };
    }, [
        game.entities,
        game.btt,
        game.history,
        game.status,
        game.roundQueue,
        game.roundIndex,
        game.playerQueue,
        game.starQueue,
        game.simSpecs?.shift,
        shiftSpec,
    ]);

    const shownState =
        simSource === simSourceKeys.HISTORY
            ? historyPreview.historySelectedState
            : simSource === simSourceKeys.PLANNER
              ? planner.planSelectedState
              : simSource === simSourceKeys.TIMELINE
                ? simGame
                : null;
    const swapsTimeline = !!shownState && simSource !== simSourceKeys.TIMELINE;
    const shownGame = shownState
        ? {
              ...shownState,
              viewOnly: true,
              simGame: null,
              speed: game.speed,
              paused: game.paused,
              undoPile: game.undoPile,
              redoPile: game.redoPile,
          }
        : null;
    const unlessShown =
        (handler) =>
        (...args) =>
            shownGame ? undefined : handler(...args);
    const unlessSwapped =
        (handler) =>
        (...args) =>
            swapsTimeline ? undefined : handler(...args);

    const shownTimeline = useMemo(() => {
        if (!swapsTimeline || !shownState?.roundQueue) {
            return null;
        }
        const lines = projectTimeline(shownState);
        const cells = getTimelineCells(lines);
        return {
            lines,
            cells,
            currentPos: getCellPosition(
                cells,
                getCell(shownState),
                shownState.status,
            ),
            shiftTarget: null,
            previewTarget: null,
            hoverCell: null,
            canPreview: false,
        };
    }, [shownState, swapsTimeline]);

    // Create Context
    const contextValue = useMemo(
        () => ({
            game: shownGame ?? {
                ...game,
                simGame,
            },
            realGame: {
                ...game,
                simGame: simSource === simSourceKeys.HISTORY ? null : simGame,
            },
            isStateView: !!shownGame,
            timelineSwapped: swapsTimeline,
            simSource,
            actionWarnings: shownGame ? null : actionWarnings,
            realActionWarnings: actionWarnings,
            timeline: swapsTimeline ? shownTimeline : timeline,
            handleTimelineHover: unlessSwapped(handleTimelineHover),
            handleTimelineTarget: unlessSwapped(handleTimelineTarget),
            handleTimelineStep: unlessSwapped(handleTimelineStep),
            setGame,
            gameSettings,
            setGameSettings,
            handleAction: unlessShown(handleAction),
            handleAiChange,
            handleConstellation: unlessShown(handleConstellation),
            handleDistributionModeChange,
            handleElementChange: unlessShown(handleElementChange),
            handleHardResetGame,
            handleProgressToggle,
            handleRandomizeStats,
            handleResetGame,
            handleStarChange: unlessShown(handleStarChange),
            handleStart,
            handleUpdateStatsPoints,
            handleWhoStartsChange,
            handlePause,
            handleSpeed,
            handleSpeedAbs,
            handleUndo,
            handleRedo,
            handleCelestialStars: unlessShown(handleCelestialStars),
            handleBlasphemy: unlessShown(handleBlasphemy),
            handleEdict: unlessShown(handleEdict),
            handleSetupProgression,
            handleRetry,
            handleContinue,
            handleWhoStartsToggle,
            handleResetProgression,
            ...planner,
            ...historyPreview,
            handlePlanSelect: (index) => {
                historyPreview.handleHistorySelect(null);
                planner.handlePlanSelect(index);
            },
            handleHistorySelect: (target) => {
                planner.handlePlanSelect(null);
                historyPreview.handleHistorySelect(target);
            },
        }),
        [
            game,
            gameSettings,
            simGame,
            simSource,
            actionWarnings,
            timeline,
            planner,
            historyPreview,
        ],
    );

    return (
        <GameContext.Provider value={contextValue}>
            {children}
        </GameContext.Provider>
    );
}
