import {
    actionsClass,
    ATTRIBUTE_NAMES,
    coloredStars,
    constants,
    edictChoirMap,
    FREE_RESOURCES,
    DEATHMATCH_CAPPED,
    DEATHMATCH_TIMED,
    INITIAL_CHRONOMANCER,
    INITIAL_DEATHMATCH,
    INITIAL_TURN_TIMER,
    MITIGATION_RESOURCES,
    playerMap,
    presetAi,
    CELESTIAL_KEYS,
    actionClassMap,
    OVERHEAT_GRADIENT,
} from "./constants.js";
import { interfaceText } from "./language.js";
import {
    sdmKeys,
    actionKeys,
    effectKeys,
    dmgTypes,
    elementalKeys,
    moonKeys,
    entityKeys,
    turnStatus,
    progKeys,
    aiKeys,
    playerTurnPhases,
    runeKeys,
    eventKeys,
    entryTypes,
    choirKeys,
    blasphemyKeys,
    edictKeys,
    tribulationTypes,
    eyeKeys,
    speedKeys,
    whoStartsKeys,
    deathmatchKeys,
    numberModeKeys,
    setupOptionKeys,
    chronoModeKeys,
} from "./enums.js";
import { roundNumber, sampleGradient, formatText } from "./general.js";
import { getCell } from "./cells.js";

// has Permafrost or Frigid Blood
export function isFrozen(entity) {
    return (
        entity[effectKeys.PERMAFROST] > 0 || entity[effectKeys.FRIGID_BLOOD] > 0
    );
}

function gainThinIce(entity, amount) {
    return {
        ...entity,
        resources: {
            ...entity.resources,
            [effectKeys.THIN_ICE]:
                (entity.resources[effectKeys.THIN_ICE] ?? 0) + amount,
        },
    };
}

export function restoreResources(entity, amount) {
    let draftEntity = {
        ...entity,
    };

    if (isFrozen(draftEntity)) {
        return gainThinIce(draftEntity, amount);
    }

    // Health
    if (getEntityMaxHealth(draftEntity) > 0) {
        if (isElementActive(entity, elementalKeys.OCEAN)) {
            draftEntity = gainHp(draftEntity, amount);

            return draftEntity; // Early return since on Ocean all excess Health becomes Silver Blood
        }

        const restoredHp = Math.min(getMissingHealth(draftEntity), amount);

        amount -= restoredHp;

        draftEntity = gainHp(draftEntity, restoredHp);
    }

    // Skip Blood Sacrifice

    // Unrelenting Shadows
    if (getMaxShadows(draftEntity) > 0) {
        const restoredShadows = Math.min(
            getMissingShadows(draftEntity),
            amount,
        );

        amount -= restoredShadows;

        draftEntity = gainShadows(draftEntity, restoredShadows);
    }

    // Mana
    if (getMaxMana(entity) > 0) {
        draftEntity = gainMana(draftEntity, amount);
        return draftEntity; // Early return since restoring mana consumes all
    }

    // Enlightenment
    if (entity[effectKeys.MAX_ENLIGHTENMENT] > 0) {
        draftEntity = gainEnlit(draftEntity, amount);
        return draftEntity; // Early return since restoring enlit consumes all
    }

    // Safenet: Restore Sacred Flames (first Free Resource)
    if (amount > 0) {
        draftEntity = {
            ...draftEntity,
            resources: {
                ...draftEntity.resources,
                [effectKeys.SACRED_FLAMES]:
                    draftEntity.resources[effectKeys.SACRED_FLAMES] + amount,
            },
        };
    }

    return draftEntity;
}

export function distributePoints(
    entity,
    mode,
    bestStats = null,
    randomize = false,
) {
    let newEntity = {
        ...entity,
        attributes: {},
    };

    for (let attr of ATTRIBUTE_NAMES) {
        newEntity.attributes[attr] = { ...entity.attributes[attr] };
    }

    switch (mode) {
        case sdmKeys.CUSTOM:
            if (randomize) {
                // Reset points before rolling
                newEntity.unspentPoints = constants.INITIAL_POINTS_AVAILABLE;
                for (let attr of ATTRIBUTE_NAMES) {
                    newEntity.attributes[attr].points = 0;
                }

                // Roll random stats
                for (let i = 0; i < constants.INITIAL_POINTS_AVAILABLE; i++) {
                    let random_stat =
                        ATTRIBUTE_NAMES[
                            Math.floor(Math.random() * ATTRIBUTE_NAMES.length)
                        ];
                    newEntity.attributes[random_stat].points += 1;
                    newEntity.unspentPoints -= 1;
                }
            }
            break;

        case sdmKeys.BEST:
            if (!bestStats) {
                break;
            }
            newEntity.unspentPoints = constants.INITIAL_POINTS_AVAILABLE;
            for (let attr of ATTRIBUTE_NAMES) {
                newEntity.attributes[attr] = {
                    ...newEntity.attributes[attr],
                    points: bestStats[attr],
                };
                newEntity.unspentPoints -= bestStats[attr];
            }
            break;

        case sdmKeys.FULL_DEF:
            newEntity.unspentPoints = constants.INITIAL_POINTS_AVAILABLE;
            for (let attr of ATTRIBUTE_NAMES) {
                newEntity.attributes[attr] = {
                    ...newEntity.attributes[attr],
                    points: 0,
                };
            }
            newEntity.attributes.def.points = newEntity.unspentPoints;
            newEntity.unspentPoints = 0;
            break;

        case sdmKeys.FULL_STR:
            newEntity.unspentPoints = constants.INITIAL_POINTS_AVAILABLE;
            for (let attr of ATTRIBUTE_NAMES) {
                newEntity.attributes[attr] = {
                    ...newEntity.attributes[attr],
                    points: 0,
                };
            }
            newEntity.attributes.str.points = newEntity.unspentPoints;
            newEntity.unspentPoints = 0;
            break;

        case sdmKeys.BALANCED:
            newEntity.unspentPoints = constants.INITIAL_POINTS_AVAILABLE;
            for (let attr of ATTRIBUTE_NAMES) {
                newEntity.attributes[attr] = {
                    ...newEntity.attributes[attr],
                    points: 0,
                };
            }
            newEntity.attributes.str.points = Math.floor(
                newEntity.unspentPoints / 2,
            );
            newEntity.attributes.def.points = Math.ceil(
                newEntity.unspentPoints / 2,
            );
            newEntity.unspentPoints = 0;
            break;

        default:
            break;
    }

    // Builds values from points
    for (let attr of ATTRIBUTE_NAMES) {
        newEntity.attributes[attr].value = newEntity.attributes[attr].points;
    }

    return newEntity;
}

export function createBaseEntity() {
    let baseAttributes = {};

    for (let attr of ATTRIBUTE_NAMES) {
        baseAttributes[attr] = {
            value: 0,
            points: 0,
        };
    }

    return {
        // Limited Resources
        [effectKeys.MAX_HEALTH]: constants.BASE_HEALTH,
        [effectKeys.HEALTH]: constants.BASE_HEALTH,
        [effectKeys.MAX_MANA]: constants.BASE_MANA,
        [effectKeys.MANA]: constants.BASE_MANA,
        [effectKeys.ENLIGHTENMENT]: 0,
        [effectKeys.MAX_ENLIGHTENMENT]: 0,
        [effectKeys.BLOOD_SACRIFICE]: 0,
        [effectKeys.PAST_MEMORIES]: 0,
        [effectKeys.PERMAFROST]: 0,
        [effectKeys.FRIGID_BLOOD]: 0,
        [effectKeys.UNRELENTING_SHADOWS]: 0,
        [effectKeys.MAX_UNRELENTING_SHADOWS]: 0,

        // fixed resources
        [effectKeys.DIVINE_SPARK]: 0,
        [effectKeys.FLAME_OF_DIVINITY]: 0,
        [effectKeys.DYNAMO]: 0,
        [effectKeys.OVERHEAT]: 0,
        [effectKeys.SONORITY]: constants.STARTING_SONORITY,
        [effectKeys.LUNACY]: 0,
        [effectKeys.GRAVITATION]: 0,
        [effectKeys.BAD_OMEN]: 0,
        [effectKeys.RECOLLECTION]: 0,
        [effectKeys.INTUITION]: 0,
        [effectKeys.PREMONITION]: 0,
        [effectKeys.IRRADIATION]: 0,
        [effectKeys.HALLOWED_ECHOES]: 0,
        [effectKeys.TARNISHED_SIN]: 0,
        [effectKeys.TAINTED_SOUL]: 0,

        // ranked resources
        [effectKeys.CONSTELLATION]: 0,
        [effectKeys.AZURE_CONSTELLATION]: 0,
        [effectKeys.CRIMSON_CONSTELLATION]: 0,
        [effectKeys.STARGATE]: 0,
        [effectKeys.BURDEN_OF_STIGMA]: 0,

        // special attributes
        [effectKeys.REVELATION]: 0,
        [effectKeys.FORTITUDE]: 0,
        [effectKeys.ENERGY_LEVEL]: constants.STARTING_ENERGY,
        [effectKeys.MOONLIGHT]: 0,

        // other
        [effectKeys.MIRRORED_MOON]: moonKeys.HIDDEN,
        [effectKeys.ELEMENTAL_CRYSTALS]: [elementalKeys.DULLED],
        [effectKeys.RUNIC_ARRAY]: [
            runeKeys.EMPTY,
            runeKeys.EMPTY,
            runeKeys.EMPTY,
        ],
        lasersUsedThisTurn: 0,
        [entryTypes.HEAVENLY_CHOIR]: choirKeys.NONE,
        [effectKeys.CODEX_OF_BLASPHEMY]: [
            blasphemyKeys.NONE,
            blasphemyKeys.NONE,
            blasphemyKeys.NONE,
        ],
        deleted: false,
        virtuesUsedThisTurn: 0,

        // Celestial Stars
        [effectKeys.STARS_OF_GENESIS]: 0,
        [effectKeys.STARS_OF_APOCALYPSE]: 0,

        resources: {
            // Overflow
            [effectKeys.MANA_OVERFLOW]: 0,
            [effectKeys.SILVER_BLOOD]: 0,
            [effectKeys.INSIGHT]: 0,

            // Free
            [effectKeys.RADIANCE]: 0,
            [effectKeys.SHADOWFLAME]: 0,
            [effectKeys.CINDERS]: 0,
            [effectKeys.STARDUST]: 0,
            [effectKeys.MOONSHINE]: 0,
            [effectKeys.THIN_ICE]: 0,
            [effectKeys.MOONLIT_TEARS]: 0,
            [effectKeys.DISSONANCE]: 0,
            [effectKeys.PRECOGNITION]: 0,
            [effectKeys.PROPHECY_OF_DOOM]: 0,
            [effectKeys.MARTYR]: 0,
            [effectKeys.SACRILEGE]: 0,
            [effectKeys.SACRED_FLAMES]: 0,
            [effectKeys.INSPIRATION]: 0,
            [effectKeys.MOTES_OF_CREATION]: 0,
            [effectKeys.MOTES_OF_RUIN]: 0,
            [effectKeys.PENITENCE]: 0,

            // Mitigation
            [effectKeys.HALO]: 0,
            [effectKeys.LINGERING_EMBER]: 0,
            [effectKeys.FUNERARY_URN]: 0,
            [effectKeys.FRACTURED_DOME]: 0,
            [effectKeys.FAULTY_FIRMAMENT]: 0,
            [effectKeys.MYCELIUM]: 0,
            [effectKeys.REFRACTED_DIVINITY]: 0,
            [effectKeys.HARMONY]: 0,
            [effectKeys.CONJECTURE]: 0,
            [effectKeys.SANCTUARY]: 0,
            [effectKeys.CHARGE_BARRIER]: 0,
        },
        states: {
            // standalones
            [effectKeys.GUARDING_STATE]: false,
            [effectKeys.CEREMONIAL]: false,
            [effectKeys.STARGAZER]: false,
            [effectKeys.SELENIAN]: false,
            [effectKeys.RESONANT]: false,
            [effectKeys.PRISMATIC]: false,
            [effectKeys.MOON_DEW]: false,
            [effectKeys.VISIONARY]: false,
            [effectKeys.EVENT_HORIZON]: false,
            [effectKeys.GIBBOUS]: false,
            [effectKeys.TUTORIAL]: false,
            [effectKeys.TIME_IMMEMORIAL]: false,

            // Shadowflame
            [effectKeys.DARK_EMBRACE]: false,
            [effectKeys.DIMMING_DARKNESS]: false,
            [effectKeys.UMBRAL_CORE]: false,
            [effectKeys.BLEAK_DECEPTION]: false,

            // Deploy
            [effectKeys.ARMORED_DEPLOYMENT]: false,
            [effectKeys.WEAPONS_DEPLOYED]: false,
            [effectKeys.THERMAL_OVERLOAD]: false,

            // Aegis
            [effectKeys.RADIANT]: false,

            // Seraph
            [effectKeys.ABANDONED_BY_GRACE]: false,
            [effectKeys.ANOINTED_PROXY]: false,
            [effectKeys.CUTOFF_WINGS]: false,
            [effectKeys.ASCENDANCE_OF_SPIRIT]: false,
            [effectKeys.BOUNDARY_OF_SELF]: false,
            [effectKeys.IMMACULATE]: false,
        },
        stars: {
            [effectKeys.WHITE_STAR]: 0,
            [effectKeys.GRAY_STAR]: 0,

            [effectKeys.RED_STAR]: 0,
            [effectKeys.ORANGE_STAR]: 0,
            [effectKeys.YELLOW_STAR]: 0,
            [effectKeys.GREEN_STAR]: 0,
            [effectKeys.BLUE_STAR]: 0,
            [effectKeys.INDIGO_STAR]: 0,
            [effectKeys.VIOLET_STAR]: 0,
        },
        edicts: {
            [edictKeys.ANGELS]: false,
            [edictKeys.ARCHANGELS]: false,
            [edictKeys.PRINCIPALITIES]: false,
            [edictKeys.POWERS]: false,
            [edictKeys.VIRTUES]: false,
            [edictKeys.DOMINIONS]: false,
            [edictKeys.THRONES]: false,
            [edictKeys.CHERUBIM]: false,
            [edictKeys.SERAPHIM]: false,
        },
        unspentPoints: constants.INITIAL_POINTS_AVAILABLE,
        attributes: baseAttributes,
    };
}

// Options of a player shown on the setup screen, in order
export function getSetupOptions(game, entityKey) {
    if (game.status !== turnStatus.SETUP) {
        return [];
    }

    const isPlayerOne = entityKey === entityKeys.PLAYER_ONE;
    const { statDistributionMode } = extractEntity(game, entityKey);

    return [
        ...(!game.progressMode || isPlayerOne
            ? [setupOptionKeys.DISTRIBUTION]
            : []),
        ...(!game.progressMode || !isPlayerOne
            ? [setupOptionKeys.CONTROLLER]
            : []),
        ...(statDistributionMode === sdmKeys.CUSTOM ? ATTRIBUTE_NAMES : []),
    ];
}

// Values that can be picked for a distribution or controller option
export function getSetupValues(game, entityKey, option) {
    if (option === setupOptionKeys.DISTRIBUTION) {
        const { controller } = extractEntity(game, entityKey);

        return Object.values(sdmKeys).filter(
            (key) => key !== sdmKeys.BEST || controller !== aiKeys.HUMAN,
        );
    }

    return Object.keys(presetAi).filter(
        (key) =>
            !game.progressMode ||
            (game.progressStatus[key] !== progKeys.LOCKED &&
                (entityKey !== entityKeys.PLAYER_TWO || key !== aiKeys.HUMAN)),
    );
}

// Selected setup option, moved to the first one when it is not shown
export function getSetupCursor(game, cursor) {
    const options = cursor ? getSetupOptions(game, cursor.entityKey) : [];
    if (options.length === 0) {
        return null;
    }

    return options.includes(cursor.option)
        ? cursor
        : { ...cursor, option: options[0] };
}

export function resetPlayerEntity(prev, entityKey) {
    const currentEntity = prev.entities[entityKey];
    const baseEntity = createBaseEntity();

    // Controller chosen during setup
    const controller =
        prev.matchStart?.entities[entityKey].controller ??
        currentEntity.controller;

    baseEntity.controller = controller;
    baseEntity.statDistributionMode = currentEntity.statDistributionMode;
    baseEntity.unspentPoints = currentEntity.unspentPoints;

    for (let attr of ATTRIBUTE_NAMES) {
        baseEntity.attributes[attr].points =
            currentEntity.attributes[attr].points;
    }

    return distributePoints(
        baseEntity,
        currentEntity.statDistributionMode,
        presetAi[controller].best,
    );
}

export function gainShadows(entity, amount) {
    const restored = Math.max(0, Math.min(amount, getMissingShadows(entity)));

    return {
        ...entity,
        [effectKeys.UNRELENTING_SHADOWS]:
            entity[effectKeys.UNRELENTING_SHADOWS] + restored,
    };
}

export function loseShadows(entity, amount) {
    const lost = Math.max(
        0,
        Math.min(amount, entity[effectKeys.UNRELENTING_SHADOWS]),
    );

    return {
        ...entity,
        [effectKeys.UNRELENTING_SHADOWS]:
            entity[effectKeys.UNRELENTING_SHADOWS] - lost,
    };
}

export function getMaxShadows(entity) {
    return entity?.[effectKeys.MAX_UNRELENTING_SHADOWS] ?? 0;
}

export function getMissingShadows(entity) {
    return Math.max(
        entity[effectKeys.MAX_UNRELENTING_SHADOWS] -
            entity[effectKeys.UNRELENTING_SHADOWS],
        0,
    );
}

export function getMissingEnlit(entity) {
    return Math.max(
        entity[effectKeys.MAX_ENLIGHTENMENT] - entity[effectKeys.ENLIGHTENMENT],
        0,
    );
}

export function gainHp(entity, amount) {
    let draftEntity = {
        ...entity,
    };

    if (draftEntity.states[effectKeys.ASCENDANCE_OF_SPIRIT]) {
        draftEntity = taint(draftEntity, amount * constants.MEDIUM_SIN_GAIN);
        amount = 0;
    }

    if (isFrozen(draftEntity)) {
        return gainThinIce(draftEntity, amount);
    }

    const hpGained = Math.min(getMissingHealth(draftEntity), amount);

    amount -= hpGained;

    // If on Ocean, restore Silver Blood past the limit
    const sbGained = isElementActive(draftEntity, elementalKeys.OCEAN)
        ? amount
        : 0;

    draftEntity = {
        ...draftEntity,
        [effectKeys.HEALTH]: draftEntity[effectKeys.HEALTH] + hpGained,
    };

    if (sbGained > 0) {
        draftEntity = {
            ...draftEntity,
            resources: {
                ...draftEntity.resources,
                [effectKeys.SILVER_BLOOD]:
                    draftEntity.resources[effectKeys.SILVER_BLOOD] + sbGained,
            },
        };
    }

    return draftEntity;
}

