/* global process */
// Arena CLI
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import {
    ATTRIBUTE_NAMES,
    coloredStars,
    constants,
    DEATHMATCH_PENALTIES,
    DEATHMATCH_TIMED,
    INITIAL_DEATHMATCH,
} from "../utils/constants";
import * as E from "../utils/entities";
import { createInitialGameState } from "../utils/entities";
import * as I from "../utils/interactions";
import {
    createMatchFile,
    createPlanFile,
    readDeathmatch,
    readMatchFile,
    readPlanFile,
    runPlan,
} from "../utils/planner";
import * as T from "../utils/turnManagement";
import {
    actionKeys,
    aiKeys,
    blasphemyKeys,
    commandKeys,
    edictKeys,
    effectKeys,
    elementalKeys,
    entityKeys,
    turnStatus,
    whoStartsKeys,
} from "../utils/enums";

const DIR = path.dirname(fileURLToPath(import.meta.url));
const STATE_FILE =
    process.env.ARENA_STATE ?? path.join(DIR, "../../data/arena-state.json");
const MAX_ROUNDS = Number(process.env.ARENA_MAX_ROUNDS ?? 20);
const AUTO_EXPORT = process.env.ARENA_EXPORT !== "0";
const CAN_PLAN = process.env.ARENA_PLANNER === "1";
const MAX_PLAN_STEPS = 50;
// Plans per turn, 0 for no limit
const PLAN_LIMIT = Number(process.env.ARENA_PLAN_LIMIT ?? 99);
const END = [turnStatus.VICTORY, turnStatus.DEFEAT, turnStatus.DRAW];

const PLAYER = { p1: entityKeys.PLAYER_ONE, p2: entityKeys.PLAYER_TWO };
const LABEL = { [entityKeys.PLAYER_ONE]: "p1", [entityKeys.PLAYER_TWO]: "p2" };

// === Persistence ===
function load() {
    return JSON.parse(fs.readFileSync(STATE_FILE, "utf8"));
}

