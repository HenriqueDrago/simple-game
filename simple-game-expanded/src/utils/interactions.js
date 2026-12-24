import { coloredStars, playerMap, presetAi } from "./constants.js";
import {
    addToHistory,
    canUseAction,
    canUseCombatInteractions,
    isActionPhase,
    createBaseEntity,
    enactCelestialStars,
    expungeBlas,
    extractEntity,
    getCurrActivePlayer,
    getOtherEntity,
    getUsableCelestialStars,
    isAscendedChoirActive,
    isEdictUnlocked,
    isElementActive,
    processDeathCheck,
    processHealth,
    replaceEntity,
    translateElementIntoCrystals,
    isMatchOver,
    endTurnTime,
} from "./entities.js";
import {
    blasphemyKeys,
    choirKeys,
    commandKeys,
    effectKeys,
    elementalKeys,
    entityKeys,
    eventKeys,
    turnStatus,
} from "./enums.js";
import {
    buildRoundQueue,
    processActionUse,
    processExtraTurn,
    processPlan,
} from "./turnManagement.js";

function logged(fn, name, argCount, getExtra = null) {
    return (prev, player, ...args) => {
        const post = fn(prev, player, ...args);
        if (post === prev) {
            return post;
        }
        return {
            ...post,
            inputLog: [
                ...(prev.inputLog ?? []),
                {
                    player,
                    fn: name,
                    args: args.slice(0, argCount),
                    historyAt: prev.history?.length ?? 0,
                    ...getExtra?.(prev),
                },
            ],
        };
    };
}

function takeActionRaw(prev, agentKey, action, log = false) {
    const currPhase = prev.roundQueue && prev.roundQueue[prev.roundIndex];
    const isExtraTurn = playerMap[agentKey].extra.includes(currPhase);

    // A failed action passes the turn
    const usedAction = canUseAction(prev, agentKey, action) ? action : null;

    const post = processActionUse(
        prev,
        agentKey,
        getOtherEntity(agentKey),
        action,
        log,
    );

    const next = isExtraTurn
        ? processExtraTurn(post, agentKey, usedAction)
        : processPlan(post, agentKey, usedAction);

    return isActionPhase(next, agentKey, true, false)
        ? next
        : endTurnTime(prev, next, agentKey);
}

function toggleElementRaw(prev, entityKey, element) {
    let draftEntity = { ...prev.entities[entityKey] };

    if (isElementActive(draftEntity, elementalKeys.SHATTERED)) {
        return prev;
    }

    const currElements = draftEntity[effectKeys.ELEMENTAL_CRYSTALS];
    const newElements = currElements.includes(element)
        ? currElements.filter((item) => item !== element)
        : [...currElements, element];

    draftEntity = processHealth({
        ...draftEntity,
        [effectKeys.ELEMENTAL_CRYSTALS]: newElements,
    });

    return addToHistory(
        {
            ...prev,
            entities: { ...prev.entities, [entityKey]: draftEntity },
        },
        { event: eventKeys.SET_ELEMENT, player: entityKey, element },
    );
}

function setElementRaw(prev, entityKey, element) {
    let draftEntity = extractEntity(prev, entityKey);

    if (
        isElementActive(draftEntity, elementalKeys.SHATTERED) ||
        !draftEntity.states[effectKeys.SELENIAN]
    ) {
        return prev;
    }

    draftEntity = processHealth({
        ...draftEntity,
        [effectKeys.ELEMENTAL_CRYSTALS]: translateElementIntoCrystals(element),
    });

    return addToHistory(replaceEntity(prev, draftEntity, entityKey), {
        event: eventKeys.SET_ELEMENT,
        player: entityKey,
        element,
    });
}

function changeStarsRaw(prev, entityKey, starKey, value) {
    const entity = prev.entities[entityKey];
    const currWhite = entity.stars[effectKeys.WHITE_STAR];
    const currColor = entity.stars[starKey];

    const spent = Math.min(currWhite, Math.max(-currColor, value));

    return buildRoundQueue({
        ...prev,
        entities: {
            ...prev.entities,
            [entityKey]: {
                ...entity,
                stars: {
                    ...entity.stars,
                    [effectKeys.WHITE_STAR]: currWhite - spent,
                    [starKey]: currColor + spent,
                },
            },
        },
    });
}

