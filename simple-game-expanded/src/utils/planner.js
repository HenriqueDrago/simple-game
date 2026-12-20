import { centralAIManagement } from "./aiControllers.js";
import {
    canUseAction,
    canUseCombatInteractions,
    extractEntity,
    getCurrActivePlayer,
    getOtherEntity,
    getTotalEnlit,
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
    turnStatus,
} from "./enums.js";
import { applyCommand, REPLAYERS } from "./interactions.js";
import { getCell, getLogCell, isSameCell, isSamePhase } from "./cells.js";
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
    let sim = game.matchStart;

    const advance = () => {
        for (let i = 0; i < MAX_AUTO_STEPS; i++) {
            const step = stepTurn(sim);
            if (!step) {
                return;
            }
            sim = step.state;
            cellEnds[(sim.phaseLog?.length ?? 0) - 1] = sim;
        }
    };

    for (const input of game.inputLog ?? []) {
        advance();
        const replay = REPLAYERS[input.fn];
        if (!replay) {
            return { valid: false, cellEnds, inputStates };
        }
        sim = processDeathCheck(replay(sim, input.player, ...input.args));
        inputStates.push(sim);
    }
    advance();

    return {
        valid: isSamePoint(sim, advanceToInput(game)),
        cellEnds,
        inputStates,
    };
}
