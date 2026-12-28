import { centralAIManagement } from "./aiControllers.js";
import {
    canUseAction,
    canUseCombatInteractions,
    createBaseEntity,
    createInitialGameState,
    distributePoints,
    extractEntity,
    getBenediction,
    getCurrActivePlayer,
    getDeathmatchLimit,
    getDefilement,
    getDisgrace,
    getEntityDamageBonus,
    getEntityDef,
    getEntityDR,
    getEntityElement,
    getEntityFragility,
    getEntityStr,
    getEntityWeakness,
    getFortitude,
    getGrace,
    getMalediction,
    getOtherEntity,
    getRevelation,
    getTotalEnlit,
    getVirtue,
    isEdictUnlocked,
    isElementActive,
    isChronomancerOn,
    hasTimeImmemorial,
    isTurnTimerOn,
    replaceEntity,
} from "./entities.js";
import {
    actionKeys,
    aiKeys,
    blasphemyKeys,
    chronoModeKeys,
    commandKeys,
    deathmatchKeys,
    edictKeys,
    effectKeys,
    elementalKeys,
    entityKeys,
    entryTypes,
    eventKeys,
    eyeKeys,
    fileKeys,
    starfallPhases,
    moonKeys,
    choirKeys,
    runeKeys,
    sdmKeys,
    turnStatus,
    whoStartsKeys,
} from "./enums.js";
import {
    ATTRIBUTE_NAMES,
    CELESTIAL_KEYS,
    coloredStars,
    constants,
    DEATHMATCH_TIMED,
    CHRONO_TYPES,
    INITIAL_CHRONOMANCER,
    INITIAL_DEATHMATCH,
    INITIAL_TURN_TIMER,
    playerMap,
    presetAi,
    SETUP_CODE_CHRONO_FLAGS,
    SETUP_CODE_CHRONO_MODES,
    SETUP_CODE_FORMAT,
    SETUP_CODE_MODES,
    SETUP_CODE_PENALTIES,
    SETUP_CODE_STARTS,
    SETUP_CODE_TIMER,
} from "./constants.js";
import { interfaceText } from "./language.js";
import { getFileStamp, isSaveCompatible, formatText } from "./general.js";
import {
    DESCRIPTIONS,
    describeEvent,
    getCellLabel,
    getSubphaseLabel,
} from "./dictionary.js";
import { applyCommand, getStepKey, REPLAYERS } from "./interactions.js";
import {
    getCell,
    getLogCell,
    isSameCell,
    isSamePhase,
    STARFALL_PHASES,
} from "./cells.js";
import { startGame, stepTurn } from "./turnManagement.js";

const MAX_AUTO_STEPS = 2000;
const MAX_AI_COMMANDS = 30;

export function advanceToInput(state) {
    let sim = state;
    for (let i = 0; i < MAX_AUTO_STEPS; i++) {
        const step = stepTurn(sim);
        if (!step) {
            return sim;
        }
        sim = step.state;
    }
    return sim;
}

export function getInputPlayer(state) {
    if (state?.status !== turnStatus.ONGOING) {
        return null;
    }
    const player = getCurrActivePlayer(state);
    return player && canUseCombatInteractions(state, player, true, false)
        ? player
        : null;
}

export function isAscended(entity) {
    return (
        !!entity.states[effectKeys.ASCENDANCE_OF_SPIRIT] ||
        !!entity.states[effectKeys.BOUNDARY_OF_SELF]
    );
}

export function canApplyCommand(state, key, command) {
    const entity = extractEntity(state, key);

    switch (command?.type) {
        case commandKeys.USE_ACTION:
            return canUseAction(state, key, command.field);
        case commandKeys.EXPUNGE_BLAS: {
            const blas = entity[effectKeys.CODEX_OF_BLASPHEMY]?.[command.field];
            return !!blas && blas !== blasphemyKeys.NONE;
        }
        case commandKeys.SET_CONSTELLATION:
            return (
                entity[effectKeys.CONSTELLATION] +
                    entity[effectKeys.AZURE_CONSTELLATION] +
                    entity[effectKeys.CRIMSON_CONSTELLATION] >
                0
            );
        case commandKeys.USE_CELESTIAL_STARS:
            return command.field === effectKeys.STARS_OF_APOCALYPSE
                ? entity[effectKeys.STARS_OF_APOCALYPSE] > 0 &&
                      getTotalEnlit(entity) > 1
                : entity[effectKeys.STARS_OF_GENESIS] > 0;
        case commandKeys.SET_ELEMENT:
            return (
                !!entity.states[effectKeys.SELENIAN] &&
                !isElementActive(entity, elementalKeys.SHATTERED)
            );
        case commandKeys.TOGGLE_EDICT:
            return isAscended(entity) && isEdictUnlocked(entity, command.field);
        case commandKeys.SET_EDICTS:
            return !!entity.states[effectKeys.ASCENDANCE_OF_SPIRIT];
        case commandKeys.ASSIGN_STARS:
            return !!entity.states[effectKeys.STARGAZER];
        default:
            return false;
    }
}

export function applyStep(state, key, command) {
    return advanceToInput(applyCommand(state, key, command));
}

export function advanceBySegment(state) {
    let sim = state;
    const segments = [];
    for (let i = 0; i < MAX_AUTO_STEPS; i++) {
        const historyStart = sim.history?.length ?? 0;
        const before = getCell(sim);
        const step = stepTurn(sim);
        if (!step) {
            break;
        }
        sim = step.state;

        const last = segments.at(-1);
        const cell = getLogCell(before, getCell(sim), last?.cell);

        const events = (sim.history ?? []).slice(historyStart);
        if (last && isSameCell(last.cell, cell)) {
            last.events.push(...events);
            last.state = sim;
        } else {
            segments.push({ cell, events, state: sim });
        }
    }
    return { state: sim, segments };
}

export function runPlan(base, steps) {
    const { state: start, segments: prelude } = advanceBySegment(base);
    let sim = start;
    let stopped = false;

    const results = steps.map((step) => {
        if (stopped) {
            return { status: "skipped" };
        }

        const player = getInputPlayer(sim);
        const cell = getCell(sim);
        let reason = null;
        if (!player) {
            reason = interfaceText.planner.noOneCanAct;
        } else if (player !== step.player) {
            reason = interfaceText.planner.notThisPlayer;
        } else if (!canApplyCommand(sim, player, step.command)) {
            reason = interfaceText.planner.notAvailable;
        }

        if (reason) {
            stopped = true;
            return { status: "invalid", reason, cell, before: sim };
        }

        const historyStart = sim.history?.length ?? 0;
        const applied = applyCommand(sim, player, step.command);
        const { state: after, segments } = advanceBySegment(applied);
        const own = isSameCell(segments[0]?.cell, cell)
            ? segments.shift()
            : null;
        const result = {
            status: "valid",
            cell,
            before: sim,
            state: after,
            events: [
                ...(applied.history ?? []).slice(historyStart),
                ...(own?.events ?? []),
            ],
            segments,
        };
        sim = after;
        return result;
    });

    return {
        start,
        prelude,
        results,
        end: sim,
        nextPlayer: getInputPlayer(sim),
    };
}

