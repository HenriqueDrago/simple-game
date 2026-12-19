/* global process */
import { centralAIManagement } from "../utils/aiControllers";
import {
    ATTRIBUTE_NAMES,
    constants,
    INITIAL_GAME_STATE,
    playerMap,
} from "../utils/constants";
import {
    canUseCombatInteractions,
    extractEntity,
    getCurrActivePlayer,
    getOtherEntity,
    replaceEntity,
} from "../utils/entities";
import {
    aiKeys,
    effectKeys,
    entityKeys,
    turnStatus,
    whoStartsKeys,
} from "../utils/enums";
import { startGame, stepTurn } from "../utils/turnManagement";
import { fork } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import { fileURLToPath } from "node:url";

const ATTR_DIST = [
    {
        name: "full-str",
        [effectKeys.STR]: 10,
        [effectKeys.DEF]: 0,
    },
    {
        name: "full-def",
        [effectKeys.STR]: 0,
        [effectKeys.DEF]: 10,
    },
    {
        name: "balanced",
        [effectKeys.STR]: 5,
        [effectKeys.DEF]: 5,
    },
];

const AI_LIST = [
    // aiKeys.WARLOCK,
    // aiKeys.BLOODKNIGHT,
    // aiKeys.PALADIN,
    aiKeys.SHADOW_SORCERER,
    aiKeys.CYBORG,
    aiKeys.MAESTRO,
    aiKeys.AUGUR,
    aiKeys.VOYAGER,
    aiKeys.LUNATIC,
    aiKeys.SERAPH,
];

// Only simulate matches where at least one player uses one of these controllers.
// Empty = no filter (all matches)
const FILTER_CONTROLLERS = [];

// Allowed attribute splits per controller, e.g. { [aiKeys.SERAPH]: ["full-str"] }
const FILTER_ATTR_DISTS = {};

// Skip matches where both players use the same controller
const SKIP_MIRROR_MATCHES = true;

function matchPassesFilter(matchConfig) {
    if (
        SKIP_MIRROR_MATCHES &&
        matchConfig.p1Controller === matchConfig.p2Controller
    ) {
        return false;
    }

    // A player counts only if its split is allowed for its controller
    const passesDist = (controller, attrDist) =>
        !FILTER_ATTR_DISTS[controller] ||
        FILTER_ATTR_DISTS[controller].includes(attrDist.name);
    const p1Passes = passesDist(
        matchConfig.p1Controller,
        matchConfig.p1AttrDist,
    );
    const p2Passes = passesDist(
        matchConfig.p2Controller,
        matchConfig.p2AttrDist,
    );

    if (FILTER_CONTROLLERS.length === 0) {
        return p1Passes && p2Passes;
    }

    return (
        (FILTER_CONTROLLERS.includes(matchConfig.p1Controller) && p1Passes) ||
        (FILTER_CONTROLLERS.includes(matchConfig.p2Controller) && p2Passes)
    );
}

function generateMatchConfigs() {
    let matches = [];

    for (let p1Controller of AI_LIST) {
        for (let p2Controller of AI_LIST) {
            for (let p1AttrDist of ATTR_DIST) {
                for (let p2AttrDist of ATTR_DIST) {
                    matches = [
                        ...matches,
                        {
                            p1Controller: p1Controller,
                            p2Controller: p2Controller,
                            p1AttrDist: {
                                ...p1AttrDist,
                            },
                            p2AttrDist: {
                                ...p2AttrDist,
                            },
                            whoStarts: whoStartsKeys.PLAYER_ONE,
                        },
                    ];
                }
            }
        }
    }

    return matches.filter(matchPassesFilter);
}

// Per process; scaled by the worker count in simulateMatch, since parallel processes slow each other down
const MAX_MATCH_LENGTH_MS = 30000;
const MAX_MATCH_LENGTH_ROUNDS = 50;
const MAX_STALLED_TICKS = 3;