function assignStarsRaw(prev, entityKey, distribution) {
    const colors = Object.values(coloredStars).map((starType) => starType.star);
    let draftEntity = extractEntity(prev, entityKey);
    const currentStars = draftEntity?.stars ?? createBaseEntity().stars;

    let newStars = {
        ...currentStars,
        [effectKeys.WHITE_STAR]:
            currentStars[effectKeys.WHITE_STAR] +
            colors.reduce((sum, color) => sum + currentStars[color], 0),
    };
    colors.forEach((color) => {
        newStars = { ...newStars, [color]: 0 };
    });

    colors.forEach((color) => {
        const allocated = Math.min(
            newStars[effectKeys.WHITE_STAR],
            distribution[color],
        );
        newStars = {
            ...newStars,
            [effectKeys.WHITE_STAR]:
                newStars[effectKeys.WHITE_STAR] - allocated,
            [color]: newStars[color] + allocated,
        };
    });

    draftEntity = { ...draftEntity, stars: newStars };
    return replaceEntity(prev, draftEntity, entityKey);
}

export function setConstellation(entity, constellation) {
    const totalConst =
        entity[effectKeys.CONSTELLATION] +
        entity[effectKeys.AZURE_CONSTELLATION] +
        entity[effectKeys.CRIMSON_CONSTELLATION];

    return {
        ...entity,
        [effectKeys.CONSTELLATION]:
            constellation === effectKeys.CONSTELLATION ? totalConst : 0,
        [effectKeys.AZURE_CONSTELLATION]:
            constellation === effectKeys.AZURE_CONSTELLATION ? totalConst : 0,
        [effectKeys.CRIMSON_CONSTELLATION]:
            constellation === effectKeys.CRIMSON_CONSTELLATION ? totalConst : 0,
    };
}

function toggleConstellationRaw(prev, entityKey, constellation) {
    const entity = prev.entities[entityKey];

    let target = effectKeys.CONSTELLATION;
    if (
        constellation === effectKeys.AZURE_CONSTELLATION &&
        !(entity[effectKeys.AZURE_CONSTELLATION] > 0)
    ) {
        target = effectKeys.AZURE_CONSTELLATION;
    }
    if (
        constellation === effectKeys.CRIMSON_CONSTELLATION &&
        !(entity[effectKeys.CRIMSON_CONSTELLATION] > 0)
    ) {
        target = effectKeys.CRIMSON_CONSTELLATION;
    }

    const draftEntity = setConstellation(entity, target);
    const newConstellation =
        draftEntity[effectKeys.AZURE_CONSTELLATION] > 0
            ? effectKeys.AZURE_CONSTELLATION
            : draftEntity[effectKeys.CRIMSON_CONSTELLATION] > 0
              ? effectKeys.CRIMSON_CONSTELLATION
              : effectKeys.CONSTELLATION;

    return addToHistory(
        {
            ...prev,
            entities: { ...prev.entities, [entityKey]: draftEntity },
        },
        {
            event: eventKeys.SET_CONSTELLATION,
            player: entityKey,
            constellation: newConstellation,
        },
    );
}

function chooseConstellationRaw(prev, entityKey, constellation) {
    const draftEntity = setConstellation(
        extractEntity(prev, entityKey),
        constellation,
    );

    return addToHistory(replaceEntity(prev, draftEntity, entityKey), {
        event: eventKeys.SET_CONSTELLATION,
        player: entityKey,
        constellation,
    });
}

function toggleEdictRaw(prev, entityKey, edict) {
    let draftEntity = extractEntity(prev, entityKey);

    if (!isEdictUnlocked(draftEntity, edict)) {
        return prev;
    }

    draftEntity = {
        ...draftEntity,
        edicts: { ...draftEntity.edicts, [edict]: !draftEntity.edicts[edict] },
    };

    return addToHistory(replaceEntity(prev, draftEntity, entityKey), {
        event: eventKeys.SET_EDICT,
        player: entityKey,
        edict,
        enabled: draftEntity.edicts[edict],
    });
}