export function buildTimeline(planRun, steps) {
    const items = planRun.prelude.map((segment, i) => ({
        kind: "auto",
        id: `prelude-${i}`,
        ...segment,
    }));
    steps.forEach((step, index) => {
        const result = planRun.results[index];
        items.push({
            kind: "step",
            id: step.id,
            cell: result?.cell,
            step,
            index,
        });
        (result?.segments ?? []).forEach((segment, i) =>
            items.push({ kind: "auto", id: `${step.id}-${i}`, ...segment }),
        );
    });

    const groups = [];
    for (const item of items) {
        const last = groups.at(-1);
        if (last && (!item.cell || isSamePhase(item.cell, last.cell))) {
            last.items.push(item);
        } else {
            groups.push({
                id: item.id,
                cell: item.cell,
                items: [item],
            });
        }
    }
    return groups;
}

// Values that identify a point of a match
function getPoint(state) {
    return {
        status: state.status,
        historyLength: state.history?.length ?? 0,
        cell: getCell(state),
        entities: state.entities,
        btt: state.btt,
        ...(state.timeShift ? { timeShift: state.timeShift } : {}),
    };
}

export function isSamePoint(a, b) {
    return (
        !!a &&
        !!b &&
        a.status === b.status &&
        (a.history?.length ?? 0) === (b.history?.length ?? 0) &&
        isSameCell(getCell(a), getCell(b)) &&
        JSON.stringify(a.entities) === JSON.stringify(b.entities) &&
        JSON.stringify(a.btt) === JSON.stringify(b.btt) &&
        JSON.stringify(a.timeShift ?? null) ===
            JSON.stringify(b.timeShift ?? null)
    );
}

export async function suggestCommands(state, key, controller) {
    let sim = replaceEntity(
        { ...state, aiQueue: [] },
        { ...extractEntity(state, key), controller },
        key,
    );
    const startCell = getCell(sim);
    const commands = [];

    while (commands.length < MAX_AI_COMMANDS) {
        const queue = extractEntity(sim, key).states[effectKeys.ANOINTED_PROXY]
            ? [{ type: commandKeys.USE_ACTION, field: actionKeys.JUDGEMENT }]
            : ((await centralAIManagement(sim, key, getOtherEntity(key)))
                  .aiQueue ?? []);

        if (queue.length === 0) {
            break;
        }

        let progressed = false;
        for (const command of queue) {
            if (!canApplyCommand(sim, key, command)) {
                continue;
            }

            const next = { ...applyStep(sim, key, command), aiQueue: [] };
            if (
                command.type !== commandKeys.USE_ACTION &&
                JSON.stringify(next.entities) ===
                    JSON.stringify(sim.entities) &&
                JSON.stringify(next.btt) === JSON.stringify(sim.btt)
            ) {
                continue;
            }

            commands.push(command);
            progressed = true;
            sim = next;

            if (
                getInputPlayer(sim) !== key ||
                !isSameCell(getCell(sim), startCell)
            ) {
                return commands;
            }
        }

        if (!progressed) {
            break;
        }
    }

    return commands;
}

// Turn clocks at the last input of a state, undefined when they weren't saved
export function getSavedClocks(state) {
    return state?.inputLog?.at(-1)?.clocks;
}

// Turn clocks of the inputs added after prev
export function saveInputClocks(prev, post, clocks) {
    const known = prev?.inputLog?.length ?? 0;
    const inputLog = post?.inputLog ?? [];
    if (!clocks || !isTurnTimerOn(post) || inputLog.length <= known) {
        return post;
    }
    return {
        ...post,
        inputLog: inputLog.map((input, i) =>
            i < known || input.clocks ? input : { ...input, clocks },
        ),
    };
}

export function areClocksValid(clocks) {
    const isTime = (value) =>
        value === null || (Number.isFinite(value) && value >= 0);
    const isShift = (value) => value === undefined || Number.isFinite(value);
    const turn = clocks?.turn;
    return (
        Number.isInteger(clocks?.round) &&
        Object.values(entityKeys).every(
            (key) => isTime(clocks[key]?.bank) && isShift(clocks[key]?.applied),
        ) &&
        (turn === null ||
            (typeof turn?.key === "string" &&
                isOneOf(entityKeys, turn.player) &&
                isTime(turn.left) &&
                isShift(turn.applied) &&
                (turn.full === undefined || isTime(turn.full))))
    );
}

// Null end when an input can't be replayed
function replayInputs(matchStart, inputLog) {
    const cellEnds = [];
    const inputStates = [];
    const timeline = [{ state: matchStart }];
    let sim = matchStart;

    // Up to the next input, or to the step where it was made
    const advance = (stepKey) => {
        for (let i = 0; i < MAX_AUTO_STEPS; i++) {
            if (stepKey && getStepKey(sim) === stepKey) {
                return;
            }
            const step = stepTurn(sim);
            if (!step) {
                return;
            }
            sim = step.state;
            cellEnds[(sim.phaseLog?.length ?? 0) - 1] = sim;
            timeline.push({ state: sim });
        }
    };

    for (const input of inputLog) {
        advance(input.stepKey);
        const replay = REPLAYERS[input.fn];
        if (!replay) {
            return { end: null, cellEnds, inputStates, timeline };
        }
        const cell = getCell(sim);
        sim = saveInputClocks(
            sim,
            replay(sim, input.player, ...input.args),
            input.clocks,
        );
        inputStates.push(sim);
        timeline.push({ state: sim, input, cell });
    }
    advance();

    return { end: sim, cellEnds, inputStates, timeline };
}

export function replayMatch(game) {
    if (!game?.matchStart) {
        return null;
    }

    const { end, ...replay } = replayInputs(
        game.matchStart,
        game.inputLog ?? [],
    );
    return { ...replay, valid: isSamePoint(end, advanceToInput(game)) };
}

// === Match and plan files ===

