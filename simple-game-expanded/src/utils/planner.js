import { centralAIManagement } from "./aiControllers.js";
import {
    canUseAction,
    canUseCombatInteractions,
    extractEntity,
    getBenediction,
    getCurrActivePlayer,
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
    processDeathCheck,
    replaceEntity,
} from "./entities.js";
import {
    actionKeys,
    blasphemyKeys,
    commandKeys,
    effectKeys,
    elementalKeys,
    entityKeys,
    entryTypes,
    eventKeys,
    eyeKeys,
    starfallPhases,
    moonKeys,
    choirKeys,
    runeKeys,
    turnStatus,
} from "./enums.js";
import { coloredStars, playerMap } from "./constants.js";
import { DESCRIPTIONS } from "./descriptions.js";
import { describeEvent, getCellLabel, getSubphaseLabel } from "./dictionary.js";
import { applyCommand, REPLAYERS } from "./interactions.js";
import {
    getCell,
    getLogCell,
    isSameCell,
    isSamePhase,
    STARFALL_PHASES,
} from "./cells.js";
import { stepTurn } from "./turnManagement.js";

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
    return advanceToInput(processDeathCheck(applyCommand(state, key, command)));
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
            reason = "No one can act";
        } else if (player !== step.player) {
            reason = "Not this player's input";
        } else if (!canApplyCommand(sim, player, step.command)) {
            reason = "Not available here";
        }

        if (reason) {
            stopped = true;
            return { status: "invalid", reason, cell, before: sim };
        }

        const historyStart = sim.history?.length ?? 0;
        const applied = processDeathCheck(
            applyCommand(sim, player, step.command),
        );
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

export function isSamePoint(a, b) {
    return (
        !!a &&
        !!b &&
        a.status === b.status &&
        (a.history?.length ?? 0) === (b.history?.length ?? 0) &&
        isSameCell(getCell(a), getCell(b)) &&
        JSON.stringify(a.entities) === JSON.stringify(b.entities) &&
        JSON.stringify(a.btt) === JSON.stringify(b.btt)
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

export function replayMatch(game) {
    if (!game?.matchStart) {
        return null;
    }

    const cellEnds = [];
    const inputStates = [];
    const timeline = [{ state: game.matchStart }];
    let sim = game.matchStart;

    const advance = () => {
        for (let i = 0; i < MAX_AUTO_STEPS; i++) {
            const step = stepTurn(sim);
            if (!step) {
                return;
            }
            sim = step.state;
            cellEnds[(sim.phaseLog?.length ?? 0) - 1] = sim;
            timeline.push({ state: sim });
        }
    };

    for (const input of game.inputLog ?? []) {
        advance();
        const replay = REPLAYERS[input.fn];
        if (!replay) {
            return { valid: false, cellEnds, inputStates, timeline };
        }
        const cell = getCell(sim);
        sim = processDeathCheck(replay(sim, input.player, ...input.args));
        inputStates.push(sim);
        timeline.push({ state: sim, input, cell });
    }
    advance();

    return {
        valid: isSamePoint(sim, advanceToInput(game)),
        cellEnds,
        inputStates,
        timeline,
    };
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
        return "Action";
    }
    if (key === JOINT_KEY) {
        return "Providence / Defilement";
    }
    return titleOrKey(key);
}

// Percentage statistics
export function isPercentStat(key) {
    return (
        key === JOINT_KEY ||
        [entryTypes.DAMAGE_MODIFIERS, entryTypes.JOINT_RESOURCE].includes(
            DESCRIPTIONS[key]?.type,
        )
    );
}

// Values table section of a value
export function getStatGroup(key) {
    if (STAR_KEYS.includes(key)) {
        return "Stars";
    }
    return COMBAT_TYPES.includes(DESCRIPTIONS[key]?.type)
        ? "Combat"
        : "Resources";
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
            label: "Match Start",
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