function save(doc) {
    const tmp = `${STATE_FILE}.${process.pid}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(doc));
    fs.renameSync(tmp, STATE_FILE);
}

// Write the match as a file importable in the game, by default next to the state file
function exportMatch(game, target) {
    const { name, data } = createMatchFile(game, null);
    let file = target;
    if (!file) {
        const base = path.join(
            path.dirname(STATE_FILE),
            name.replace(/\.json$/, ""),
        );
        file = `${base}.json`;
        for (let i = 2; fs.existsSync(file); i++) {
            file = `${base}-${i}.json`;
        }
    }
    fs.writeFileSync(file, JSON.stringify(data));
    return path.resolve(file);
}

// Hold the state file until the process exits
async function lockState() {
    const lock = `${STATE_FILE}.lock`;
    for (let i = 0; i < 50; i++) {
        try {
            fs.closeSync(fs.openSync(lock, "wx"));
            process.on("exit", () => fs.unlinkSync(lock));
            return;
        } catch (error) {
            if (error.code !== "EEXIST") throw error;
            await new Promise((r) => setTimeout(r, 100));
        }
    }
    fail(`the match is locked; delete ${lock} if no command is running`);
}

// === Engine Driving ===
// The limit counts from the round of an imported match
function getRoundLimit(doc) {
    return (doc.startRound ?? 0) + MAX_ROUNDS;
}

function isOver(doc) {
    return END.includes(doc.game?.status) || !!doc.limitReached;
}

// Advance until input or match end
function advance(doc) {
    let game = doc.game;
    for (let i = 0; i < 5000; i++) {
        if (END.includes(game.status)) {
            break;
        }
        if ((game.roundCount ?? 0) > getRoundLimit(doc)) {
            doc.limitReached = true;
            break;
        }
        const step = T.stepTurn(game);
        if (!step) {
            break;
        }
        game = { ...step.state, undoPile: [], redoPile: [] };
    }
    doc.game = game;
    return doc;
}

function waitingFor(game) {
    if (END.includes(game.status)) {
        return null;
    }
    const p = E.getCurrActivePlayer(game);
    return p && E.canUseCombatInteractions(game, p, true, false) ? p : null;
}

// === Display ===
function isZero(v) {
    return (
        v === 0 ||
        v === false ||
        v === null ||
        v === undefined ||
        v === "" ||
        (Array.isArray(v) && v.length === 0)
    );
}

function compact(obj) {
    const out = {};
    for (const [k, v] of Object.entries(obj ?? {})) {
        if (isZero(v)) continue;
        if (typeof v === "object" && !Array.isArray(v)) {
            const c = compact(v);
            if (Object.keys(c).length) out[k] = c;
        } else {
            out[k] = v;
        }
    }
    return out;
}

const SKIP_FIELDS = new Set([
    "controller",
    "statDistributionMode",
    "unspentPoints",
    "attributes",
    "resources",
    "states",
    "stars",
    "edicts",
    "lasersUsedThisTurn",
    "virtuesUsedThisTurn",
]);

function describeEntity(game, key) {
    const e = E.extractEntity(game, key);
    const top = {};
    for (const [k, v] of Object.entries(e)) {
        if (SKIP_FIELDS.has(k) || isZero(v)) continue;
        top[k] = v;
    }
    return {
        baseAttributes: Object.fromEntries(
            ATTRIBUTE_NAMES.map((a) => [a, e.attributes[a].value]),
        ),
        effective: {
            str: E.getEntityStr(e),
            def: E.getEntityDef(e),
            maxHealth: E.getEntityMaxHealth(e),
            element: E.getEntityElement(e),
            revelation: E.getRevelation(game, key),
            fortitude: E.getFortitude(game, key),
        },
        values: top,
        resources: compact(e.resources),
        states: Object.keys(compact(e.states)),
        stars: compact(e.stars),
        edictsEnabled: Object.keys(compact(e.edicts)),
        counters: {
            lasersUsedThisTurn: e.lasersUsedThisTurn,
            virtuesUsedThisTurn: e.virtuesUsedThisTurn,
        },
    };
}

function actionList(game, key) {
    const names = Object.entries(actionKeys);
    return names
        .filter(([, v]) => E.canUseAction(game, key, v))
        .map(([k]) => k);
}

// Penalties that work in the arena, which has no clocks
function describeDeathmatch(game) {
    if (!E.isDeathmatchOn(game)) {
        return undefined;
    }
    return DEATHMATCH_PENALTIES.filter(
        ({ key }) =>
            !DEATHMATCH_TIMED.includes(key) && E.isPenaltyEnabled(game, key),
    ).map(({ key, label, desc, unit }) => {
        const { start, amount, step, gap, max, multiplier } =
            game.deathmatch[key];
        const { current, roundsLeft, increase } = E.getPenaltyOutlook(
            game,
            key,
        );
        return {
            penalty: label,
            effect: desc,
            unit: unit || "damage",
            start,
            amount,
            step,
            gap,
            max,
            multiplier,
            current,
            nextIncrease:
                roundsLeft === null
                    ? null
                    : { inRounds: roundsLeft, by: increase },
        };
    });
}

function summary(doc, viewer) {
    const g = doc.game;
    const turn = waitingFor(g);
    return {
        round: g.roundCount,
        maxRounds: getRoundLimit(doc),
        status: doc.limitReached ? "ROUND_LIMIT" : g.status,
        phase: g.roundQueue?.[g.roundIndex] ?? null,
        roundQueue: g.roundQueue,
        waitingFor: turn ? LABEL[turn] : null,
        plansUsed: doc.plansUsed,
        plansLeft: CAN_PLAN && turn ? getPlansLeft(doc) : undefined,
        yourTurn: viewer ? turn === viewer : undefined,
        deathmatch: describeDeathmatch(g),
        battlefield: g.btt,
        p1: describeEntity(g, entityKeys.PLAYER_ONE),
        p2: describeEntity(g, entityKeys.PLAYER_TWO),
        actionsAvailable: turn ? actionList(g, turn) : [],
    };
}

function print(x) {
    process.stdout.write(JSON.stringify(x, null, 1) + "\n");
}

function diff(a, b, prefix = "") {
    const out = {};
    const keys = new Set([...Object.keys(a ?? {}), ...Object.keys(b ?? {})]);
    for (const k of keys) {
        const va = a?.[k];
        const vb = b?.[k];
        if (JSON.stringify(va) === JSON.stringify(vb)) continue;
        if (
            va &&
            vb &&
            typeof va === "object" &&
            typeof vb === "object" &&
            !Array.isArray(va)
        ) {
            Object.assign(out, diff(va, vb, `${prefix}${k}.`));
        } else {
            out[`${prefix}${k}`] = [va ?? 0, vb ?? 0];
        }
    }
    return out;
}

function snapshot(game) {
    return {
        battlefield: game.btt,
        p1: describeEntity(game, entityKeys.PLAYER_ONE),
        p2: describeEntity(game, entityKeys.PLAYER_TWO),
    };
}

// === Command Helpers ===
function fail(msg) {
    print({ error: msg });
    process.exit(1);
}

function requireStarted(doc) {
    if (doc.setup)
        fail("the match hasn't started; both players must choose attributes");
}

function requireTurn(doc, who) {
    const key = PLAYER[who];
    if (!key) fail(`unknown player ${who}; use p1 or p2`);
    requireStarted(doc);
    if (isOver(doc)) fail("match is over");
    if (waitingFor(doc.game) !== key)
        fail(
            `not ${who}'s turn (waiting for ${LABEL[waitingFor(doc.game)] ?? "nobody"})`,
        );
    return key;
}