const FILE_PREFIX = "simple-game";
const RESULT_NAMES = {
    [turnStatus.VICTORY]: "p1-wins",
    [turnStatus.DEFEAT]: "p2-wins",
    [turnStatus.DRAW]: "draw",
};
// Player data and values that only matter while playing
const UNSAVED_KEYS = [
    "progressStatus",
    "newcomer",
    "undoPile",
    "redoPile",
    "aiQueue",
    "simGame",
    "simSpecs",
];
const CONSTELLATIONS = [
    effectKeys.CONSTELLATION,
    effectKeys.AZURE_CONSTELLATION,
    effectKeys.CRIMSON_CONSTELLATION,
];

const isObject = (value) =>
    !!value && typeof value === "object" && !Array.isArray(value);
const isOneOf = (keys, value) => Object.values(keys).includes(value);

export function createMatchFile(game, clocks) {
    const end = advanceToInput(game);
    const matchStart = Object.fromEntries(
        Object.entries(game.matchStart).filter(
            ([key]) => !UNSAVED_KEYS.includes(key),
        ),
    );

    // Progression Mode ignores both options
    const options = game.progressMode
        ? {
              progressMode: false,
              turnTimer: { ...matchStart.turnTimer, enabled: false },
              deathmatch: { ...matchStart.deathmatch, enabled: false },
          }
        : {};

    return {
        name: `${FILE_PREFIX}-${getFileStamp()}-r${game.roundCount}-${RESULT_NAMES[game.status] ?? "ongoing"}.json`,
        data: {
            type: fileKeys.MATCH,
            version: createInitialGameState().ivn,
            matchStart: { ...matchStart, ...options },
            inputLog: game.inputLog ?? [],
            clocks,
            end: getPoint(end),
        },
    };
}

export function createPlanFile(steps, round) {
    return {
        name: `${FILE_PREFIX}-plan-${getFileStamp()}-r${round}-${steps.length}-${steps.length === 1 ? "step" : "steps"}.json`,
        data: {
            type: fileKeys.PLAN,
            version: createInitialGameState().ivn,
            steps: steps.map(({ player, command, source }) => ({
                player,
                command,
                source,
            })),
        },
    };
}

function parseFile(text, type) {
    let data;
    try {
        data = JSON.parse(text);
    } catch {
        return { error: interfaceText.errors.invalidJson };
    }

    if (data?.type === type) {
        return { data };
    }
    if (data?.type === fileKeys.PLAN) {
        return { error: interfaceText.errors.isPlanFile };
    }
    if (data?.type === fileKeys.MATCH) {
        return {
            error: interfaceText.errors.isMatchFile,
        };
    }
    return { error: interfaceText.errors.otherFile };
}

// Same text for equal values, whatever the order of their keys
function toSortedJson(value) {
    return JSON.stringify(value, (_, item) =>
        isObject(item)
            ? Object.fromEntries(
                  Object.entries(item).sort(([a], [b]) => (a < b ? -1 : 1)),
              )
            : item,
    );
}

// Options of a file: missing ones take their default, null when one is invalid
function readOptions(saved, defaults, getLimit = () => Infinity) {
    if (saved === undefined) {
        return defaults;
    }
    if (!isObject(saved)) {
        return null;
    }

    const options = {};
    for (const [key, base] of Object.entries(defaults)) {
        const value = saved[key] ?? base;
        const isValid =
            typeof base === "number"
                ? Number.isSafeInteger(value) &&
                  value >= 0 &&
                  value <= getLimit(key)
                : typeof value === typeof base;
        if (!isValid) {
            return null;
        }
        options[key] = value;
    }
    return options;
}

export function readDeathmatch(saved = {}) {
    if (!isObject(saved)) {
        return null;
    }

    const { enabled } = INITIAL_DEATHMATCH;
    const deathmatch = readOptions({ enabled: saved.enabled }, { enabled });
    for (const key of Object.values(deathmatchKeys)) {
        const penalty = readOptions(
            saved[key],
            INITIAL_DEATHMATCH[key],
            (field) => getDeathmatchLimit(key, field),
        );
        if (!deathmatch || !penalty) {
            return null;
        }
        deathmatch[key] = penalty;
    }
    return deathmatch;
}

// Chronomancer options of a file, null when one is invalid
export function readChronomancer(saved = INITIAL_CHRONOMANCER) {
    if (!isObject(saved) || !isObject(saved.multipliers)) {
        return null;
    }

    const { multipliers, mode, ...flat } = INITIAL_CHRONOMANCER;
    const options = readOptions(
        Object.fromEntries(Object.keys(flat).map((key) => [key, saved[key]])),
        flat,
    );
    const types = Object.keys(multipliers);
    const isValid =
        !!options &&
        isOneOf(chronoModeKeys, saved.mode) &&
        types.every(
            (type) =>
                Number.isFinite(saved.multipliers[type]) &&
                saved.multipliers[type] >= 0,
        );

    return isValid
        ? {
              ...options,
              mode: saved.mode ?? mode,
              multipliers: Object.fromEntries(
                  types.map((type) => [type, saved.multipliers[type]]),
              ),
          }
        : null;
}

// Player built from the setup choices of a file, null when one is invalid
function readPlayer(saved, entityKey) {
    const { controller, statDistributionMode, attributes, states } =
        saved ?? {};
    const points = ATTRIBUTE_NAMES.map((attr) => attributes?.[attr]?.points);
    const unspentPoints =
        constants.INITIAL_POINTS_AVAILABLE -
        points.reduce((sum, value) => sum + value, 0);
    const isTutorial = !!states?.[effectKeys.TUTORIAL];

    if (
        !Object.hasOwn(presetAi, controller ?? "") ||
        !isOneOf(sdmKeys, statDistributionMode) ||
        !points.every((value) => Number.isInteger(value) && value >= 0) ||
        unspentPoints < 0 ||
        (isTutorial &&
            (entityKey !== entityKeys.PLAYER_TWO ||
                controller !== aiKeys.BLOODKNIGHT))
    ) {
        return null;
    }

    const base = createBaseEntity();
    const player = distributePoints(
        {
            ...base,
            unspentPoints,
            attributes: Object.fromEntries(
                ATTRIBUTE_NAMES.map((attr, i) => [
                    attr,
                    { ...base.attributes[attr], points: points[i] },
                ]),
            ),
        },
        sdmKeys.CUSTOM,
    );
    return {
        ...player,
        controller,
        statDistributionMode,
        states: { ...player.states, [effectKeys.TUTORIAL]: isTutorial },
    };
}

