import {
    eventKeys,
    playerTurnPhases,
    roundPhases,
    starfallPhases,
    turnStatus,
} from "./enums.js";

export const TURN_PHASES = [
    roundPhases.PLAYER_ONE_TURN,
    roundPhases.PLAYER_TWO_TURN,
];
export const STARFALL_PHASES = [
    roundPhases.P1_STARS_TURN,
    roundPhases.P2_STARS_TURN,
];

export function getCell(state) {
    const phase = state?.roundQueue?.[state.roundIndex] ?? null;
    const round =
        phase === roundPhases.ROUND_START
            ? state.roundCount + 1
            : state.roundCount;

    let sub = null;
    if (TURN_PHASES.includes(phase)) {
        sub = state.playerQueue?.[0] ?? null;
    } else if (STARFALL_PHASES.includes(phase)) {
        sub = state.starQueue?.[0] ?? null;
    }

    return { round, phase, sub };
}

// Turns keys off; a hover ends on the hidden round
export function releaseKeys(prev, released) {
    const specs = { ...prev.simSpecs, ...released };
    return {
        ...prev,
        simSpecs: {
            ...specs,
            hoverCell:
                specs.ctrl ||
                prev.simSpecs?.hoverCell?.round === getCell(prev).round
                    ? (prev.simSpecs?.hoverCell ?? null)
                    : null,
        },
    };
}

export function isSameCell(a, b) {
    return (
        !!a &&
        !!b &&
        a.round === b.round &&
        a.phase === b.phase &&
        a.sub === b.sub
    );
}

export function isSamePhase(a, b) {
    return !!a && !!b && a.round === b.round && a.phase === b.phase;
}

export function getLogCell(before, after, last) {
    const cell = before.phase
        ? before
        : { round: after.round, phase: roundPhases.ROUND_START, sub: null };
    if (cell.sub) {
        return cell;
    }
    if (after.sub && isSamePhase(after, cell)) {
        return after;
    }
    if (last && isSamePhase(last, cell)) {
        return last;
    }
    return cell;
}

const INPUT_EVENTS = [
    eventKeys.USE_ACTION,
    eventKeys.FAILED_ACTION,
    eventKeys.SET_ELEMENT,
    eventKeys.SET_EDICT,
    eventKeys.SET_CONSTELLATION,
    eventKeys.USE_CELESTIAL_STARS,
    eventKeys.EXPUNGE_BLASPHEMY,
    eventKeys.CHANGE_CONTROLLER,
];

export function groupHistory(items, marks = []) {
    const groups = [];
    let cell = null;
    let markIndex;

    const openGroup = (key, isPreview) => {
        const group = groups.at(-1);
        if (group && (!cell || isSamePhase(cell, group.cell))) {
            return group;
        }
        const next = { key, cell, isPreview, blocks: [] };
        groups.push(next);
        return next;
    };

    const addMark = (mark, index) => {
        cell = mark.cell;
        markIndex = index;
        const group = openGroup(
            `mark-${mark.at}-${groups.length}`,
            mark.isPreview,
        );
        const block = group.blocks.at(-1);
        if (
            !cell.sub ||
            cell.sub === playerTurnPhases.PLAN ||
            (block?.kind === "auto" && isSameCell(block.cell, cell))
        ) {
            return;
        }
        group.blocks.push({
            key: `mark-${mark.at}-${group.blocks.length}`,
            cell,
            kind: "auto",
            markIndex,
            isPreview: mark.isPreview,
            items: [],
        });
    };

    let m = 0;
    items.forEach((item, index) => {
        while (m < marks.length && marks[m].at <= index) {
            addMark(marks[m], m++);
        }

        cell = item.entry.cell ?? cell;
        const isInput = INPUT_EVENTS.includes(item.entry.event);
        const group = openGroup(item.key, item.isPreview);

        const block = group.blocks.at(-1);
        if (block && !isInput && (!cell || isSameCell(cell, block.cell))) {
            block.items.push(item);
        } else {
            group.blocks.push({
                key: item.key,
                cell,
                kind: isInput ? "input" : "auto",
                markIndex: isInput ? undefined : markIndex,
                isPreview: item.isPreview,
                items: [item],
            });
        }
    });
    while (m < marks.length) {
        addMark(marks[m], m++);
    }

    return groups;
}

// Selection target of a history block, null when it has none
export function getHistoryTarget(game, block) {
    if (block.isPreview) {
        return null;
    }
    if (block.kind === "input") {
        const index = (game.inputLog ?? []).findLastIndex(
            (input) => input.historyAt === block.items[0].key,
        );
        return index === -1 ? null : { kind: "input", index };
    }
    return block.markIndex === undefined ||
        block.markIndex >= (game.phaseLog?.length ?? 0)
        ? null
        : { kind: "cell", index: block.markIndex };
}

// Selectable steps in the order the panel shows them
export function getHistoryTargets(game) {
    const items = (game.history ?? []).map((entry, index) => ({
        entry,
        key: index,
    }));

    return groupHistory(items, game.phaseLog ?? [])
        .flatMap((group) => group.blocks)
        .map((block) => getHistoryTarget(game, block))
        .filter(
            (target, i, all) =>
                target &&
                all.findIndex(
                    (other) =>
                        other?.kind === target.kind &&
                        other.index === target.index,
                ) === i,
        );
}

export function findHistoryTarget(targets, selected) {
    return targets.findIndex(
        (target) =>
            target.kind === selected?.kind && target.index === selected?.index,
    );
}

export const STARFALL_COLORS = Object.values(starfallPhases).filter(
    (sub) =>
        sub !== starfallPhases.STARFALL_INIT &&
        sub !== starfallPhases.STARFALL_END,
);

export function getPhaseSubphases(phase) {
    if (TURN_PHASES.includes(phase)) {
        return Object.values(playerTurnPhases);
    }
    if (STARFALL_PHASES.includes(phase)) {
        return STARFALL_COLORS;
    }
    return [null];
}

export function getTimelineCells(lines) {
    return lines.flatMap((line) =>
        line.phases.flatMap((phase) =>
            getPhaseSubphases(phase).map((sub) => ({
                round: line.round,
                phase,
                sub,
            })),
        ),
    );
}

// Shift target cell; the last present cell before it when its phase is gone
export function resolveTarget(cells, currentPos, target) {
    const minIndex = Math.floor(currentPos) + 1;
    const trail = target.trail ?? [target.cell];

    for (let i = trail.length - 1; i >= 0; i--) {
        const index = cells.findIndex((cell) => isSameCell(cell, trail[i]));
        if (index !== -1) {
            return cells[Math.max(index, minIndex)] ?? null;
        }
    }

    return null;
}

// Index of a cell in an ordered cell list; between subphases (x.5) before a turn or starfall starts or after it ends
export function getCellPosition(cells, cell, status) {
    const indexes = cells
        .map((c, i) =>
            c.round === cell.round && c.phase === cell.phase ? i : -1,
        )
        .filter((i) => i !== -1);

    if (indexes.length === 0) {
        return -1;
    }

    const exact = indexes.find((i) => cells[i].sub === cell.sub);
    if (exact !== undefined) {
        return exact;
    }

    const isAfter =
        status === turnStatus.ROUND_TRANSITION ||
        cell.sub === starfallPhases.STARFALL_END;
    return isAfter ? indexes[indexes.length - 1] + 0.5 : indexes[0] - 0.5;
}