function enumValue(enumObj, name, kind) {
    const v = enumObj[String(name).toUpperCase()];
    if (v === undefined)
        fail(
            `unknown ${kind} ${name}; options: ${Object.keys(enumObj).join(", ")}`,
        );
    return v;
}

// Apply an interaction and report
function commit(doc, before, mutated, label, immediateState = mutated) {
    const histStart = before.history?.length ?? 0;
    const immediate = diff(snapshot(before), snapshot(immediateState));
    doc.game = mutated;
    advance(doc);
    const after = doc.game;
    save(doc);
    const exportedTo =
        AUTO_EXPORT && isOver(doc) ? exportMatch(after) : undefined;
    print({
        did: label,
        immediateChange: immediate,
        changeIncludingAutomaticPhases: diff(snapshot(before), snapshot(after)),
        events: (after.history ?? []).slice(histStart),
        now: {
            round: after.roundCount,
            status: doc.limitReached ? "ROUND_LIMIT" : after.status,
            waitingFor: LABEL[waitingFor(after)] ?? null,
        },
        exportedTo,
    });
}

// === Setup ===
function readAttributes(str, def) {
    const values = [Number(str ?? NaN), Number(def ?? NaN)];
    if (
        !values.every((value) => Number.isInteger(value) && value >= 0) ||
        values[0] + values[1] !== constants.INITIAL_POINTS_AVAILABLE
    )
        fail("STR and DEF must be whole numbers from 0 that add up to 10");
    return { str: values[0], def: values[1] };
}

// Deathmatch of the ARENA_DEATHMATCH file: penalties that aren't in it are off
function readDeathmatchSetting() {
    const setting = process.env.ARENA_DEATHMATCH;
    if (!setting) {
        return INITIAL_DEATHMATCH;
    }

    let saved;
    try {
        saved = JSON.parse(readText(setting));
    } catch {
        fail(`${setting} is not valid JSON`);
    }

    const available = DEATHMATCH_PENALTIES.map(({ key }) => key).filter(
        (key) => !DEATHMATCH_TIMED.includes(key),
    );
    const listed = Object.keys(Object(saved));
    if (listed.length === 0) fail(`${setting} has no penalties`);

    // Names that don't exist would be ignored
    for (const key of listed) {
        if (DEATHMATCH_TIMED.includes(key))
            fail(`${key} needs the turn timer, which the arena doesn't have`);
        if (!available.includes(key))
            fail(`unknown penalty ${key}; options: ${available.join(", ")}`);

        const fields = Object.keys(INITIAL_DEATHMATCH[key]);
        for (const field of Object.keys(Object(saved[key]))) {
            if (!fields.includes(field))
                fail(
                    `unknown field ${key}.${field}; options: ${fields.join(", ")}`,
                );
        }
    }

    const deathmatch = readDeathmatch(saved);
    if (!deathmatch) fail(`${setting} has an invalid deathmatch value`);

    for (const { key } of DEATHMATCH_PENALTIES) {
        deathmatch[key] = {
            ...deathmatch[key],
            enabled: listed.includes(key) && (saved[key].enabled ?? true),
        };
    }
    return { ...deathmatch, enabled: true };
}