// One tick of the simulation (replaces all the effects + timers)
async function stepSimulation(sim) {
    // Transitions and finished matches
    if (sim.status !== turnStatus.ONGOING) {
        return stepTurn(sim)?.state ?? sim;
    }

    // Extra phases: the turn loop logs the phase before the AI acts (its timer has no delay)
    const targetKey = getCurrActivePlayer(sim);
    const currPhase = sim?.roundQueue?.[sim?.roundIndex];
    if (targetKey && playerMap[targetKey].extra.includes(currPhase)) {
        const next = stepTurn(sim);
        if (next) {
            return next.state;
        }
    }

    // AI controller (same gate as the AI effect)
    if (
        targetKey &&
        canUseCombatInteractions(sim, targetKey, true, false) &&
        sim.entities[targetKey].controller !== aiKeys.HUMAN
    ) {
        return await centralAIManagement(
            sim,
            targetKey,
            getOtherEntity(targetKey),
        );
    }

    // Otherwise, the game advances on its own
    return stepTurn(sim)?.state ?? null;
}

async function simulateMatch(matchInit) {
    const t0 = Date.now();
    let t1 = t0;

    const endMatch = (sim) => {
        return (
            !sim?.status ||
            [turnStatus.DRAW, turnStatus.DEFEAT, turnStatus.VICTORY].includes(
                sim?.status,
            ) ||
            t1 - t0 > MAX_MATCH_LENGTH_MS * WORKER_COUNT ||
            (sim?.roundCount ?? MAX_MATCH_LENGTH_ROUNDS + 1) >
                MAX_MATCH_LENGTH_ROUNDS
        );
    };

    let sim = startGame(matchInit);
    let stalledTicks = 0;

    while (!endMatch(sim)) {
        t1 = Date.now();

        const next = await stepSimulation(sim);

        // Guard against waiting forever on a command that never comes
        if (!next || next === sim) {
            stalledTicks++;
            if (stalledTicks >= MAX_STALLED_TICKS) {
                console.warn("Match stalled:", {
                    p1: sim?.entities?.[entityKeys.PLAYER_ONE]?.controller,
                    p2: sim?.entities?.[entityKeys.PLAYER_TWO]?.controller,
                    round: sim?.roundCount,
                    phase: sim?.roundQueue?.[sim?.roundIndex],
                    ms: Date.now() - t0,
                });
                break;
            }
            continue;
        }

        stalledTicks = 0;
        sim = next;
    }

    return sim;
}

function configureMatch(matchConfig) {
    let sim = {
        ...INITIAL_GAME_STATE,
        whoStarts: matchConfig.whoStarts,
    };

    // P1 Attributes & Controller
    let p1 = extractEntity(sim, entityKeys.PLAYER_ONE);
    p1 = {
        ...p1,
        controller: matchConfig.p1Controller,
        attributes: {},
        unspentPoints: constants.INITIAL_POINTS_AVAILABLE,
    };

    for (let attr of ATTRIBUTE_NAMES) {
        const points = Math.min(
            matchConfig?.p1AttrDist?.[attr] ?? 0,
            p1.unspentPoints,
        );

        p1 = {
            ...p1,
            attributes: {
                ...p1.attributes,
                [attr]: {
                    ...p1.attributes[attr],
                    points: points,
                    value: points,
                },
            },
            unspentPoints: p1.unspentPoints - matchConfig.p1AttrDist[attr],
        };
    }

    sim = replaceEntity(sim, p1, entityKeys.PLAYER_ONE);

    // P2 Attributes & Controller
    let p2 = extractEntity(sim, entityKeys.PLAYER_TWO);
    p2 = {
        ...p2,
        controller: matchConfig.p2Controller,
        attributes: {},
        unspentPoints: constants.INITIAL_POINTS_AVAILABLE,
    };

    for (let attr of ATTRIBUTE_NAMES) {
        const points = Math.min(
            matchConfig?.p2AttrDist?.[attr] ?? 0,
            p2.unspentPoints,
        );

        p2 = {
            ...p2,
            attributes: {
                ...p2.attributes,
                [attr]: {
                    ...p2.attributes[attr],
                    points: points,
                    value: points,
                },
            },
            unspentPoints: p2.unspentPoints - matchConfig.p2AttrDist[attr],
        };
    }

    sim = replaceEntity(sim, p2, entityKeys.PLAYER_TWO);

    return sim;
}