export function loseHp(entity, amount, reason = null) {
    const initialAmount = amount;
    let draftEntity = {
        ...entity,
    };

    // Silver Blood
    const silverBloodConsumed = Math.min(
        entity.resources[effectKeys.SILVER_BLOOD],
        amount,
    );

    amount -= silverBloodConsumed;

    draftEntity = {
        ...draftEntity,
        resources: {
            ...entity.resources,
            [effectKeys.SILVER_BLOOD]:
                entity.resources[effectKeys.SILVER_BLOOD] - silverBloodConsumed,
        },
    };

    // Silver Blood
    if (silverBloodConsumed > 0) {
        draftEntity = raiseLunacy(
            draftEntity,
            silverBloodConsumed * constants.SILVER_BLOOD_LUNACY_MULT,
        );
    }

    // Health
    const hpConsumed = Math.min(entity[effectKeys.HEALTH], amount);
    draftEntity = {
        ...draftEntity,
        [effectKeys.HEALTH]: Math.max(
            0,
            entity[effectKeys.HEALTH] - hpConsumed,
        ),
    };

    amount -= hpConsumed;

    // Frost
    const isDamage = Object.values(dmgTypes).includes(reason);
    if (isDamage && isElementActive(entity, elementalKeys.FROST)) {
        const frostKey = entity.states[effectKeys.CEREMONIAL]
            ? effectKeys.FRIGID_BLOOD
            : effectKeys.PERMAFROST;

        draftEntity = {
            ...draftEntity,
            [frostKey]: (draftEntity[frostKey] ?? 0) + hpConsumed,
        };
    }
    // Ceremonial
    else if (entity.states[effectKeys.CEREMONIAL]) {
        draftEntity = {
            ...draftEntity,
            [effectKeys.BLOOD_SACRIFICE]:
                draftEntity[effectKeys.BLOOD_SACRIFICE] + hpConsumed,
        };
    }

    // Wither
    if (isElementActive(entity, elementalKeys.WITHER)) {
        draftEntity = {
            ...draftEntity,
            resources: {
                ...draftEntity.resources,
                [effectKeys.MOONLIT_TEARS]:
                    (draftEntity.resources[effectKeys.MOONLIT_TEARS] ?? 0) +
                    (initialAmount - amount),
            },
        };
    }

    return {
        ...draftEntity,
    };
}

export function gainMana(entity, amount) {
    let draftEntity = {
        ...entity,
    };

    if (draftEntity.states[effectKeys.ASCENDANCE_OF_SPIRIT]) {
        draftEntity = taint(draftEntity, amount * constants.MEDIUM_SIN_GAIN);
        amount = 0;
    }

    const missingMana = getMissingMana(draftEntity);

    const newMana = Math.min(
        getMaxMana(draftEntity) - (draftEntity[effectKeys.PAST_MEMORIES] ?? 0),
        draftEntity.currMana + amount,
    );
    const newManaOverflow =
        draftEntity.resources.manaOverflow + Math.max(0, amount - missingMana);

    return {
        ...draftEntity,
        currMana: newMana,
        resources: {
            ...draftEntity.resources,
            manaOverflow: newManaOverflow,
        },
    };
}

export function loseMana(entity, amount) {
    let draftEntity = {
        ...entity,
    };

    const overflowConsumed = Math.min(
        amount,
        draftEntity.resources[effectKeys.MANA_OVERFLOW],
    );
    const manaConsumed = Math.min(
        amount - overflowConsumed,
        draftEntity[effectKeys.MANA],
    );
    const memoriesConsumed = Math.min(
        amount - overflowConsumed - manaConsumed,
        draftEntity[effectKeys.PAST_MEMORIES] ?? 0,
    );

    draftEntity = {
        ...draftEntity,
        [effectKeys.MANA]: draftEntity[effectKeys.MANA] - manaConsumed,
        [effectKeys.PAST_MEMORIES]:
            (draftEntity[effectKeys.PAST_MEMORIES] ?? 0) - memoriesConsumed,
        resources: {
            ...draftEntity.resources,
            [effectKeys.MANA_OVERFLOW]:
                draftEntity.resources[effectKeys.MANA_OVERFLOW] -
                overflowConsumed,
        },
    };

    return draftEntity;
}

export function processExitStargazer(prev, targetKey) {
    const currentEntity = prev.entities[targetKey];

    return {
        ...prev,
        entities: {
            ...prev.entities,
            [targetKey]: {
                ...currentEntity,
                [effectKeys.CONSTELLATION]: 0,
                [effectKeys.AZURE_CONSTELLATION]: 0,
                [effectKeys.CRIMSON_CONSTELLATION]: 0,
                [effectKeys.STARGATE]: 0,
                states: {
                    ...currentEntity.states,
                    [effectKeys.STARGAZER]: false,
                },
                stars: {
                    ...createBaseEntity().stars,
                },
            },
        },
    };
}

export function processExitResonant(prev, targetKey) {
    const currentEntity = prev.entities[targetKey];

    return {
        ...prev,
        entities: {
            ...prev.entities,
            [targetKey]: {
                ...currentEntity,
                [effectKeys.SONORITY]: 0,
                states: {
                    ...currentEntity.states,
                    [effectKeys.RESONANT]: false,
                },
            },
        },
    };
}

export function processExitSelenian(prev, targetKey) {
    const moonlight = prev.entities[targetKey][effectKeys.MOONLIGHT];

    // Skip when no Moonlight
    const post =
        moonlight > 0
            ? newDealDmg(prev, moonlight, targetKey, dmgTypes.LUNIC, null)
            : prev;

    // Build on the damaged entity
    let draftEntity = {
        ...post.entities[targetKey],
    };

    draftEntity = {
        ...draftEntity,
        [effectKeys.MOONLIGHT]: 0,
        [effectKeys.ELEMENTAL_CRYSTALS]: [],
        [effectKeys.MIRRORED_MOON]: moonKeys.HIDDEN,
        [effectKeys.LUNACY]: 0,
        states: {
            ...draftEntity.states,
            [effectKeys.SELENIAN]: false,
        },
    };

    return {
        ...post,
        entities: {
            ...post.entities,
            [targetKey]: draftEntity,
        },
    };
}

export function processExitVisionary(prev, targetKey, nonTargetKey) {
    let newGameState = {
        ...prev,
    };

    const arrayLength =
        prev.entities[targetKey]?.[effectKeys.RUNIC_ARRAY]?.length || 0;

    for (let i = 0; i < arrayLength; i++) {
        newGameState = addRune(
            newGameState,
            targetKey,
            nonTargetKey,
            runeKeys.EMPTY,
        );
    }

    // Past Memories -> Mana
    const draftTarget = newGameState.entities[targetKey];
    const memories = draftTarget[effectKeys.PAST_MEMORIES] ?? 0;

    return {
        ...newGameState,
        entities: {
            ...newGameState.entities,
            [targetKey]: {
                ...draftTarget,
                [effectKeys.PAST_MEMORIES]: 0,
                [effectKeys.MANA]: draftTarget[effectKeys.MANA] + memories,
                states: {
                    ...draftTarget.states,
                    [effectKeys.VISIONARY]: false,
                },
            },
        },
    };
}

export function exitAllStates(prev, targetKey, nonTargetKey) {
    const originalStates = {
        ...prev.entities[targetKey].states,
    };

    // Clear all states
    let post = {
        ...prev,
        entities: {
            ...prev.entities,
            [targetKey]: {
                ...prev.entities[targetKey],
                states: {
                    ...createBaseEntity().states,
                },
            },
        },
    };

    // Process special removals
    if (originalStates[effectKeys.VISIONARY]) {
        post = processExitVisionary(post, targetKey, nonTargetKey);
    }
    if (originalStates[effectKeys.STARGAZER]) {
        post = processExitStargazer(post, targetKey, nonTargetKey);
    }
    if (originalStates[effectKeys.RESONANT]) {
        post = processExitResonant(post, targetKey, nonTargetKey);
    }
    if (originalStates[effectKeys.SELENIAN]) {
        post = processExitSelenian(post, targetKey, nonTargetKey);
    }
    if (originalStates[effectKeys.UMBRAL_CORE]) {
        post = processExitUmbral(post, targetKey, nonTargetKey);
    }
    if (originalStates[effectKeys.ASCENDANCE_OF_SPIRIT]) {
        post = processExitAscendance(post, targetKey, nonTargetKey);
    }
    if (originalStates[effectKeys.WEAPONS_DEPLOYED]) {
        post = processExitWeaponsDeployed(post, targetKey, nonTargetKey);
    }

    // Process states that cannot be exited
    let draftTarget = extractEntity(post, targetKey);
    draftTarget = {
        ...draftTarget,
        states: {
            ...draftTarget.states,
            [effectKeys.CUTOFF_WINGS]:
                originalStates[effectKeys.CUTOFF_WINGS] ||
                draftTarget.states[effectKeys.CUTOFF_WINGS],
            [effectKeys.BLEAK_DECEPTION]:
                originalStates[effectKeys.BLEAK_DECEPTION] ||
                draftTarget.states[effectKeys.BLEAK_DECEPTION],
            [effectKeys.TIME_IMMEMORIAL]:
                originalStates[effectKeys.TIME_IMMEMORIAL],
        },
    };

    post = replaceEntity(post, draftTarget, targetKey);

    return post;
}

export function processActionTypeUsed(prev, agentKey, nonAgentKey, action) {
    let draftAgent = {
        ...prev.entities[agentKey],
    };
    let draftNonAgent = {
        ...prev.entities[nonAgentKey],
    };

    const isDefensive = actionsClass.defensiveActions.includes(action);
    const isOffensive = actionsClass.offensiveActions.includes(action);

    if (isDefensive) {
        // Premonition
        if (draftAgent[effectKeys.PREMONITION] > 0) {
            draftAgent = {
                ...draftAgent,
                [effectKeys.PREMONITION]: 0,
            };
        }

        // Sonority
        if (draftAgent.states[effectKeys.RESONANT]) {
            const sonority = Math.min(
                constants.SONORITY_HIGHER_LIMIT,
                draftAgent[effectKeys.SONORITY] + constants.SONORITY_ON_DEFENSE,
            );

            draftAgent = {
                ...draftAgent,
                [effectKeys.SONORITY]: sonority,
            };
        }

        // Overheat
        if (draftAgent[effectKeys.OVERHEAT] > 0) {
            // Base loss, converted into Dynamo
            const baseOverheatLost = Math.min(
                draftAgent[effectKeys.ENERGY_LEVEL] *
                    constants.OVERHEAT_ENERGY_LOSS,
                draftAgent[effectKeys.OVERHEAT],
            );

            draftAgent = raiseDynamo(
                {
                    ...draftAgent,
                    [effectKeys.OVERHEAT]:
                        draftAgent[effectKeys.OVERHEAT] - baseOverheatLost,
                },
                baseOverheatLost,
            );

            // Strength after the base loss -> Charge Barrier
            const strOverheatLost = Math.min(
                getEntityStr(draftAgent) * constants.OVERHEAT_STR_LOSS,
                draftAgent[effectKeys.OVERHEAT],
            );

            draftAgent = {
                ...draftAgent,
                [effectKeys.OVERHEAT]:
                    draftAgent[effectKeys.OVERHEAT] - strOverheatLost,
                resources: {
                    ...draftAgent.resources,
                    [effectKeys.CHARGE_BARRIER]:
                        draftAgent.resources[effectKeys.CHARGE_BARRIER] +
                        Math.floor(
                            strOverheatLost / constants.CHARGE_BARRIER_RATE,
                        ),
                },
            };
        }

        // Waning Moon
        if (draftAgent[effectKeys.MIRRORED_MOON] === moonKeys.WANING) {
            draftAgent = {
                ...draftAgent,
                [effectKeys.MIRRORED_MOON]: moonKeys.CORONAL,
            };
        }
    }

    if (isOffensive) {
        // Sonority
        if (draftAgent.states[effectKeys.RESONANT]) {
            const sonority = Math.max(
                constants.SONORITY_LOWER_LIMIT,
                draftAgent[effectKeys.SONORITY] + constants.SONORITY_ON_OFFENSE,
            );

            draftAgent = {
                ...draftAgent,
                [effectKeys.SONORITY]: sonority,
            };
        }

        // Waxing Moon
        if (draftAgent[effectKeys.MIRRORED_MOON] === moonKeys.WAXING) {
            draftAgent = {
                ...draftAgent,
                [effectKeys.MIRRORED_MOON]: moonKeys.BLOODSTAINED,
            };
        }

        // Recollection
        if (draftAgent[effectKeys.RECOLLECTION] > 0) {
            draftAgent = {
                ...draftAgent,
                [effectKeys.RECOLLECTION]: 0,
            };
        }
    }

    let post = {
        ...prev,
        entities: {
            ...prev.entities,
            [agentKey]: draftAgent,
            [nonAgentKey]: draftNonAgent,
        },
    };

    // Runes
    if (draftAgent.states[effectKeys.VISIONARY]) {
        switch (action) {
            case actionKeys.GUARD: {
                post = addRune(post, agentKey, nonAgentKey, runeKeys.URD);
                break;
            }
            case actionKeys.HEAL: {
                post = addRune(post, agentKey, nonAgentKey, runeKeys.VERDANDI);
                break;
            }
            case actionKeys.SPECIAL_ATTACK: {
                post = addRune(post, agentKey, nonAgentKey, runeKeys.SKULD);
                break;
            }
            default: {
                break;
            }
        }
    }

    // Blasphemies
    if (isEdictActive(extractEntity(post, agentKey), edictKeys.THRONES)) {
        switch (action) {
            case actionKeys.CHASTEN: {
                post = addBlasphemy(
                    post,
                    agentKey,
                    nonAgentKey,
                    blasphemyKeys.YESTERDAY,
                );
                break;
            }
            case actionKeys.SUPPLICATE: {
                post = addBlasphemy(
                    post,
                    agentKey,
                    nonAgentKey,
                    blasphemyKeys.TODAY,
                );
                break;
            }
            case actionKeys.DISCERN: {
                post = addBlasphemy(
                    post,
                    agentKey,
                    nonAgentKey,
                    blasphemyKeys.TOMORROW,
                );
                break;
            }
            default: {
                break;
            }
        }
    }

    draftAgent = extractEntity(post, agentKey);
    draftNonAgent = extractEntity(post, nonAgentKey);

    // Hallowed Echoes
    if (isEdictActive(draftAgent, edictKeys.DOMINIONS)) {
        switch (action) {
            case actionKeys.CHASTEN: {
                draftAgent = {
                    ...draftAgent,
                    [effectKeys.HALLOWED_ECHOES]: Math.max(
                        draftAgent[effectKeys.HALLOWED_ECHOES] +
                            constants.HALLOW_CHASTEN,
                        constants.MIN_HALLOW,
                    ),
                };
                break;
            }
            case actionKeys.SUPPLICATE: {
                draftAgent = {
                    ...draftAgent,
                    [effectKeys.HALLOWED_ECHOES]: Math.min(
                        draftAgent[effectKeys.HALLOWED_ECHOES] +
                            constants.HALLOW_SUPPLICATE,
                        constants.MAX_HALLOW,
                    ),
                };
                break;
            }
            case actionKeys.DISCERN: {
                draftAgent = {
                    ...draftAgent,
                    [effectKeys.HALLOWED_ECHOES]:
                        -draftAgent[effectKeys.HALLOWED_ECHOES],
                };
                break;
            }
            default: {
                break;
            }
        }
    }

    post = replaceEntity(post, draftAgent, agentKey);
    post = replaceEntity(post, draftNonAgent, nonAgentKey);

    return post;
}

export function processDeathCheck(prev) {
    let post = {
        ...prev,
    };

    post = processEntityDeathStates(post, entityKeys.PLAYER_ONE);
    post = processEntityDeathStates(post, entityKeys.PLAYER_TWO);

    const p1Dead = isEntityDead(extractEntity(post, entityKeys.PLAYER_ONE));
    const p2Dead = isEntityDead(extractEntity(post, entityKeys.PLAYER_TWO));

    let status = prev.status;

    if (p1Dead) {
        status = p2Dead ? turnStatus.DRAW : turnStatus.DEFEAT;
    } else if (p2Dead) {
        status = turnStatus.VICTORY;
    } else if (Object.values(post.entities).every(({ deleted }) => deleted)) {
        status = turnStatus.DRAW;
    }

    const endStatuses = [
        turnStatus.DRAW,
        turnStatus.DEFEAT,
        turnStatus.VICTORY,
    ];

    if (endStatuses.includes(status)) {
        post = {
            ...post,
            status: status,
        };

        // Only log the first time the match ends
        if (!endStatuses.includes(prev.status)) {
            post = addToHistory(post, {
                event: eventKeys.GAME_OVER,
                status,
                player:
                    status === turnStatus.VICTORY
                        ? entityKeys.PLAYER_ONE
                        : status === turnStatus.DEFEAT
                          ? entityKeys.PLAYER_TWO
                          : null,
            });
        }
    }

    return processProgUnlock(post);
}

// Realize "constant" checks
export function processEntityDeathStates(prev, entityKey) {
    let post = {
        ...prev,
    };

    let draftEntity = extractEntity(post, entityKey);

    // Process Max Health Alterations
    draftEntity = processHealth(draftEntity);

    // Trim Mana, then Past Memories, down to Max Mana
    const manaExcess =
        draftEntity[effectKeys.MANA] +
        (draftEntity[effectKeys.PAST_MEMORIES] ?? 0) -
        getMaxMana(draftEntity);
    if (manaExcess > 0) {
        const manaTrimmed = Math.min(manaExcess, draftEntity[effectKeys.MANA]);
        draftEntity = {
            ...draftEntity,
            [effectKeys.MANA]: draftEntity[effectKeys.MANA] - manaTrimmed,
            [effectKeys.PAST_MEMORIES]:
                draftEntity[effectKeys.PAST_MEMORIES] -
                (manaExcess - manaTrimmed),
        };
    }

    // Profecy of Doom
    if (draftEntity.resources[effectKeys.PROPHECY_OF_DOOM] > 0) {
        // Consume Precognition
        const consumedPrecog = Math.min(
            draftEntity.resources[effectKeys.PRECOGNITION],
            draftEntity.resources[effectKeys.PROPHECY_OF_DOOM],
        );
        draftEntity = {
            ...draftEntity,
            resources: {
                ...draftEntity.resources,
                [effectKeys.PROPHECY_OF_DOOM]:
                    draftEntity.resources[effectKeys.PROPHECY_OF_DOOM] -
                    consumedPrecog,
                [effectKeys.PRECOGNITION]:
                    draftEntity.resources[effectKeys.PRECOGNITION] -
                    consumedPrecog,
            },
        };

        // Consume Mana
        const consumedMana = Math.min(
            getEntityTotalMana(draftEntity),
            draftEntity.resources[effectKeys.PROPHECY_OF_DOOM],
        );
        draftEntity = {
            ...draftEntity,
            resources: {
                ...draftEntity.resources,
                [effectKeys.PROPHECY_OF_DOOM]:
                    draftEntity.resources[effectKeys.PROPHECY_OF_DOOM] -
                    consumedMana,
            },
        };

        draftEntity = loseMana(draftEntity, consumedMana);
    }

    // Precognition
    if (draftEntity.resources[effectKeys.PRECOGNITION] > 0) {
        const missingMana = getMissingMana(draftEntity);

        if (missingMana > 0) {
            const precogConsumed = Math.min(
                missingMana,
                draftEntity.resources[effectKeys.PRECOGNITION],
            );

            draftEntity = {
                ...draftEntity,
                [effectKeys.MANA]:
                    draftEntity[effectKeys.MANA] + precogConsumed,
                resources: {
                    ...draftEntity.resources,
                    [effectKeys.PRECOGNITION]:
                        draftEntity.resources[effectKeys.PRECOGNITION] -
                        precogConsumed,
                },
            };
        }
    }

    // Gravitation
    if (draftEntity[effectKeys.GRAVITATION] >= constants.MAX_GRAVITATION) {
        draftEntity = {
            ...draftEntity,
            [effectKeys.GRAVITATION]: 0,
            states: {
                ...draftEntity.states,
                [effectKeys.EVENT_HORIZON]: true,
            },
        };
    }

    // Lunacy
    if (
        draftEntity[effectKeys.LUNACY] >= constants.MAX_LUNACY &&
        !isElementActive(draftEntity, elementalKeys.SHATTERED)
    ) {
        draftEntity = {
            ...draftEntity,
            [effectKeys.ELEMENTAL_CRYSTALS]: translateElementIntoCrystals(
                elementalKeys.SHATTERED,
            ),
        };

        post = addToHistory(post, {
            event: eventKeys.SET_ELEMENT,
            player: entityKey,
            element: elementalKeys.SHATTERED,
        });
    }

    // Umbral Core
    if (
        draftEntity.states.umbralCore &&
        draftEntity.resources.lingeringEmber <= 0 &&
        draftEntity.resources.shadowflame <= 0
    ) {
        post = replaceEntity(post, draftEntity, entityKey);
        post = processExitUmbral(post, entityKey);
        draftEntity = extractEntity(post, entityKey);

        draftEntity = {
            ...draftEntity,
            states: {
                ...draftEntity.states,
                bleakDeception: true,
            },
        };
    }

    // Dynamo
    if (draftEntity[effectKeys.DYNAMO] >= constants.MAX_DYNAMO) {
        const energyGain = Math.floor(
            draftEntity[effectKeys.DYNAMO] / constants.MAX_DYNAMO,
        );

        draftEntity = {
            ...draftEntity,
            [effectKeys.DYNAMO]:
                draftEntity[effectKeys.DYNAMO] -
                constants.MAX_DYNAMO * energyGain,
            [effectKeys.ENERGY_LEVEL]:
                draftEntity[effectKeys.ENERGY_LEVEL] + energyGain,
        };
    }

    // Tarnish
    if (getVirtue(draftEntity) <= 0) {
        draftEntity = {
            ...draftEntity,
            states: {
                ...draftEntity.states,
                [effectKeys.ABANDONED_BY_GRACE]: true,
            },
        };

        post = replaceEntity(post, draftEntity, entityKey);
        post = {
            ...post,
            btt: {
                ...post.btt,
                [effectKeys.EYE_OF_HEAVENS]: eyeKeys.OPEN,
            },
        };
    }

    post = replaceEntity(post, draftEntity, entityKey);

    return post;
}