function createMatch(attributes, first, deathmatch) {
    let game = {
        ...createInitialGameState(),
        deathmatch,
        whoStarts:
            first === "p2"
                ? whoStartsKeys.PLAYER_TWO
                : whoStartsKeys.PLAYER_ONE,
    };
    for (const [who, { str, def }] of Object.entries(attributes)) {
        const key = PLAYER[who];
        const entity = {
            ...E.extractEntity(game, key),
            controller: aiKeys.HUMAN,
            unspentPoints: 0,
            attributes: {
                [effectKeys.STR]: { points: str, value: str },
                [effectKeys.DEF]: { points: def, value: def },
            },
        };
        game = E.replaceEntity(game, entity, key);
    }
    return advance({ game: T.startGame(game), limitReached: false });
}

// Who has chosen, never what
function setupSummary({ setup }) {
    return {
        status: "CHOOSING_ATTRIBUTES",
        firstPlayer: setup.first,
        deathmatch: describeDeathmatch({
            ...createInitialGameState(),
            deathmatch: setup.deathmatch,
        }),
        chosen: { p1: !!setup.choices.p1, p2: !!setup.choices.p2 },
    };
}

function readText(file) {
    try {
        return fs.readFileSync(file, "utf8");
    } catch (error) {
        fail(`can't read ${file}: ${error.message}`);
    }
}

// === Plans ===
function getPlanTurn(game) {
    return `${game.roundCount}|${game.roundQueue?.[game.roundIndex]}`;
}

// Null with no limit
function getPlansLeft(doc) {
    if (!(PLAN_LIMIT > 0)) {
        return null;
    }
    const used =
        doc.planTurn?.turn === getPlanTurn(doc.game) ? doc.planTurn.used : 0;
    return Math.max(0, PLAN_LIMIT - used);
}

// Planner command of a step written as an arena command, or an error
function readPlanLine(game, key, name, args) {
    const [first, second] = args.map((arg) => arg.toUpperCase());
    const amount = Number(args[1]);
    const crystals = [
        elementalKeys.FROST,
        elementalKeys.NATURE,
        elementalKeys.SCORCH,
    ];

    switch (name) {
        case "act":
            return actionKeys[first]
                ? { type: commandKeys.USE_ACTION, field: actionKeys[first] }
                : { error: `unknown action ${first}` };
        case "element": {
            const element = elementalKeys[first];
            if (!crystals.includes(element)) {
                return { error: "element needs FROST, NATURE or SCORCH" };
            }
            const post = I.toggleElement(game, key, element);
            return {
                type: commandKeys.SET_ELEMENT,
                field: E.getEntityElement(E.extractEntity(post, key)),
            };
        }
        case "stars": {
            const colors = coloredStars.map(({ star }) => star);
            const color = effectKeys[`${first}_STAR`];
            if (!colors.includes(color) || !Number.isInteger(amount)) {
                return { error: "stars needs a color and a whole number" };
            }
            const { stars } = E.extractEntity(
                I.changeStars(game, key, color, amount),
                key,
            );
            return {
                type: commandKeys.ASSIGN_STARS,
                field: Object.fromEntries(
                    colors.map((star) => [star, stars[star]]),
                ),
            };
        }
        case "constellation": {
            const field = {
                AZURE: effectKeys.AZURE_CONSTELLATION,
                CRIMSON: effectKeys.CRIMSON_CONSTELLATION,
                NORMAL: effectKeys.CONSTELLATION,
            }[first];
            if (!field) {
                return {
                    error: "constellation needs AZURE, CRIMSON or NORMAL",
                };
            }
            // Selecting the active one turns it off, as in the match
            const isActive = E.extractEntity(game, key)[field] > 0;
            return {
                type: commandKeys.SET_CONSTELLATION,
                field: isActive ? effectKeys.CONSTELLATION : field,
            };
        }
        case "edict":
            return edictKeys[first]
                ? { type: commandKeys.TOGGLE_EDICT, field: edictKeys[first] }
                : { error: `unknown edict ${first}` };
        case "blasphemy":
            return ["0", "1", "2"].includes(first)
                ? { type: commandKeys.EXPUNGE_BLAS, field: Number(first) }
                : { error: "blasphemy needs an index from 0 to 2" };
        case "celestial":
            return ["GENESIS", "APOCALYPSE"].includes(first) &&
                Number.isInteger(amount) &&
                amount > 0
                ? {
                      type: commandKeys.USE_CELESTIAL_STARS,
                      field: effectKeys[`STARS_OF_${first}`],
                      amount,
                  }
                : {
                      error: `celestial needs GENESIS or APOCALYPSE and a whole number, not ${first} ${second}`,
                  };
        default:
            return { error: `unknown step ${name}` };
    }
}