// Match start built by the game from the setup choices of a file, null when one is invalid
function readMatchStart(saved) {
    const playerOne = readPlayer(
        saved?.entities?.[entityKeys.PLAYER_ONE],
        entityKeys.PLAYER_ONE,
    );
    const playerTwo = readPlayer(
        saved?.entities?.[entityKeys.PLAYER_TWO],
        entityKeys.PLAYER_TWO,
    );
    const turnTimer = readOptions(saved?.turnTimer, INITIAL_TURN_TIMER);
    const deathmatch = readDeathmatch(saved?.deathmatch);
    const chronomancer = readChronomancer(saved?.chronomancer);

    if (
        !playerOne ||
        !playerTwo ||
        !turnTimer ||
        !deathmatch ||
        !chronomancer ||
        !isOneOf(entityKeys, saved.startingPlayer)
    ) {
        return null;
    }

    return startGame({
        ...createInitialGameState(),
        // The same values as the starting player
        whoStarts: saved.startingPlayer,
        turnTimer,
        deathmatch,
        chronomancer,
        entities: {
            [entityKeys.PLAYER_ONE]: playerOne,
            [entityKeys.PLAYER_TWO]: playerTwo,
        },
    }).matchStart;
}

// === Setup Codes ===
const toCodeSection = (...values) => values.join(".");

function getPlayerCode(entity) {
    const { controller, statDistributionMode, attributes } = entity;
    const values = SETUP_CODE_MODES[statDistributionMode]
        ? [SETUP_CODE_MODES[statDistributionMode]]
        : ATTRIBUTE_NAMES.map((attr) => attributes[attr].points);
    return toCodeSection(controller.toUpperCase(), ...values);
}

function getPenaltyCode(penalty, { name, fields, hasMultiplier }) {
    return toCodeSection(
        name,
        ...fields.map((field) => penalty[field]),
        ...(hasMultiplier && penalty.multiplier ? ["M"] : []),
    );
}

// Decimals use a comma, since dots separate the values
function getChronoCode({ mode, multipliers, ...options }) {
    return toCodeSection(
        "CHRONO",
        SETUP_CODE_CHRONO_MODES[mode],
        ...CHRONO_TYPES.map((type) =>
            String(multipliers[type]).replace(".", ","),
        ),
        ...Object.entries(SETUP_CODE_CHRONO_FLAGS)
            .filter(([key]) => options[key])
            .map(([, name]) => name),
    );
}

export function createSetupCode(game) {
    const { turnTimer, deathmatch, chronomancer } = game;
    const penalties = Object.entries(SETUP_CODE_PENALTIES).filter(
        ([key]) =>
            deathmatch[key].enabled &&
            (turnTimer.enabled || !DEATHMATCH_TIMED.includes(key)),
    );

    return [
        `S${SETUP_CODE_FORMAT}`,
        getPlayerCode(extractEntity(game, entityKeys.PLAYER_ONE)),
        getPlayerCode(extractEntity(game, entityKeys.PLAYER_TWO)),
        SETUP_CODE_STARTS[game.whoStarts],
        ...(turnTimer.enabled
            ? [
                  toCodeSection(
                      "T",
                      ...SETUP_CODE_TIMER.map((field) => turnTimer[field]),
                  ),
              ]
            : []),
        ...(isChronomancerOn(game)
            ? [
                  getChronoCode({
                      ...chronomancer,
                      timeImmemorial: hasTimeImmemorial(game),
                  }),
              ]
            : []),
        ...(deathmatch.enabled
            ? [
                  "DM",
                  ...penalties.map(([key, config]) =>
                      getPenaltyCode(deathmatch[key], config),
                  ),
              ]
            : []),
    ].join("-");
}

export function isSetupCode(text) {
    return /^S\d+(-|$)/i.test(text.trim());
}

// Named numbers of a code section, null when one is invalid
function readCodeValues(values, fields, getLimit = () => Infinity) {
    const numbers = values.map((value) =>
        /^\d+$/.test(value) ? Number(value) : NaN,
    );
    const isValid =
        numbers.length === fields.length &&
        numbers.every(
            (value, i) =>
                Number.isSafeInteger(value) && value <= getLimit(fields[i]),
        );
    return isValid
        ? Object.fromEntries(fields.map((field, i) => [field, numbers[i]]))
        : null;
}

function readPlayerCode(section = "", entityKey) {
    const [name, ...values] = section.split(".");
    const controller = Object.keys(presetAi).find(
        (key) => key.toUpperCase() === name,
    );
    if (!controller) {
        return null;
    }

    const mode = Object.keys(SETUP_CODE_MODES).find(
        (key) => values.length === 1 && SETUP_CODE_MODES[key] === values[0],
    );
    if (mode === sdmKeys.BEST && controller === aiKeys.HUMAN) {
        return null;
    }

    const points = mode ? null : readCodeValues(values, ATTRIBUTE_NAMES);
    if (!mode && !points) {
        return null;
    }

    const attributes = mode
        ? distributePoints(createBaseEntity(), mode, presetAi[controller].best)
              .attributes
        : Object.fromEntries(
              ATTRIBUTE_NAMES.map((attr) => [attr, { points: points[attr] }]),
          );
    return readPlayer(
        {
            controller,
            statDistributionMode: mode ?? sdmKeys.CUSTOM,
            attributes,
        },
        entityKey,
    );
}

// Penalties of a code by key, null when one is invalid
function readPenaltyCodes(sections, hasTimer) {
    const penalties = {};
    for (const section of sections) {
        const [name, ...values] = section.split(".");
        const key = Object.keys(SETUP_CODE_PENALTIES).find(
            (penaltyKey) => SETUP_CODE_PENALTIES[penaltyKey].name === name,
        );
        if (
            !key ||
            penalties[key] ||
            (!hasTimer && DEATHMATCH_TIMED.includes(key))
        ) {
            return null;
        }

        const { fields, hasMultiplier } = SETUP_CODE_PENALTIES[key];
        const multiplier = !!hasMultiplier && values.at(-1) === "M";
        const numbers = readCodeValues(
            multiplier ? values.slice(0, -1) : values,
            fields,
            (field) => getDeathmatchLimit(key, field),
        );
        if (!numbers) {
            return null;
        }
        penalties[key] = {
            ...numbers,
            ...(hasMultiplier ? { multiplier } : {}),
        };
    }
    return penalties;
}