function setEdictsRaw(prev, entityKey, edicts) {
    let draftEntity = extractEntity(prev, entityKey);
    let changed = [];

    if (draftEntity.states[effectKeys.ASCENDANCE_OF_SPIRIT]) {
        for (const [edict, enabled] of Object.entries(edicts)) {
            if (!isEdictUnlocked(draftEntity, edict)) {
                continue;
            }
            if (draftEntity.edicts[edict] !== enabled) {
                changed = [...changed, [edict, enabled]];
            }
            draftEntity = {
                ...draftEntity,
                edicts: { ...draftEntity.edicts, [edict]: enabled },
            };
        }
    }

    let post = replaceEntity(prev, draftEntity, entityKey);
    for (const [edict, enabled] of changed) {
        post = addToHistory(post, {
            event: eventKeys.SET_EDICT,
            player: entityKey,
            edict,
            enabled,
        });
    }

    return post;
}

function expungeAtRaw(prev, entityKey, index) {
    let draftEntity = extractEntity(prev, entityKey);
    const oldCodex = draftEntity?.[effectKeys.CODEX_OF_BLASPHEMY] || [];
    const blas = oldCodex[index];

    if (
        !blas ||
        blas === blasphemyKeys.NONE ||
        !isAscendedChoirActive(draftEntity, choirKeys.SEVENTH)
    ) {
        return prev;
    }

    const remaining = oldCodex.filter(
        (item, i) => i !== index && item !== blasphemyKeys.NONE,
    );

    draftEntity = {
        ...draftEntity,
        [effectKeys.CODEX_OF_BLASPHEMY]: [
            remaining[2] || blasphemyKeys.NONE,
            remaining[1] || blasphemyKeys.NONE,
            remaining[0] || blasphemyKeys.NONE,
        ],
    };

    return processDeathCheck(
        expungeBlas(
            replaceEntity(prev, draftEntity, entityKey),
            entityKey,
            getOtherEntity(entityKey),
            blas,
        ),
    );
}

function enactCelestialRaw(prev, entityKey, starKey, amount = null) {
    const entity = extractEntity(prev, entityKey);

    // Use every star by default
    const starsUsed = Math.min(
        amount ?? Infinity,
        getUsableCelestialStars(entity, starKey),
    );

    if (starsUsed <= 0) {
        return prev;
    }

    return processDeathCheck(
        enactCelestialStars(prev, starsUsed, starKey, entityKey),
    );
}

function isAwaitingInput(prev, player) {
    return (
        prev.status === turnStatus.ONGOING &&
        getCurrActivePlayer(prev) === player &&
        canUseCombatInteractions(prev, player, true, false)
    );
}

// Turn time ran out: the action phase ends with no action
function timeoutRaw(prev, player) {
    if (!isAwaitingInput(prev, player)) {
        return prev;
    }

    const currPhase = prev.roundQueue?.[prev.roundIndex];
    const post = addToHistory(prev, { event: eventKeys.TIMEOUT, player });

    return endTurnTime(
        prev,
        playerMap[player].extra.includes(currPhase)
            ? processExtraTurn(post, player, null)
            : processPlan(post, player, null),
        player,
    );
}

// Bank time ran out: the player loses, or both draw
function fullTimeoutRaw(prev, player, isBoth = false) {
    if (prev.status === turnStatus.SETUP || isMatchOver(prev)) {
        return prev;
    }

    const isPlayerOne = player === entityKeys.PLAYER_ONE;
    const lossStatus = isPlayerOne ? turnStatus.DEFEAT : turnStatus.VICTORY;
    const status = isBoth ? turnStatus.DRAW : lossStatus;

    let post = { ...prev, status, aiQueue: [] };
    for (const key of isBoth ? Object.values(entityKeys) : [player]) {
        post = addToHistory(post, {
            event: eventKeys.FULL_TIMEOUT,
            player: key,
        });
    }

    return addToHistory(post, {
        event: eventKeys.GAME_OVER,
        status,
        player: isBoth ? null : getOtherEntity(player),
    });
}