export function isEntityDead(entity) {
    if (
        entity.states[effectKeys.TIME_IMMEMORIAL] ||
        entity.states[effectKeys.ASCENDANCE_OF_SPIRIT] ||
        entity.states[effectKeys.BOUNDARY_OF_SELF] ||
        entity.states[effectKeys.ANOINTED_PROXY] ||
        entity[effectKeys.BURDEN_OF_STIGMA] > 0 ||
        entity[effectKeys.PERMAFROST] > 0 ||
        entity[effectKeys.FRIGID_BLOOD] > 0
    ) {
        return false;
    }

    return getEntityTotalHealth(entity) <= 0 || getEntityMaxHealth(entity) <= 0;
}

export function getEntityElement(entity) {
    // Shattered override
    if (
        entity[effectKeys.ELEMENTAL_CRYSTALS].includes(elementalKeys.SHATTERED)
    ) {
        return elementalKeys.SHATTERED;
    }

    const hasScorch = entity[effectKeys.ELEMENTAL_CRYSTALS].includes(
        elementalKeys.SCORCH,
    );
    const hasFrost = entity[effectKeys.ELEMENTAL_CRYSTALS].includes(
        elementalKeys.FROST,
    );
    const hasNature = entity[effectKeys.ELEMENTAL_CRYSTALS].includes(
        elementalKeys.NATURE,
    );

    // triple elements
    if (hasFrost && hasNature && hasScorch) {
        return elementalKeys.ALBEDO;
    }

    // dual elements
    if (hasFrost && hasNature) {
        return elementalKeys.WITHER;
    }
    if (hasFrost && hasScorch) {
        return elementalKeys.OCEAN;
    }
    if (hasNature && hasScorch) {
        return elementalKeys.ASH;
    }

    // solo elements
    if (hasFrost) {
        return elementalKeys.FROST;
    }

    if (hasNature) {
        return elementalKeys.NATURE;
    }

    if (hasScorch) {
        return elementalKeys.SCORCH;
    }

    // no elements
    return elementalKeys.DULLED;
}

export function isElementActive(entity, element) {
    const activeElement = getEntityElement(entity);
    return (
        activeElement === element || activeElement === elementalKeys.SHATTERED
    );
}

export function getEntityDef(entity) {
    let draftEntity = {
        ...entity,
    };

    // Radiant Override
    if (draftEntity.states[effectKeys.RADIANT]) {
        return 0;
    }

    // === Attr Raise ===
    if (draftEntity[effectKeys.CONSTELLATION] > 0) {
        draftEntity = raiseStats(
            draftEntity,
            draftEntity[effectKeys.CONSTELLATION],
        );
    }

    if (draftEntity[effectKeys.BLOOD_SACRIFICE] > 0) {
        draftEntity = raiseStats(
            draftEntity,
            draftEntity[effectKeys.BLOOD_SACRIFICE],
        );
    }

    if (isElementActive(draftEntity, elementalKeys.SCORCH)) {
        draftEntity = raiseStats(
            draftEntity,
            draftEntity[effectKeys.MOONLIGHT],
        );
    }

    // === Def Bonus ===
    let totalDef = draftEntity.attributes.def.value;

    if (draftEntity[effectKeys.AZURE_CONSTELLATION] > 0) {
        totalDef += draftEntity[effectKeys.AZURE_CONSTELLATION];
    }

    // === Percent Decreases ===
    if (
        draftEntity.states[effectKeys.VISIONARY] &&
        countRunes(draftEntity[effectKeys.RUNIC_ARRAY], runeKeys.URD) > 0
    ) {
        totalDef *= Math.max(
            0,
            1 -
                countRunes(draftEntity[effectKeys.RUNIC_ARRAY], runeKeys.URD) *
                    constants.URD_DEF_LOSS,
        );
    }

    if (draftEntity[effectKeys.IRRADIATION] > 0) {
        totalDef *=
            Math.max(0, 100 - draftEntity[effectKeys.IRRADIATION]) / 100;
    }

    return Math.max(0, Math.floor(totalDef));
}

export function getEntityStr(entity) {
    let draftEntity = {
        ...entity,
    };

    // === Attr Raise ===
    if (draftEntity[effectKeys.CONSTELLATION] > 0) {
        draftEntity = raiseStats(
            draftEntity,
            draftEntity[effectKeys.CONSTELLATION],
        );
    }

    if (draftEntity[effectKeys.BLOOD_SACRIFICE] > 0) {
        draftEntity = raiseStats(
            draftEntity,
            draftEntity[effectKeys.BLOOD_SACRIFICE],
        );
    }

    if (
        isElementActive(draftEntity, elementalKeys.SCORCH) &&
        draftEntity[effectKeys.MOONLIGHT] > 0
    ) {
        draftEntity = raiseStats(
            draftEntity,
            draftEntity[effectKeys.MOONLIGHT],
        );
    }

    // === Bonus STR ===
    let totalStr = draftEntity.attributes.str.value;

    if (draftEntity[effectKeys.DIVINE_SPARK] > 0) {
        totalStr += Math.floor(
            draftEntity[effectKeys.DIVINE_SPARK] /
                constants.DIVINE_SPARK_STR_CONVERSION,
        );
    }

    if (draftEntity[effectKeys.CRIMSON_CONSTELLATION] > 0) {
        totalStr += draftEntity[effectKeys.CRIMSON_CONSTELLATION];
    }

    if (draftEntity[effectKeys.PAST_MEMORIES] > 0) {
        totalStr += draftEntity[effectKeys.PAST_MEMORIES];
    }

    // === Percent Decreases ===
    if (
        draftEntity.states[effectKeys.VISIONARY] &&
        countRunes(draftEntity[effectKeys.RUNIC_ARRAY], runeKeys.VERDANDI) > 0
    ) {
        totalStr *= Math.max(
            0,
            1 -
                countRunes(
                    draftEntity[effectKeys.RUNIC_ARRAY],
                    runeKeys.VERDANDI,
                ) *
                    constants.VERDANDI_STR_LOSS,
        );
    }

    if (draftEntity[effectKeys.IRRADIATION] > 0) {
        totalStr *=
            Math.max(0, 100 - draftEntity[effectKeys.IRRADIATION]) / 100;
    }

    if (draftEntity[effectKeys.OVERHEAT] > 0) {
        totalStr *= Math.max(0, 100 - draftEntity[effectKeys.OVERHEAT]) / 100;
    }

    return Math.max(0, Math.floor(totalStr));
}

export function getEntityMaxHealth(entity) {
    return Math.ceil(
        entity[effectKeys.MAX_HEALTH] +
            (isElementActive(entity, elementalKeys.NATURE)
                ? entity[effectKeys.MOONLIGHT]
                : 0),
    );
}

export function getEntityTotalMana(entity) {
    return (
        entity[effectKeys.MANA] +
        (entity[effectKeys.PAST_MEMORIES] ?? 0) +
        entity.resources[effectKeys.MANA_OVERFLOW]
    );
}

export function raiseDivineSpark(entity, amount) {
    let draftEntity = {
        ...entity,
    };

    const missingSpark =
        constants.MAX_DIVINE_SPARK - draftEntity[effectKeys.DIVINE_SPARK];

    const newSpark =
        draftEntity[effectKeys.DIVINE_SPARK] + Math.min(amount, missingSpark);

    draftEntity = {
        ...draftEntity,
        [effectKeys.DIVINE_SPARK]: newSpark,
    };

    const toBeRestored = Math.max(
        0,
        Math.floor((amount - missingSpark) / constants.SPARK_RESTORE_RATE),
    );
    draftEntity = restoreResources(draftEntity, toBeRestored);

    return draftEntity;
}

export function raiseFlame(entity, amount) {
    const missingFlame =
        constants.MAX_FLAME_OF_DIVINITY - entity[effectKeys.FLAME_OF_DIVINITY];

    const draftEntity = {
        ...entity,
        [effectKeys.FLAME_OF_DIVINITY]:
            entity[effectKeys.FLAME_OF_DIVINITY] +
            Math.min(amount, missingFlame),
    };

    // Excess has the same effect as Attain
    return balanceSin(draftEntity, Math.max(0, amount - missingFlame));
}

export function balanceSin(entity, amount) {
    // Even out sin and virtue
    const gap = (entity[effectKeys.TARNISHED_SIN] - getVirtue(entity)) / 2;

    return gap > 0
        ? absolve(entity, Math.min(amount, gap))
        : tarnish(entity, Math.min(amount, -gap));
}

export function getEntityTotalHealth(entity) {
    return (
        entity[effectKeys.HEALTH] + entity.resources[effectKeys.SILVER_BLOOD]
    );
}

export function consumeMitigationResources(
    prev,
    entityKey,
    amount,
    cause = null,
) {
    let post = {
        ...prev,
    };

    let draftEntity = extractEntity(post, entityKey);

    let mitigationResourcesConsumed = {};
    let i = 0;
    let totalMitigationResourcesConsumption = 0;

    const isCauseDamage =
        cause === dmgTypes.PHYSICAL || cause === dmgTypes.PIERCING;
    const isCauseTarnish =
        cause === tribulationTypes.PHYSICAL ||
        cause === tribulationTypes.MENTAL;

    while (amount > 0 && i < MITIGATION_RESOURCES.length) {
        const currResourceKey = MITIGATION_RESOURCES[i];

        // Avoid shadowflames and related actions from consuming LE
        // Avoid normal damage from consuming Sanctuary
        // Avoid Tarnish to consume other resources
        if (
            !(
                (cause === effectKeys.SHADOWFLAME ||
                    cause === actionKeys.SHADOW_PACT ||
                    cause === actionKeys.BLACK_MAYHEM) &&
                currResourceKey === effectKeys.LINGERING_EMBER
            ) &&
            !(isCauseDamage && currResourceKey === effectKeys.SANCTUARY) &&
            !(isCauseTarnish && currResourceKey !== effectKeys.SANCTUARY)
        ) {
            const currAmount = draftEntity.resources[currResourceKey];
            const consumption = Math.min(currAmount, amount);

            amount -= consumption;
            totalMitigationResourcesConsumption += consumption;

            mitigationResourcesConsumed = {
                ...mitigationResourcesConsumed,
                [currResourceKey]: consumption,
            };

            draftEntity = {
                ...draftEntity,
                resources: {
                    ...draftEntity.resources,
                    [currResourceKey]: currAmount - consumption,
                },
            };

            // Halo
            if (isCauseDamage && currResourceKey === effectKeys.HALO) {
                const currentRadiance =
                    draftEntity.resources[effectKeys.RADIANCE];
                draftEntity = {
                    ...draftEntity,
                    resources: {
                        ...draftEntity.resources,
                        [effectKeys.RADIANCE]: currentRadiance + consumption,
                    },
                };
            }

            // Sanctuary
            if (isCauseTarnish && currResourceKey === effectKeys.SANCTUARY) {
                const currentSacrilege =
                    draftEntity.resources[effectKeys.SACRILEGE];
                draftEntity = {
                    ...draftEntity,
                    resources: {
                        ...draftEntity.resources,
                        [effectKeys.SACRILEGE]: currentSacrilege + consumption,
                    },
                };
            }

            // Refracted Divinity
            if (
                isCauseDamage &&
                currResourceKey === effectKeys.REFRACTED_DIVINITY
            ) {
                const currentMoondust =
                    draftEntity.resources[effectKeys.MOONSHINE];
                draftEntity = {
                    ...draftEntity,
                    resources: {
                        ...draftEntity.resources,
                        [effectKeys.MOONSHINE]: currentMoondust + consumption,
                    },
                };
            }
        }

        i++;
    }

    post = replaceEntity(post, draftEntity, entityKey);

    // Harmony
    const harmonyConsumed =
        mitigationResourcesConsumed[effectKeys.HARMONY] ?? 0;

    if (isCauseDamage && harmonyConsumed > 0) {
        for (const key of [entityKeys.PLAYER_ONE, entityKeys.PLAYER_TWO]) {
            post = replaceEntity(
                post,
                restoreResources(extractEntity(post, key), harmonyConsumed),
                key,
            );
        }
    }

    mitigationResourcesConsumed = {
        ...mitigationResourcesConsumed,
        totalMitigationResourcesConsumption:
            totalMitigationResourcesConsumption,
        mitigationNotConsumed: amount,
    };

    return {
        post,
        mitigationResourcesConsumed,
    };
}

export function consumeFreeResources(prev, entityKey, amount, cause = null) {
    let post = {
        ...prev,
    };

    let draftEntity = extractEntity(post, entityKey);

    let freeResourcesConsumed = {};
    let i = 0;
    let totalFreeResourcesConsumption = 0;

    while (amount > 0 && i < FREE_RESOURCES.length) {
        const currResourceKey = FREE_RESOURCES[i];

        // Avoid shadowflame and related actions from consuming Shadowflame
        if (!(
            (cause === effectKeys.SHADOWFLAME ||
                cause === actionKeys.SHADOW_PACT ||
                cause === actionKeys.BLACK_MAYHEM) &&
            currResourceKey === effectKeys.SHADOWFLAME
        )) {
            const currAmount = draftEntity.resources[currResourceKey];
            const consumption = Math.min(currAmount, amount);

            amount -= consumption;
            totalFreeResourcesConsumption += consumption;

            freeResourcesConsumed = {
                ...freeResourcesConsumed,
                [currResourceKey]: consumption,
            };

            draftEntity = {
                ...draftEntity,
                resources: {
                    ...draftEntity.resources,
                    [currResourceKey]: currAmount - consumption,
                },
            };
        }

        i++;
    }

    post = replaceEntity(post, draftEntity, entityKey);

    freeResourcesConsumed = {
        ...freeResourcesConsumed,
        totalFreeResourcesConsumption: totalFreeResourcesConsumption,
        freeNotConsumed: amount,
    };

    return {
        post,
        freeResourcesConsumed,
    };
}

export function consumeLimitedResources(prev, entityKey, amount) {
    let post = {
        ...prev,
    };

    let draftEntity = extractEntity(post, entityKey);

    let limitedResourcesConsumed = {};
    let totalLimitedResourcesConsumption = 0;

    // Enlightenment
    const enlitConsumed = Math.min(getTotalEnlit(draftEntity), amount);
    draftEntity = loseEnlit(draftEntity, enlitConsumed);
    amount -= enlitConsumed;

    totalLimitedResourcesConsumption += enlitConsumed;
    limitedResourcesConsumed = {
        ...limitedResourcesConsumed,
        [effectKeys.ENLIGHTENMENT]: enlitConsumed,
    };

    // Mana
    const manaConsumed = Math.min(getEntityTotalMana(draftEntity), amount);
    draftEntity = loseMana(draftEntity, manaConsumed);
    amount -= manaConsumed;

    totalLimitedResourcesConsumption += manaConsumed;
    limitedResourcesConsumed = {
        ...limitedResourcesConsumed,
        [effectKeys.MANA]: manaConsumed,
    };

    // Unrelenting Shadows
    const shadowsConsumed = Math.min(
        draftEntity[effectKeys.UNRELENTING_SHADOWS],
        amount,
    );
    draftEntity = loseShadows(draftEntity, shadowsConsumed);
    amount -= shadowsConsumed;

    totalLimitedResourcesConsumption += shadowsConsumed;
    limitedResourcesConsumed = {
        ...limitedResourcesConsumed,
        [effectKeys.UNRELENTING_SHADOWS]: shadowsConsumed,
    };

    // Blood Sacrifice
    const bsConsumed = Math.min(
        draftEntity[effectKeys.BLOOD_SACRIFICE],
        amount,
    );
    draftEntity = {
        ...draftEntity,
        [effectKeys.BLOOD_SACRIFICE]:
            draftEntity[effectKeys.BLOOD_SACRIFICE] - bsConsumed,
    };
    amount -= bsConsumed;

    totalLimitedResourcesConsumption += bsConsumed;
    limitedResourcesConsumed = {
        ...limitedResourcesConsumed,
        [effectKeys.BLOOD_SACRIFICE]: bsConsumed,
    };

    // Health
    const healthConsumed = Math.min(getEntityTotalHealth(draftEntity), amount);
    draftEntity = loseHp(draftEntity, healthConsumed);
    amount -= healthConsumed;

    totalLimitedResourcesConsumption += healthConsumed;
    limitedResourcesConsumed = {
        ...limitedResourcesConsumed,
        [effectKeys.HEALTH]: healthConsumed,
    };

    // Total
    limitedResourcesConsumed = {
        ...limitedResourcesConsumed,
        totalLimitedResourcesConsumption: totalLimitedResourcesConsumption,
        limitedNotConsumed: amount,
    };

    post = replaceEntity(post, draftEntity, entityKey);

    return {
        post,
        limitedResourcesConsumed,
    };
}

export function consumeResources(prev, entityKey, amount, cause = null) {
    let post = {
        ...prev,
    };

    let totalConsumption = 0;
    let resourcesConsumed = {};

    // Mitigation
    const mitResult = consumeMitigationResources(
        post,
        entityKey,
        amount,
        cause,
    );

    post = mitResult.post;
    resourcesConsumed = {
        ...resourcesConsumed,
        ...mitResult.mitigationResourcesConsumed,
    };

    totalConsumption +=
        mitResult.mitigationResourcesConsumed
            .totalMitigationResourcesConsumption;
    amount -=
        mitResult.mitigationResourcesConsumed
            .totalMitigationResourcesConsumption;

    // Free
    const freeResult = consumeFreeResources(post, entityKey, amount, cause);

    post = freeResult.post;
    resourcesConsumed = {
        ...resourcesConsumed,
        ...freeResult.freeResourcesConsumed,
    };

    totalConsumption +=
        freeResult.freeResourcesConsumed.totalFreeResourcesConsumption;
    amount -= freeResult.freeResourcesConsumed.totalFreeResourcesConsumption;

    // Limited
    const limResult = consumeLimitedResources(post, entityKey, amount);

    post = limResult.post;
    resourcesConsumed = {
        ...resourcesConsumed,
        ...limResult.limitedResourcesConsumed,
    };

    totalConsumption +=
        limResult.limitedResourcesConsumed.totalLimitedResourcesConsumption;
    amount -=
        limResult.limitedResourcesConsumed.totalLimitedResourcesConsumption;

    // total
    resourcesConsumed = {
        ...resourcesConsumed,
        totalConsumption: totalConsumption,
        notConsumed: amount,
    };

    return {
        post,
        resourcesConsumed,
    };
}