// Steps of a plan file of the game, or of a text with one arena command per line
function readSteps(text) {
    if (text.trimStart().startsWith("{")) {
        const { steps, error } = readPlanFile(text);
        if (error) fail(error);
        return steps.map(({ player, command }) => ({
            label: `${LABEL[player]} ${JSON.stringify(command)}`,
            player,
            getCommand: () => command,
        }));
    }

    return text
        .split("\n")
        .map((line) => line.trim())
        .filter((line) => line && !line.startsWith("#"))
        .map((line) => {
            const [name, who, ...rest] = line.split(/\s+/);
            return {
                label: line,
                player: PLAYER[who],
                getCommand: (game) =>
                    PLAYER[who]
                        ? readPlanLine(game, PLAYER[who], name, rest)
                        : { error: `unknown player ${who}; use p1 or p2` },
            };
        });
}

// Steps played on a copy of the match, up to the first one that can't be
function playPlan(game, steps) {
    const reports = [];
    const played = [];
    let sim = game;

    for (const [index, { label, player, getCommand }] of steps.entries()) {
        const command = getCommand(sim);
        const step = { player, command, source: null };
        const result = command.error
            ? { status: "invalid", reason: command.error }
            : runPlan(sim, [step]).results[0];
        const report = { step: index + 1, did: label, status: result.status };

        if (result.status !== "valid") {
            reports.push({ ...report, reason: result.reason });
            break;
        }

        const after = result.state;
        reports.push({
            ...report,
            changeIncludingAutomaticPhases: diff(
                snapshot(sim),
                snapshot(after),
            ),
            events: (after.history ?? []).slice(sim.history?.length ?? 0),
            now: {
                round: after.roundCount,
                status: after.status,
                waitingFor: LABEL[waitingFor(after)] ?? null,
            },
        });
        played.push(step);
        sim = after;
    }

    return { reports, played };
}

// === Commands ===
const [cmd, ...args] = process.argv.slice(2);

