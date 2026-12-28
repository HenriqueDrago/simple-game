/* eslint-disable react-hooks/exhaustive-deps */
import { useCallback, useEffect, useState, useMemo, useRef } from "react";
import {
    canUseCombatInteractions,
    createBaseEntity,
    createInitialGameState,
    distributePoints,
    extractEntity,
    getCurrActivePlayer,
    getActions,
    getOtherEntity,
    getKeySim,
    getTargetSpecs,
    isMatchOver,
    getPenaltyValue,
    getTimeShift,
    getTurnLimit,
    getTurnShift,
    hasClocks,
    isPenaltyActive,
    isTurnTimerOn,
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
    storageKeys,
    turnStatus,
    whoStartsKeys,
    deathmatchKeys,
} from "../utils/enums";
import {
    gameSpeeds,
    INITIAL_DEATHMATCH,
    INITIAL_GAME_SETTINGS,
    INITIAL_TURN_TIMER,
    MAX_UNDO_DEPTH,
    playerMap,
    presetAi,
} from "../utils/constants";
import { interfaceText } from "../utils/language";
import {
    getActionInfo,
    simulatePreview,
    startGame,
    getNextTick,
    DEFAULT_TARGET,
    getDefaultTarget,
    projectTimeline,
} from "../utils/turnManagement";
import {
    applyCommand,
    changeController,
    changeStars,
    enactCelestial,
    expungeAt,
    fullTimeout,
    getCommandDelay,
    takeAction,
    timeout,
    toggleConstellation,
    toggleEdict,
    toggleElement,
} from "../utils/interactions";
import {
    findHistoryTarget,
    getCell,
    getCellPosition,
    getTimelineCells,
    isSameCell,
    resolveTarget,
    getHistoryTargets,
} from "../utils/cells";
import { GameContext } from "./GameContext";
import {
    areClocksValid,
    getSavedClocks,
    saveInputClocks,
    createMatchFile,
    createPlanFile,
    readMatchFile,
    readPlanFile,
    readSetupCode,
    advanceToInput,
    buildTimeline,
    getInputPlayer,
    isSamePoint,
    replayMatch,
    runPlan,
} from "../utils/planner";
import { clearStorage, downloadJson, isSaveCompatible } from "../utils/general";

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
        timeShift: null,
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

// Fill options missing from a saved config
function mergeDeathmatch(saved) {
    const merged = { ...INITIAL_DEATHMATCH, ...saved };
    for (let key of Object.values(deathmatchKeys)) {
        merged[key] = { ...INITIAL_DEATHMATCH[key], ...saved?.[key] };
    }
    return merged;
}