// Chronomancer options of a code, null when one is invalid
function readChronoCode(section) {
    const [, modeName, ...values] = section.split(".");
    const mode = Object.keys(SETUP_CODE_CHRONO_MODES).find(
        (key) => SETUP_CODE_CHRONO_MODES[key] === modeName,
    );
    const multipliers = values.slice(0, CHRONO_TYPES.length);
    const flags = values.slice(CHRONO_TYPES.length);
    const flagNames = Object.values(SETUP_CODE_CHRONO_FLAGS);

    if (
        !mode ||
        multipliers.length !== CHRONO_TYPES.length ||
        !multipliers.every((value) => /^\d{1,9}(,\d)?$/.test(value)) ||
        !flags.every((flag, i) => {
            return flagNames.includes(flag) && flags.indexOf(flag) === i;
        })
    ) {
        return null;
    }

    return {
        mode,
        multipliers: Object.fromEntries(
            CHRONO_TYPES.map((type, i) => [
                type,
                Number(multipliers[i].replace(",", ".")),
            ]),
        ),
        ...Object.fromEntries(
            Object.entries(SETUP_CODE_CHRONO_FLAGS).map(([key, name]) => [
                key,
                flags.includes(name),
            ]),
        ),
    };
}

// Setup of a code on top of the current one: { game } or { error }
export function readSetupCode(text, current) {
    const [format, playerOneCode, playerTwoCode, starts, ...options] = text
        .trim()
        .toUpperCase()
        .split("-");
    if (format !== `S${SETUP_CODE_FORMAT}`) {
        return { error: interfaceText.errors.codeFromOtherVersion };
    }

    const playerOne = readPlayerCode(playerOneCode, entityKeys.PLAYER_ONE);
    const playerTwo = readPlayerCode(playerTwoCode, entityKeys.PLAYER_TWO);
    const whoStarts = Object.values(whoStartsKeys).find(
        (key) => SETUP_CODE_STARTS[key] === starts,
    );

    const hasTimer = options[0]?.split(".")[0] === "T";
    const timer = hasTimer
        ? readCodeValues(options.shift().split(".").slice(1), SETUP_CODE_TIMER)
        : {};
    // Chronomancer needs the turn timer
    const hasChrono = hasTimer && options[0]?.split(".")[0] === "CHRONO";
    const chrono = hasChrono ? readChronoCode(options.shift()) : {};
    const hasDeathmatch = options[0] === "DM";
    const penalties = readPenaltyCodes(
        hasDeathmatch ? options.slice(1) : options,
        hasTimer,
    );

    if (
        !playerOne ||
        !playerTwo ||
        whoStarts === undefined ||
        !timer ||
        !chrono ||
        !penalties ||
        (!hasDeathmatch && options.length > 0)
    ) {
        return { error: interfaceText.errors.invalidSetupCode };
    }

    // Options that are off keep their current values
    const deathmatch = { ...current.deathmatch, enabled: hasDeathmatch };
    if (hasDeathmatch) {
        for (const key of Object.values(deathmatchKeys)) {
            if (hasTimer || !DEATHMATCH_TIMED.includes(key)) {
                deathmatch[key] = {
                    ...deathmatch[key],
                    ...penalties[key],
                    enabled: !!penalties[key],
                };
            }
        }
    }

    return {
        game: {
            ...current,
            progressMode: false,
            whoStarts,
            turnTimer: { ...current.turnTimer, ...timer, enabled: hasTimer },
            chronomancer: {
                ...current.chronomancer,
                ...chrono,
                enabled: hasTimer ? hasChrono : current.chronomancer.enabled,
            },
            deathmatch,
            entities: {
                [entityKeys.PLAYER_ONE]: playerOne,
                [entityKeys.PLAYER_TWO]: playerTwo,
            },
        },
    };
}

function areInputsValid(inputLog) {
    return (
        Array.isArray(inputLog) &&
        inputLog.every(
            (input) =>
                Object.hasOwn(REPLAYERS, input?.fn ?? "") &&
                isOneOf(entityKeys, input.player) &&
                Array.isArray(input.args) &&
                (input.clocks === undefined || areClocksValid(input.clocks)),
        )
    );
}

// States added after the file was made are off
function fillStates(end) {
    const { states } = createBaseEntity();
    return {
        ...end,
        entities: Object.fromEntries(
            Object.entries(end.entities ?? {}).map(([key, entity]) => [
                key,
                { ...entity, states: { ...states, ...entity?.states } },
            ]),
        ),
    };
}

// Match rebuilt from a file on top of the player's own data: { game, clocks } or { error }
export function readMatchFile(text, current) {
    const { data, error } = parseFile(text, fileKeys.MATCH);
    if (error) {
        return { error };
    }

    const base = createInitialGameState();
    if (!isSaveCompatible(data.version, base.ivn)) {
        return {
            error: formatText(interfaceText.errors.matchFromOtherVersion, {
                matchVersion:
                    data.version ?? interfaceText.errors.unknownVersion,
                gameVersion: base.ivn,
            }),
        };
    }

    const start = readMatchStart(data.matchStart);
    if (!start || !areInputsValid(data.inputLog) || !isObject(data.end)) {
        return { error: interfaceText.errors.damagedMatch };
    }

    const own = {
        progressMode: false,
        progressStatus: current.progressStatus,
        newcomer: current.newcomer,
        speed: current.speed,
        ivn: base.ivn,
        undoPile: [],
        redoPile: [],
        aiQueue: [],
        simGame: null,
        simSpecs: null,
        matchStart: null,
    };
    const matchStart = { ...start, ...own };

    try {
        const { end } = replayInputs(matchStart, data.inputLog);
        if (
            !end ||
            toSortedJson(getPoint(end)) !== toSortedJson(fillStates(data.end))
        ) {
            return {
                error: interfaceText.errors.changedMatch,
            };
        }

        return {
            game: {
                ...end,
                ...own,
                matchStart,
                paused: end.status === turnStatus.ONGOING,
            },
            clocks: data.clocks,
        };
    } catch (err) {
        console.error("Failed to rebuild the match:", err);
        return { error: interfaceText.errors.damagedMatch };
    }
}

// Command of a plan file with only its known values, null when invalid
function readCommand(command) {
    const { type, field, amount } = command ?? {};
    const withField = (isValid) => (isValid ? { type, field } : null);

    switch (type) {
        case commandKeys.USE_ACTION:
            return withField(isOneOf(actionKeys, field));
        case commandKeys.SET_ELEMENT:
            return withField(
                isOneOf(elementalKeys, field) &&
                    field !== elementalKeys.SHATTERED,
            );
        case commandKeys.SET_CONSTELLATION:
            return withField(CONSTELLATIONS.includes(field));
        case commandKeys.TOGGLE_EDICT:
            return withField(isOneOf(edictKeys, field));
        case commandKeys.EXPUNGE_BLAS:
            return withField([0, 1, 2].includes(field));
        case commandKeys.SET_EDICTS:
            return withField(
                isObject(field) &&
                    Object.entries(field).every(
                        ([edict, enabled]) =>
                            isOneOf(edictKeys, edict) &&
                            typeof enabled === "boolean",
                    ),
            );
        case commandKeys.ASSIGN_STARS: {
            const amounts = coloredStars.map(({ star }) => [
                star,
                field?.[star] ?? 0,
            ]);
            return amounts.every(
                ([, value]) => Number.isInteger(value) && value >= 0,
            )
                ? { type, field: Object.fromEntries(amounts) }
                : null;
        }
        case commandKeys.USE_CELESTIAL_STARS:
            if (!CELESTIAL_KEYS.includes(field)) {
                return null;
            }
            // No amount uses every star
            if (amount === undefined || amount === null) {
                return { type, field };
            }
            return Number.isInteger(amount) && amount > 0
                ? { type, field, amount }
                : null;
        default:
            return null;
    }
}

