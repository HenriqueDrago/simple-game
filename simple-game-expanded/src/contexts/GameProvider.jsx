/* eslint-disable react-hooks/exhaustive-deps */
import { useEffect, useState, useMemo, useRef } from "react";
import {
    addToHistory,
    canUseCombatInteractions,
    createBaseEntity,
    distributePoints,
    enactCelestialStars,
    expungeBlas,
    extractEntity,
    getCurrActivePlayer,
    getActions,
    getOtherEntity,
    getTotalEnlit,
    isEdictUnlocked,
    isElementActive,
    processDeathCheck,
    processHealth,
    replaceEntity,
    resetPlayerEntity,
} from "../utils/entities";
import {
    actionKeys,
    aiKeys,
    blasphemyKeys,
    commandKeys,
    effectKeys,
    elementalKeys,
    entityKeys,
    eventKeys,
    playerTurnPhases,
    progKeys,
    sdmKeys,
    speedKeys,
    turnStatus,
    whoStartsKeys,
} from "../utils/enums";
import {
    CHECKPOINT_STATES,
    gameSpeeds,
    INITIAL_GAME_STATE,
    MAX_UNDO_DEPTH,
    playerMap,
    presetAi,
} from "../utils/constants";
import {
    buildRoundQueue,
    getActionInfo,
    simulatePreview,
    processActionUse,
    processPlan,
    processExtraTurn,
    startGame,
    stepTurn,
    DEFAULT_TARGET,
    getCell,
    getCellPosition,
    getDefaultTarget,
    getPhaseSubphases,
    isSameCell,
    projectTimeline,
} from "../utils/turnManagement";
import { GameContext } from "./GameContext";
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
        simGame: null,
        paused: false,
        undoPile: [],
        redoPile: [],
        aiQueue: [],
        ivn: INITIAL_GAME_STATE?.ivn,
        simSpecs: null,

        entities: {
            [entityKeys.PLAYER_ONE]: playerOne,
            [entityKeys.PLAYER_TWO]: playerTwo,
        },
        btt: {
            ...INITIAL_GAME_STATE.btt,
        },
    };
}