function loadProgress() {
    try {
        const savedProgress = localStorage.getItem(storageKeys.PROGRESSION);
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
        const savedSettings = localStorage.getItem(storageKeys.SETTINGS);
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

// === Planner ===
function usePlanner(game, setGame, applyRealCommand) {
    const [plan, setPlan] = useState(null);
    const [planBusy, setPlanBusy] = useState(false);
    const workerRef = useRef(null);
    const requestRef = useRef(0);
    const nextIdRef = useRef(1);
    const gameRef = useRef(game);
    useEffect(() => {
        gameRef.current = game;
    }, [game]);

    const isMatch = game.status !== turnStatus.SETUP && !!game.roundQueue;

    useEffect(() => {
        return () => workerRef.current?.terminate();
    }, []);

    const planRun = useMemo(
        () => (plan && isMatch ? runPlan(plan.base, plan.steps) : null),
        [plan?.base, plan?.steps, isMatch],
    );

    const planInSync = useMemo(
        () => !!planRun && isSamePoint(planRun.start, advanceToInput(game)),
        [planRun, game],
    );

    const planTimeline = useMemo(
        () => (planRun ? buildTimeline(planRun, plan.steps) : null),
        [planRun],
    );

    function getSelectedState() {
        if (!planRun || plan.selected === null) {
            return null;
        }
        if (plan.selected === -1) {
            return planRun.start;
        }
        if (typeof plan.selected === "number") {
            return planRun.results[plan.selected]?.state ?? null;
        }
        for (const group of planTimeline) {
            const item = group.items.find(
                (entry) => entry.kind === "auto" && entry.id === plan.selected,
            );
            if (item) {
                return item.state;
            }
        }
        return null;
    }
    const selectedState = getSelectedState();

    function newStep(player, command, source = null) {
        return { id: nextIdRef.current++, player, command, source };
    }

    function handlePlanStart() {
        setPlan((prev) => ({
            base: gameRef.current,
            steps: prev?.steps ?? [],
            selected: null,
            autoPlay: false,
        }));
    }

    function handlePlanReset() {
        requestRef.current++;
        setPlanBusy(false);
        setPlan(null);
    }

    function handlePlanClear() {
        requestRef.current++;
        setPlanBusy(false);
        setPlan({
            base: gameRef.current,
            steps: [],
            selected: null,
            autoPlay: false,
        });
    }

    // Error message, null when the plan was loaded
    function handlePlanImport(text) {
        if (gameRef.current.progressMode) {
            return interfaceText.errors.plansInProgression;
        }

        const { steps, error } = readPlanFile(text);
        if (error) {
            return error;
        }

        requestRef.current++;
        setPlanBusy(false);
        setPlan({
            base: gameRef.current,
            steps: steps.map(({ player, command, source }) =>
                newStep(player, command, source),
            ),
            selected: null,
            autoPlay: false,
        });
        return null;
    }

    function handlePlanExport() {
        if (!planRun || plan.steps.length === 0) {
            return;
        }
        const { name, data } = createPlanFile(
            plan.steps,
            getCell(planRun.start).round,
        );
        downloadJson(name, data);
    }

    function handlePlanRebase() {
        setPlan((prev) => (prev ? { ...prev, base: gameRef.current } : prev));
    }

    function handlePlanAdd(player, command, source = null) {
        setPlan((prev) =>
            prev
                ? {
                      ...prev,
                      steps: [...prev.steps, newStep(player, command, source)],
                      selected: prev.steps.length,
                  }
                : prev,
        );
    }

    function handlePlanEdit(index, command) {
        setPlan((prev) => ({
            ...prev,
            steps: prev.steps.map((step, i) =>
                i === index ? { ...step, command, source: null } : step,
            ),
        }));
    }

    function handlePlanRemove(index) {
        setPlan((prev) => ({
            ...prev,
            steps: prev.steps.filter((_, i) => i !== index),
            selected:
                typeof prev.selected !== "number" || prev.selected < index
                    ? prev.selected
                    : prev.selected === index
                      ? null
                      : prev.selected - 1,
        }));
    }

    function handlePlanSelect(index) {
        setPlan((prev) =>
            prev
                ? { ...prev, selected: prev.selected === index ? null : index }
                : prev,
        );
    }

    // Selectable steps in the order the panel shows them
    function getPlanTargets() {
        const items = (planTimeline ?? []).flatMap((group) => group.items);
        return [
            -1,
            ...items
                .filter(
                    (item) =>
                        item.kind === "auto" ||
                        planRun.results[item.index]?.status === "valid",
                )
                .map((item) => (item.kind === "auto" ? item.id : item.index)),
        ];
    }

    function handlePlanAutoPlay(autoPlay) {
        setPlan((prev) =>
            prev
                ? {
                      ...prev,
                      autoPlay,
                      notice: null,
                      selected: autoPlay ? null : prev.selected,
                  }
                : prev,
        );
    }

    // Stops what a planner setting allowed when it is turned off
    function handlePlanDisable(setting) {
        if (setting !== "plannerAi") {
            handlePlanAutoPlay(false);
        }
        if (setting !== "plannerAutoPlay") {
            requestRef.current++;
            setPlanBusy(false);
        }
        if (setting === "planner") {
            handlePlanSelect(null);
        }
    }

    function handlePlanSuggest(controller) {
        if (!planRun?.nextPlayer || planBusy || gameRef.current.progressMode) {
            return;
        }

        if (!workerRef.current) {
            workerRef.current = new Worker(
                new URL("../workers/planner.worker.js", import.meta.url),
                { type: "module" },
            );
        }

        const requestId = ++requestRef.current;
        const key = planRun.nextPlayer;
        const stepCount = plan.steps.length;
        setPlanBusy(true);

        workerRef.current.onmessage = (event) => {
            if (event.data.requestId !== requestRef.current) {
                return;
            }
            setPlanBusy(false);
            if (!event.data.success) {
                console.error("Planner AI failed:", event.data.error);
                return;
            }

            setPlan((prev) =>
                prev && prev.steps.length === stepCount
                    ? {
                          ...prev,
                          steps: [
                              ...prev.steps,
                              ...event.data.commands.map((command) =>
                                  newStep(key, command, controller),
                              ),
                          ],
                          selected:
                              event.data.commands.length > 0
                                  ? stepCount + event.data.commands.length - 1
                                  : prev.selected,
                      }
                    : prev,
            );
        };

        workerRef.current.postMessage({
            state: planRun.end,
            key,
            controller,
            requestId,
        });
    }

    function consumeSteps(count, base) {
        setPlan((prev) => ({
            ...prev,
            base,
            steps: prev.steps.slice(count),
            selected:
                typeof prev.selected !== "number" || prev.selected < count
                    ? null
                    : prev.selected - count,
        }));
    }

    function stopAutoPlay(notice) {
        setPlan((prev) => (prev ? { ...prev, autoPlay: false, notice } : prev));
    }

    useEffect(() => {
        if (!plan?.autoPlay || !planRun || game.paused) {
            return;
        }

        const later = (fn, delay = 0) => {
            const timer = setTimeout(fn, delay);
            return () => clearTimeout(timer);
        };

        if (!planInSync) {
            const real = advanceToInput(game);
            const reached = planRun.results.findIndex(
                (result) =>
                    result.status === "valid" &&
                    isSamePoint(result.state, real),
            );
            return reached !== -1
                ? later(() =>
                      consumeSteps(reached + 1, planRun.results[reached].state),
                  )
                : later(() => stopAutoPlay(interfaceText.planner.gameLeft));
        }

        const player = getInputPlayer(game);
        if (!player || game.entities[player].controller !== aiKeys.HUMAN) {
            return;
        }

        const first = plan.steps[0];
        const result = planRun.results[0];
        if (!first) {
            return later(() => stopAutoPlay(interfaceText.planner.planDone));
        }
        if (result?.status !== "valid" || first.player !== player) {
            return later(() =>
                stopAutoPlay(interfaceText.planner.cantPlayNext),
            );
        }

        return later(
            () => {
                setGame((prev) =>
                    applyRealCommand(prev, player, first.command),
                );
                consumeSteps(1, result.state);
            },
            getCommandDelay(game.entities[player], first.command) *
                gameSpeeds[game.speed].mod,
        );
    }, [plan, planRun, planInSync, game]);

    return {
        plan,
        planRun,
        planTimeline,
        planInSync,
        planBusy,
        planSelectedState: selectedState,
        handlePlanStart,
        handlePlanReset,
        handlePlanImport,
        handlePlanExport,
        handlePlanRebase,
        handlePlanClear,
        handlePlanAdd,
        handlePlanEdit,
        handlePlanRemove,
        handlePlanSelect,
        getPlanTargets,
        handlePlanAutoPlay,
        handlePlanDisable,
        handlePlanSuggest,
    };
}

// === History preview ===
const PLAYBACK_STEP_MS = 1200;
const PLAYBACK_MIN_MS = 50;

function useHistoryPreview(game, onPlaybackStart) {
    const [stored, setStored] = useState(null);
    const [playbackOn, setPlaybackOn] = useState(false);
    const selected =
        game.matchStart && stored?.matchStart === game.matchStart
            ? stored
            : null;
    const isSelected = selected !== null;

    const replay = useMemo(
        () => (isSelected ? replayMatch(game) : null),
        [isSelected, game.matchStart, game.inputLog],
    );

    const selectedState =
        replay?.valid && selected
            ? ((selected.kind === "cell"
                  ? replay.cellEnds[selected.index]
                  : replay.inputStates[selected.index]) ?? null)
            : null;

    const isPlaying = playbackOn && !!selectedState;

    // Select the next step
    useEffect(() => {
        if (!isPlaying) {
            return;
        }

        const timer = setTimeout(
            () => {
                const targets = getHistoryTargets(game);
                const next = findHistoryTarget(targets, stored) + 1;
                if (targets[next]) {
                    setStored({
                        ...targets[next],
                        matchStart: game.matchStart,
                    });
                }
                if (next >= targets.length - 1) {
                    setPlaybackOn(false);
                }
            },
            Math.max(
                PLAYBACK_MIN_MS,
                PLAYBACK_STEP_MS * gameSpeeds[game.speed].mod,
            ),
        );
        return () => clearTimeout(timer);
    }, [isPlaying, stored, game.history, game.speed]);

    // Playback starts over from the last step
    function handlePlayback() {
        if (isPlaying) {
            setPlaybackOn(false);
            return;
        }

        const targets = getHistoryTargets(game);
        if (targets.length === 0) {
            return;
        }

        const index = findHistoryTarget(targets, selected);
        if (index === -1 || index === targets.length - 1) {
            setStored({ ...targets[0], matchStart: game.matchStart });
        }
        setPlaybackOn(true);
        onPlaybackStart();
    }

    function stopPlayback() {
        setPlaybackOn(false);
    }

    // Select the first step of a match being loaded
    function openHistory(loaded) {
        const first = getHistoryTargets(loaded)[0];
        setPlaybackOn(false);
        setStored(first ? { ...first, matchStart: loaded.matchStart } : null);
    }

    function handleHistorySelect(target) {
        setPlaybackOn(false);
        setStored((prev) =>
            !target ||
            (prev?.matchStart === game.matchStart &&
                prev?.kind === target.kind &&
                prev?.index === target.index)
                ? null
                : { ...target, matchStart: game.matchStart },
        );
    }

    return {
        historySelected: selected,
        historySelectedState: selectedState,
        historyReplayFailed: !!replay && !replay.valid,
        isPlaying,
        handlePlayback,
        stopPlayback,
        openHistory,
        handleHistorySelect,
    };
}

// === Turn timer ===
const CLOCK_TICK_MS = 100;

// Milliseconds, null when the limit is off
function toMs(seconds) {
    return seconds > 0 ? seconds * 1000 : null;
}

function getLimits(game) {
    const config = game.turnTimer;
    const bank = toMs(config?.bank);
    const hasIncrement =
        bank && !isPenaltyActive(game, deathmatchKeys.BANK_INCREMENT);

    return {
        perTurn: getTurnLimit(game),
        bank,
        increment: hasIncrement ? toMs(config?.increment) : null,
    };
}

function createClocks(config, round = 0) {
    const bank = toMs(config?.bank);
    return {
        round,
        // Applied is the Chronomancer time already in the clock
        [entityKeys.PLAYER_ONE]: { bank, applied: 0 },
        [entityKeys.PLAYER_TWO]: { bank, applied: 0 },
        turn: null,
    };
}

// Clocks of a match file, new ones when they are damaged
function readClocks(saved, game) {
    return areClocksValid(saved)
        ? saved
        : createClocks(game.turnTimer, game.roundCount);
}

function loadClocks() {
    try {
        const saved = localStorage.getItem(storageKeys.TURN_CLOCKS);
        if (saved) {
            return JSON.parse(saved);
        }
    } catch (error) {
        console.error("Failed to load turn clocks:", error);
    }
    return createClocks(null);
}

// Deathmatch bank penalty of a new round
function startRound(prev, game) {
    const lost = getPenaltyValue(game, deathmatchKeys.TIME_BANK) * 1000;
    const next = { ...prev, round: game.roundCount };

    for (let key of Object.values(entityKeys)) {
        const bank = prev[key]?.bank ?? null;
        if (bank !== null && hasClocks(game, key)) {
            next[key] = { ...prev[key], bank: Math.max(0, bank - lost) };
        }
    }

    return next;
}

// Apply the Chronomancer time that isn't in the clocks yet
function syncClocks(prev, game) {
    let next = prev;

    for (const key of Object.values(entityKeys)) {
        const { bank = null, applied = 0 } = prev[key] ?? {};
        const shift = getTimeShift(game, key).bank;
        if (bank !== null && shift !== applied && hasClocks(game, key)) {
            next = {
                ...next,
                [key]: {
                    bank: Math.max(0, bank + (shift - applied) * 1000),
                    applied: shift,
                },
            };
        }
    }

    const { key, player, left = null, full, applied = 0 } = prev.turn ?? {};
    if (
        left !== null &&
        full !== undefined &&
        key === getTurnKey(game) &&
        getInputPlayer(game) === player
    ) {
        const shift = getTurnShift(game, player, full);
        if (shift !== applied) {
            next = {
                ...next,
                turn: {
                    ...prev.turn,
                    left: Math.max(0, left + shift - applied),
                    applied: shift,
                },
            };
        }
    }

    return next;
}

// Players with an empty bank
function getTimedOutPlayers(clocks, game) {
    if (
        !isTurnTimerOn(game) ||
        game.status === turnStatus.SETUP ||
        isMatchOver(game)
    ) {
        return [];
    }
    return Object.values(entityKeys).filter((key) => {
        const bank = clocks[key]?.bank ?? null;
        return bank !== null && bank <= 0 && hasClocks(game, key);
    });
}

function startTurn(prev, key, player, isExtraTurn, limits, game) {
    const { perTurn, increment } = limits;
    const createTurn = (full) => {
        const applied = full === null ? 0 : getTurnShift(game, player, full);
        const left = full === null ? null : full + applied;
        return { key, player, left, full, applied };
    };

    if (isExtraTurn) {
        // AIs spend no time, so theirs are never shorter
        const isHuman = game.entities[player].controller === aiKeys.HUMAN;
        const remaining =
            prev.turn?.player === player ? (prev.turn.left ?? 0) : 0;
        const full =
            perTurn === null || !isHuman
                ? perTurn
                : Math.max(
                      remaining,
                      Math.min(
                          (game.turnTimer.extraMinTime ?? 0) * 1000,
                          perTurn,
                      ),
                  );
        return { ...prev, turn: createTurn(full) };
    }

    const bank = prev[player]?.bank ?? null;
    return {
        ...prev,
        [player]: {
            ...prev[player],
            bank: bank === null ? null : bank + (increment ?? 0),
        },
        turn: createTurn(perTurn),
    };
}

// Identifies a turn in the clocks
function getTurnKey(game) {
    return `${game.roundCount}|${game.roundIndex}`;
}

// Player with clocks waiting for input
function getTimedPlayer(game) {
    if (!isTurnTimerOn(game)) {
        return null;
    }
    const inputPlayer = getInputPlayer(game);
    if (!inputPlayer || !hasClocks(game, inputPlayer)) {
        return null;
    }
    const tick = getNextTick(game);
    return tick && !tick.aiKey ? null : inputPlayer;
}

// Apply what the game changed since the clocks were updated: round, damage and turn
function advanceClocks(prev, game, player) {
    if (!isTurnTimerOn(game)) {
        return prev;
    }

    let next = prev;
    if (game.roundCount > (prev.round ?? 0)) {
        next = startRound(next, game);
    }
    if (game.status !== turnStatus.SETUP) {
        next = syncClocks(next, game);
    }

    const turnKey = player ? getTurnKey(game) : null;
    if (
        turnKey &&
        prev.turn?.key !== turnKey &&
        getTimedOutPlayers(next, game).length === 0
    ) {
        const isExtraTurn = playerMap[player].extra.includes(
            game.roundQueue?.[game.roundIndex],
        );
        next = startTurn(
            next,
            turnKey,
            player,
            isExtraTurn,
            getLimits(game),
            game,
        );
    }

    return next;
}

// Clocks of a past state as the panels show them, without banks when they weren't saved
function getPastClocks(state) {
    const saved =
        state.inputLog?.length > 0
            ? getSavedClocks(state)
            : createClocks(state.turnTimer);
    const clocks = saved && advanceClocks(saved, state, getTimedPlayer(state));
    const isSameTurn = clocks?.turn?.key === getTurnKey(state);

    return {
        clocks: clocks ?? {},
        timerLimits: getLimits(state),
        timedPlayer: isSameTurn ? clocks.turn.player : null,
        turnTimeLeft: isSameTurn ? clocks.turn.left : null,
    };
}

function useTurnTimer(game, { clocksRef, stopped, onTimeout, onFullTimeout }) {
    const [clocks, setClocks] = useState(loadClocks);

    // Before the timeouts, so their inputs save the current clocks
    useEffect(() => {
        clocksRef.current = clocks;
    }, [clocks]);

    const firedRef = useRef(null);
    const limits = getLimits(game);

    const player = useMemo(() => getTimedPlayer(game), [game]);
    const turnKey = player ? getTurnKey(game) : null;

    const nextClocks = advanceClocks(clocks, game, player);
    if (nextClocks !== clocks) {
        setClocks(nextClocks);
    }

    const isCounting = !!turnKey && clocks.turn?.key === turnKey;
    const running =
        isCounting &&
        !stopped &&
        game.entities[player].controller === aiKeys.HUMAN;

    useEffect(() => {
        if (!running) {
            return;
        }

        let last = Date.now();
        const interval = setInterval(() => {
            const now = Date.now();
            const elapsed = now - last;
            last = now;

            setClocks((prev) => {
                const owner = prev.turn?.player;
                if (!owner) {
                    return prev;
                }
                const bank = prev[owner].bank;
                const left = prev.turn.left;
                return {
                    ...prev,
                    [owner]: {
                        ...prev[owner],
                        bank:
                            bank === null ? null : Math.max(0, bank - elapsed),
                    },
                    turn: {
                        ...prev.turn,
                        left:
                            left === null ? null : Math.max(0, left - elapsed),
                    },
                };
            });
        }, CLOCK_TICK_MS);

        return () => clearInterval(interval);
    }, [running, turnKey]);

    // Bank first: running out of it loses the match, also outside of turns
    useEffect(() => {
        const timedOut = getTimedOutPlayers(clocks, game);
        if (timedOut.length > 0) {
            onFullTimeout(timedOut[0], timedOut.length > 1);
            return;
        }

        const left = clocks.turn?.left ?? null;
        if (
            running &&
            left !== null &&
            left <= 0 &&
            firedRef.current !== turnKey
        ) {
            firedRef.current = turnKey;
            onTimeout(player);
        }
    }, [clocks, running, game]);

    useEffect(() => {
        try {
            localStorage.setItem(
                storageKeys.TURN_CLOCKS,
                JSON.stringify(clocks),
            );
        } catch (error) {
            console.error("Failed to save turn clocks:", error);
        }
    }, [clocks]);

    function resetClocks(config, round) {
        firedRef.current = null;
        setClocks(createClocks(config, round));
    }

    function restoreClocks(saved, loaded) {
        firedRef.current = null;
        setClocks(readClocks(saved, loaded));
    }

    return {
        clocks,
        timerLimits: limits,
        timedPlayer: isCounting ? player : null,
        turnTimeLeft: isCounting ? clocks.turn.left : null,
        resetClocks,
        restoreClocks,
    };
}

// Action warnings and free flags of the player who can act
function getActionWarnings(state, specs) {
    const agentKey = getCurrActivePlayer(state);
    if (!agentKey || !canUseCombatInteractions(state, agentKey)) {
        return null;
    }

    const nonAgentKey = getOtherEntity(agentKey);
    const warnings = {};
    const free = {};
    for (const key of [...getActions(state, agentKey), actionKeys.ASCEND]) {
        const info = getActionInfo(state, agentKey, nonAgentKey, key, specs);
        warnings[key] = info.warnings;
        free[key] = info.free;
    }

    return { agentKey, warnings, free };
}

export default function GameProvider({ children }) {
    const [gameSettings, setGameSettings] = useState(loadGameSettings);

    // Declare Game State
    const [game, setGameState] = useState(() => {
        const playerProgress = loadProgress();

        // try getting saved data
        try {
            const savedData = localStorage.getItem(storageKeys.CHECKPOINT);
            if (savedData) {
                const parsed = JSON.parse(savedData);
                let savedGame = {
                    ...createInitialGameState(),
                    ...parsed,
                    turnTimer: { ...INITIAL_TURN_TIMER, ...parsed?.turnTimer },
                    deathmatch: mergeDeathmatch(parsed?.deathmatch),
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

    // Every input saves the turn clocks
    const clocksRef = useRef(null);
    const setGame = useCallback((update) => {
        setGameState((prev) =>
            saveInputClocks(
                prev,
                typeof update === "function" ? update(prev) : update,
                clocksRef.current,
            ),
        );
    }, []);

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
                simSpecs: { ...post.simSpecs, keySim: null },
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
            if (
                isMatchOver(prev) ||
                !prev?.undoPile ||
                prev.undoPile.length <= 0
            ) {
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
                          celestialStar: null,
                          keySim: null,
                      }
                    : null,
                speed: prev.speed,
                paused: prev.paused,
            };
        });
    }

    function handleRedo() {
        setGame((prev) => {
            if (
                isMatchOver(prev) ||
                !prev?.redoPile ||
                prev.redoPile.length <= 0
            ) {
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
                          celestialStar: null,
                          keySim: null,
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

    // During a match
    function handleControllerChange(controllerKey, entityKey) {
        setGame((prev) => {
            const post = changeController(prev, entityKey, controllerKey);
            return post === prev
                ? prev
                : resetUndoRedoPile({ ...post, simGame: null });
        });
    }

    function handleResetGame() {
        setGame((prev) => {
            return resetGameState(prev);
        });
    }

    function handleHardResetGame() {
        // Never render a broken match while leaving
        setGame(createInitialGameState());

        // Clear again on exit, after any late save
        window.addEventListener("pagehide", clearStorage);
        clearStorage();

        // Reload clears everything kept in memory
        window.location.reload();
    }

    function handleStart() {
        turnTimer.resetClocks(game.turnTimer);
        setGame((prev) => {
            return startGame(prev);
        });
    }

    function handleRetry() {
        turnTimer.resetClocks(game.turnTimer);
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

    // Error message, null when the setup was loaded
    function handleSetupCode(code) {
        if (game.status !== turnStatus.SETUP) {
            return interfaceText.errors.codesOnlyInSetup;
        }

        const { game: loaded, error } = readSetupCode(code, game);
        if (error) {
            return error;
        }
        setGame(loaded);
        return null;
    }

    function handleTurnTimerChange(changes) {
        setGame((prev) =>
            prev.status !== turnStatus.SETUP || prev.progressMode
                ? prev
                : { ...prev, turnTimer: { ...prev.turnTimer, ...changes } },
        );
    }

    function handleTurnTimerToggle() {
        setGame((prev) =>
            prev.status !== turnStatus.SETUP || prev.progressMode
                ? prev
                : {
                      ...prev,
                      turnTimer: {
                          ...prev.turnTimer,
                          enabled: !prev.turnTimer?.enabled,
                      },
                  },
        );
    }

    function handleDeathmatchToggle() {
        setGame((prev) =>
            prev.status !== turnStatus.SETUP || prev.progressMode
                ? prev
                : {
                      ...prev,
                      deathmatch: {
                          ...prev.deathmatch,
                          enabled: !prev.deathmatch?.enabled,
                      },
                  },
        );
    }

    function handleChronomancerChange(changes) {
        setGame((prev) =>
            prev.status !== turnStatus.SETUP || prev.progressMode
                ? prev
                : {
                      ...prev,
                      chronomancer: { ...prev.chronomancer, ...changes },
                  },
        );
    }

    // Resets keep the master switch
    function handleDeathmatchReset() {
        setGame((prev) =>
            prev.status !== turnStatus.SETUP || prev.progressMode
                ? prev
                : {
                      ...prev,
                      deathmatch: {
                          ...INITIAL_DEATHMATCH,
                          enabled: prev.deathmatch.enabled,
                      },
                  },
        );
    }

    function handleDeathmatchChange(key, changes) {
        setGame((prev) =>
            prev.status !== turnStatus.SETUP || prev.progressMode
                ? prev
                : {
                      ...prev,
                      deathmatch: {
                          ...prev.deathmatch,
                          [key]: { ...prev.deathmatch[key], ...changes },
                      },
                  },
        );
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

    const speedBeforeInf = useRef(speedKeys.ONE);

    function handleInfSpeed() {
        if (game.speed === speedKeys.INF) {
            handleSpeedAbs(speedBeforeInf.current);
        } else {
            speedBeforeInf.current = game.speed;
            handleSpeedAbs(speedKeys.INF);
        }
    }

    function handleCelestialStars(entityKey, amount, starKey) {
        setGame((prev) => {
            let post = enactCelestial(prev, entityKey, starKey, amount);
            if (post === prev) {
                return prev;
            }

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

            return {
                ...post,
                simSpecs: { ...post.simSpecs, keySim: null },
            };
        });
    }

    function handleKeySim(entityKey, target) {
        setGame((prev) => ({
            ...prev,
            simSpecs: {
                ...prev.simSpecs,
                // The same key again ends the simulation
                keySim:
                    getKeySim(prev, entityKey) === target
                        ? null
                        : {
                              entityKey,
                              target,
                              setAt: `${prev.roundCount}|${prev.roundIndex}`,
                          },
            },
        }));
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
                          celestialStar: null,
                          keySim: null,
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

        const tick = getNextTick(game);
        if (!tick) {
            return;
        }

        if (tick.step) {
            const timer = setTimeout(() => {
                setGame((prev) => ({
                    ...tick.step.state,
                    speed: prev.speed,
                    paused: prev.paused,
                    simSpecs: prev.simSpecs,
                }));
            }, tick.step.delay * gameSpeeds[game.speed].mod);

            return () => clearTimeout(timer);
        }

        const targetKey = tick.aiKey;
        const nonTargetKey = getOtherEntity(targetKey);
        const activePlayer = game.entities[targetKey];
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
                        simSpecs: prev.simSpecs,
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
            // Invalidate the pending request
            aiRequestRef.current++;
        };
    }, [
        game.status,
        game.roundIndex,
        game.roundQueue,
        game.playerQueue,
        game.starQueue,
        game.paused,
        game.aiQueue,
        game.entities,
        game.history,
    ]);

    // Save Game
    useEffect(() => {
        // Progression Data
        if (game.progressStatus) {
            try {
                localStorage.setItem(
                    storageKeys.PROGRESSION,
                    JSON.stringify(game.progressStatus),
                );
            } catch (error) {
                console.error("Failed to save progression:", error);
            }
        }

        // Match Data
        try {
            // Save the state before any undoable action was taken
            const baseGame = game.undoPile?.[0] ?? game;

            localStorage.setItem(
                storageKeys.CHECKPOINT,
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
        } catch (error) {
            console.error("Failed to save game checkpoint:", error);
        }
    }, [game]);

    // Game settings
    useEffect(() => {
        try {
            localStorage.setItem(
                storageKeys.SETTINGS,
                JSON.stringify(gameSettings),
            );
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
    const timelineSims = gameSettings.timelineSimulations;
    const shiftSims = gameSettings.shiftSimulations;
    const hoverCell =
        canPreview && timelineSims ? (game.simSpecs?.hoverCell ?? null) : null;
    const hoverAction = hoverSims ? game.simSpecs?.action : null;
    const hoverBlasphemy = hoverSims ? game.simSpecs?.blasphemy : null;
    const hoverStar =
        hoverSims &&
        game.simSpecs?.celestialStar?.entityKey === getCurrActivePlayer(game)
            ? game.simSpecs?.celestialStar?.starKey
            : null;
    const keySim = getKeySim(game, getCurrActivePlayer(game));

    // Hovers are shown over the key simulation
    const shownSim =
        hoverAction || hoverBlasphemy || hoverStar || keySim === null
            ? {
                  action: hoverAction,
                  blasphemy: hoverBlasphemy,
                  celestialStar: hoverStar,
                  celestialAmount: hoverStar
                      ? game.simSpecs.celestialStar.amount
                      : null,
              }
            : getTargetSpecs(game, getCurrActivePlayer(game), keySim);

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
        const shiftTarget =
            canPreview && shiftSims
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
            canPreview: canPreview && (timelineSims || shiftSims),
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
        timelineSims,
        shiftSims,
    ]);

    function handleTimelineHover(cell) {
        if (!timelineSims) {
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
        if (!shiftSims) {
            return;
        }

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
            ...applyCommand(prev, player, command),
            simGame: null,
        };

        return canUseCombatInteractions(post, player)
            ? addToUndoPile(prev, post)
            : resetUndoRedoPile(post);
    }

    const planner = usePlanner(game, setGame, applyRealCommand);
    const turnTimer = useTurnTimer(game, {
        clocksRef,
        stopped:
            (gameSettings.pauseStopsTimer && game.paused) ||
            !!planner.plan?.autoPlay,
        onTimeout: (player) =>
            setGame((prev) =>
                resetUndoRedoPile({ ...timeout(prev, player), simGame: null }),
            ),
        onFullTimeout: (player, isBoth) =>
            setGame((prev) =>
                resetUndoRedoPile({
                    ...fullTimeout(prev, player, isBoth),
                    simGame: null,
                }),
            ),
    });
    const historyPreview = useHistoryPreview(game, () =>
        setGame((prev) =>
            isMatchOver(prev) ? prev : { ...prev, paused: true },
        ),
    );
    const canExportMatch =
        !!game.matchStart && (game.paused || isMatchOver(game));
    const canImportMatch =
        game.status === turnStatus.SETUP || isMatchOver(game);
    const canPlayFromHere =
        !game.progressMode &&
        !!historyPreview.historySelectedState &&
        !isMatchOver(historyPreview.historySelectedState);

    const pastState = historyPreview.historySelectedState;
    const restoresTimes = !!getSavedClocks(pastState);
    const pastClocks = useMemo(
        () => (pastState ? getPastClocks(pastState) : null),
        [pastState],
    );
    const shownClocks = pastState
        ? { ...pastClocks, clocksGame: pastState }
        : {
              clocksGame: game,
              clocks: turnTimer.clocks,
              timerLimits: turnTimer.timerLimits,
              timedPlayer: turnTimer.timedPlayer,
              turnTimeLeft: turnTimer.turnTimeLeft,
          };

    function handleMatchExport() {
        if (!canExportMatch) {
            return;
        }
        const { name, data } = createMatchFile(game, turnTimer.clocks);
        downloadJson(name, data);
    }

    // Error message, null when the match was loaded
    function handleMatchImport(text) {
        if (!canImportMatch) {
            return interfaceText.errors.importUnavailable;
        }

        const { game: loaded, clocks, error } = readMatchFile(text, game);
        if (error) {
            return error;
        }

        planner.handlePlanReset();
        turnTimer.restoreClocks(clocks, loaded);
        // Imported inputs keep only their own clocks
        setGameState(loaded);
        if (isMatchOver(loaded)) {
            historyPreview.openHistory(loaded);
        }
        return null;
    }

    // The selected History step becomes the match
    function handlePlayFromHere() {
        if (!canPlayFromHere) {
            return;
        }

        const state = historyPreview.historySelectedState;
        historyPreview.handleHistorySelect(null);
        turnTimer.restoreClocks(getSavedClocks(state), state);
        setGame((prev) => ({
            ...state,
            matchStart: prev.matchStart,
            progressStatus: prev.progressStatus,
            newcomer: prev.newcomer,
            speed: prev.speed,
            paused: true,
            undoPile: [],
            redoPile: [],
            aiQueue: [],
            simGame: null,
            simSpecs: null,
        }));
    }

    // Select another step of an open panel; infinite directions go to the ends
    function handleStepBrowse(direction, { plannerOpen, historyOpen }) {
        const { plan } = planner;
        const { historySelected } = historyPreview;
        const canPlan = plannerOpen && !!plan;
        const planSelected = canPlan && plan.selected !== null;

        // The panel with a selected step goes first
        const usesPlanner =
            canPlan && (planSelected || !(historyOpen && historySelected));
        if (!usesPlanner && !historyOpen) {
            return;
        }

        const targets = usesPlanner
            ? planner.getPlanTargets()
            : getHistoryTargets(game);
        const index = usesPlanner
            ? targets.indexOf(plan.selected)
            : findHistoryTarget(targets, historySelected);
        const next = !Number.isFinite(direction)
            ? direction < 0
                ? 0
                : targets.length - 1
            : index === -1
              ? direction < 0
                  ? targets.length - 1
                  : 0
              : index + direction;

        if (targets[next] === undefined || next === index) {
            return;
        }

        if (usesPlanner) {
            historyPreview.handleHistorySelect(null);
            planner.handlePlanSelect(targets[next]);
        } else {
            planner.handlePlanSelect(null);
            historyPreview.handleHistorySelect(targets[next]);
        }
    }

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
            ...shownSim,
            target: hoverCell ?? (game.simSpecs?.shift ? shiftSpec : null),
        });
    }, [
        game,
        planner.planSelectedState,
        historyPreview.historySelectedState,
        hoverSims,
        timelineSims,
    ]);

    const simSource = planner.planSelectedState
        ? simSourceKeys.PLANNER
        : historyPreview.historySelectedState
          ? simSourceKeys.HISTORY
          : !simGame
            ? null
            : hoverCell
              ? simSourceKeys.TIMELINE
              : Object.values(shownSim).some(Boolean)
                ? simSourceKeys.ACTION
                : simSourceKeys.SHIFT;

    const actionWarnings = useMemo(() => {
        const specs = { target: game.simSpecs?.shift ? shiftSpec : null };
        return getActionWarnings(game, specs);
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
    // The action panel follows selected steps, not timeline hovers
    const panelState = swapsTimeline ? shownState : null;
    const panelWarnings = useMemo(
        () =>
            panelState ? getActionWarnings(panelState, { target: null }) : null,
        [panelState],
    );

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
            panelGame: { ...(panelState ?? game), simGame: null },
            panelActionWarnings: panelState ? panelWarnings : actionWarnings,
            timeline: swapsTimeline ? shownTimeline : timeline,
            handleTimelineHover: unlessSwapped(handleTimelineHover),
            handleTimelineTarget: unlessSwapped(handleTimelineTarget),
            handleTimelineStep: unlessSwapped(handleTimelineStep),
            setGame,
            gameSettings,
            setGameSettings,
            handleAction: unlessShown(handleAction),
            handleAiChange,
            handleControllerChange: unlessShown(handleControllerChange),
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
            handleInfSpeed,
            handleUndo,
            handleRedo,
            handleCelestialStars: unlessShown(handleCelestialStars),
            handleBlasphemy: unlessShown(handleBlasphemy),
            handleEdict: unlessShown(handleEdict),
            handleKeySim: unlessShown(handleKeySim),
            handleSetupProgression,
            handleRetry,
            handleContinue,
            handleWhoStartsToggle,
            handleResetProgression,
            handleSetupCode,
            handleTurnTimerChange,
            handleTurnTimerToggle,
            handleChronomancerChange,
            handleDeathmatchChange,
            handleDeathmatchToggle,
            handleDeathmatchReset,
            ...shownClocks,
            ...planner,
            ...historyPreview,
            handlePlayback: () => {
                planner.handlePlanSelect(null);
                historyPreview.handlePlayback();
            },
            canExportMatch,
            canImportMatch,
            canPlayFromHere,
            restoresTimes,
            handleMatchExport,
            handleMatchImport,
            handlePlayFromHere,
            handleStepBrowse,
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
            turnTimer.clocks,
            turnTimer.timedPlayer,
        ],
    );

    return (
        <GameContext.Provider value={contextValue}>
            {children}
        </GameContext.Provider>
    );
}