// Steps of a plan file: { steps } or { error }
export function readPlanFile(text) {
    const { data, error } = parseFile(text, fileKeys.PLAN);
    if (error) {
        return { error };
    }

    const steps = Array.isArray(data.steps)
        ? data.steps.map((step) => ({
              player: step?.player,
              command: readCommand(step?.command),
              source: Object.hasOwn(presetAi, step?.source ?? "")
                  ? step.source
                  : null,
          }))
        : [];

    return steps.length > 0 &&
        steps.every((step) => step.command && isOneOf(entityKeys, step.player))
        ? { steps }
        : { error: interfaceText.errors.damagedPlan };
}

// === Match statistics ===

const PLAYER_KEYS = [entityKeys.PLAYER_ONE, entityKeys.PLAYER_TWO];
export const FIELD_KEY = "field";
export const ACTION_KEY = "action";
export const JOINT_KEY = "providenceDefilement";
export const STAR_TOTAL_KEY = "total";
const COMBAT_TYPES = [
    entryTypes.BASE_ATTRIBUTES,
    entryTypes.SPECIAL_ATTRIBUTES,
    entryTypes.DAMAGE_MODIFIERS,
];
export const STAR_KEYS = [
    effectKeys.WHITE_STAR,
    effectKeys.GRAY_STAR,
    ...coloredStars.map((s) => s.star),
];

const titleOrKey = (key) => DESCRIPTIONS[key]?.title ?? key;

// Derived values
const DERIVED_VALUES = {
    [effectKeys.EMPYREAN_VIRTUE]: (state, p) => getVirtue(state.entities[p]),
    [effectKeys.FORTITUDE]: getFortitude,
    [effectKeys.REVELATION]: getRevelation,
    [effectKeys.STR]: (state, p) => getEntityStr(state.entities[p]),
    [effectKeys.DEF]: (state, p) => getEntityDef(state.entities[p]),
    [effectKeys.DAMAGE_BONUS]: (state, p) =>
        isAscended(state.entities[p])
            ? (getMalediction(state, p) - 1) * 100
            : (getEntityDamageBonus(state, p) - 1) * 100,
    [effectKeys.WEAKNESS]: (state, p) =>
        isAscended(state.entities[p])
            ? (1 - getBenediction(state, p)) * 100
            : (1 - getEntityWeakness(state, p)) * 100,
    [effectKeys.DAMAGE_REDUCTION]: (state, p) =>
        isAscended(state.entities[p])
            ? (1 - getGrace(state, p)) * 100
            : (1 - getEntityDR(state, p)) * 100,
    [effectKeys.FRAGILITY]: (state, p) =>
        isAscended(state.entities[p])
            ? (getDisgrace(state, p) - 1) * 100
            : (getEntityFragility(state, p) - 1) * 100,
};

// Indices of the first point of each round
export function getRoundStartIndices(points) {
    return points
        .map((_, i) => i)
        .filter((i) => i === 0 || points[i].round !== points[i - 1].round);
}

// Round starts to label on the axis
export function getRoundLabelIndices(points, count = 12) {
    const starts = getRoundStartIndices(points);
    const every = Math.ceil(starts.length / count);
    return new Set(
        starts.filter((i, n) => n % every === 0 || n === starts.length - 1),
    );
}

// Runs of points in the same Turn
export function getTurnRuns(points) {
    const runs = [];
    points.forEach((point, i) => {
        const last = runs.at(-1);
        if (last && last.turn === point.turn) {
            last.end = i;
        } else {
            runs.push({ turn: point.turn, start: i, end: i });
        }
    });
    return runs.filter((run) => run.turn);
}

// Name of a statistic
export function getStatTitle(key) {
    if (key === ACTION_KEY) {
        return interfaceText.statistics.action;
    }
    if (key === JOINT_KEY) {
        return interfaceText.statistics.jointResources;
    }
    return titleOrKey(key);
}

// Percentage statistics
export function isPercentStat(key) {
    return (
        key === JOINT_KEY ||
        [
            entryTypes.DAMAGE_MODIFIERS,
            entryTypes.FIXED_RESOURCE,
            entryTypes.JOINT_RESOURCE,
        ].includes(DESCRIPTIONS[key]?.type)
    );
}

// Values table section of a value
export function getStatGroup(key) {
    if (STAR_KEYS.includes(key)) {
        return interfaceText.statistics.stars;
    }
    return COMBAT_TYPES.includes(DESCRIPTIONS[key]?.type)
        ? interfaceText.statistics.combat
        : interfaceText.statistics.resources;
}

// Tracked values of a player
function getTrackedValues(state, player) {
    const entity = state.entities?.[player];
    const values = {};
    const add = (source) => {
        for (const [key, value] of Object.entries(source ?? {})) {
            if (typeof value === "number" && DESCRIPTIONS[key]?.title) {
                values[key] = value;
            }
        }
    };
    add(entity);
    add(entity?.resources);
    add(entity?.stars);
    if (entity) {
        for (const [key, getValue] of Object.entries(DERIVED_VALUES)) {
            values[key] = getValue(state, player);
        }
    }
    return values;
}

function getFieldValues(state) {
    return {
        [effectKeys.PROVIDENCE]: state.btt?.[effectKeys.PROVIDENCE] ?? 0,
        [effectKeys.DEFILEMENT]: getDefilement(state),
    };
}

const SLOT_SEPARATOR = "#";

// One choice per slot
function getSlotChoices(key, slots, emptyKey) {
    return Object.fromEntries(
        (slots ?? []).map((slot, i) => [
            `${key}${SLOT_SEPARATOR}${i}`,
            slot !== emptyKey ? titleOrKey(slot) : null,
        ]),
    );
}