export function translateElementIntoCrystals(element) {
    let crystals;
    switch (element) {
        case elementalKeys.SHATTERED:
            crystals = [elementalKeys.SHATTERED];
            break;
        case elementalKeys.ALBEDO:
            crystals = [
                elementalKeys.FROST,
                elementalKeys.NATURE,
                elementalKeys.SCORCH,
            ];
            break;
        case elementalKeys.WITHER:
            crystals = [elementalKeys.FROST, elementalKeys.NATURE];
            break;
        case elementalKeys.OCEAN:
            crystals = [elementalKeys.FROST, elementalKeys.SCORCH];
            break;
        case elementalKeys.ASH:
            crystals = [elementalKeys.NATURE, elementalKeys.SCORCH];
            break;
        case elementalKeys.FROST:
            crystals = [elementalKeys.FROST];
            break;
        case elementalKeys.NATURE:
            crystals = [elementalKeys.NATURE];
            break;
        case elementalKeys.SCORCH:
            crystals = [elementalKeys.SCORCH];
            break;
        case elementalKeys.DULLED:
        default:
            crystals = [];
            break;
    }

    return crystals;
}

export function processHealth(entity) {
    let draftEntity = {
        ...entity,
    };

    // Trim the Health bar to Max Health
    const CLOG_KEYS = [
        effectKeys.PERMAFROST,
        effectKeys.FRIGID_BLOOD,
        effectKeys.BLOOD_SACRIFICE,
    ];
    const clog = CLOG_KEYS.reduce(
        (sum, key) => sum + (draftEntity[key] ?? 0),
        0,
    );
    let overflow =
        draftEntity[effectKeys.HEALTH] + clog - getEntityMaxHealth(draftEntity);

    if (overflow > 0) {
        // Health first
        const hpTrimmed = Math.min(draftEntity[effectKeys.HEALTH], overflow);
        overflow -= hpTrimmed;

        draftEntity = {
            ...draftEntity,
            [effectKeys.HEALTH]: draftEntity[effectKeys.HEALTH] - hpTrimmed,
        };

        if (draftEntity.states[effectKeys.SELENIAN]) {
            draftEntity = {
                ...draftEntity,
                resources: {
                    ...draftEntity.resources,
                    [effectKeys.SILVER_BLOOD]:
                        draftEntity.resources[effectKeys.SILVER_BLOOD] +
                        hpTrimmed,
                },
            };
        }

        // Then the clogging resources
        for (let key of CLOG_KEYS) {
            const trimmed = Math.min(draftEntity[key] ?? 0, overflow);
            overflow -= trimmed;
            draftEntity = {
                ...draftEntity,
                [key]: (draftEntity[key] ?? 0) - trimmed,
            };
        }
    }

    // Remove excess Enlightenment
    if (draftEntity[effectKeys.ENLIGHTENMENT] > getMaxEnlit(draftEntity)) {
        draftEntity = {
            ...draftEntity,
            [effectKeys.ENLIGHTENMENT]: Math.max(0, getMaxEnlit(entity)),
        };
    }

    // Convert Insight into Enlightenment
    if (draftEntity.resources[effectKeys.SILVER_BLOOD] > 0) {
        const silverConsumed = Math.min(
            getMissingHealth(draftEntity),
            draftEntity.resources[effectKeys.SILVER_BLOOD],
        );

        const newHp = draftEntity[effectKeys.HEALTH] + silverConsumed;
        const silverBlood =
            draftEntity.resources[effectKeys.SILVER_BLOOD] - silverConsumed;

        draftEntity = {
            ...draftEntity,
            [effectKeys.HEALTH]: newHp,
            resources: {
                ...draftEntity.resources,
                [effectKeys.SILVER_BLOOD]: silverBlood,
            },
        };
    }

    // Convert Insight into Enlightenment
    if (draftEntity.resources[effectKeys.INSIGHT] > 0) {
        const insightConsumed = Math.min(
            getMaxEnlit(draftEntity) - draftEntity[effectKeys.ENLIGHTENMENT],
            draftEntity.resources[effectKeys.INSIGHT],
        );

        const newEnlit =
            draftEntity[effectKeys.ENLIGHTENMENT] + insightConsumed;
        const insight =
            draftEntity.resources[effectKeys.INSIGHT] - insightConsumed;

        draftEntity = {
            ...draftEntity,
            [effectKeys.ENLIGHTENMENT]: newEnlit,
            resources: {
                ...draftEntity.resources,
                [effectKeys.INSIGHT]: insight,
            },
        };
    }

    return draftEntity;
}

export function takeLunicDamage(entity, amount) {
    const maxHpConsumed = Math.min(amount, entity[effectKeys.MAX_HEALTH]);
    const moonlightConsumed = Math.min(
        amount - maxHpConsumed,
        entity[effectKeys.MOONLIGHT],
    );

    return {
        ...entity,
        [effectKeys.MAX_HEALTH]: entity[effectKeys.MAX_HEALTH] - maxHpConsumed,
        [effectKeys.MOONLIGHT]:
            entity[effectKeys.MOONLIGHT] - moonlightConsumed,
    };
}

export function raiseStats(entity, amount) {
    let attributes = {};

    // Initialization
    for (let attr of ATTRIBUTE_NAMES) {
        attributes = {
            ...attributes,
            [attr]: {
                value: entity.attributes[attr].value,
                points: entity.attributes[attr].points,
            },
        };
    }

    // Distribution
    while (amount > 0) {
        for (let attr of ATTRIBUTE_NAMES) {
            attributes = {
                ...attributes,
                [attr]: {
                    value: attributes[attr].value + 1,
                    points: attributes[attr].points,
                },
            };
            amount -= 1;

            if (amount <= 0) {
                break;
            }
        }
    }

    return {
        ...entity,
        attributes: attributes,
    };
}

// Lower base attributes alternately
export function lowerStats(entity, amount) {
    let attributes = {};
    let attrLost = 0;

    // Initialization
    for (let attr of ATTRIBUTE_NAMES) {
        attributes = {
            ...attributes,
            [attr]: {
                value: entity.attributes[attr].value,
                points: entity.attributes[attr].points,
            },
        };
    }

    // Distribution
    while (amount > 0) {
        const lowerable = ATTRIBUTE_NAMES.filter(
            (attr) => attributes[attr].value > 0,
        );
        if (lowerable.length === 0) {
            break;
        }

        for (let attr of lowerable) {
            const lost = Math.min(1, attributes[attr].value, amount);
            attributes = {
                ...attributes,
                [attr]: {
                    value: attributes[attr].value - lost,
                    points: attributes[attr].points,
                },
            };
            attrLost += lost;
            amount -= lost;
            if (amount <= 0) {
                break;
            }
        }
    }

    return {
        entity: {
            ...entity,
            attributes: attributes,
        },
        attrLost: attrLost,
    };
}

export function getEntityColoredStars(entity) {
    const coloredStarsCount = Object.values(coloredStars).reduce(
        (acc, starType) => {
            return acc + entity.stars[starType.star];
        },
        0,
    );

    return coloredStarsCount;
}

export function getEntityUsableStars(entity) {
    return getEntityColoredStars(entity) + entity.stars[effectKeys.WHITE_STAR];
}

export function getEntityTotalStars(entity) {
    return getEntityUsableStars(entity) + entity.stars[effectKeys.GRAY_STAR];
}

export function canUseAction(prev, entityKey, action) {
    const entity = prev.entities[entityKey];
    const states = entity.states;

    // Exclusive Overriding Ultimate States
    if (states[effectKeys.ANOINTED_PROXY]) {
        return action === actionKeys.JUDGEMENT;
    }

    if (states[effectKeys.THERMAL_OVERLOAD]) {
        return action === actionKeys.MELTDOWN;
    }

    // Reject ultimate actions if their corresponding state overrides are not active
    if ([actionKeys.MELTDOWN, actionKeys.JUDGEMENT].includes(action)) {
        return false;
    }

    // Boundary of Self Actions
    if (states[effectKeys.BOUNDARY_OF_SELF]) {
        if (action === actionKeys.TRANSCEND) {
            return !isChoirActive(entity, choirKeys.NINTH);
        }
        return action === actionKeys.ATTAIN;
    }
    if ([actionKeys.TRANSCEND, actionKeys.ATTAIN].includes(action)) {
        return false;
    }

    // Umbral Core Actions
    const umbralActions = [
        actionKeys.BLACK_MAYHEM,
        actionKeys.SHADOW_MANTLE,
        actionKeys.RITUAL_OF_ASH,
        actionKeys.DARK_PROMISE,
    ];
    if (states[effectKeys.UMBRAL_CORE]) {
        return umbralActions.includes(action);
    }
    if (umbralActions.includes(action)) {
        return false;
    }

    // Ascendance Actions
    const ascendedActions = [
        actionKeys.CHASTEN,
        actionKeys.SUPPLICATE,
        actionKeys.DISCERN,
        actionKeys.ATONE,
    ];
    if (states[effectKeys.ASCENDANCE_OF_SPIRIT]) {
        return ascendedActions.includes(action);
    }
    if (ascendedActions.includes(action)) {
        return false;
    }

    // Helper to evaluate progression lock status for base actions only
    const isProgLocked = (bossKey) => {
        if (!prev.progressMode || entity.controller !== aiKeys.HUMAN) {
            return false;
        }
        const status = prev.progressStatus[bossKey];
        return ![
            progKeys.DEFEATED,
            progKeys.SKIPPED,
            progKeys.ALWAYS_OPEN,
        ].includes(status);
    };

    // Ascend
    if (action === actionKeys.ASCEND) {
        if (entity[effectKeys.DIVINE_SPARK] > 0) {
            return !isProgLocked(aiKeys.SERAPH);
        }

        return false;
    }

    // Sonority Transformations (Resonant State)
    if (action === actionKeys.BABEL) {
        return states[effectKeys.RESONANT] && entity[effectKeys.SONORITY] > 0;
    }
    if (action === actionKeys.SOUND_OF_SILENCE) {
        return states[effectKeys.RESONANT] && entity[effectKeys.SONORITY] < 0;
    }
    if (action === actionKeys.DA_CAPO) {
        return states[effectKeys.RESONANT] && entity[effectKeys.SONORITY] === 0;
    }
    if (action === actionKeys.ATTUNE) {
        if (states[effectKeys.RESONANT]) {
            return false;
        }
        return !isProgLocked(aiKeys.MAESTRO);
    }

    // Cyborg Mechanics
    if (action === actionKeys.LASER) {
        return states[effectKeys.WEAPONS_DEPLOYED];
    }
    if (action === actionKeys.DEPLOY) {
        if (states[effectKeys.WEAPONS_DEPLOYED]) {
            return false;
        }
        return !isProgLocked(aiKeys.CYBORG);
    }

    // Selenian Actions & Active Element Conditions
    if (!states[effectKeys.SELENIAN]) {
        const lunarActions = [
            actionKeys.LUNAR_SMITE,
            actionKeys.LUNAR_GROWTH,
            actionKeys.LUNAR_TIDE,
            actionKeys.LUNAR_STRIKE,
            actionKeys.LUNAR_SHED,
            actionKeys.LUNAR_SHROUD,
            actionKeys.CHALK,
            actionKeys.SHATTER,
            actionKeys.MIRROR,
        ];
        if (lunarActions.includes(action)) {
            return false;
        }
    } else {
        if (action === actionKeys.REFRACT) {
            return false;
        }
        if (action === actionKeys.LUNAR_SMITE) {
            return isElementActive(entity, elementalKeys.ASH);
        }
        if (action === actionKeys.LUNAR_GROWTH) {
            return isElementActive(entity, elementalKeys.NATURE);
        }
        if (action === actionKeys.LUNAR_TIDE) {
            return isElementActive(entity, elementalKeys.OCEAN);
        }
        if (action === actionKeys.LUNAR_STRIKE) {
            return isElementActive(entity, elementalKeys.SCORCH);
        }
        if (action === actionKeys.LUNAR_SHED) {
            return isElementActive(entity, elementalKeys.WITHER);
        }
        if (action === actionKeys.LUNAR_SHROUD) {
            return isElementActive(entity, elementalKeys.FROST);
        }
        if (action === actionKeys.CHALK) {
            return (
                isElementActive(entity, elementalKeys.SHATTERED) &&
                entity[effectKeys.LUNACY] >= constants.LUNACY_CHALK
            );
        }
        if (action === actionKeys.SHATTER) {
            return (
                isElementActive(entity, elementalKeys.ALBEDO) &&
                !isElementActive(entity, elementalKeys.SHATTERED)
            );
        }
        if (action === actionKeys.MIRROR) {
            return (
                !isElementActive(entity, elementalKeys.SHATTERED) &&
                !isElementActive(entity, elementalKeys.ALBEDO)
            );
        }
    }

    // Base Core Actions (Blocked if element equivalents override them)
    if (action === actionKeys.ATTACK) {
        return !isElementActive(entity, elementalKeys.ASH);
    }
    if (action === actionKeys.GUARD) {
        return !isElementActive(entity, elementalKeys.NATURE);
    }
    if (action === actionKeys.HEAL) {
        return !isElementActive(entity, elementalKeys.OCEAN);
    }
    if (action === actionKeys.SPECIAL_ATTACK) {
        if (isElementActive(entity, elementalKeys.SCORCH)) {
            return false;
        }
        return (
            getEntityTotalMana(entity) +
                entity.resources[effectKeys.PRECOGNITION] >=
            getSpAtkCost(entity)
        );
    }
    if (action === actionKeys.SACRIFICE) {
        if (isElementActive(entity, elementalKeys.WITHER)) {
            return false;
        }
        return !isProgLocked(aiKeys.BLOODKNIGHT);
    }
    if (action === actionKeys.AEGIS) {
        if (isElementActive(entity, elementalKeys.FROST)) {
            return false;
        }
        if (getEntityDef(entity) <= 0) {
            return false;
        }
        if (entity.states[effectKeys.CUTOFF_WINGS]) {
            return false;
        }

        return !isProgLocked(aiKeys.PALADIN);
    }

    // Curse
    if (action === actionKeys.CURSE) {
        if (states[effectKeys.VISIONARY]) {
            if (
                countRunes(entity[effectKeys.RUNIC_ARRAY], runeKeys.EMPTY) ===
                entity[effectKeys.RUNIC_ARRAY].length
            ) {
                return false;
            }
            return true;
        }
        return false;
    }

    // Untransformed Base Stances
    if (action === actionKeys.REFRACT) {
        return !isProgLocked(aiKeys.LUNATIC);
    }
    if (action === actionKeys.CHART) {
        return !isProgLocked(aiKeys.VOYAGER);
    }
    if (action === actionKeys.SHADOW_PACT) {
        if (states[effectKeys.BLEAK_DECEPTION]) {
            return false;
        }
        // Attributes are read after exiting all states
        const pactGains = getPactGains(
            extractEntity(
                exitAllStates(prev, entityKey, getOtherEntity(entityKey)),
                entityKey,
            ),
        );
        if (pactGains.shadowflame + pactGains.ember <= 0) {
            return false;
        }
        return !isProgLocked(aiKeys.SHADOW_SORCERER);
    }
    if (action === actionKeys.CARVE) {
        if (states[effectKeys.VISIONARY]) {
            return false;
        }
        return !isProgLocked(aiKeys.AUGUR);
    }

    return false;
}

export function getActions(prev, entityKey) {
    const entity = prev.entities[entityKey];
    const states = entity.states;

    // Ultimate Action Overrides
    if (states[effectKeys.ANOINTED_PROXY]) {
        return [actionKeys.JUDGEMENT];
    }

    if (states[effectKeys.THERMAL_OVERLOAD]) {
        return [actionKeys.MELTDOWN];
    }

    // Boundary of Self Actions
    if (states[effectKeys.BOUNDARY_OF_SELF]) {
        return [actionKeys.TRANSCEND, actionKeys.ATTAIN];
    }

    // Umbral Core Actions
    if (states[effectKeys.UMBRAL_CORE]) {
        return [
            actionKeys.BLACK_MAYHEM,
            actionKeys.SHADOW_MANTLE,
            actionKeys.RITUAL_OF_ASH,
            actionKeys.DARK_PROMISE,
        ];
    }

    // Ascended Actions
    if (states[effectKeys.ASCENDANCE_OF_SPIRIT]) {
        return [
            actionKeys.CHASTEN,
            actionKeys.SUPPLICATE,
            actionKeys.DISCERN,
            actionKeys.ATONE,
        ];
    }

    // Base Actions + Replacements
    const actions = [];

    // Attack / Lunar Smite
    if (isElementActive(entity, elementalKeys.ASH)) {
        actions.push(actionKeys.LUNAR_SMITE);
    } else {
        actions.push(actionKeys.ATTACK);
    }

    // Guard / Lunar Growth
    if (isElementActive(entity, elementalKeys.NATURE)) {
        actions.push(actionKeys.LUNAR_GROWTH);
    } else {
        actions.push(actionKeys.GUARD);
    }

    // Heal / Lunar Tide
    if (isElementActive(entity, elementalKeys.OCEAN)) {
        actions.push(actionKeys.LUNAR_TIDE);
    } else {
        actions.push(actionKeys.HEAL);
    }

    // Special Attack / Lunar Strike
    if (isElementActive(entity, elementalKeys.SCORCH)) {
        actions.push(actionKeys.LUNAR_STRIKE);
    } else {
        actions.push(actionKeys.SPECIAL_ATTACK);
    }

    // Sacrifice / Lunar Shed
    if (isElementActive(entity, elementalKeys.WITHER)) {
        actions.push(actionKeys.LUNAR_SHED);
    } else {
        actions.push(actionKeys.SACRIFICE);
    }

    // Aegis / Lunar Shroud
    if (isElementActive(entity, elementalKeys.FROST)) {
        actions.push(actionKeys.LUNAR_SHROUD);
    } else {
        actions.push(actionKeys.AEGIS);
    }

    // Shadow Pact
    actions.push(actionKeys.SHADOW_PACT);

    // Deploy / Laser
    if (states[effectKeys.WEAPONS_DEPLOYED]) {
        actions.push(actionKeys.LASER);
    } else {
        actions.push(actionKeys.DEPLOY);
    }

    // Attune Transformations
    if (!states[effectKeys.RESONANT]) {
        actions.push(actionKeys.ATTUNE);
    } else {
        if (entity[effectKeys.SONORITY] > 0) {
            actions.push(actionKeys.BABEL);
        }
        if (entity[effectKeys.SONORITY] < 0) {
            actions.push(actionKeys.SOUND_OF_SILENCE);
        }
        if (entity[effectKeys.SONORITY] === 0) {
            actions.push(actionKeys.DA_CAPO);
        }
    }

    // Carve / Curse
    if (states[effectKeys.VISIONARY]) {
        actions.push(actionKeys.CURSE);
    } else {
        actions.push(actionKeys.CARVE);
    }

    // Chart
    actions.push(actionKeys.CHART);

    // Refract Transformations
    if (!states[effectKeys.SELENIAN]) {
        actions.push(actionKeys.REFRACT);
    } else {
        if (isElementActive(entity, elementalKeys.SHATTERED)) {
            actions.push(actionKeys.CHALK);
        } else {
            if (isElementActive(entity, elementalKeys.ALBEDO)) {
                actions.push(actionKeys.SHATTER);
            } else {
                actions.push(actionKeys.MIRROR);
            }
        }
    }

    return actions;
}

function hasConstellation(entity) {
    return (
        entity[effectKeys.CONSTELLATION] > 0 ||
        entity[effectKeys.AZURE_CONSTELLATION] > 0 ||
        entity[effectKeys.CRIMSON_CONSTELLATION] > 0
    );
}

// Boundary of Self keeps the choir, but not its interactions
export function isAscendedChoirActive(entity, choir) {
    return (
        entity.states[effectKeys.ASCENDANCE_OF_SPIRIT] &&
        isChoirActive(entity, choir)
    );
}