function extractMatchInfo(simMatch, matchConfig, matchId, time) {
    return {
        matchId: matchId,
        p1Controller: matchConfig.p1Controller,
        p2Controller: matchConfig.p2Controller,
        p1AttrDist: matchConfig.p1AttrDist.name,
        p2AttrDist: matchConfig.p2AttrDist.name,
        status: simMatch.status,
        rounds: simMatch.roundCount,
        ms: time,
    };
}

// ---------- Runner ----------

const CSV_COLUMNS = [
    "matchId",
    "p1Controller",
    "p2Controller",
    "p1AttrDist",
    "p2AttrDist",
    "status",
    "rounds",
    "ms",
];

function toCsv(rows) {
    const escape = (value) => {
        const s = value === null || value === undefined ? "" : String(value);
        return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
    };

    return (
        [
            CSV_COLUMNS.join(","),
            ...rows.map((row) =>
                CSV_COLUMNS.map((col) => escape(row[col])).join(","),
            ),
        ].join("\n") + "\n"
    );
}

function formatDuration(ms) {
    const totalSeconds = Math.round(ms / 1000);
    const h = Math.floor(totalSeconds / 3600);
    const m = Math.floor((totalSeconds % 3600) / 60);
    const s = totalSeconds % 60;
    const pad = (n) => String(n).padStart(2, "0");
    return h > 0 ? `${h}:${pad(m)}:${pad(s)}` : `${pad(m)}:${pad(s)}`;
}

function renderProgress(done, total, startedAt) {
    const width = 30;
    const ratio = total > 0 ? done / total : 1;
    const filled = Math.round(width * ratio);
    const bar = "█".repeat(filled) + "░".repeat(width - filled);
    const elapsed = Date.now() - startedAt;
    const eta = done > 0 ? (elapsed / done) * (total - done) : 0;

    process.stdout.write(
        `\r${bar} ${done}/${total} (${(ratio * 100).toFixed(1)}%)` +
            ` | elapsed ${formatDuration(elapsed)} | ETA ${formatDuration(eta)}   `,
    );
}

// One JSON object per line (matchId + config + the match's history array)
function toJsonl(histories) {
    return histories.map((entry) => JSON.stringify(entry)).join("\n") + "\n";
}

function saveHistories(histories, path) {
    fs.writeFileSync(path, toJsonl(histories));
}

async function runMatch(matchConfig, matchId) {
    const matchInfo = {
        matchId: matchId,
        p1Controller: matchConfig.p1Controller,
        p2Controller: matchConfig.p2Controller,
        p1AttrDist: matchConfig.p1AttrDist.name,
        p2AttrDist: matchConfig.p2AttrDist.name,
    };

    try {
        const matchInit = configureMatch(matchConfig);
        const t0 = Date.now();
        const simMatch = await simulateMatch(matchInit);
        const t1 = Date.now();
        return {
            result: extractMatchInfo(simMatch, matchConfig, matchId, t1 - t0),
            history: { ...matchInfo, history: simMatch?.history ?? [] },
            error: null,
        };
    } catch (error) {
        return {
            result: { ...matchInfo, status: "", rounds: "", ms: "" },
            history: { ...matchInfo, history: [] },
            error: error?.stack ?? String(error),
        };
    }
}

// Matches are independent and deterministic, so they are spread across child processes.
// Child processes (not worker threads) are used because tsx's loader only applies to processes
const WORKER_FLAG = "--eval-worker";
const WORKER_COUNT = Math.max(
    1,
    Number(process.env.EVAL_WORKERS) || os.availableParallelism(),
);

// Controllers with the slowest AIs, dispatched first so they don't end up as the tail
const SLOW_CONTROLLERS = [
    aiKeys.SERAPH,
    aiKeys.VOYAGER,
    aiKeys.SHADOW_SORCERER,
];