// Name of a choice track
function getChoiceLabel(key) {
    if (key === ACTION_KEY) {
        return getStatTitle(key);
    }
    const [base, slot] = key.split(SLOT_SEPARATOR);
    return slot === undefined
        ? titleOrKey(base)
        : `${titleOrKey(base)} ${Number(slot) + 1}`;
}

// Choices of a player
function getPlayerChoices(entity) {
    if (!entity) {
        return {};
    }

    const element = getEntityElement(entity);
    const moon = entity[effectKeys.MIRRORED_MOON];
    const choir = entity[entryTypes.HEAVENLY_CHOIR];
    const choices = {
        [effectKeys.ELEMENTAL_CRYSTALS]:
            element !== elementalKeys.DULLED ? titleOrKey(element) : null,
        [effectKeys.MIRRORED_MOON]:
            moon && moon !== moonKeys.HIDDEN ? titleOrKey(moon) : null,
        [entryTypes.HEAVENLY_CHOIR]:
            choir && choir !== choirKeys.NONE ? titleOrKey(choir) : null,
        ...getSlotChoices(
            effectKeys.RUNIC_ARRAY,
            entity[effectKeys.RUNIC_ARRAY],
            runeKeys.EMPTY,
        ),
        ...getSlotChoices(
            effectKeys.CODEX_OF_BLASPHEMY,
            entity[effectKeys.CODEX_OF_BLASPHEMY],
            blasphemyKeys.NONE,
        ),
    };
    for (const [key, on] of Object.entries(entity.edicts ?? {})) {
        choices[key] = on ? true : null;
    }
    for (const [key, on] of Object.entries(entity.states ?? {})) {
        if (DESCRIPTIONS[key]?.title) {
            choices[key] = on ? true : null;
        }
    }
    return choices;
}

function getFieldChoices(state) {
    const eye = state.btt?.[effectKeys.EYE_OF_HEAVENS];
    return {
        [effectKeys.EYE_OF_HEAVENS]:
            eye && eye !== eyeKeys.DORMANT ? titleOrKey(eye) : null,
    };
}

function getHistoryStats(history, player) {
    const damage = {
        total: 0,
        largest: 0,
        byType: {},
        byRound: {},
    };
    const actions = {};
    let failed = 0;

    for (const entry of history ?? []) {
        if (entry.player !== player) {
            continue;
        }

        if (entry.event === eventKeys.TOOK_DMG && entry.damage > 0) {
            const round = entry.cell?.round ?? 0;
            damage.total += entry.damage;
            damage.largest = Math.max(damage.largest, entry.damage);
            damage.byType[entry.dmgType] =
                (damage.byType[entry.dmgType] ?? 0) + entry.damage;
            damage.byRound[round] = (damage.byRound[round] ?? 0) + entry.damage;
        } else if (entry.event === eventKeys.USE_ACTION) {
            actions[entry.action] = (actions[entry.action] ?? 0) + 1;
        } else if (entry.event === eventKeys.FAILED_ACTION) {
            failed++;
        }
    }

    return { damage, actions, failed };
}

// Player whose Turn a phase is
function getTurnOwner(cell) {
    const starfallIndex = STARFALL_PHASES.indexOf(cell.phase);
    if (starfallIndex >= 0) {
        return PLAYER_KEYS[starfallIndex];
    }
    return (
        PLAYER_KEYS.find((p) => playerMap[p].turn.includes(cell.phase)) ?? null
    );
}

// Round, label and Turn of a replayed state
function getTimelinePoint({ state, input, cell: inputCell }) {
    const cell = inputCell ?? state.phaseLog?.at(-1)?.cell;
    if (!cell) {
        return {
            round: 0,
            label: interfaceText.common.matchStart,
            turn: null,
            starfallStart: false,
        };
    }

    const phase = cell.sub
        ? `${getCellLabel(cell)} · ${getSubphaseLabel(cell)}`
        : getCellLabel(cell);
    const event = input ? state.history?.[input.historyAt] : null;
    return {
        round: cell.round,
        label: event ? `${phase} · ${describeEvent(event)}` : phase,
        turn: getTurnOwner(cell),
        starfallStart:
            !input &&
            STARFALL_PHASES.includes(cell.phase) &&
            cell.sub === starfallPhases.STARFALL_INIT,
    };
}

// Gains, losses and peak of each value
function getValueStats(points, owner) {
    const values = {};
    let prev = null;

    for (const point of points) {
        const curr = point.values[owner];
        for (const [key, value] of Object.entries(curr)) {
            const stat = (values[key] ??= {
                start: value,
                end: value,
                peak: value,
                gained: 0,
                lost: 0,
            });
            const delta = prev ? value - (prev[key] ?? value) : 0;
            if (delta > 0) {
                stat.gained += delta;
            } else {
                stat.lost -= delta;
            }
            stat.end = value;
            stat.peak = Math.max(stat.peak, value);
        }
        prev = curr;
    }

    // Only values that changed
    return Object.fromEntries(
        Object.entries(values).filter(
            ([, stat]) => stat.gained > 0 || stat.lost > 0,
        ),
    );
}

// Base of a chart point
function getPointBase(point) {
    return { round: point.round, label: point.label, turn: point.turn };
}

// Current, gained and lost series of some lines
function getModeSeries(points, ids, getValue) {
    const gainedSoFar = {};
    const lostSoFar = {};
    const current = [];
    const gained = [];
    const lost = [];
    let prev = null;

    for (const point of points) {
        const base = getPointBase(point);
        const values = Object.fromEntries(
            ids.map((id) => [id, getValue(point, id) ?? 0]),
        );
        for (const id of ids) {
            const delta = prev ? values[id] - prev[id] : 0;
            gainedSoFar[id] = (gainedSoFar[id] ?? 0) + Math.max(delta, 0);
            lostSoFar[id] = (lostSoFar[id] ?? 0) + Math.max(-delta, 0);
        }
        current.push({ ...base, ...values });
        gained.push({ ...base, ...gainedSoFar });
        lost.push({ ...base, ...lostSoFar });
        prev = values;
    }

    return { current, gained, lost };
}

// Damage per step and cumulative
function getDamageSeries(points) {
    const totalSoFar = Object.fromEntries(PLAYER_KEYS.map((p) => [p, 0]));
    const perStep = [];
    const total = [];

    for (const point of points) {
        const base = getPointBase(point);
        for (const p of PLAYER_KEYS) {
            totalSoFar[p] += point.damage[p];
        }
        perStep.push({ ...base, ...point.damage });
        total.push({ ...base, ...totalSoFar });
    }

    return { perStep, total };
}