// Number modes the player can switch to
export function getNumberModes(prev, entityKey, actionsEnabled) {
    const entity = extractEntity(prev, entityKey);
    if (!entity) {
        return [];
    }

    const available = {
        [numberModeKeys.ACTIONS]:
            actionsEnabled || isAscendedChoirActive(entity, choirKeys.SEVENTH),
        [numberModeKeys.ELEMENTS]:
            entity.states[effectKeys.SELENIAN] &&
            !isElementActive(entity, elementalKeys.SHATTERED),
        [numberModeKeys.STARS]: entity.states[effectKeys.STARGAZER],
        [numberModeKeys.EDICTS]: Object.values(edictKeys).some((edict) =>
            isEdictUnlocked(entity, edict),
        ),
    };

    return Object.values(numberModeKeys).filter((mode) => available[mode]);
}

export function canUseNumberTarget(prev, entityKey, target) {
    const entity = extractEntity(prev, entityKey);

    // Codex slot
    if (typeof target === "number") {
        const blas = entity?.[effectKeys.CODEX_OF_BLASPHEMY]?.[target];
        return (
            !!blas &&
            blas !== blasphemyKeys.NONE &&
            isAscendedChoirActive(entity, choirKeys.SEVENTH)
        );
    }

    return CELESTIAL_KEYS.includes(target)
        ? getUsableCelestialStars(entity, target) > 0
        : canUseAction(prev, entityKey, target);
}

// Preview specs of a number key target
export function getTargetSpecs(prev, entityKey, target) {
    if (typeof target === "number") {
        const codex = extractEntity(prev, entityKey)[
            effectKeys.CODEX_OF_BLASPHEMY
        ];
        return { blasphemy: codex[target] };
    }

    return CELESTIAL_KEYS.includes(target)
        ? {
              celestialStar: target,
              celestialAmount: prev.simSpecs?.batch ? 10 : 1,
          }
        : { action: target };
}

// Target simulated by a key, only in the turn it was set
export function getKeySim(prev, entityKey) {
    const keySim = prev?.simSpecs?.keySim;

    return keySim?.entityKey === entityKey &&
        keySim?.setAt === `${prev.roundCount}|${prev.roundIndex}` &&
        canUseCombatInteractions(prev, entityKey) &&
        canUseNumberTarget(prev, entityKey, keySim.target)
        ? keySim.target
        : null;
}

// Selected mode, or the first available one
export function getNumberMode(prev, entityKey, selected, actionsEnabled) {
    const modes = getNumberModes(prev, entityKey, actionsEnabled);
    return modes.includes(selected) ? selected : (modes[0] ?? null);
}

// Target of each number row key, in order
export function getNumberTargets(prev, entityKey, mode, actionsEnabled) {
    switch (mode) {
        case numberModeKeys.ACTIONS: {
            const actions = actionsEnabled ? getActions(prev, entityKey) : [];
            const entity = extractEntity(prev, entityKey);

            if (!isAscendedChoirActive(entity, choirKeys.SEVENTH)) {
                return actions;
            }

            // Codex slots are shown in reverse
            return [
                ...Array.from({ length: 4 }, (_, i) => actions[i]),
                2,
                1,
                0,
                ...(isAscendedChoirActive(entity, choirKeys.EIGHTH)
                    ? [
                          effectKeys.STARS_OF_APOCALYPSE,
                          effectKeys.STARS_OF_GENESIS,
                      ]
                    : []),
            ];
        }
        case numberModeKeys.ELEMENTS:
            return [
                elementalKeys.FROST,
                elementalKeys.NATURE,
                elementalKeys.SCORCH,
            ];
        case numberModeKeys.STARS:
            return [
                ...coloredStars.map(({ star }) => star),
                ...(hasConstellation(extractEntity(prev, entityKey))
                    ? [
                          effectKeys.CRIMSON_CONSTELLATION,
                          effectKeys.AZURE_CONSTELLATION,
                      ]
                    : []),
            ];
        case numberModeKeys.EDICTS:
            return Object.values(edictKeys);
        default:
            return [];
    }
}

export function canUseCombatInteractions(
    prev,
    entityKey,
    allowExtraTurn = true,
    onlyHuman = true,
) {
    return (
        isActionPhase(prev, entityKey, allowExtraTurn, onlyHuman) &&
        !isOutOfTurnTime(prev, entityKey)
    );
}

export function isAbleToAct(entity) {
    return !entity.states[effectKeys.ABANDONED_BY_GRACE] && !entity.deleted;
}

// Action phase of the player, even with no time left to act
export function isActionPhase(
    prev,
    entityKey,
    allowExtraTurn = true,
    onlyHuman = true,
) {
    const currRoundPhase =
        prev.roundQueue && prev.roundQueue.length > 0
            ? prev.roundQueue[prev.roundIndex]
            : null;

    const currPlayerPhase =
        prev.playerQueue && prev.playerQueue.length > 0
            ? prev.playerQueue[0]
            : null;

    const currPlayer = getCurrActivePlayer(prev);

    if (prev.viewOnly) {
        return false;
    }

    // Incorrect Player
    if (currPlayer !== entityKey) {
        return false;
    }

    // Battle not ongoing
    if (prev.status !== turnStatus.ONGOING) {
        return false;
    }

    // Player not human
    if (onlyHuman && prev.entities[entityKey].controller !== aiKeys.HUMAN) {
        return false;
    }

    // Incorrect Round Phase
    if (!playerMap[entityKey].turn.includes(currRoundPhase)) {
        return false;
    }

    // Extra Turn
    if (
        !allowExtraTurn &&
        playerMap[entityKey].extra.includes(currRoundPhase)
    ) {
        return false;
    }

    // Normal Turn and not Plan
    if (
        currPlayerPhase !== playerTurnPhases.PLAN &&
        !playerMap[entityKey].extra.includes(currRoundPhase)
    ) {
        return false;
    }

    // Abandoned by Grace or deleted condition
    if (!isAbleToAct(prev.entities[entityKey])) {
        return false;
    }

    return true;
}

export function addRune(prev, targetKey, nonTargetKey, newRune) {
    let draftTarget = {
        ...prev.entities[targetKey],
    };

    const disposedRune =
        draftTarget[effectKeys.RUNIC_ARRAY][0] || runeKeys.EMPTY;

    let newGameState = {
        ...prev,
        entities: {
            ...prev.entities,
            [targetKey]: {
                ...draftTarget,
            },
        },
    };

    // Detonate Old Rune
    switch (disposedRune) {
        case runeKeys.URD: {
            newGameState = detonateUrd(newGameState, targetKey, nonTargetKey);
            break;
        }
        case runeKeys.VERDANDI: {
            newGameState = detonateVerdandi(
                newGameState,
                targetKey,
                nonTargetKey,
            );
            break;
        }
        case runeKeys.SKULD: {
            newGameState = detonateSkuld(newGameState, targetKey, nonTargetKey);
            break;
        }

        default: {
            break;
        }
    }

    if (newRune !== runeKeys.EMPTY) {
        newGameState = addToHistory(newGameState, {
            event: eventKeys.ADD_RUNE,
            player: targetKey,
            rune: newRune,
        });
    }

    // Remove the old rune
    draftTarget = {
        ...newGameState.entities[targetKey],
        [effectKeys.RUNIC_ARRAY]:
            newGameState.entities[targetKey][effectKeys.RUNIC_ARRAY].slice(1),
    };

    // Activate On Aquisition Effects
    switch (newRune) {
        case runeKeys.URD: {
            // Gain Recollection
            const totalRec =
                draftTarget[effectKeys.RECOLLECTION] + constants.URD_DEF_REC;
            const excessRec = Math.max(
                0,
                totalRec - constants.MAX_RECOLLECTION,
            );

            const precogGain = Math.floor(
                excessRec / constants.RECOLLECTION_EXCESS_RATE,
            );

            draftTarget = {
                ...draftTarget,
                [effectKeys.RECOLLECTION]: totalRec - excessRec,
                resources: {
                    ...draftTarget.resources,
                    [effectKeys.PRECOGNITION]:
                        draftTarget.resources[effectKeys.PRECOGNITION] +
                        precogGain,
                },
            };

            break;
        }
        case runeKeys.VERDANDI: {
            // Gain Conjecture
            draftTarget = {
                ...draftTarget,
                resources: {
                    ...draftTarget.resources,
                    [effectKeys.CONJECTURE]:
                        draftTarget.resources[effectKeys.CONJECTURE] +
                        getEntityStr(draftTarget),
                },
            };

            break;
        }
        case runeKeys.SKULD: {
            // Raise Premonition
            draftTarget = {
                ...draftTarget,
                [effectKeys.PREMONITION]:
                    draftTarget[effectKeys.PREMONITION] +
                    constants.PREMONITION_GAIN,
            };

            break;
        }

        default: {
            break;
        }
    }

    // Add the new rune
    draftTarget = {
        ...draftTarget,
        [effectKeys.RUNIC_ARRAY]: [
            ...draftTarget[effectKeys.RUNIC_ARRAY],
            newRune,
        ],
    };

    newGameState = {
        ...newGameState,
        entities: {
            ...newGameState.entities,
            [targetKey]: draftTarget,
        },
    };

    return newGameState;
}

export function detonateUrd(prev, targetKey, nonTargetKey) {
    prev = addToHistory(prev, {
        event: eventKeys.DETONATE_RUNE,
        player: targetKey,
        rune: runeKeys.URD,
    });

    let draftTarget = {
        ...prev.entities[targetKey],
    };

    let draftNonTarget = {
        ...prev.entities[nonTargetKey],
    };

    // Mana into Past Memories
    const mana = draftTarget[effectKeys.MANA];
    const memories = Math.min(
        mana,
        Math.floor(getMaxMana(draftTarget) * constants.URD_MEMORY_RATE),
    );

    draftTarget = {
        ...draftTarget,
        [effectKeys.MANA]: mana - memories,
        [effectKeys.PAST_MEMORIES]:
            (draftTarget[effectKeys.PAST_MEMORIES] ?? 0) + memories,
    };

    return {
        ...prev,
        entities: {
            ...prev.entities,
            [targetKey]: {
                ...draftTarget,
            },
            [nonTargetKey]: {
                ...draftNonTarget,
            },
        },
    };
}

export function detonateVerdandi(prev, targetKey, nonTargetKey) {
    prev = addToHistory(prev, {
        event: eventKeys.DETONATE_RUNE,
        player: targetKey,
        rune: runeKeys.VERDANDI,
    });

    let draftTarget = {
        ...prev.entities[targetKey],
    };

    let draftNonTarget = {
        ...prev.entities[nonTargetKey],
    };

    const totalIntuition =
        draftTarget[effectKeys.INTUITION] + constants.INTUITION_GAIN;
    const excessIntuition = Math.max(
        0,
        totalIntuition - constants.MAX_INTUITION,
    );
    const precogGain = Math.floor(
        excessIntuition / constants.INTUITION_EXCESS_RATE,
    );

    draftTarget = {
        ...draftTarget,
        [effectKeys.INTUITION]: totalIntuition - excessIntuition,
        resources: {
            ...draftTarget.resources,
            [effectKeys.PRECOGNITION]:
                draftTarget.resources[effectKeys.PRECOGNITION] + precogGain,
        },
    };

    return {
        ...prev,
        entities: {
            ...prev.entities,
            [targetKey]: {
                ...draftTarget,
            },
            [nonTargetKey]: {
                ...draftNonTarget,
            },
        },
    };
}

export function detonateSkuld(prev, targetKey, nonTargetKey) {
    prev = addToHistory(prev, {
        event: eventKeys.DETONATE_RUNE,
        player: targetKey,
        rune: runeKeys.SKULD,
    });

    let draftTarget = {
        ...prev.entities[targetKey],
    };

    let draftNonTarget = {
        ...prev.entities[nonTargetKey],
    };

    const totalBadOmen =
        draftNonTarget[effectKeys.BAD_OMEN] + constants.VERDANDI_OMEN_GAIN;
    const excessBadOmen = Math.max(0, totalBadOmen - constants.MAX_BAD_OMEN);
    const pdGained = Math.floor(
        excessBadOmen / constants.BAD_OMEN_EXCESS_CONVERT_RATE,
    );

    draftNonTarget = {
        ...draftNonTarget,
        [effectKeys.BAD_OMEN]: totalBadOmen - excessBadOmen,
        resources: {
            ...draftNonTarget.resources,
            [effectKeys.PROPHECY_OF_DOOM]:
                draftNonTarget.resources[effectKeys.PROPHECY_OF_DOOM] +
                pdGained,
        },
    };

    return {
        ...prev,
        entities: {
            ...prev.entities,
            [targetKey]: {
                ...draftTarget,
            },
            [nonTargetKey]: {
                ...draftNonTarget,
            },
        },
    };
}

export function countRunes(array, targetRune) {
    return array.filter((rune) => rune === targetRune).length;
}

export function newDealDmg(
    prev,
    baseDmg,
    takerKeys,
    dmgType,
    dealerKey = null,
    finalDmgBonus = 0,
    initialBreach = 0,
) {
    let post = {
        ...prev,
    };

    // === Dmg Dealt ===
    let dmgDealt = baseDmg;

    // Calculates Final Damage Dealt
    let breach = initialBreach;
    if (dealerKey && prev?.entities?.[dealerKey]) {
        // Stargate
        if (prev.entities[dealerKey][effectKeys.STARGATE] > 0) {
            breach += prev.entities[dealerKey][effectKeys.STARGATE];
        }

        switch (dmgType) {
            case dmgTypes.PHYSICAL:
            case dmgTypes.PIERCING: {
                // Weakness
                const weakMult = getEntityWeakness(prev, dealerKey);

                // Dmg Bonus
                const dmgBonusMult = getEntityDamageBonus(prev, dealerKey);

                dmgDealt = Math.floor(dmgDealt * weakMult * dmgBonusMult);

                break;
            }
            case tribulationTypes.PHYSICAL:
            case tribulationTypes.MENTAL: {
                // Benediction
                const beneMult = getBenediction(prev, dealerKey);

                // Malediction
                const maleMult = getMalediction(prev, dealerKey);

                dmgDealt = Math.floor(dmgDealt * beneMult * maleMult);

                break;
            }
            case tribulationTypes.SPIRITUAL:
            case tribulationTypes.CELESTIAL:
            case dmgTypes.TRUE:
            case dmgTypes.LUNIC:
            default: {
                break;
            }
        }
    }

    dmgDealt += finalDmgBonus;

    const keys = Array.isArray(takerKeys) ? takerKeys : [takerKeys];

    for (let entityKey of keys) {
        let draftTaker = extractEntity(post, entityKey);

        // Prismatic Override
        let dmgTypeTaken = dmgType;
        if (
            dmgTypeTaken === dmgTypes.PHYSICAL &&
            draftTaker.states[effectKeys.PRISMATIC]
        ) {
            dmgTypeTaken = dmgTypes.PIERCING;
        }

        // Ascendance Override
        if (draftTaker.states[effectKeys.ASCENDANCE_OF_SPIRIT]) {
            switch (dmgTypeTaken) {
                case dmgTypes.PHYSICAL: {
                    dmgTypeTaken = tribulationTypes.PHYSICAL;
                    break;
                }
                case dmgTypes.PIERCING: {
                    dmgTypeTaken = tribulationTypes.MENTAL;
                    break;
                }
                case dmgTypes.TRUE: {
                    dmgTypeTaken = tribulationTypes.SPIRITUAL;
                    break;
                }
                case dmgTypes.LUNIC: {
                    dmgTypeTaken = tribulationTypes.CELESTIAL;
                    break;
                }
                default: {
                    break;
                }
            }
        }

        let dmgTaken = dmgDealt;

        // Damage Reduction
        const drMult = getEntityDR(prev, entityKey);

        // Fragility
        const frailMult = getEntityFragility(prev, entityKey);

        // Grace
        const graceMult = getGrace(prev, entityKey);

        // Disgrace
        const disgraceMult = getDisgrace(prev, entityKey);

        switch (dmgTypeTaken) {
            case dmgTypes.PHYSICAL: {
                const defReduction = Math.max(
                    0,
                    getEntityDef(draftTaker) - breach,
                );
                dmgTaken = Math.max(1, dmgTaken - defReduction);

                dmgTaken = Math.floor(dmgTaken * drMult * frailMult);

                break;
            }
            case dmgTypes.PIERCING: {
                dmgTaken = Math.floor(dmgTaken * drMult * frailMult);

                break;
            }
            case tribulationTypes.PHYSICAL: {
                const fortReduction = Math.max(
                    0,
                    getFortitude(post, entityKey) - breach,
                );
                dmgTaken = Math.max(1, dmgTaken - fortReduction);

                dmgTaken = Math.floor(dmgTaken * graceMult * disgraceMult);

                break;
            }
            case tribulationTypes.MENTAL: {
                dmgTaken = Math.floor(dmgTaken * graceMult * disgraceMult);

                break;
            }
            case dmgTypes.TRUE:
            case dmgTypes.LUNIC:
            case tribulationTypes.SPIRITUAL:
            case tribulationTypes.CELESTIAL:
            default: {
                break;
            }
        }

        dmgTaken = Math.max(1, dmgTaken); // All damage has a minimum of 1

        switch (dmgTypeTaken) {
            case dmgTypes.PHYSICAL:
            case dmgTypes.PIERCING: {
                post = replaceEntity(post, draftTaker, entityKey);
                const consumeResult = consumeMitigationResources(
                    post,
                    entityKey,
                    dmgTaken,
                    dmgTypeTaken,
                );

                post = consumeResult.post;
                draftTaker = extractEntity(post, entityKey);

                let remainingDmg =
                    dmgTaken -
                    consumeResult.mitigationResourcesConsumed
                        .totalMitigationResourcesConsumption;

                draftTaker = loseHp(draftTaker, remainingDmg, dmgTypeTaken);

                break;
            }
            case dmgTypes.TRUE: {
                draftTaker = loseHp(draftTaker, dmgTaken, dmgTypeTaken);
                break;
            }
            case dmgTypes.LUNIC: {
                draftTaker = loseMaxHealth(draftTaker, dmgTaken);
                break;
            }
            case tribulationTypes.PHYSICAL:
            case tribulationTypes.MENTAL: {
                post = replaceEntity(post, draftTaker, entityKey);
                const consumeResult = consumeMitigationResources(
                    post,
                    entityKey,
                    dmgTaken,
                    dmgTypeTaken,
                );

                post = consumeResult.post;
                draftTaker = extractEntity(post, entityKey);

                let remainingDmg =
                    dmgTaken -
                    consumeResult.mitigationResourcesConsumed
                        .totalMitigationResourcesConsumption;

                draftTaker = loseEnlit(draftTaker, remainingDmg);
                break;
            }
            case tribulationTypes.SPIRITUAL: {
                draftTaker = loseEnlit(draftTaker, dmgTaken);
                break;
            }
            case tribulationTypes.CELESTIAL: {
                draftTaker = loseMaxEnlit(draftTaker, dmgTaken);
                break;
            }
            default: {
                break;
            }
        }

        post = replaceEntity(post, draftTaker, entityKey);

        // Ash Passive
        if (
            dealerKey &&
            post?.entities?.[dealerKey] &&
            [dmgTypes.PHYSICAL, dmgTypes.PIERCING].includes(dmgTypeTaken)
        ) {
            let draftDealer = extractEntity(post, dealerKey);

            if (isElementActive(draftDealer, elementalKeys.ASH)) {
                draftDealer = {
                    ...draftDealer,
                    resources: {
                        ...draftDealer.resources,
                        [effectKeys.FUNERARY_URN]:
                            draftDealer.resources[effectKeys.FUNERARY_URN] +
                            dmgTaken,
                    },
                };

                post = replaceEntity(post, draftDealer, dealerKey);
            }
        }

        post = addToHistory(post, {
            event: eventKeys.TOOK_DMG,
            player: entityKey,
            damage: dmgTaken,
            dmgType: dmgTypeTaken,
        });

        post = dealTimeDmg(post, dmgTaken, entityKey, dmgTypeTaken, dealerKey);
    }

    return post;
}