function loadProgress() {
    try {
        const savedProgress = localStorage.getItem("gameProgression");
        if (savedProgress) {
            return {
                ...INITIAL_GAME_STATE.progressStatus,
                ...JSON.parse(savedProgress),
            };
        }
    } catch (error) {
        console.error("Failed to load progression:", error);
    }
    return INITIAL_GAME_STATE.progressStatus;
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
    // Declare Game State
    const [game, setGame] = useState(() => {
        const playerProgress = loadProgress();

        // try getting saved data
        try {
            const savedData = localStorage.getItem("gameCheckpoint");
            if (savedData) {
                const parsed = JSON.parse(savedData);
                let savedGame = {
                    ...INITIAL_GAME_STATE,
                    ...parsed,
                    progressStatus: playerProgress,
                };

                const toBeResetStatus = [
                    turnStatus.VICTORY,
                    turnStatus.DRAW,
                    turnStatus.DEFEAT,
                ];

                // Reset game if it's finished
                if (
                    toBeResetStatus.includes(savedGame.status) ||
                    !isSaveCompatible(parsed?.ivn, INITIAL_GAME_STATE?.ivn)
                ) {
                    savedGame = resetGameState(savedGame);
                } else {
                    savedGame = {
                        ...savedGame,
                        ivn: INITIAL_GAME_STATE?.ivn,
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
            ...INITIAL_GAME_STATE,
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
    function handleAction(action, agentKey, nonAgentKey) {
        setGame((prev) => {
            const currPhase =
                prev.roundQueue && prev.roundQueue[prev.roundIndex];
            const isExtraTurn = playerMap[agentKey].extra.includes(currPhase);

            let post = {
                ...processActionUse(prev, agentKey, nonAgentKey, action),
                simGame: null,
            };

            post = isExtraTurn
                ? processExtraTurn(post, agentKey, action)
                : processPlan(post, agentKey, action);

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
                    ...INITIAL_GAME_STATE.progressStatus,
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
        setGame({ ...INITIAL_GAME_STATE });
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
        setGame((prev) => {
            const currWhite =
                prev.entities[targetKey].stars[effectKeys.WHITE_STAR];
            const currColor = prev.entities[targetKey].stars[starKey];

            const spent = Math.min(currWhite, Math.max(-currColor, value));

            const newWhite = currWhite - spent;
            const newColor = currColor + spent;

            const newGame = {
                ...prev,
                entities: {
                    ...prev.entities,
                    [targetKey]: {
                        ...prev.entities[targetKey],
                        stars: {
                            ...prev.entities[targetKey].stars,
                            [effectKeys.WHITE_STAR]: newWhite,
                            [starKey]: newColor,
                        },
                    },
                },
            };

            return buildRoundQueue(newGame);
        });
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
            const currElements =
                prev.entities[entityKey][effectKeys.ELEMENTAL_CRYSTALS];

            let newElements = [...currElements];
            let draftEntity = {
                ...prev.entities[entityKey],
            };

            // Early return on shattered
            if (isElementActive(draftEntity, elementalKeys.SHATTERED)) {
                return prev;
            }

            // Process element change
            if (!newElements.includes(element)) {
                newElements.push(element);
            } else {
                newElements = newElements.filter((item) => {
                    return item !== element;
                });
            }

            // Process Health after possible Max Health alterations
            draftEntity = processHealth({
                ...draftEntity,
                [effectKeys.ELEMENTAL_CRYSTALS]: newElements,
            });

            let post = addToHistory(
                {
                    ...prev,
                    entities: {
                        ...prev.entities,
                        [entityKey]: {
                            ...draftEntity,
                        },
                    },
                },
                {
                    event: eventKeys.SET_ELEMENT,
                    player: entityKey,
                    element: element,
                },
            );

            post =
                canUseCombatInteractions(post, entityKey) &&
                (!prev.undoPile || prev.undoPile.length <= 0)
                    ? addToUndoPile(prev, post)
                    : post;

            return post;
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
            let draftEntity = {
                ...prev.entities[entityKey],
            };

            switch (constellation) {
                case effectKeys.AZURE_CONSTELLATION: {
                    // If already Azure, convert all into normal
                    if (draftEntity[effectKeys.AZURE_CONSTELLATION] > 0) {
                        draftEntity = {
                            ...draftEntity,
                            [effectKeys.CONSTELLATION]:
                                draftEntity[effectKeys.CONSTELLATION] +
                                draftEntity[effectKeys.AZURE_CONSTELLATION] +
                                draftEntity[effectKeys.CRIMSON_CONSTELLATION],
                            [effectKeys.AZURE_CONSTELLATION]: 0,
                            [effectKeys.CRIMSON_CONSTELLATION]: 0,
                        };
                    }
                    // if not, convert all into azure
                    else {
                        draftEntity = {
                            ...draftEntity,
                            [effectKeys.CONSTELLATION]: 0,
                            [effectKeys.AZURE_CONSTELLATION]:
                                draftEntity[effectKeys.CONSTELLATION] +
                                draftEntity[effectKeys.AZURE_CONSTELLATION] +
                                draftEntity[effectKeys.CRIMSON_CONSTELLATION],
                            [effectKeys.CRIMSON_CONSTELLATION]: 0,
                        };
                    }
                    break;
                }

                case effectKeys.CRIMSON_CONSTELLATION: {
                    // If already Crimson, convert all into normal
                    if (draftEntity[effectKeys.CRIMSON_CONSTELLATION] > 0) {
                        draftEntity = {
                            ...draftEntity,
                            [effectKeys.CONSTELLATION]:
                                draftEntity[effectKeys.CONSTELLATION] +
                                draftEntity[effectKeys.AZURE_CONSTELLATION] +
                                draftEntity[effectKeys.CRIMSON_CONSTELLATION],
                            [effectKeys.AZURE_CONSTELLATION]: 0,
                            [effectKeys.CRIMSON_CONSTELLATION]: 0,
                        };
                    }
                    // if not, convert all into crimson
                    else {
                        draftEntity = {
                            ...draftEntity,
                            [effectKeys.CONSTELLATION]: 0,
                            [effectKeys.AZURE_CONSTELLATION]: 0,
                            [effectKeys.CRIMSON_CONSTELLATION]:
                                draftEntity[effectKeys.CONSTELLATION] +
                                draftEntity[effectKeys.AZURE_CONSTELLATION] +
                                draftEntity[effectKeys.CRIMSON_CONSTELLATION],
                        };
                    }
                    break;
                }
                // by default, convert all into normal
                default: {
                    draftEntity = {
                        ...draftEntity,
                        [effectKeys.CONSTELLATION]:
                            draftEntity[effectKeys.CONSTELLATION] +
                            draftEntity[effectKeys.AZURE_CONSTELLATION] +
                            draftEntity[effectKeys.CRIMSON_CONSTELLATION],
                        [effectKeys.AZURE_CONSTELLATION]: 0,
                        [effectKeys.CRIMSON_CONSTELLATION]: 0,
                    };
                }
            }

            const newConstellation =
                draftEntity[effectKeys.AZURE_CONSTELLATION] > 0
                    ? effectKeys.AZURE_CONSTELLATION
                    : draftEntity[effectKeys.CRIMSON_CONSTELLATION] > 0
                      ? effectKeys.CRIMSON_CONSTELLATION
                      : effectKeys.CONSTELLATION;

            let post = addToHistory(
                {
                    ...prev,
                    entities: {
                        ...prev.entities,
                        [entityKey]: {
                            ...draftEntity,
                        },
                    },
                },
                {
                    event: eventKeys.SET_CONSTELLATION,
                    player: entityKey,
                    constellation: newConstellation,
                },
            );

            post =
                canUseCombatInteractions(post, entityKey) &&
                (!prev.undoPile || prev.undoPile.length <= 0)
                    ? addToUndoPile(prev, post)
                    : post;

            return post;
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
            let post = {
                ...prev,
            };

            let draftEntity = extractEntity(post, entityKey);

            let starsUsed = Math.min(amount, draftEntity?.[starKey] ?? 0);
            if (starKey === effectKeys.STARS_OF_APOCALYPSE) {
                starsUsed = Math.max(
                    0,
                    Math.min(starsUsed, getTotalEnlit(draftEntity) - 1),
                );
            }

            if (starsUsed <= 0) {
                return prev;
            }

            post = replaceEntity(post, draftEntity, entityKey);

            post = enactCelestialStars(post, starsUsed, starKey, entityKey);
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
            let post = {
                ...prev,
            };
            let draftEntity = extractEntity(post, agentKey);

            const oldCodex = draftEntity?.[effectKeys.CODEX_OF_BLASPHEMY] || [];
            const blas = oldCodex[index];

            if (!blas || blas === blasphemyKeys.NONE) {
                return post;
            }

            const remaining = oldCodex.filter(
                (item, i) => i !== index && item !== blasphemyKeys.NONE,
            );

            const newCodex = [
                remaining[2] || blasphemyKeys.NONE,
                remaining[1] || blasphemyKeys.NONE,
                remaining[0] || blasphemyKeys.NONE,
            ];

            draftEntity = {
                ...draftEntity,
                [effectKeys.CODEX_OF_BLASPHEMY]: newCodex,
            };

            post = replaceEntity(post, draftEntity, agentKey);
            post = expungeBlas(post, agentKey, nonAgentKey, blas);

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

            post = canUseCombatInteractions(post, agentKey)
                ? addToUndoPile(prev, post)
                : resetUndoRedoPile(post);

            return post;
        });
    }

    function handleEdict(agentKey, edict) {
        setGame((prev) => {
            let draftAgent = extractEntity(prev, agentKey);

            if (!isEdictUnlocked(draftAgent, edict)) {
                return prev;
            }

            draftAgent = {
                ...draftAgent,
                edicts: {
                    ...draftAgent.edicts,
                    [edict]: !draftAgent.edicts[edict],
                },
            };

            let post = addToHistory(replaceEntity(prev, draftAgent, agentKey), {
                event: eventKeys.SET_EDICT,
                player: agentKey,
                edict: edict,
                enabled: draftAgent.edicts[edict],
            });

            post =
                canUseCombatInteractions(post, agentKey) &&
                (!prev.undoPile || prev.undoPile.length <= 0)
                    ? addToUndoPile(prev, post)
                    : post;

            return post;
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
            let delay = 0;
            const command = game?.aiQueue?.[0];

            switch (command?.type) {
                case commandKeys.USE_ACTION:
                case commandKeys.USE_CELESTIAL_STARS:
                case commandKeys.EXPUNGE_BLAS: {
                    delay = 1200;
                    break;
                }
                case commandKeys.SET_CONSTELLATION:
                case commandKeys.SET_EDICTS:
                case commandKeys.SET_ELEMENT:
                case commandKeys.ASSIGN_STARS: {
                    delay = 900;
                    break;
                }
                default:
                    break;
            }

            if (activePlayer?.states?.[effectKeys.ANOINTED_PROXY]) {
                delay = 1600;
            }

            const aiTimer = setTimeout(() => {
                // Only a worker still calculating is replaced, to drop its in-flight result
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

                worker.postMessage({ game, targetKey, nonTargetKey, requestId });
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

    // Timeline: a hovered cell previews temporarily; a clicked cell sets the Shift target for this turn
    const previewAgentKey = getCurrActivePlayer(game);
    const canPreview =
        !!previewAgentKey && canUseCombatInteractions(game, previewAgentKey);
    const turnStamp = `${game.roundCount}|${game.roundIndex}`;
    const storedTarget =
        canPreview && game.simSpecs?.target?.setAt === turnStamp
            ? game.simSpecs.target.cell
            : null;
    const shiftSpec = storedTarget ?? DEFAULT_TARGET;
    const hoverCell = canPreview ? (game.simSpecs?.hoverCell ?? null) : null;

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

    const timeline = useMemo(() => {
        if (!timelineLines) {
            return null;
        }

        const cells = timelineLines.flatMap((line) =>
            line.phases.flatMap((phase) =>
                getPhaseSubphases(phase).map((sub) => ({
                    round: line.round,
                    phase,
                    sub,
                })),
            ),
        );
        const currentPos = getCellPosition(cells, getCell(game), game.status);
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
        game.status,
        game.roundCount,
        game.roundIndex,
        game.playerQueue,
        game.starQueue,
        game.simSpecs?.shift,
        game.simSpecs?.target,
        game.simSpecs?.hoverCell,
        canPreview,
    ]);

    function handleTimelineHover(cell) {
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
        setGame((prev) => ({
            ...prev,
            simSpecs: {
                ...prev.simSpecs,
                target: {
                    cell,
                    setAt: `${prev.roundCount}|${prev.roundIndex}`,
                },
            },
        }));
    }

    // Moves the Shift target one subphase, staying within future cells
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

    // Update simulation
    const simGame = useMemo(() => {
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
            action: game.simSpecs?.action,
            blasphemy: game.simSpecs?.blasphemy,
            target: hoverCell ?? (game.simSpecs?.shift ? shiftSpec : null),
        });
    }, [game]);

    // Simulated action warnings and free flags; recomputed on real state or Shift, not on hover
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

    // Create Context
    const contextValue = useMemo(
        () => ({
            game: {
                ...game,
                simGame,
            },
            actionWarnings,
            timeline,
            handleTimelineHover,
            handleTimelineTarget,
            handleTimelineStep,
            setGame,
            handleAction,
            handleAiChange,
            handleConstellation,
            handleDistributionModeChange,
            handleElementChange,
            handleHardResetGame,
            handleProgressToggle,
            handleRandomizeStats,
            handleResetGame,
            handleStarChange,
            handleStart,
            handleUpdateStatsPoints,
            handleWhoStartsChange,
            handlePause,
            handleSpeed,
            handleSpeedAbs,
            handleUndo,
            handleRedo,
            handleCelestialStars,
            handleBlasphemy,
            handleEdict,
            handleSetupProgression,
            handleRetry,
            handleContinue,
            handleWhoStartsToggle,
            handleResetProgression,
        }),
        [game, simGame, actionWarnings, timeline],
    );

    return (
        <GameContext.Provider value={contextValue}>
            {children}
        </GameContext.Provider>
    );
}