export function canChangeController(prev) {
    return (
        !prev.progressMode &&
        ![
            turnStatus.SETUP,
            turnStatus.VICTORY,
            turnStatus.DRAW,
            turnStatus.DEFEAT,
        ].includes(prev.status)
    );
}

function changeControllerRaw(prev, player, controller) {
    const entity = extractEntity(prev, player);
    if (
        !canChangeController(prev) ||
        !Object.hasOwn(presetAi, controller) ||
        entity.controller === controller
    ) {
        return prev;
    }

    const post = replaceEntity(prev, { ...entity, controller }, player);
    return addToHistory(
        { ...post, aiQueue: [] },
        { event: eventKeys.CHANGE_CONTROLLER, player, controller },
    );
}

// Identifies a step of the match, also during automatic phases
export function getStepKey(state) {
    return [
        state.status,
        state.roundCount,
        state.roundIndex,
        state.playerQueue?.length,
        state.starQueue?.length,
        state.history?.length,
    ].join("|");
}

export const takeAction = logged(takeActionRaw, "takeAction", 1);
export const toggleElement = logged(toggleElementRaw, "toggleElement", 1);
export const setElement = logged(setElementRaw, "setElement", 1);
export const changeStars = logged(changeStarsRaw, "changeStars", 2);
export const assignStars = logged(assignStarsRaw, "assignStars", 1);
export const toggleConstellation = logged(
    toggleConstellationRaw,
    "toggleConstellation",
    1,
);
export const chooseConstellation = logged(
    chooseConstellationRaw,
    "chooseConstellation",
    1,
);
export const toggleEdict = logged(toggleEdictRaw, "toggleEdict", 1);
export const setEdicts = logged(setEdictsRaw, "setEdicts", 1);
export const expungeAt = logged(expungeAtRaw, "expungeAt", 1);
export const enactCelestial = logged(enactCelestialRaw, "enactCelestial", 2);
export const timeout = logged(timeoutRaw, "timeout", 0);
export const fullTimeout = logged(fullTimeoutRaw, "fullTimeout", 1, (prev) => ({
    stepKey: getStepKey(prev),
}));

export const changeController = logged(
    changeControllerRaw,
    "changeController",
    1,
    (prev) => ({ stepKey: getStepKey(prev) }),
);

export const REPLAYERS = {
    takeAction,
    toggleElement,
    setElement,
    changeStars,
    assignStars,
    toggleConstellation,
    chooseConstellation,
    toggleEdict,
    setEdicts,
    expungeAt,
    enactCelestial,
    timeout,
    fullTimeout,
    changeController,
};

export function applyCommand(prev, agentKey, command, log = false) {
    switch (command?.type) {
        case commandKeys.USE_ACTION:
            return takeAction(prev, agentKey, command.field, log);
        case commandKeys.EXPUNGE_BLAS:
            return expungeAt(prev, agentKey, command.field);
        case commandKeys.SET_CONSTELLATION:
            return chooseConstellation(prev, agentKey, command.field);
        case commandKeys.USE_CELESTIAL_STARS:
            return enactCelestial(
                prev,
                agentKey,
                command.field,
                command.amount,
            );
        case commandKeys.SET_ELEMENT:
            return setElement(prev, agentKey, command.field);
        case commandKeys.TOGGLE_EDICT:
            return toggleEdict(prev, agentKey, command.field);
        case commandKeys.SET_EDICTS:
            return setEdicts(prev, agentKey, command.field);
        case commandKeys.ASSIGN_STARS:
            return assignStars(prev, agentKey, command.field);
        default:
            return prev;
    }
}

// Base ms before a command is played, for AI and auto-play alike
export function getCommandDelay(entity, command) {
    if (entity?.states?.[effectKeys.ANOINTED_PROXY]) {
        return 1600;
    }

    switch (command?.type) {
        case commandKeys.USE_ACTION:
        case commandKeys.USE_CELESTIAL_STARS:
        case commandKeys.EXPUNGE_BLAS:
            return 1200;
        case commandKeys.SET_CONSTELLATION:
        case commandKeys.SET_EDICTS:
        case commandKeys.SET_ELEMENT:
        case commandKeys.ASSIGN_STARS:
            return 900;
        default:
            return 0;
    }
}