switch (cmd) {
    case "new": {
        // New
        const isChoosing = !args[0] || !!PLAYER[args[0]];
        const first = (isChoosing ? args[0] : args[4]) ?? "p1";
        if (!PLAYER[first]) fail(`unknown player ${first}; use p1 or p2`);

        const deathmatch = readDeathmatchSetting();

        if (isChoosing) {
            const doc = {
                setup: { first, deathmatch, choices: {} },
                game: null,
            };
            save(doc);
            print(setupSummary(doc));
            break;
        }

        const doc = createMatch(
            {
                p1: readAttributes(args[0], args[1]),
                p2: readAttributes(args[2], args[3]),
            },
            first,
            deathmatch,
        );
        save(doc);
        print(summary(doc));
        break;
    }

    case "attributes": {
        // Attributes
        const [who, str, def] = args;
        if (!PLAYER[who]) fail(`unknown player ${who}; use p1 or p2`);
        const choice = readAttributes(str, def);

        // Both players can choose at the same time
        await lockState();
        const doc = load();
        if (!doc.setup) fail("the attributes of this match are already set");
        if (doc.setup.choices[who]) fail(`${who} has already chosen`);
        doc.setup.choices[who] = choice;

        const { first, deathmatch, choices } = doc.setup;
        const isReady = !!choices.p1 && !!choices.p2;
        save(isReady ? createMatch(choices, first, deathmatch) : doc);
        print({
            did: `${who} chose STR ${choice.str} and DEF ${choice.def}`,
            matchStarted: isReady,
        });
        break;
    }

    case "import": {
        // Import
        if (!args[0]) fail("import needs the path of a match file");
        const { game, error } = readMatchFile(
            readText(args[0]),
            createInitialGameState(),
        );
        if (error) fail(error);
        const doc = advance({
            game,
            limitReached: false,
            startRound: game.roundCount,
        });
        save(doc);
        print(summary(doc));
        break;
    }

    case "export": {
        // Export
        const doc = load();
        requireStarted(doc);
        print({ exportedTo: exportMatch(doc.game, args[0]) });
        break;
    }

    case "plan": {
        // Plan
        if (!CAN_PLAN) fail("plans are off; ARENA_PLANNER=1 turns them on");
        const doc = load();
        // Only the player to move may write the state file
        requireTurn(doc, args[0]);
        if (getPlansLeft(doc) === 0)
            fail(
                `no plans left this turn (limit: ${PLAN_LIMIT}); play your move`,
            );
        if (!args[1]) fail("plan needs the path of a steps file");
        const steps = readSteps(readText(args[1]));
        if (steps.length === 0) fail("the plan has no steps");
        if (steps.length > MAX_PLAN_STEPS)
            fail(`a plan has at most ${MAX_PLAN_STEPS} steps`);

        const { reports, played } = playPlan(doc.game, steps);
        doc.plansUsed = {
            ...doc.plansUsed,
            [args[0]]: (doc.plansUsed?.[args[0]] ?? 0) + 1,
        };
        const turn = getPlanTurn(doc.game);
        doc.planTurn = {
            turn,
            used: (doc.planTurn?.turn === turn ? doc.planTurn.used : 0) + 1,
        };
        save(doc);

        let planFile;
        if (args[2] && played.length > 0) {
            const { data } = createPlanFile(played, doc.game.roundCount);
            fs.writeFileSync(args[2], JSON.stringify(data));
            planFile = path.resolve(args[2]);
        }
        print({
            steps: reports,
            skipped: steps.length - reports.length,
            plansLeft: getPlansLeft(doc),
            plansUsed: doc.plansUsed,
            planFile,
        });
        break;
    }

    case "status": {
        const doc = load();
        print(doc.setup ? setupSummary(doc) : summary(doc, PLAYER[args[0]]));
        break;
    }

    case "wait": {
        // Wait
        const key = PLAYER[args[0]];
        const deadline = Date.now() + Number(args[1] ?? 1200) * 1000;
        for (;;) {
            const doc = load();
            if (doc.setup && !doc.setup.choices[args[0]]) {
                print(setupSummary(doc));
                break;
            }
            if (!doc.setup && (isOver(doc) || waitingFor(doc.game) === key)) {
                print(summary(doc, key));
                break;
            }
            if (Date.now() > deadline) {
                print({
                    timeout: true,
                    ...(doc.setup
                        ? setupSummary(doc)
                        : { waitingFor: LABEL[waitingFor(doc.game)] ?? null }),
                });
                break;
            }
            await new Promise((r) => setTimeout(r, 2000));
        }
        break;
    }

    case "act": {
        // Act
        const doc = load();
        const key = requireTurn(doc, args[0]);
        const action = enumValue(actionKeys, args[1], "action");
        const before = doc.game;
        if (!E.canUseAction(before, key, action))
            fail(
                `${args[1]} is not usable now; usable: ${actionList(before, key).join(", ")}`,
            );
        const afterAction = T.processActionUse(
            before,
            key,
            E.getOtherEntity(key),
            action,
        );
        const post = I.takeAction(before, key, action);
        commit(doc, before, post, `${args[0]} used ${args[1]}`, afterAction);
        break;
    }

    case "element": {
        // Element
        const doc = load();
        const key = requireTurn(doc, args[0]);
        const element = enumValue(elementalKeys, args[1], "element");
        if (
            ![
                elementalKeys.FROST,
                elementalKeys.NATURE,
                elementalKeys.SCORCH,
            ].includes(element)
        )
            fail("only FROST, NATURE, SCORCH crystals can be toggled");
        const e = E.extractEntity(doc.game, key);
        if (!e.states[effectKeys.SELENIAN])
            fail("ELEMENTAL CRYSTALS need SELENIAN");
        if (E.isElementActive(e, elementalKeys.SHATTERED))
            fail("crystals are SHATTERED");
        const post = I.toggleElement(doc.game, key, element);
        commit(doc, doc.game, post, `${args[0]} toggled ${args[1]}`);
        break;
    }

    case "stars": {
        // Stars
        const doc = load();
        const key = requireTurn(doc, args[0]);
        const starKey = effectKeys[`${String(args[1]).toUpperCase()}_STAR`];
        if (!starKey || ["white", "gray"].includes(starKey))
            fail(
                "color must be RED, ORANGE, YELLOW, GREEN, BLUE, INDIGO or VIOLET",
            );
        const e = E.extractEntity(doc.game, key);
        if (!e.states[effectKeys.STARGAZER]) fail("STARS need STARGAZER");
        const post = I.changeStars(doc.game, key, starKey, Number(args[2]));
        const spent =
            E.extractEntity(post, key).stars[starKey] - e.stars[starKey];
        commit(
            doc,
            doc.game,
            post,
            `${args[0]} moved ${spent} WHITE -> ${args[1]}`,
        );
        break;
    }

    case "constellation": {
        // Constellation
        const doc = load();
        const key = requireTurn(doc, args[0]);
        const target = String(args[1]).toUpperCase();
        const constellation =
            {
                AZURE: effectKeys.AZURE_CONSTELLATION,
                CRIMSON: effectKeys.CRIMSON_CONSTELLATION,
            }[target] ?? effectKeys.CONSTELLATION;
        commit(
            doc,
            doc.game,
            I.toggleConstellation(doc.game, key, constellation),
            `${args[0]} constellation ${target}`,
        );
        break;
    }

    case "edict": {
        // Edict
        const doc = load();
        const key = requireTurn(doc, args[0]);
        const edict = enumValue(edictKeys, args[1], "edict");
        const e = E.extractEntity(doc.game, key);
        if (!E.isEdictUnlocked(e, edict)) fail(`${args[1]} is not unlocked`);
        commit(
            doc,
            doc.game,
            I.toggleEdict(doc.game, key, edict),
            `${args[0]} toggled EDICT OF ${args[1]}`,
        );
        break;
    }

    case "blasphemy": {
        // Blasphemy
        const doc = load();
        const key = requireTurn(doc, args[0]);
        const e = E.extractEntity(doc.game, key);
        const codex = e[effectKeys.CODEX_OF_BLASPHEMY] ?? [];
        const idx = Number(args[1]);
        const blas = codex[idx];
        if (!blas || blas === blasphemyKeys.NONE)
            fail(`no BLASPHEMY at ${idx}; codex: ${JSON.stringify(codex)}`);
        const post = I.expungeAt(doc.game, key, idx);
        commit(doc, doc.game, post, `${args[0]} expunged ${blas}`);
        break;
    }

    case "celestial": {
        // Celestial Stars
        const doc = load();
        const key = requireTurn(doc, args[0]);
        const starKey =
            String(args[1]).toUpperCase() === "GENESIS"
                ? effectKeys.STARS_OF_GENESIS
                : effectKeys.STARS_OF_APOCALYPSE;
        const enacted = I.enactCelestial(
            doc.game,
            key,
            starKey,
            Number(args[2]),
        );
        if (enacted === doc.game) fail("no stars to enact");
        const n =
            E.extractEntity(doc.game, key)[starKey] -
            E.extractEntity(enacted, key)[starKey];
        commit(doc, doc.game, enacted, `${args[0]} enacted ${n} ${args[1]}`);
        break;
    }

    case "log": {
        const doc = load();
        requireStarted(doc);
        print((doc.game.history ?? []).slice(-Number(args[0] ?? 40)));
        break;
    }

    default:
        print({
            usage: [
                "new <p1Str> <p1Def> <p2Str> <p2Def> [p1|p2]",
                "new [p1|p2] (the players choose their attributes)",
                "attributes <p> <STR> <DEF>",
                "import <file>",
                "export [file]",
                "plan <p> <steps file> [plan file to write] (ARENA_PLANNER=1)",
                "status [p1|p2]",
                "wait <p1|p2> [timeoutSec]",
                "act <p> <ACTION_KEY>",
                "element <p> <FROST|NATURE|SCORCH>",
                "stars <p> <COLOR> <delta>",
                "constellation <p> <AZURE|CRIMSON|NORMAL>",
                "edict <p> <EDICT_KEY>",
                "blasphemy <p> <index>",
                "celestial <p> <GENESIS|APOCALYPSE> <n>",
                "log [n]",
            ],
        });
}