export function getEntityDR(prev, entityKey) {
    const entity = {
        ...prev.entities[entityKey],
    };

    // Tutorial override
    if (entity.states[effectKeys.TUTORIAL]) {
        return 1;
    }

    let drMult = 1.0;
    if (entity.states[effectKeys.GUARDING_STATE]) {
        drMult *= Math.max(0, 1 - constants.STANDARD_DR_INCREASE);
    }
    if (entity[effectKeys.BLOOD_SACRIFICE] > 0) {
        drMult *=
            getEntityMaxHealth(entity) > 0
                ? Math.max(
                      0,
                      (getEntityMaxHealth(entity) -
                          entity[effectKeys.BLOOD_SACRIFICE] *
                              constants.BS_DR) /
                          getEntityMaxHealth(entity),
                  )
                : 1;
    }
    if (entity[effectKeys.FRIGID_BLOOD] > 0) {
        drMult *=
            getEntityMaxHealth(entity) > 0
                ? Math.max(
                      0,
                      (getEntityMaxHealth(entity) -
                          entity[effectKeys.FRIGID_BLOOD]) /
                          getEntityMaxHealth(entity),
                  )
                : 1;
    }
    if (entity.states[effectKeys.GIBBOUS]) {
        drMult *=
            getEntityMaxHealth(entity) > 0
                ? Math.max(
                      0,
                      (getEntityMaxHealth(entity) - getMissingHealth(entity)) /
                          getEntityMaxHealth(entity),
                  )
                : 1;
    }

    if (entity.states[effectKeys.ARMORED_DEPLOYMENT]) {
        drMult *= Math.max(0, 1 - constants.STANDARD_DR_INCREASE);
    }

    if (entity[effectKeys.SONORITY] < 0) {
        drMult *= Math.max(0, 1 + entity[effectKeys.SONORITY] / 100);
    }

    if (entity[effectKeys.INTUITION] > 0) {
        drMult *= Math.max(0, 1 - entity[effectKeys.INTUITION] / 100);
    }

    drMult = Math.min(1, Math.max(0, drMult));

    // Deathmatch lowers Grace instead during Ascendance
    return entity.states[effectKeys.ASCENDANCE_OF_SPIRIT]
        ? drMult
        : applyReductionPenalty(prev, drMult);
}

export function getEntityDamageBonus(prev, entityKey) {
    const entity = {
        ...prev.entities[entityKey],
    };

    let dmgBonus = 1.0;

    if (entity[effectKeys.LUNACY] > 0) {
        dmgBonus *= 1 + entity[effectKeys.LUNACY] / 100;
    }
    if (entity[effectKeys.GRAVITATION] > 0) {
        dmgBonus *= 1 + entity[effectKeys.GRAVITATION] / 100;
    }
    if (entity[effectKeys.SONORITY] > 0) {
        dmgBonus *= 1 + entity[effectKeys.SONORITY] / 100;
    }
    if (entity[effectKeys.RECOLLECTION] > 0) {
        dmgBonus *= 1 + entity[effectKeys.RECOLLECTION] / 100;
    }

    return Math.max(0, dmgBonus);
}

export function getEntityFragility(prev, entityKey) {
    const entity = {
        ...prev.entities[entityKey],
    };

    let frail = 1.0;

    if (entity[effectKeys.LUNACY] > 0 && !entity.states[effectKeys.MOON_DEW]) {
        frail *= 1 + entity[effectKeys.LUNACY] / 100;
    }

    if (entity[effectKeys.SONORITY] > 0) {
        frail *= 1 + entity[effectKeys.SONORITY] / 100;
    }

    if (entity[effectKeys.BAD_OMEN] > 0) {
        frail *= 1 + entity[effectKeys.BAD_OMEN] / 100;
    }

    // Prophecy of Doom held
    if (entity.resources[effectKeys.PROPHECY_OF_DOOM] > 0) {
        frail *=
            1 +
            (entity.resources[effectKeys.PROPHECY_OF_DOOM] *
                constants.PROPHECY_FRAGILITY) /
                100;
    }

    if (entity[effectKeys.IRRADIATION] > 0) {
        frail *= 1 + entity[effectKeys.IRRADIATION] / 100;
    }

    if (entity[effectKeys.OVERHEAT] > 0) {
        frail *= 1 + entity[effectKeys.OVERHEAT] / 100;
    }

    frail = Math.max(0, frail);

    // Deathmatch raises Disgrace instead during Ascendance
    return entity.states[effectKeys.ASCENDANCE_OF_SPIRIT]
        ? frail
        : applyFragilityPenalty(prev, frail);
}

export function getEntityWeakness(prev, entityKey) {
    const entity = {
        ...prev.entities[entityKey],
    };

    let weak = 1.0;

    if (entity[effectKeys.SONORITY] < 0) {
        weak *= 1 + entity[effectKeys.SONORITY] / 100;
    }

    if (entity[effectKeys.BAD_OMEN] > 0) {
        weak *= (100 - entity[effectKeys.BAD_OMEN]) / 100;
    }

    // Prophecy of Doom held
    if (entity.resources[effectKeys.PROPHECY_OF_DOOM] > 0) {
        weak *=
            (100 -
                entity.resources[effectKeys.PROPHECY_OF_DOOM] *
                    constants.PROPHECY_WEAKNESS) /
            100;
    }

    if (entity[effectKeys.IRRADIATION] > 0) {
        weak *= (100 - entity[effectKeys.IRRADIATION]) / 100;
    }

    if (entity.states[effectKeys.VISIONARY]) {
        weak *=
            1 -
            countRunes(entity[effectKeys.RUNIC_ARRAY], runeKeys.SKULD) *
                constants.SKULD_WEAK;
    }

    return Math.min(1, Math.max(0, weak));
}

function processProgUnlock(prev) {
    if (prev.status === turnStatus.VICTORY && prev.progressMode) {
        const currController = prev.entities[entityKeys.PLAYER_TWO].controller;

        return applyProgressUnlock(prev, currController);
    }

    return prev;
}

// Defeated or skipped, a controller also unlocks the next one
export function applyProgressUnlock(
    prev,
    currController,
    status = progKeys.DEFEATED,
) {
    const keys = Object.keys(presetAi);
    const currIndex = keys.indexOf(currController);
    const currStatus = prev.progressStatus[currController];

    // If index is not found, human, or already defeated
    if (
        currIndex === -1 ||
        currController === aiKeys.HUMAN ||
        currStatus === progKeys.DEFEATED ||
        currStatus === status
    ) {
        return prev;
    }

    const progressStatus = { ...prev.progressStatus, [currController]: status };
    const nextKey = keys[currIndex + 1];
    if (nextKey && progressStatus[nextKey] === progKeys.LOCKED) {
        progressStatus[nextKey] = progKeys.OPEN_UNDEFEATED;
    }

    return { ...prev, progressStatus };
}

// Opponents of Progression Mode not defeated yet, including skipped ones
export function getUndefeatedOpponents(game) {
    return Object.keys(presetAi).filter(
        (key) =>
            game.progressStatus[key] !== progKeys.DEFEATED &&
            game.progressStatus[key] !== progKeys.ALWAYS_OPEN,
    );
}

export function loseMaxHealth(entity, amount) {
    let draftEntity = {
        ...entity,
    };
    const maxHpConsumed = Math.min(amount, draftEntity[effectKeys.MAX_HEALTH]);
    draftEntity = {
        ...draftEntity,
        [effectKeys.MAX_HEALTH]:
            draftEntity[effectKeys.MAX_HEALTH] - maxHpConsumed,
    };

    if (draftEntity.states[effectKeys.SELENIAN]) {
        const moonlightConsumed = Math.min(
            amount - maxHpConsumed,
            draftEntity[effectKeys.MOONLIGHT],
        );

        draftEntity = {
            ...draftEntity,
            [effectKeys.MOONLIGHT]:
                draftEntity[effectKeys.MOONLIGHT] - moonlightConsumed,
        };
    }

    return draftEntity;
}

// Shadowflame and Lingering Ember gained from Shadow Pact
export function getPactGains(entity) {
    return {
        shadowflame: Math.floor(getEntityStr(entity) * constants.PACT_STR_GAIN),
        ember: Math.floor(getEntityDef(entity) * constants.PACT_DEF_GAIN),
    };
}

export function processExitUmbral(prev, targetKey) {
    let draftTarget = {
        ...prev.entities[targetKey],
    };

    const shadowsConsumed = draftTarget[effectKeys.UNRELENTING_SHADOWS];
    const toBeRestored =
        shadowsConsumed +
        draftTarget.resources[effectKeys.SHADOWFLAME] +
        Math.floor(draftTarget.resources[effectKeys.LINGERING_EMBER] / 2);

    draftTarget = {
        ...draftTarget,
        [effectKeys.UNRELENTING_SHADOWS]: 0,
        [effectKeys.MAX_UNRELENTING_SHADOWS]: 0,
        states: {
            ...draftTarget.states,
            [effectKeys.UMBRAL_CORE]: false,
        },
        resources: {
            ...draftTarget.resources,
            [effectKeys.SHADOWFLAME]: 0,
            [effectKeys.CINDERS]: 0,
            [effectKeys.LINGERING_EMBER]: 0,
        },
    };

    // Restores resources equal to the Unrelenting Shadows consumed, Shadowflame and half of Lingering Ember
    draftTarget = restoreResources(draftTarget, toBeRestored);

    return replaceEntity(prev, draftTarget, targetKey);
}

export function getCurrActivePlayer(prev) {
    const currPhase = prev?.roundQueue?.[prev?.roundIndex];

    const isPlayerOneTurn =
        playerMap[entityKeys.PLAYER_ONE].turn.includes(currPhase);
    const isPlayerTwoTurn =
        playerMap[entityKeys.PLAYER_TWO].turn.includes(currPhase);

    if (isPlayerOneTurn) {
        return entityKeys.PLAYER_ONE;
    }
    if (isPlayerTwoTurn) {
        return entityKeys.PLAYER_TWO;
    }

    return null;
}

export function getEntityLabel(prev, entityKey) {
    let label = "";
    if (!prev?.entities?.[entityKey]) {
        return label;
    }

    const controller = prev.entities[entityKey].controller;
    if (controller === aiKeys.HUMAN) {
        label =
            entityKey === entityKeys.PLAYER_ONE
                ? interfaceText.common.playerOne
                : interfaceText.common.playerTwo;
    } else {
        const otherEntityKey =
            entityKey === entityKeys.PLAYER_ONE
                ? entityKeys.PLAYER_TWO
                : entityKeys.PLAYER_ONE;

        const otherController = prev.entities[otherEntityKey].controller;

        if (controller === otherController) {
            label = formatText(interfaceText.common.controllerOfPlayer, {
                controller: presetAi[controller].name,
                player:
                    entityKey === entityKeys.PLAYER_ONE
                        ? interfaceText.common.playerOne
                        : interfaceText.common.playerTwo,
            });
        } else {
            label = `${presetAi[controller].name}`;
        }
    }

    return label;
}

export function getOtherEntity(entityKey) {
    if (!Object.values(entityKeys).includes(entityKey)) {
        return null;
    }

    return entityKey === entityKeys.PLAYER_ONE
        ? entityKeys.PLAYER_TWO
        : entityKeys.PLAYER_ONE;
}

// Enter Time Immemorial again after losing the condition
function reenterTimeImmemorial(original, entity) {
    if (!original.states[effectKeys.TIME_IMMEMORIAL]) {
        return entity;
    }
    return {
        ...entity,
        states: { ...entity.states, [effectKeys.TIME_IMMEMORIAL]: true },
    };
}

export function deleteCondition(entity) {
    const newAttr = resetAttr(entity).attributes;
    return reenterTimeImmemorial(entity, {
        ...entity,
        ...createBaseEntity(),
        [effectKeys.MAX_HEALTH]: 0,
        [effectKeys.HEALTH]: 0,
        [effectKeys.MAX_MANA]: 0,
        [effectKeys.MANA]: 0,
        deleted: true,
        attributes: {
            ...newAttr,
        },
        unspentPoints: entity.unspentPoints,
    });
}

// Rebuilds the entity from scratch, with the attributes chosen during setup
export function resetCondition(prev, entityKey) {
    const entity = extractEntity(prev, entityKey);

    let attributes = {};
    for (let attr of ATTRIBUTE_NAMES) {
        const points = entity.attributes[attr].points;
        attributes[attr] = { value: points, points };
    }

    const draftEntity = {
        ...createBaseEntity(),
        attributes,
        controller: entity.controller,
        statDistributionMode: entity.statDistributionMode,
        unspentPoints: entity.unspentPoints,
        // Sin starts equal to the battlefield's defilement
        [effectKeys.TARNISHED_SIN]: getDefilement(prev),
    };

    return replaceEntity(
        prev,
        reenterTimeImmemorial(entity, draftEntity),
        entityKey,
    );
}

export function resetAttr(entity) {
    let newAttr = {};
    for (let attr of ATTRIBUTE_NAMES) {
        newAttr = {
            ...newAttr,
            [attr]: {
                value: 0,
                points: entity.attributes[attr].points,
            },
        };
    }

    return {
        ...entity,
        attributes: newAttr,
    };
}

export function getTotalEnlit(entity) {
    return (
        entity[effectKeys.ENLIGHTENMENT] + entity.resources[effectKeys.INSIGHT]
    );
}

export function getMaxEnlit(entity) {
    return entity[effectKeys.MAX_ENLIGHTENMENT];
}

// Enlightenment that tainting can still refill
export function getEnlitRefillRoom(entity) {
    if (
        !entity.states[effectKeys.ASCENDANCE_OF_SPIRIT] ||
        getMaxEnlit(entity) <= 0
    ) {
        return 0;
    }

    return getRefillRoom(entity);
}

// Refills left by sin and virtue
export function getRefillRoom(entity) {
    return Math.ceil(
        (entity[effectKeys.TARNISHED_SIN] + getVirtue(entity)) /
            constants.ENLIT_REFILL_TAINT,
    );
}

export function loseEnlit(entity, amount) {
    let draftEntity = {
        ...entity,
    };

    // Lose Insight
    const insightLost = Math.min(
        amount,
        draftEntity.resources[effectKeys.INSIGHT],
    );

    draftEntity = {
        ...draftEntity,
        resources: {
            ...draftEntity.resources,
            [effectKeys.INSIGHT]:
                draftEntity.resources[effectKeys.INSIGHT] - insightLost,
        },
    };

    // Lose Enligtenment
    let enlitLost = Math.min(
        amount - insightLost,
        draftEntity[effectKeys.ENLIGHTENMENT],
    );

    draftEntity = {
        ...draftEntity,
        [effectKeys.ENLIGHTENMENT]:
            draftEntity[effectKeys.ENLIGHTENMENT] - enlitLost,
    };

    // Gain Martyr
    if (isEdictActive(draftEntity, edictKeys.ARCHANGELS)) {
        draftEntity = {
            ...draftEntity,
            resources: {
                ...draftEntity.resources,
                [effectKeys.MARTYR]:
                    draftEntity.resources[effectKeys.MARTYR] +
                    insightLost +
                    enlitLost,
            },
        };
    }

    // Gain Sin
    const sinGain =
        (amount - insightLost - enlitLost) * constants.TARNISH_SIN_CONVERSION;
    draftEntity = tarnish(draftEntity, sinGain);

    return draftEntity;
}

// Refill Enlightenment at 0 by tainting
export function refillEnlit(entity) {
    if (entity[effectKeys.ENLIGHTENMENT] > 0) {
        return entity;
    }

    const refill = Math.min(getMaxEnlit(entity), getEnlitRefillRoom(entity));
    if (refill <= 0) {
        return entity;
    }

    return {
        ...taint(entity, refill * constants.ENLIT_REFILL_TAINT),
        [effectKeys.ENLIGHTENMENT]: refill,
    };
}

export function gainEnlit(entity, amount) {
    let draftEntity = {
        ...entity,
    };

    const missingEnlit = Math.max(
        0,
        getMaxEnlit(draftEntity) - getTotalEnlit(draftEntity),
    );
    const enlitGain = Math.min(amount, missingEnlit);

    draftEntity = {
        ...draftEntity,
        [effectKeys.ENLIGHTENMENT]:
            draftEntity[effectKeys.ENLIGHTENMENT] + enlitGain,
        resources: {
            ...draftEntity.resources,
            [effectKeys.INSIGHT]:
                draftEntity.resources[effectKeys.INSIGHT] + amount - enlitGain,
        },
    };

    return draftEntity;
}

export function loseMaxEnlit(entity, amount) {
    let draftEntity = {
        ...entity,
    };

    const maxEnlitLost = Math.min(
        amount,
        draftEntity[effectKeys.MAX_ENLIGHTENMENT],
    );

    draftEntity = {
        ...draftEntity,
        [effectKeys.MAX_ENLIGHTENMENT]:
            draftEntity[effectKeys.MAX_ENLIGHTENMENT] - maxEnlitLost,
    };

    // Tribulation below 0 also taints
    draftEntity = taint(draftEntity, amount * constants.MAX_ENLIT_TAINT);

    return draftEntity;
}

export function tarnish(entity, amount) {
    let draftEntity = {
        ...entity,
    };

    const sinGain = Math.min(getVirtue(draftEntity), amount);

    draftEntity = {
        ...draftEntity,
        [effectKeys.TARNISHED_SIN]:
            draftEntity[effectKeys.TARNISHED_SIN] + sinGain,
    };

    return draftEntity;
}

export function absolve(entity, amount) {
    if (entity.states?.[effectKeys.ABANDONED_BY_GRACE]) {
        return entity;
    }

    return {
        ...entity,
        [effectKeys.TARNISHED_SIN]: Math.max(
            0,
            entity[effectKeys.TARNISHED_SIN] - amount,
        ),
    };
}

export function getBenediction(prev, entityKey) {
    const entity = extractEntity(prev, entityKey);

    let bene = 1.0;

    // Genesis
    if (entity[effectKeys.STARS_OF_GENESIS] > 0) {
        bene *=
            1 -
            (entity[effectKeys.STARS_OF_GENESIS] * constants.GENE_BENE) / 100;
    }

    // Seraphim
    if (isEdictActive(entity, edictKeys.SERAPHIM)) {
        if (prev.btt[effectKeys.EYE_OF_HEAVENS] === eyeKeys.OPEN) {
            const prov =
                prev.btt[effectKeys.PROVIDENCE] / constants.MAX_PROVIDENCE;
            bene *= 1 - prov * constants.SERAPHIM_MULT;
        } else if (prev.btt[effectKeys.EYE_OF_HEAVENS] === eyeKeys.CLOSED) {
            const defil = getDefilement(prev);
            bene *=
                1 -
                (defil / constants.MAX_PROVIDENCE) * constants.SERAPHIM_MULT;
        }
    }

    // Ascendance + Empyrean Virtue above Tarnished Sin
    const virtueExcess = getVirtue(entity) - entity[effectKeys.TARNISHED_SIN];
    if (entity.states[effectKeys.ASCENDANCE_OF_SPIRIT] && virtueExcess > 0) {
        bene *= 1 - (virtueExcess * constants.VIRTUE_BENE) / 100;
    }

    // Ascendance + Tainted Soul
    if (
        entity.states[effectKeys.ASCENDANCE_OF_SPIRIT] &&
        entity[effectKeys.TAINTED_SOUL] > 0
    ) {
        bene *=
            (100 -
                entity[effectKeys.TAINTED_SOUL] * constants.TAINT_ORDINANCE) /
            100;
    }

    // Hallowed Echoes
    if (entity[effectKeys.HALLOWED_ECHOES] > 0) {
        bene *= 1 - entity[effectKeys.HALLOWED_ECHOES] / 100;
    }

    // Ascendance: Weakness raises Benediction instead
    if (entity.states[effectKeys.ASCENDANCE_OF_SPIRIT]) {
        bene *= getEntityWeakness(prev, entityKey);
    }

    return bene;
}