function getControllerCost(controller) {
    const index = SLOW_CONTROLLERS.indexOf(controller);
    return index === -1 ? 0 : SLOW_CONTROLLERS.length - index;
}

function getMatchCost(matchConfig) {
    return (
        getControllerCost(matchConfig.p1Controller) +
        getControllerCost(matchConfig.p2Controller)
    );
}

function runWorker() {
    const matchesConfig = generateMatchConfigs();

    process.on("message", async (matchId) => {
        const outcome = await runMatch(matchesConfig[matchId], matchId);
        process.send({ matchId, ...outcome });
    });
}

async function simAllMatches({ onProgress = () => {} } = {}) {
    const matchesConfig = generateMatchConfigs();
    const total = matchesConfig.length;
    const results = new Array(total);
    const histories = new Array(total);
    const errors = [];

    // Most expensive matches first
    const queue = matchesConfig
        .map((matchConfig, matchId) => ({
            matchId,
            cost: getMatchCost(matchConfig),
        }))
        .sort((a, b) => b.cost - a.cost)
        .map(({ matchId }) => matchId);

    let done = 0;

    await new Promise((resolve, reject) => {
        const workers = Array.from(
            { length: Math.min(WORKER_COUNT, total) },
            () =>
                fork(fileURLToPath(import.meta.url), [WORKER_FLAG], {
                    serialization: "advanced",
                }),
        );

        const dispatch = (worker) => {
            if (queue.length > 0) {
                worker.send(queue.shift());
            } else {
                worker.disconnect();
            }
        };

        for (let worker of workers) {
            worker.on("message", ({ matchId, result, history, error }) => {
                results[matchId] = result;
                histories[matchId] = history;
                if (error) {
                    errors.push({ matchConfig: matchesConfig[matchId], error });
                }

                done++;
                onProgress(done, total);

                if (done === total) {
                    resolve();
                }

                dispatch(worker);
            });

            worker.on("error", reject);
            worker.on("exit", (code) => {
                if (code !== 0 && done < total) {
                    reject(new Error(`Eval worker exited with code ${code}`));
                }
            });

            dispatch(worker);
        }
    });

    return { results, histories, errors };
}

async function main() {
    const stamp = new Date().toISOString().replace(/[:T]/g, "-").slice(0, 19);
    const outPath = process.argv[2] ?? `data/sim-results-${stamp}.csv`;
    const historyPath =
        process.argv[3] ?? `${outPath.replace(/\.csv$/, "")}-history.jsonl`;

    const startedAt = Date.now();

    console.log(`Simulating matches on ${WORKER_COUNT} processes...`);
    renderProgress(0, generateMatchConfigs().length, startedAt);

    const { results, histories, errors } = await simAllMatches({
        onProgress: (done, total) => renderProgress(done, total, startedAt),
    });

    fs.writeFileSync(outPath, toCsv(results));
    saveHistories(histories, historyPath);

    const elapsed = Date.now() - startedAt;
    const unfinished = results.filter(
        (r) => ![turnStatus.DEFEAT, turnStatus.VICTORY].includes(r.status),
    ).length;

    process.stdout.write("\n\n");
    console.log(
        `Done: ${results.length} matches in ${formatDuration(elapsed)}`,
    );
    console.log(
        `Avg per match: ${(elapsed / Math.max(results.length, 1)).toFixed(0)} ms`,
    );
    console.log(`Draw/Unfinished (stalled/timeout): ${unfinished}`);
    console.log(`Errors: ${errors.length}`);
    console.log(`Saved results to ${outPath}`);
    console.log(`Saved histories to ${historyPath}`);

    if (errors.length > 0) {
        const { matchConfig, error } = errors[0];
        console.error(
            `\nFirst error (${matchConfig.p1Controller} vs ${matchConfig.p2Controller}):`,
        );
        console.error(error);
    }
}

if (process.argv.includes(WORKER_FLAG)) {
    runWorker();
} else {
    main().catch((error) => {
        console.error(error);
        process.exit(1);
    });
}