// Damage per round and cumulative
function getRoundDamageSeries(players, roundCount) {
    const totalSoFar = Object.fromEntries(PLAYER_KEYS.map((p) => [p, 0]));
    const perStep = [];
    const total = [];

    for (let round = 1; round <= roundCount; round++) {
        const amounts = Object.fromEntries(
            PLAYER_KEYS.map((p) => [p, players[p].damage.byRound[round] ?? 0]),
        );
        for (const p of PLAYER_KEYS) {
            totalSoFar[p] += amounts[p];
        }
        perStep.push({ round, ...amounts });
        total.push({ round, ...totalSoFar });
    }

    return { perStep, total };
}

// Strips of the choices ever made
function getChoiceTracks(points, owners) {
    const tracks = [];
    for (const owner of owners) {
        const keys = Object.keys(points[0]?.choices[owner] ?? {});
        for (const key of keys) {
            const values = points.map((point) => point.choices[owner][key]);
            if (values.some((value) => value !== null)) {
                tracks.push({
                    owner,
                    key,
                    label: getChoiceLabel(key),
                    values,
                });
            }
        }
    }
    return tracks;
}

// Rounds each choice was active
function getChoiceStats(points, tracks, owner) {
    const stats = [];
    for (const track of tracks.filter(
        (t) => t.owner === owner && t.key !== ACTION_KEY,
    )) {
        const rounds = new Map();
        track.values.forEach((value, i) => {
            const names =
                value === null ? [] : value === true ? [null] : [value].flat();
            for (const name of names) {
                const label = name ? `${track.label}: ${name}` : track.label;
                if (!rounds.has(label)) {
                    rounds.set(label, new Set());
                }
                rounds.get(label).add(points[i].round);
            }
        });
        for (const [label, set] of rounds) {
            stats.push({ label, rounds: set.size });
        }
    }
    return stats;
}

// Damage taken and actions used since a state
function getEventsSince(state, prevState) {
    const damage = Object.fromEntries(PLAYER_KEYS.map((p) => [p, 0]));
    const actions = {};
    const entries = state.history?.slice(prevState?.history?.length ?? 0);
    for (const entry of entries ?? []) {
        if (entry.event === eventKeys.TOOK_DMG && entry.damage > 0) {
            damage[entry.player] = (damage[entry.player] ?? 0) + entry.damage;
        } else if (entry.event === eventKeys.USE_ACTION) {
            actions[entry.player] = entry.action;
        }
    }
    return { damage, actions };
}

// Values and choices of each replayed state
function getTimelinePoints(timeline) {
    const lastAction = {};

    return timeline.map((entry, i) => {
        const { state } = entry;
        const point = getTimelinePoint(entry);
        const { damage, actions } = getEventsSince(
            state,
            timeline[i - 1]?.state,
        );

        // Keep the action until the Turn ends
        for (const p of PLAYER_KEYS) {
            if (actions[p]) {
                lastAction[p] = titleOrKey(actions[p]);
            } else if (point.turn !== p) {
                lastAction[p] = null;
            }
        }

        return {
            ...point,
            damage,
            values: {
                ...Object.fromEntries(
                    PLAYER_KEYS.map((p) => [p, getTrackedValues(state, p)]),
                ),
                [FIELD_KEY]: getFieldValues(state),
            },
            choices: {
                ...Object.fromEntries(
                    PLAYER_KEYS.map((p) => [
                        p,
                        {
                            [ACTION_KEY]: lastAction[p] ?? null,
                            ...getPlayerChoices(state.entities?.[p]),
                        },
                    ]),
                ),
                [FIELD_KEY]: getFieldChoices(state),
            },
        };
    });
}

// Statistics of a finished match
export function getMatchStats(game) {
    const replay = replayMatch(game);
    const points = replay?.valid ? getTimelinePoints(replay.timeline) : [];
    const owners = [...PLAYER_KEYS, FIELD_KEY];
    const tracks = getChoiceTracks(points, owners);

    const players = {};
    for (const player of PLAYER_KEYS) {
        players[player] = {
            ...getHistoryStats(game.history, player),
            values: getValueStats(points, player),
            choices: getChoiceStats(points, tracks, player),
        };
    }
    const field = {
        values: getValueStats(points, FIELD_KEY),
        choices: getChoiceStats(points, tracks, FIELD_KEY),
    };

    const damage = replay?.valid
        ? getDamageSeries(points)
        : getRoundDamageSeries(players, game.roundCount);

    // Values that changed for either player
    const changedKeys = [
        ...new Set(PLAYER_KEYS.flatMap((p) => Object.keys(players[p].values))),
    ];
    const playerValue = (key) => (point, p) => point.values[p][key];
    const isCombat = (key) => COMBAT_TYPES.includes(DESCRIPTIONS[key]?.type);
    const resourceKeys = changedKeys.filter(
        (key) => !STAR_KEYS.includes(key) && !isCombat(key),
    );
    const combatKeys = changedKeys.filter(isCombat);

    const resources = Object.fromEntries(
        resourceKeys.map((key) => [
            key,
            getModeSeries(points, PLAYER_KEYS, playerValue(key)),
        ]),
    );
    if (Object.keys(field.values).length > 0) {
        resources[JOINT_KEY] = getModeSeries(
            points,
            [effectKeys.PROVIDENCE, effectKeys.DEFILEMENT],
            (point, key) => point.values[FIELD_KEY][key],
        );
    }

    const combat = Object.fromEntries(
        combatKeys.map((key) => [
            key,
            getModeSeries(points, PLAYER_KEYS, playerValue(key)).current,
        ]),
    );

    // Stars at the start of each Starfall
    const starIds = PLAYER_KEYS.flatMap((p) =>
        [...STAR_KEYS, STAR_TOTAL_KEY].map((star) => `${p}-${star}`),
    );
    const starModes = getModeSeries(points, starIds, (point, id) => {
        const [p, star] = id.split("-");
        return star === STAR_TOTAL_KEY
            ? STAR_KEYS.reduce(
                  (sum, key) => sum + (point.values[p][key] ?? 0),
                  0,
              )
            : point.values[p][star];
    });
    // Last state of each Starfall Start
    const starfallStarts = points
        .map((point, i) =>
            point.starfallStart && !points[i + 1]?.starfallStart ? i : null,
        )
        .filter((i) => i !== null);
    const stars =
        starfallStarts.length > 0
            ? {
                  perStarfall: starfallStarts.map((i) => starModes.current[i]),
                  cumulative: starfallStarts.map((i) => starModes.gained[i]),
              }
            : null;

    return {
        replayValid: !!replay?.valid,
        roundCount: game.roundCount,
        players,
        field,
        charts: { damage, resources, combat, stars },
        tracks,
    };
}