export function getMalediction(prev, entityKey) {
    const entity = extractEntity(prev, entityKey);
    let male = 1.0;

    // Seraphim
    if (isEdictActive(entity, edictKeys.SERAPHIM)) {
        if (prev.btt[effectKeys.EYE_OF_HEAVENS] === eyeKeys.CLOSED) {
            const prov =
                prev.btt[effectKeys.PROVIDENCE] / constants.MAX_PROVIDENCE;
            male *= 1 + prov * constants.SERAPHIM_MULT;
        } else if (prev.btt[effectKeys.EYE_OF_HEAVENS] === eyeKeys.OPEN) {
            const defil = getDefilement(prev);
            male *=
                1 +
                (defil / constants.MAX_PROVIDENCE) * constants.SERAPHIM_MULT;
        }
    }

    // Ascendance + Tarnished Sin above Empyrean Virtue
    const sinExcess = entity[effectKeys.TARNISHED_SIN] - getVirtue(entity);
    if (entity.states[effectKeys.ASCENDANCE_OF_SPIRIT] && sinExcess > 0) {
        male *= 1 + (sinExcess * constants.SIN_MALE) / 100;
    }

    // Hallowed Echoes
    if (entity[effectKeys.HALLOWED_ECHOES] < 0) {
        male *= 1 - entity[effectKeys.HALLOWED_ECHOES] / 100;
    }

    // Ascendance: Damage Bonus raises Malediction instead
    if (entity.states[effectKeys.ASCENDANCE_OF_SPIRIT]) {
        male *= getEntityDamageBonus(prev, entityKey);
    }

    return male;
}

export function getGrace(prev, entityKey) {
    const entity = extractEntity(prev, entityKey);

    let grace = 1.0;

    // Seraphim
    if (isEdictActive(entity, edictKeys.SERAPHIM)) {
        if (prev.btt[effectKeys.EYE_OF_HEAVENS] === eyeKeys.OPEN) {
            const prov =
                prev.btt[effectKeys.PROVIDENCE] / constants.MAX_PROVIDENCE;
            grace *= 1 - prov * constants.SERAPHIM_MULT;
        } else if (prev.btt[effectKeys.EYE_OF_HEAVENS] === eyeKeys.CLOSED) {
            const defil = getDefilement(prev);
            grace *=
                1 -
                (defil / constants.MAX_PROVIDENCE) * constants.SERAPHIM_MULT;
        }
    }

    // Archangels: grace for every missing enlightenment percentage
    if (
        isEdictActive(entity, edictKeys.ARCHANGELS) &&
        entity[effectKeys.MAX_ENLIGHTENMENT] > 0
    ) {
        grace *=
            (entity[effectKeys.MAX_ENLIGHTENMENT] -
                getMissingEnlit(entity) * constants.ARCHANGELS_GRACE) /
            entity[effectKeys.MAX_ENLIGHTENMENT];
    }

    // Ascendance + Empyrean Virtue above Tarnished Sin
    const virtueExcess = getVirtue(entity) - entity[effectKeys.TARNISHED_SIN];
    if (entity.states[effectKeys.ASCENDANCE_OF_SPIRIT] && virtueExcess > 0) {
        grace *= 1 - (virtueExcess * constants.VIRTUE_GRACE) / 100;
    }

    // Hallowed Echoes
    if (entity[effectKeys.HALLOWED_ECHOES] > 0) {
        grace *= 1 - entity[effectKeys.HALLOWED_ECHOES] / 100;
    }

    // Ascendance: Damage Reduction raises Grace instead
    if (entity.states[effectKeys.ASCENDANCE_OF_SPIRIT]) {
        grace *= getEntityDR(prev, entityKey);
        grace = applyReductionPenalty(prev, grace);
    }

    return grace;
}

export function getDisgrace(prev, entityKey) {
    const entity = extractEntity(prev, entityKey);
    let disgrace = 1.0;

    // Apocalypse
    if (entity[effectKeys.STARS_OF_APOCALYPSE] > 0) {
        disgrace *=
            1 +
            (entity[effectKeys.STARS_OF_APOCALYPSE] * constants.APOC_DISGRACE) /
                100;
    }

    // Seraphim
    if (isEdictActive(entity, edictKeys.SERAPHIM)) {
        if (prev.btt[effectKeys.EYE_OF_HEAVENS] === eyeKeys.CLOSED) {
            const prov =
                prev.btt[effectKeys.PROVIDENCE] / constants.MAX_PROVIDENCE;
            disgrace *= 1 + prov * constants.SERAPHIM_MULT;
        } else if (prev.btt[effectKeys.EYE_OF_HEAVENS] === eyeKeys.OPEN) {
            const defil = getDefilement(prev);
            disgrace *=
                1 +
                (defil / constants.MAX_PROVIDENCE) * constants.SERAPHIM_MULT;
        }
    }

    // Ascendance + Tarnished Sin above Empyrean Virtue
    const sinExcess = entity[effectKeys.TARNISHED_SIN] - getVirtue(entity);
    if (entity.states[effectKeys.ASCENDANCE_OF_SPIRIT] && sinExcess > 0) {
        disgrace *= 1 + (sinExcess * constants.SIN_DISGRACE) / 100;
    }

    // Ascendance + Tainted Soul
    if (
        entity.states[effectKeys.ASCENDANCE_OF_SPIRIT] &&
        entity[effectKeys.TAINTED_SOUL] > 0
    ) {
        disgrace *=
            1 +
            (entity[effectKeys.TAINTED_SOUL] * constants.TAINT_ORDINANCE) / 100;
    }

    // Hallowed Echoes
    if (entity[effectKeys.HALLOWED_ECHOES] < 0) {
        disgrace *= 1 - entity[effectKeys.HALLOWED_ECHOES] / 100;
    }

    // Ascendance: Fragility raises Disgrace instead
    if (entity.states[effectKeys.ASCENDANCE_OF_SPIRIT]) {
        disgrace *= getEntityFragility(prev, entityKey);
        disgrace = applyFragilityPenalty(prev, disgrace);
    }

    return disgrace;
}

export function getFortitude(prev, entityKey) {
    const entity = extractEntity(prev, entityKey);

    let fort = entity[effectKeys.FORTITUDE];

    // Inspiration alternates, Fortitude gets the lower half
    if (entity.resources[effectKeys.INSPIRATION] > 0) {
        fort += Math.floor(entity.resources[effectKeys.INSPIRATION] / 2);
    }

    if (entity.states[effectKeys.IMMACULATE]) {
        const defil = getDefilement(prev);

        fort = Math.floor(
            (fort * (constants.MAX_PROVIDENCE - defil)) /
                constants.MAX_PROVIDENCE,
        );
    }

    return Math.max(0, fort);
}

export function getRevelation(prev, entityKey) {
    const entity = extractEntity(prev, entityKey);

    let rev = entity[effectKeys.REVELATION];

    if (entity.resources[effectKeys.INSPIRATION] > 0) {
        rev += Math.ceil(entity.resources[effectKeys.INSPIRATION] / 2);
    }

    if (entity.resources[effectKeys.PENITENCE] > 0) {
        rev -= entity.resources[effectKeys.PENITENCE];
    }

    return Math.max(0, rev);
}

export function getDefilement(prev) {
    return constants.MAX_PROVIDENCE - (prev?.btt?.[effectKeys.PROVIDENCE] ?? 0);
}

export function getVirtue(entity) {
    return (
        constants.MAX_SIN -
        (entity?.[effectKeys.TARNISHED_SIN] ?? 0) -
        (entity?.[effectKeys.TAINTED_SOUL] ?? 0)
    );
}

export function taint(entity, amount) {
    const sin = entity[effectKeys.TARNISHED_SIN];
    const virtue = getVirtue(entity);
    const taintGain = Math.min(amount, sin + virtue);

    // Split in proportion to current sin and virtue
    const sinTainted = taintGain > 0 ? (taintGain * sin) / (sin + virtue) : 0;

    return {
        ...entity,
        [effectKeys.TARNISHED_SIN]: sin - sinTainted,
        [effectKeys.TAINTED_SOUL]: entity[effectKeys.TAINTED_SOUL] + taintGain,
    };
}

export function advanceChoir(prev, entityKey) {
    let post = {
        ...prev,
    };

    let draftEntity = extractEntity(post, entityKey);

    const choirs = Object.values(choirKeys);
    const oldChoir = draftEntity?.[entryTypes.HEAVENLY_CHOIR];

    if (
        !oldChoir ||
        !choirs.includes(oldChoir) ||
        oldChoir === choirKeys.NONE
    ) {
        return post;
    }

    const currIndex = choirs.indexOf(oldChoir);
    const newIndex = Math.min(currIndex + 1, choirs.length - 1);

    const newChoir = choirs[newIndex];

    draftEntity = {
        ...draftEntity,
        [entryTypes.HEAVENLY_CHOIR]: newChoir,
    };

    post = replaceEntity(post, draftEntity, entityKey);

    if (
        isChoirActive(draftEntity, choirKeys.NINTH) &&
        post.btt[effectKeys.EYE_OF_HEAVENS] === eyeKeys.DORMANT
    ) {
        post = {
            ...post,
            btt: {
                ...post.btt,
                [effectKeys.EYE_OF_HEAVENS]: eyeKeys.OPEN,
            },
        };
    }

    return post;
}

export function isChoirActive(entity, targetChoir) {
    const choirs = Object.values(choirKeys);

    if (
        !entity[entryTypes.HEAVENLY_CHOIR] ||
        !choirs.includes(entity[entryTypes.HEAVENLY_CHOIR]) ||
        entity[entryTypes.HEAVENLY_CHOIR] === choirKeys.NONE
    ) {
        return false;
    }

    const currIndex = choirs.indexOf(entity[entryTypes.HEAVENLY_CHOIR]);
    const targetIndex = choirs.indexOf(targetChoir);

    return currIndex >= targetIndex;
}

export function isEdictUnlocked(entity, targetEdict) {
    if (!entity || !entity?.states?.[effectKeys.ASCENDANCE_OF_SPIRIT]) {
        return false;
    }

    const targetChoir = edictChoirMap[targetEdict];

    return isChoirActive(entity, targetChoir);
}

export function consecrate(prev, amount) {
    let post = {
        ...prev,
    };

    const provGain = Math.min(getDefilement(post), amount);

    post = {
        ...post,
        btt: {
            ...post.btt,
            [effectKeys.PROVIDENCE]: post.btt[effectKeys.PROVIDENCE] + provGain,
        },
    };

    let p1 = extractEntity(post, entityKeys.PLAYER_ONE);
    let p2 = extractEntity(post, entityKeys.PLAYER_TWO);

    if (isEdictActive(p1, edictKeys.CHERUBIM)) {
        p1 = {
            ...p1,
            resources: {
                ...p1.resources,
                [effectKeys.MOTES_OF_CREATION]:
                    p1.resources[effectKeys.MOTES_OF_CREATION] +
                    Math.floor(provGain * constants.STAR_GAIN_RATE),
            },
        };

        post = replaceEntity(post, p1, entityKeys.PLAYER_ONE);
    }

    if (isEdictActive(p2, edictKeys.CHERUBIM)) {
        p2 = {
            ...p2,
            resources: {
                ...p2.resources,
                [effectKeys.MOTES_OF_CREATION]:
                    p2.resources[effectKeys.MOTES_OF_CREATION] +
                    Math.floor(provGain * constants.STAR_GAIN_RATE),
            },
        };

        post = replaceEntity(post, p2, entityKeys.PLAYER_TWO);
    }

    return post;
}

export function replaceEntity(prev, entity, entityKey) {
    return {
        ...prev,
        entities: {
            ...prev?.entities,
            [entityKey]: {
                ...entity,
            },
        },
    };
}

export function extractEntity(prev, entityKey) {
    return prev?.entities?.[entityKey];
}

export function defile(prev, amount) {
    let post = {
        ...prev,
    };
    const provLost = Math.min(post.btt[effectKeys.PROVIDENCE], amount);

    let p1 = extractEntity(post, entityKeys.PLAYER_ONE);
    let p2 = extractEntity(post, entityKeys.PLAYER_TWO);

    if (isEdictActive(p1, edictKeys.CHERUBIM)) {
        p1 = {
            ...p1,
            resources: {
                ...p1.resources,
                [effectKeys.MOTES_OF_RUIN]:
                    p1.resources[effectKeys.MOTES_OF_RUIN] +
                    Math.floor(provLost * constants.STAR_GAIN_RATE),
            },
        };

        post = replaceEntity(post, p1, entityKeys.PLAYER_ONE);
    }

    if (isEdictActive(p2, edictKeys.CHERUBIM)) {
        p2 = {
            ...p2,
            resources: {
                ...p2.resources,
                [effectKeys.MOTES_OF_RUIN]:
                    p2.resources[effectKeys.MOTES_OF_RUIN] +
                    Math.floor(provLost * constants.STAR_GAIN_RATE),
            },
        };

        post = replaceEntity(post, p2, entityKeys.PLAYER_TWO);
    }

    return {
        ...post,
        btt: {
            ...post.btt,
            [effectKeys.PROVIDENCE]: post.btt[effectKeys.PROVIDENCE] - provLost,
        },
    };
}

export function isEdictActive(entity, edict) {
    return isEdictUnlocked(entity, edict) && entity?.edicts?.[edict];
}

export function processExitAscendance(prev, entityKey) {
    let post = {
        ...prev,
    };

    // Exits the Heavenly Choirs
    post = exitChoirs(post, entityKey);

    let draftEntity = extractEntity(post, entityKey);

    // Revelation and Fortitude lowered, converted into Strength and Defense
    const revLowered = draftEntity[effectKeys.REVELATION];
    const fortLowered = draftEntity[effectKeys.FORTITUDE];

    // Exits Extra States
    draftEntity = {
        ...draftEntity,
        states: {
            ...draftEntity.states,
            [effectKeys.ASCENDANCE_OF_SPIRIT]: false,
            [effectKeys.IMMACULATE]: false,
        },
    };

    // Nulls Special Attributes
    draftEntity = {
        ...draftEntity,
        [effectKeys.REVELATION]: 0,
        [effectKeys.FORTITUDE]: 0,
    };

    // Consume all Resources on self and redistributes them as Health and Sacred flames
    // Also sets Max Enlit to 0 and Max Health to previous Max Enlit
    post = replaceEntity(post, draftEntity, entityKey);
    const result = consumeResources(post, entityKey, Infinity);

    post = result.post;
    draftEntity = extractEntity(post, entityKey);

    draftEntity = {
        ...draftEntity,
        [effectKeys.MAX_HEALTH]: draftEntity[effectKeys.MAX_ENLIGHTENMENT],
        [effectKeys.MAX_ENLIGHTENMENT]: 0,
    };

    const enlitConsumed =
        result?.resourcesConsumed?.[effectKeys.ENLIGHTENMENT] ?? 0;
    draftEntity = restoreResources(draftEntity, enlitConsumed);

    draftEntity = {
        ...draftEntity,
        resources: {
            ...draftEntity.resources,
            [effectKeys.SACRED_FLAMES]:
                draftEntity.resources[effectKeys.SACRED_FLAMES] +
                result.resourcesConsumed.totalConsumption -
                enlitConsumed,
        },
    };

    draftEntity = {
        ...draftEntity,
        attributes: {
            ...draftEntity.attributes,
            [effectKeys.STR]: {
                ...draftEntity.attributes[effectKeys.STR],
                value:
                    draftEntity.attributes[effectKeys.STR].value + revLowered,
            },
            [effectKeys.DEF]: {
                ...draftEntity.attributes[effectKeys.DEF],
                value:
                    draftEntity.attributes[effectKeys.DEF].value + fortLowered,
            },
        },
    };

    // Enters Cutoff Wings
    draftEntity = {
        ...draftEntity,
        states: {
            ...draftEntity.states,
            [effectKeys.CUTOFF_WINGS]: true,
        },
    };

    post = replaceEntity(post, draftEntity, entityKey);

    return post;
}

export function exitChoirs(prev, entityKey) {
    let post = replaceEntity(
        prev,
        {
            ...extractEntity(prev, entityKey),
            edicts: {
                ...createBaseEntity().edicts,
            },
            [entryTypes.HEAVENLY_CHOIR]: choirKeys.NONE,
        },
        entityKey,
    );

    // Reset Choir effects
    let draftEntity = extractEntity(post, entityKey);

    // Echoes
    draftEntity = {
        ...draftEntity,
        [effectKeys.HALLOWED_ECHOES]: 0,
    };
    post = replaceEntity(post, draftEntity, entityKey);

    // Blasphemies
    const arrayLength =
        prev.entities[entityKey]?.[effectKeys.CODEX_OF_BLASPHEMY]?.length || 0;

    for (let i = 0; i < arrayLength; i++) {
        post = addBlasphemy(
            post,
            entityKey,
            getOtherEntity(entityKey),
            blasphemyKeys.NONE,
        );
    }

    // Stars of Genesis
    if (extractEntity(post, entityKey)[effectKeys.STARS_OF_GENESIS] > 0) {
        post = enactCelestialStars(
            post,
            draftEntity[effectKeys.STARS_OF_GENESIS],
            effectKeys.STARS_OF_GENESIS,
            entityKey,
        );
    }

    // Stars of Apocalypse
    if (extractEntity(post, entityKey)[effectKeys.STARS_OF_APOCALYPSE] > 0) {
        post = enactCelestialStars(
            post,
            draftEntity[effectKeys.STARS_OF_APOCALYPSE],
            effectKeys.STARS_OF_APOCALYPSE,
            entityKey,
        );
    }

    return post;
}

export function addBlasphemy(prev, targetKey, nonTargetKey, newBlas) {
    let post = {
        ...prev,
    };

    let draftTarget = extractEntity(post, targetKey);

    const disposedBlasphemy =
        draftTarget[effectKeys.CODEX_OF_BLASPHEMY][0] || blasphemyKeys.NONE;

    // Expunge Old Blasphemy
    post = expungeBlas(post, targetKey, nonTargetKey, disposedBlasphemy);

    // Add the new Blasphemy
    if (newBlas !== blasphemyKeys.NONE) {
        post = addToHistory(post, {
            event: eventKeys.ADD_BLASPHEMY,
            player: targetKey,
            blasphemy: newBlas,
        });
    }

    draftTarget = extractEntity(post, targetKey);
    const newCodex = [
        ...draftTarget[effectKeys.CODEX_OF_BLASPHEMY].slice(1),
        newBlas,
    ];
    draftTarget = {
        ...draftTarget,
        [effectKeys.CODEX_OF_BLASPHEMY]: [...newCodex],
    };

    post = replaceEntity(post, draftTarget, targetKey);

    return post;
}

