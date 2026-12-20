/* global process */
// Arena CLI
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { ATTRIBUTE_NAMES, constants } from "../utils/constants";
import * as E from "../utils/entities";
import { createInitialGameState } from "../utils/entities";
import * as I from "../utils/interactions";
import * as T from "../utils/turnManagement";
import {
    actionKeys,
    aiKeys,
    blasphemyKeys,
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

// === Engine Driving ===
function isOver(doc) {
    return END.includes(doc.game.status) || doc.limitReached;
}

// Advance until input or match end
function advance(doc) {
    let game = doc.game;
    for (let i = 0; i < 5000; i++) {
        if (END.includes(game.status)) {
            break;
        }
        if ((game.roundCount ?? 0) > MAX_ROUNDS) {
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

function summary(doc, viewer) {
    const g = doc.game;
    const turn = waitingFor(g);
    return {
        round: g.roundCount,
        maxRounds: MAX_ROUNDS,
        status: doc.limitReached ? "ROUND_LIMIT" : g.status,
        phase: g.roundQueue?.[g.roundIndex] ?? null,
        roundQueue: g.roundQueue,
        waitingFor: turn ? LABEL[turn] : null,
        yourTurn: viewer ? turn === viewer : undefined,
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

function requireTurn(doc, who) {
    const key = PLAYER[who];
    if (!key) fail(`unknown player ${who}; use p1 or p2`);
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
    });
}

// === Commands ===
const [cmd, ...args] = process.argv.slice(2);

switch (cmd) {
    case "new": {
        // New
        const [s1, d1, s2, d2, first = "p1"] = args;
        let game = {
            ...createInitialGameState(),
            whoStarts:
                first === "p2"
                    ? whoStartsKeys.PLAYER_TWO
                    : whoStartsKeys.PLAYER_ONE,
        };
        for (const [key, str, def] of [
            [entityKeys.PLAYER_ONE, s1, d1],
            [entityKeys.PLAYER_TWO, s2, d2],
        ]) {
            const s = Number(str ?? 5);
            const d = Number(def ?? 5);
            if (s + d !== constants.INITIAL_POINTS_AVAILABLE)
                fail("each player needs STR + DEF = 10");
            let e = E.extractEntity(game, key);
            e = {
                ...e,
                controller: aiKeys.HUMAN,
                unspentPoints: 0,
                attributes: {
                    [effectKeys.STR]: { points: s, value: s },
                    [effectKeys.DEF]: { points: d, value: d },
                },
            };
            game = E.replaceEntity(game, e, key);
        }
        const doc = advance({ game: T.startGame(game), limitReached: false });
        save(doc);
        print(summary(doc));
        break;
    }

    case "status": {
        print(summary(load(), PLAYER[args[0]]));
        break;
    }

    case "wait": {
        // Wait
        const key = PLAYER[args[0]];
        const deadline = Date.now() + Number(args[1] ?? 1200) * 1000;
        for (;;) {
            const doc = load();
            if (isOver(doc) || waitingFor(doc.game) === key) {
                print(summary(doc, key));
                break;
            }
            if (Date.now() > deadline) {
                print({
                    timeout: true,
                    waitingFor: LABEL[waitingFor(doc.game)] ?? null,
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
        const post = E.processDeathCheck(enacted);
        commit(doc, doc.game, post, `${args[0]} enacted ${n} ${args[1]}`);
        break;
    }

    case "log": {
        const doc = load();
        print((doc.game.history ?? []).slice(-Number(args[0] ?? 40)));
        break;
    }

    default:
        print({
            usage: [
                "new <p1Str> <p1Def> <p2Str> <p2Def> [p1|p2]",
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