export function expungeBlas(prev, targetKey, nonTargetKey, blasphemy) {
    let post = {
        ...prev,
    };

    // Only valid blasphemies are expunged
    if (
        [
            blasphemyKeys.YESTERDAY,
            blasphemyKeys.TODAY,
            blasphemyKeys.TOMORROW,
        ].includes(blasphemy)
    ) {
        post = addToHistory(post, {
            event: eventKeys.EXPUNGE_BLASPHEMY,
            player: targetKey,
            blasphemy: blasphemy,
        });
    } else {
        return post;
    }

    let draftTarget = extractEntity(post, targetKey);
    let draftNonTarget = extractEntity(post, nonTargetKey);

    switch (blasphemy) {
        case blasphemyKeys.YESTERDAY: {
            const missingEnlitPercent =
                Math.min(
                    1,
                    Math.max(
                        0,
                        (getMaxEnlit(draftTarget) -
                            getTotalEnlit(draftTarget)) /
                            getMaxEnlit(draftTarget),
                    ),
                ) * 100;
            const filledEnlitPercent = 100 - missingEnlitPercent;

            // More missing absolves, more filled tarnishes
            if (missingEnlitPercent > filledEnlitPercent) {
                draftTarget = absolve(
                    draftTarget,
                    missingEnlitPercent * constants.YEST_SIN_RATE,
                );
            } else if (filledEnlitPercent > missingEnlitPercent) {
                draftTarget = tarnish(
                    draftTarget,
                    filledEnlitPercent * constants.YEST_SIN_RATE,
                );
            }
            break;
        }

        case blasphemyKeys.TODAY: {
            const prov = post.btt[effectKeys.PROVIDENCE];
            const defil = getDefilement(post);

            // Higher providence absolves, higher defilement tarnishes
            if (prov > defil) {
                draftTarget = absolve(
                    draftTarget,
                    prov * constants.YEST_SIN_RATE,
                );
            } else if (defil > prov) {
                draftTarget = tarnish(
                    draftTarget,
                    defil * constants.YEST_SIN_RATE,
                );
            }
            break;
        }

        case blasphemyKeys.TOMORROW: {
            const sin = draftTarget[effectKeys.TARNISHED_SIN];
            const virtue = getVirtue(draftTarget);

            // Higher sin absolves self, higher virtue tarnishes self
            if (sin > virtue) {
                const sinTransfer = sin * constants.YEST_SIN_RATE;
                draftTarget = absolve(draftTarget, sinTransfer);
                draftNonTarget = tarnish(draftNonTarget, sinTransfer);
            } else if (virtue > sin) {
                const sinTransfer = virtue * constants.YEST_SIN_RATE;
                draftTarget = tarnish(draftTarget, sinTransfer);
                draftNonTarget = absolve(draftNonTarget, sinTransfer);
            }
            break;
        }
    }

    post = replaceEntity(post, draftTarget, targetKey);
    post = replaceEntity(post, draftNonTarget, nonTargetKey);

    return post;
}

export function getProvForVirtues(entity) {
    return (
        constants.BASE_VIRTUES_COST +
        constants.VIRTUES_EXTRA_COST * (entity.virtuesUsedThisTurn ?? 0)
    );
}

export function countBlasphemies(codex, blasKey) {
    return codex.filter((blas) => blas === blasKey).length;
}

export function getMaxMana(entity) {
    return entity?.[effectKeys.MAX_MANA] ?? 0;
}

export function getMissingHealth(entity) {
    return Math.max(
        0,
        getEntityMaxHealth(entity) -
            entity[effectKeys.HEALTH] -
            (entity[effectKeys.PERMAFROST] ?? 0) -
            (entity[effectKeys.FRIGID_BLOOD] ?? 0) -
            entity[effectKeys.BLOOD_SACRIFICE],
    );
}

export function getMissingMana(entity) {
    return Math.max(0, getMaxMana(entity) - getEntityTotalMana(entity));
}

export function processExitWeaponsDeployed(prev, targetKey) {
    let post = {
        ...prev,
    };

    let draftTarget = extractEntity(post, targetKey);

    draftTarget = {
        ...draftTarget,
        [effectKeys.ENERGY_LEVEL]: 1,
        [effectKeys.DYNAMO]: 0,
        [effectKeys.OVERHEAT]: 0,
        resources: {
            ...draftTarget.resources,
            [effectKeys.CHARGE_BARRIER]: 0,
        },
        states: {
            ...draftTarget.states,
            [effectKeys.WEAPONS_DEPLOYED]: false,
        },
    };

    return replaceEntity(post, draftTarget, targetKey);
}

export function getSpAtkCost(entity) {
    const totalMult = constants.SP_ATTACK_COST;

    return (entity?.[effectKeys.MAX_MANA] ?? 0) > 0
        ? Math.max(
              0,
              entity[effectKeys.MAX_MANA] * totalMult -
                  entity[effectKeys.PREMONITION],
          )
        : Infinity;
}

// Raise Lunacy up to its cap
export function raiseLunacy(entity, amount) {
    const rawLunacy = entity[effectKeys.LUNACY] + amount;
    const excess = Math.max(0, rawLunacy - constants.MAX_LUNACY);
    const tearsGained = Math.floor(excess / constants.LUNACY_TEARS_RATE);

    return {
        ...entity,
        [effectKeys.LUNACY]: Math.min(rawLunacy, constants.MAX_LUNACY),
        resources: {
            ...entity.resources,
            [effectKeys.MOONLIT_TEARS]:
                (entity.resources[effectKeys.MOONLIT_TEARS] ?? 0) + tearsGained,
        },
    };
}

export function raiseDynamo(entity, amount) {
    return {
        ...entity,
        [effectKeys.DYNAMO]: entity[effectKeys.DYNAMO] + amount,
    };
}

export function addToHistory(prev, event) {
    if (!event || !event?.event) {
        return prev;
    }

    let history = prev?.history ?? [];
    history = [...history, { ...event, cell: getCell(prev) }];

    return {
        ...prev,
        history,
    };
}

// Whether the event was already logged for the player in the current round
export function isPhaseLogged(prev, event, player) {
    const history = prev?.history ?? [];

    for (let i = history.length - 1; i >= 0; i--) {
        const entry = history[i];

        if (entry?.event === event && entry?.player === player) {
            return true;
        }

        if (entry?.event === eventKeys.ROUND_START) {
            return false;
        }
    }

    return false;
}

// Stars of Apocalypse never use the last Enlightenment
export function getUsableCelestialStars(entity, starKey) {
    if (!entity || !isAscendedChoirActive(entity, choirKeys.EIGHTH)) {
        return 0;
    }

    return entity[starKey] ?? 0;
}

export function enactCelestialStars(prev, amount, starKey, entityKey) {
    let post = {
        ...prev,
    };

    // Early exit if invalid key
    if (
        ![effectKeys.STARS_OF_APOCALYPSE, effectKeys.STARS_OF_GENESIS].includes(
            starKey,
        )
    ) {
        console.error(`error using celestial stars: ${starKey}`);
        return post;
    }

    // Calc available stars to use
    const starsUsed = Math.min(amount, extractEntity(post, entityKey)[starKey]);

    if (starsUsed <= 0) {
        return post;
    }

    // Add use to history
    post = addToHistory(post, {
        event: eventKeys.USE_CELESTIAL_STARS,
        player: entityKey,
        starKey: starKey,
        amount: starsUsed,
    });

    // Remove used stars
    let draftEntity = extractEntity(post, entityKey);
    draftEntity = {
        ...draftEntity,
        [starKey]: draftEntity[starKey] - starsUsed,
    };
    post = replaceEntity(post, draftEntity, entityKey);

    // Apply star effects
    switch (starKey) {
        case effectKeys.STARS_OF_APOCALYPSE:
            post = newDealDmg(
                post,
                starsUsed,
                [entityKeys.PLAYER_ONE, entityKeys.PLAYER_TWO],
                tribulationTypes.SPIRITUAL,
                null,
            );
            break;
        case effectKeys.STARS_OF_GENESIS: {
            let p1 = restoreResources(
                extractEntity(post, entityKeys.PLAYER_ONE),
                starsUsed,
            );
            post = replaceEntity(post, p1, entityKeys.PLAYER_ONE);

            let p2 = restoreResources(
                extractEntity(post, entityKeys.PLAYER_TWO),
                starsUsed,
            );
            post = replaceEntity(post, p2, entityKeys.PLAYER_TWO);
            break;
        }
    }

    return post;
}

export function isMatchOver(game) {
    return [turnStatus.VICTORY, turnStatus.DEFEAT, turnStatus.DRAW].includes(
        game?.status,
    );
}

export function isTurnTimerOn(game) {
    return !!game?.turnTimer?.enabled && !game?.progressMode;
}

// === Chronomancer ===
export function isChronomancerOn(game) {
    return !!game?.chronomancer?.enabled && isTurnTimerOn(game);
}

// Damage must be able to empty the time bank
export function isTimeImmemorialAvailable(game) {
    return (
        game.turnTimer.bank > 0 &&
        game.chronomancer.mode !== chronoModeKeys.TURN
    );
}

export function hasTimeImmemorial(game) {
    return game.chronomancer.timeImmemorial && isTimeImmemorialAvailable(game);
}

// Seconds gained or lost by a player through damage
export function getTimeShift(game, entityKey) {
    return game?.timeShift?.[entityKey] ?? { bank: 0, turn: 0 };
}

// Chronomancer change to a turn that would last full ms
export function getTurnShift(game, player, full) {
    const minTime = game.turnTimer.minTime ?? 0;
    const shifted = full + getTimeShift(game, player).turn * 1000;
    return Math.max(Math.min(full, minTime * 1000), shifted) - full;
}

// Time per turn in ms after deathmatch, null without a limit
export function getTurnLimit(game) {
    const { perTurn, minTime = 0 } = game.turnTimer ?? {};
    if (!(perTurn > 0)) {
        return null;
    }

    const cut = getPenaltyValue(game, deathmatchKeys.TURN_TIME);
    return Math.max(
        Math.min(perTurn, Math.max(1, minTime)) * 1000,
        perTurn * 1000 * (1 - cut / 100),
    );
}

// Players with clocks, AIs only have them in Chronomancer
export function hasClocks(game, entityKey) {
    return (
        isChronomancerOn(game) ||
        game.entities[entityKey].controller === aiKeys.HUMAN
    );
}

// AI turns aren't counted down, so only damage can empty them
export function isOutOfTurnTime(game, entityKey) {
    if (
        !isChronomancerOn(game) ||
        game.entities[entityKey].controller === aiKeys.HUMAN
    ) {
        return false;
    }

    const limit = getTurnLimit(game);
    return limit !== null && limit + getTurnShift(game, entityKey, limit) <= 0;
}

function shiftTime(prev, entityKey, amount) {
    const { mode } = prev.chronomancer;
    const { bank, turn } = getTimeShift(prev, entityKey);

    return {
        ...prev,
        timeShift: {
            ...prev.timeShift,
            [entityKey]: {
                bank:
                    mode === chronoModeKeys.TURN
                        ? bank
                        : roundNumber(bank + amount, 1),
                turn:
                    mode === chronoModeKeys.BANK
                        ? turn
                        : roundNumber(turn + amount, 1),
            },
        },
    };
}

// Time lost on top of damage
function dealTimeDmg(prev, dmg, takerKey, dmgType, dealerKey) {
    if (!isChronomancerOn(prev)) {
        return prev;
    }

    const { multipliers, timeSteal } = prev.chronomancer;
    const amount = roundNumber(dmg * (multipliers[dmgType] ?? 0), 1);
    const thiefKey = timeSteal ? (dealerKey ?? null) : null;

    // Time stolen from self goes back to self
    if (amount <= 0 || thiefKey === takerKey) {
        return prev;
    }

    let post = shiftTime(prev, takerKey, -amount);
    if (thiefKey) {
        post = shiftTime(post, thiefKey, amount);
    }

    return addToHistory(post, {
        event: eventKeys.TIME_DMG,
        player: takerKey,
        thief: thiefKey,
        amount,
    });
}

// Only the time changed by the last move stays for the next turn
export function endTurnTime(prev, post, entityKey) {
    if (!post.timeShift?.[entityKey]) {
        return post;
    }

    const shift = getTimeShift(post, entityKey);
    return {
        ...post,
        timeShift: {
            ...post.timeShift,
            [entityKey]: {
                ...shift,
                turn: roundNumber(
                    shift.turn - getTimeShift(prev, entityKey).turn,
                    1,
                ),
            },
        },
    };
}

// === Deathmatch ===
export function isDeathmatchOn(game) {
    return !!game?.deathmatch?.enabled && !game?.progressMode;
}

// Highest value of a penalty field
export function getDeathmatchLimit(key, field) {
    return DEATHMATCH_CAPPED.includes(key) &&
        ["amount", "step", "max"].includes(field)
        ? 100
        : Infinity;
}

export function isPenaltyEnabled(game, key) {
    return (
        !!game?.deathmatch?.[key]?.enabled &&
        (!DEATHMATCH_TIMED.includes(key) || isTurnTimerOn(game))
    );
}

export function isPenaltyActive(game, key) {
    return (
        isDeathmatchOn(game) &&
        isPenaltyEnabled(game, key) &&
        game.roundCount >= Math.max(1, game.deathmatch[key].start)
    );
}

// Penalty value on the current round
export function getPenaltyValue(game, key) {
    if (!isPenaltyActive(game, key)) {
        return 0;
    }

    const {
        start,
        amount = 0,
        step = 0,
        gap = 0,
        max = 0,
    } = game.deathmatch[key];
    const steps =
        gap > 0 ? Math.floor((game.roundCount - Math.max(1, start)) / gap) : 0;

    return Math.min(
        amount + step * steps,
        max > 0 ? max : Infinity,
        DEATHMATCH_CAPPED.includes(key) ? 100 : Infinity,
    );
}

// Current value and next increase of a penalty
export function getPenaltyOutlook(game, key) {
    const { start, gap } = game.deathmatch[key];
    const firstRound = Math.max(1, start);
    const isActive = isPenaltyActive(game, key);
    const current = getPenaltyValue(game, key);

    let roundsLeft = null;
    if (!isActive) {
        roundsLeft = firstRound - game.roundCount;
    } else if (gap > 0) {
        roundsLeft = gap - ((game.roundCount - firstRound) % gap);
    }

    const increase =
        roundsLeft === null
            ? 0
            : getPenaltyValue(
                  { ...game, roundCount: game.roundCount + roundsLeft },
                  key,
              ) - current;

    // Already at its final value
    if (isActive && increase <= 0) {
        roundsLeft = null;
    }

    return { isActive, current, roundsLeft, increase };
}

function applyFragilityPenalty(prev, mult) {
    const key = deathmatchKeys.FRAGILITY;
    const value = getPenaltyValue(prev, key) / 100;

    return prev.deathmatch?.[key]?.multiplier
        ? mult * (1 + value)
        : mult + value;
}

function applyReductionPenalty(prev, mult) {
    const key = deathmatchKeys.DAMAGE_REDUCTION;
    const value = getPenaltyValue(prev, key) / 100;

    return prev.deathmatch?.[key]?.multiplier
        ? 1 - (1 - mult) * (1 - value)
        : Math.min(1, mult + value);
}

// Round start history and damage
export function processDeathmatch(prev) {
    const keys = [entityKeys.PLAYER_ONE, entityKeys.PLAYER_TWO];
    const percent = getPenaltyValue(prev, deathmatchKeys.MAX_HEALTH);
    const trueDmg = getPenaltyValue(prev, deathmatchKeys.TRUE_DMG);

    const hasDmg = percent > 0 || trueDmg > 0;

    // Penalties started or changed this round
    const last = { ...prev, roundCount: prev.roundCount - 1 };
    const changes = Object.values(deathmatchKeys)
        .filter((key) =>
            key === deathmatchKeys.BANK_INCREMENT
                ? isPenaltyActive(prev, key) && !isPenaltyActive(last, key)
                : getPenaltyValue(prev, key) !== getPenaltyValue(last, key),
        )
        .map((key) => ({ key, value: getPenaltyValue(prev, key) }));

    if (!hasDmg && changes.length === 0) {
        return prev;
    }

    let post = addToHistory(prev, { event: eventKeys.DEATHMATCH, changes });

    if (!hasDmg) {
        return post;
    }

    // Max Health
    if (percent > 0) {
        for (let key of keys) {
            const entity = extractEntity(post, key);
            const max = entity.states[effectKeys.ASCENDANCE_OF_SPIRIT]
                ? entity[effectKeys.MAX_ENLIGHTENMENT]
                : entity[effectKeys.MAX_HEALTH];

            post = newDealDmg(
                post,
                Math.floor((max * percent) / 100),
                key,
                dmgTypes.LUNIC,
            );
        }
    }

    // True Damage
    if (trueDmg > 0) {
        post = newDealDmg(post, trueDmg, keys, dmgTypes.TRUE);
    }

    return processDeathCheck(post);
}

export function createInitialGameState() {
    return {
        // turn logic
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
        matchStart: null,

        // other
        whoStarts: whoStartsKeys.PLAYER_ONE,
        startingPlayer: entityKeys.PLAYER_ONE,
        progressMode: false,
        turnTimer: { ...INITIAL_TURN_TIMER },
        deathmatch: { ...INITIAL_DEATHMATCH },
        chronomancer: { ...INITIAL_CHRONOMANCER },
        timeShift: null,
        simGame: null,
        paused: false,
        undoPile: [],
        redoPile: [],
        aiQueue: [],
        newcomer: true,
        ivn: "2.5.0",
        simSpecs: null,

        speed: speedKeys.ONE,

        progressStatus: {
            [aiKeys.HUMAN]: progKeys.ALWAYS_OPEN,
            [aiKeys.WARLOCK]: progKeys.OPEN_UNDEFEATED,
            [aiKeys.BLOODKNIGHT]: progKeys.LOCKED,
            [aiKeys.AUGUR]: progKeys.LOCKED,
            [aiKeys.CYBORG]: progKeys.LOCKED,
            [aiKeys.MAESTRO]: progKeys.LOCKED,
            [aiKeys.LUNATIC]: progKeys.LOCKED,
            [aiKeys.VOYAGER]: progKeys.LOCKED,
            [aiKeys.SHADOW_SORCERER]: progKeys.LOCKED,
            [aiKeys.PALADIN]: progKeys.LOCKED,
            [aiKeys.SERAPH]: progKeys.LOCKED,
        },
        entities: {
            [entityKeys.PLAYER_ONE]: {
                ...distributePoints(
                    createBaseEntity(),
                    sdmKeys.CUSTOM,
                    presetAi[aiKeys.HUMAN].best,
                    true,
                ),
                controller: aiKeys.HUMAN,
                statDistributionMode: sdmKeys.CUSTOM,
            },
            [entityKeys.PLAYER_TWO]: {
                ...distributePoints(
                    createBaseEntity(),
                    sdmKeys.CUSTOM,
                    presetAi[aiKeys.WARLOCK].best,
                    true,
                ),
                controller: aiKeys.WARLOCK,
                statDistributionMode: sdmKeys.CUSTOM,
            },
        },
        btt: {
            [effectKeys.EYE_OF_HEAVENS]: eyeKeys.DORMANT,
            [effectKeys.PROVIDENCE]: 100,
        },
    };
}

// Which colors the action buttons use
export function getButtonColors(persistentUI) {
    const on = persistentUI.coloredButtons;
    return {
        lethal: on && persistentUI.lethalColors,
        abandoned: on && persistentUI.graceColors,
        tainted: on && persistentUI.graceColors,
        isColored: (action) =>
            on && !persistentUI.plainActions.includes(action),
    };
}

// Colors of an action that follow its user's resources
export function getActionStyle(action, entity) {
    const actionClass = actionClassMap[action];

    if (actionClass === "action-sonority") {
        const sonority = entity[effectKeys.SONORITY] ?? 0;
        const limit =
            sonority > 0
                ? constants.SONORITY_HIGHER_LIMIT
                : -constants.SONORITY_LOWER_LIMIT;
        return {
            "--sonority-target":
                sonority > 0
                    ? "var(--harmony-color)"
                    : "var(--dissonance-color)",
            "--sonority-pct": `${Math.min(100, (Math.abs(sonority) * 100) / limit)}%`,
        };
    }

    if (actionClass === "action-overheat") {
        return {
            "--overheat-color": sampleGradient(
                OVERHEAT_GRADIENT,
                (entity[effectKeys.OVERHEAT] ?? 0) / constants.MAX_OVERHEAT,
            ),
        };
    }

    // Curse shows the runes to detonate
    if (actionClass === "action-runes") {
        const runes = entity[effectKeys.RUNIC_ARRAY] || [];
        return Object.fromEntries(
            [0, 1, 2].map((i) => [
                `--rune-${i + 1}`,
                `var(--color-rune-${runes[i] || runeKeys.EMPTY})`,
            ]),
        );
    }

    return undefined;
}

// Highest priority warning whose color is on
export function getShownWarning(warnings, colors) {
    return warnings?.find((warning) => colors[warning]) ?? null;
}
