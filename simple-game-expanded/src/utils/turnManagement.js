import { actionMap, constants, FREE_ACTIONS, playerMap } from "./constants.js";
import {
    addToHistory,
    advanceChoir,
    canUseAction,
    canUseCombatInteractions,
    consumeResources,
    deleteCondition,
    expungeBlas,
    extractEntity,
    gainHp,
    tarnish,
    getEntityColoredStars,
    getCurrActivePlayer,
    getOtherEntity,
    getProvForVirtues,
    getVirtue,
    isChoirActive,
    isEdictActive,
    isElementActive,
    isEntityDead,
    isPhaseLogged,
    defile,
    newDealDmg,
    processActionTypeUsed,
    processDeathCheck,
    raiseDivineSpark,
    raiseDynamo,
    raiseLunacy,
    consecrate,
    replaceEntity,
    restoreResources,
} from "./entities.js";
import {
    turnStatus,
    entityKeys,
    effectKeys,
    dmgTypes,
    starfallPhases,
    moonKeys,
    elementalKeys,
    roundPhases,
    playerTurnPhases,
    eventKeys,
    edictKeys,
    choirKeys,
    eyeKeys,
    whoStartsKeys,
    aiKeys,
    progKeys,
    speedKeys,
} from "./enums.js";
import { simulators } from "./simulators.js";
import { processROYGBIVStar } from "./starfall.js";

// eslint-disable-next-line no-unused-vars
export function processUpkeep(prev, targetKey, nonTargetKey) {
    let post = {
        ...prev,
    };

    let draftTarget = {
        ...post.entities[targetKey],
    };

    // Hallowed Echoes
    if (draftTarget[effectKeys.HALLOWED_ECHOES] !== 0) {
        draftTarget = {
            ...draftTarget,
            [effectKeys.HALLOWED_ECHOES]: 0,
        };
    }

    // Irradiation
    if (draftTarget[effectKeys.IRRADIATION] > 0) {
        draftTarget = {
            ...draftTarget,
            [effectKeys.IRRADIATION]: 0,
        };
    }

    // Funerary Urn
    if (draftTarget.resources[effectKeys.FUNERARY_URN] > 0) {
        draftTarget = {
            ...draftTarget,
            resources: {
                ...draftTarget.resources,
                [effectKeys.FUNERARY_URN]: 0,
            },
        };
    }

    // Harmony
    if (draftTarget.resources[effectKeys.HARMONY] > 0) {
        draftTarget = restoreResources(
            draftTarget,
            draftTarget.resources[effectKeys.HARMONY],
        );
        draftTarget = {
            ...draftTarget,
            resources: {
                ...draftTarget.resources,
                [effectKeys.HARMONY]: 0,
            },
        };
    }

    // Charge Barrier
    if (draftTarget.resources[effectKeys.CHARGE_BARRIER] > 0) {
        const dynamoGain =
            draftTarget.resources[effectKeys.CHARGE_BARRIER] *
            constants.CHARGE_BARRIER_RATE;

        draftTarget = {
            ...draftTarget,
            resources: {
                ...draftTarget.resources,
                [effectKeys.CHARGE_BARRIER]: 0,
            },
        };

        draftTarget = raiseDynamo(draftTarget, dynamoGain);
    }

    // Stardust
    if (draftTarget.resources[effectKeys.STARDUST] > 0) {
        const newStardust =
            draftTarget.resources[effectKeys.STARDUST] %
            constants.STARDUST_RATE_CONVERSION;
        const newWhites =
            draftTarget.stars[effectKeys.WHITE_STAR] +
            Math.floor(
                draftTarget.resources[effectKeys.STARDUST] /
                    constants.STARDUST_RATE_CONVERSION,
            );

        draftTarget = {
            ...draftTarget,
            resources: {
                ...draftTarget.resources,
                [effectKeys.STARDUST]: newStardust,
            },
            stars: {
                ...draftTarget.stars,
                [effectKeys.WHITE_STAR]: newWhites,
            },
        };
    }

    // Mycelium
    if (draftTarget.resources[effectKeys.MYCELIUM] > 0) {
        draftTarget = restoreResources(
            draftTarget,
            draftTarget.resources[effectKeys.MYCELIUM],
        );

        draftTarget = {
            ...draftTarget,
            resources: {
                ...draftTarget.resources,
                [effectKeys.MYCELIUM]: 0,
            },
        };
    }

    // Faulty Firmament
    if (draftTarget.resources[effectKeys.FAULTY_FIRMAMENT] > 0) {
        const totalIrrad =
            draftTarget[effectKeys.IRRADIATION] +
            Math.floor(
                draftTarget.resources[effectKeys.FAULTY_FIRMAMENT] *
                    constants.IRRADIATION_GAIN_RATE,
            );
        const excessIrrad = Math.max(0, totalIrrad - constants.MAX_IRRADIATION);

        draftTarget = {
            ...draftTarget,
            [effectKeys.IRRADIATION]: totalIrrad - excessIrrad,
            resources: {
                ...draftTarget.resources,
                [effectKeys.FAULTY_FIRMAMENT]: 0,
            },
        };

        if (excessIrrad >= constants.IRRAD_DMG_EXCESS) {
            post = {
                ...post,
                entities: {
                    ...post.entities,
                    [targetKey]: draftTarget,
                },
            };

            post = newDealDmg(
                post,
                Math.floor(excessIrrad / constants.IRRAD_DMG_EXCESS),
                targetKey,
                dmgTypes.TRUE,
                null,
            );

            draftTarget = { ...post.entities[targetKey] };
        }
    }

    // Fractured Dome
    if (draftTarget.resources[effectKeys.FRACTURED_DOME] > 0) {
        const dmgTaken = draftTarget.resources[effectKeys.FRACTURED_DOME];

        draftTarget = {
            ...draftTarget,
            resources: {
                ...draftTarget.resources,
                [effectKeys.FRACTURED_DOME]: 0,
            },
        };

        post = {
            ...post,
            entities: {
                ...post.entities,
                [targetKey]: draftTarget,
            },
        };

        post = newDealDmg(post, dmgTaken, targetKey, dmgTypes.TRUE, null);

        draftTarget = { ...post.entities[targetKey] };
    }

    // Thin Ice
    if ((draftTarget.resources[effectKeys.THIN_ICE] ?? 0) > 0) {
        const dmgTaken = draftTarget.resources[effectKeys.THIN_ICE];

        draftTarget = {
            ...draftTarget,
            resources: {
                ...draftTarget.resources,
                [effectKeys.THIN_ICE]: 0,
            },
        };

        post = {
            ...post,
            entities: {
                ...post.entities,
                [targetKey]: draftTarget,
            },
        };

        post = newDealDmg(post, dmgTaken, targetKey, dmgTypes.TRUE, null);

        draftTarget = { ...post.entities[targetKey] };
    }

    // Conjecture
    if (draftTarget.resources[effectKeys.CONJECTURE] > 0) {
        draftTarget = {
            ...draftTarget,
            resources: {
                ...draftTarget.resources,
                [effectKeys.PRECOGNITION]:
                    draftTarget.resources[effectKeys.PRECOGNITION] +
                    draftTarget.resources[effectKeys.CONJECTURE],
                [effectKeys.CONJECTURE]: 0,
            },
        };
    }

    // Shadowflame
    if (
        draftTarget.resources.shadowflame > 0 &&
        !draftTarget.states.darkEmbrace
    ) {
        post = replaceEntity(post, draftTarget, targetKey);
        const result = consumeResources(
            post,
            targetKey,
            draftTarget.resources.shadowflame,
            effectKeys.SHADOWFLAME,
        );
        const resourcesConsumed = result.resourcesConsumed;

        post = result.post;
        draftTarget = extractEntity(post, targetKey);

        const newShadowflame =
            draftTarget.resources.shadowflame +
            resourcesConsumed.totalConsumption;

        draftTarget = {
            ...draftTarget,
            resources: {
                ...draftTarget.resources,
                shadowflame: newShadowflame,
            },
        };
    }

    // Lingering Embers
    if (draftTarget.resources.lingeringEmber > 0) {
        const halvedLE = Math.ceil(
            draftTarget.resources.lingeringEmber * constants.EMBER_DECAY,
        );

        const newLE = draftTarget.resources.lingeringEmber - halvedLE;
        const newSF = draftTarget.resources.shadowflame + halvedLE;

        draftTarget = {
            ...draftTarget,
            resources: {
                ...draftTarget.resources,
                lingeringEmber: newLE,
                shadowflame: newSF,
            },
        };
    }

    // Deployment
    if (draftTarget.states.deployment) {
        draftTarget = {
            ...draftTarget,
            states: {
                ...draftTarget.states,
                deployment: false,
                weaponsDeployed: true,
            },
        };
    }

    // Refracted Divinity
    if (draftTarget.resources[effectKeys.REFRACTED_DIVINITY] > 0) {
        draftTarget = raiseLunacy(
            draftTarget,
            draftTarget.resources[effectKeys.REFRACTED_DIVINITY] *
                constants.REFRACT_LUNACY_RATE,
        );

        draftTarget = {
            ...draftTarget,
            resources: {
                ...draftTarget.resources,
                [effectKeys.REFRACTED_DIVINITY]: 0,
            },
        };
    }

    // Selenian: converts all Blood Sacrifice back into Health, raising Lunacy
    if (
        draftTarget.states[effectKeys.SELENIAN] &&
        draftTarget[effectKeys.BLOOD_SACRIFICE] > 0
    ) {
        const bsConverted = draftTarget[effectKeys.BLOOD_SACRIFICE];

        // Unclogs the Health bar first, so the Health can be restored
        draftTarget = {
            ...draftTarget,
            [effectKeys.BLOOD_SACRIFICE]: 0,
        };

        draftTarget = gainHp(draftTarget, bsConverted);

        draftTarget = raiseLunacy(
            draftTarget,
            bsConverted * constants.SELENIAN_BS_LUNACY_MULT,
        );
    }

    // Halo
    if (draftTarget.resources[effectKeys.HALO] > 0) {
        const sparkGain =
            draftTarget.resources[effectKeys.HALO] * constants.HALO_DIVINE_RATE;

        draftTarget = {
            ...draftTarget,
            resources: {
                ...draftTarget.resources,
                [effectKeys.HALO]: 0,
            },
        };

        draftTarget = raiseDivineSpark(draftTarget, sparkGain);
    }

    // Sanctuary
    if (draftTarget.resources[effectKeys.SANCTUARY] > 0) {
        const provGain =
            draftTarget.resources[effectKeys.SANCTUARY] *
            constants.BASE_PROV_GAIN;

        draftTarget = {
            ...draftTarget,
            resources: {
                ...draftTarget.resources,
                [effectKeys.SANCTUARY]: 0,
            },
        };

        post = replaceEntity(post, draftTarget, targetKey);
        post = consecrate(post, provGain);
        draftTarget = extractEntity(post, targetKey);
    }

    // Insight
    if (draftTarget.resources[effectKeys.INSIGHT] > 0) {
        const insightLost = draftTarget.resources[effectKeys.INSIGHT];
        const provGained = insightLost * constants.BASE_PROV_GAIN;

        draftTarget = {
            ...draftTarget,
            resources: {
                ...draftTarget.resources,
                [effectKeys.INSIGHT]: 0,
            },
        };

        draftTarget = tarnish(
            draftTarget,
            insightLost * constants.BASE_SIN_GAIN,
        );
        post = replaceEntity(post, draftTarget, targetKey);

        post = consecrate(post, provGained);
        draftTarget = extractEntity(post, targetKey);
    }

    // Motes of Creation
    if (
        draftTarget.resources[effectKeys.MOTES_OF_CREATION] >=
        constants.MOTE_CONVERSION
    ) {
        const starGain = Math.floor(
            draftTarget.resources[effectKeys.MOTES_OF_CREATION] /
                constants.MOTE_CONVERSION,
        );
        const remainingMote =
            draftTarget.resources[effectKeys.MOTES_OF_CREATION] %
            constants.MOTE_CONVERSION;

        draftTarget = {
            ...draftTarget,
            [effectKeys.STARS_OF_GENESIS]:
                draftTarget[effectKeys.STARS_OF_GENESIS] + starGain,
            resources: {
                ...draftTarget.resources,
                [effectKeys.MOTES_OF_CREATION]: remainingMote,
            },
        };
    }

    // Heavenly Choir
    if (draftTarget.states[effectKeys.ASCENDANCE_OF_SPIRIT]) {
        post = replaceEntity(post, draftTarget, targetKey);
        post = advanceChoir(post, targetKey);
        draftTarget = extractEntity(post, targetKey);
    }

    // Burden of Stigma
    if (draftTarget[effectKeys.BURDEN_OF_STIGMA] > 0) {
        draftTarget = {
            ...draftTarget,
            [effectKeys.BURDEN_OF_STIGMA]:
                draftTarget[effectKeys.BURDEN_OF_STIGMA] - 1,
        };
    }

    // Laser used
    draftTarget = {
        ...draftTarget,
        lasersUsedThisTurn: 0,
        virtuesUsedThisTurn: 0,
    };

    // States cleared at turn start
    draftTarget = {
        ...draftTarget,
        states: {
            ...draftTarget.states,
            [effectKeys.GUARDING_STATE]: false,
            [effectKeys.RADIANT]: false,
            [effectKeys.DARK_EMBRACE]: false,
            [effectKeys.DIMMING_DARKNESS]: false,
            [effectKeys.PRISMATIC]: false,
            [effectKeys.EVENT_HORIZON]: false,
            [effectKeys.IMMACULATE]: false,
            [effectKeys.CEREMONIAL]: false,
            [effectKeys.MOON_DEW]: false,
            [effectKeys.GIBBOUS]: false,
        },
    };

    const newQueue = post.playerQueue.slice(1);

    return processDeathCheck({
        ...post,
        playerQueue: newQueue,
        entities: {
            ...post.entities,
            [targetKey]: {
                ...draftTarget,
            },
        },
        aiQueue: [],
    });
}

export function commitTurn(prev, currActorKey, nextActorKey) {
    let post = {
        ...prev,
    };

    let draftCurrActor = {
        ...post.entities[currActorKey],
    };
    let draftNextActor = {
        ...post.entities[nextActorKey],
    };

    // Permafrost
    if (draftCurrActor[effectKeys.PERMAFROST] > 0) {
        draftCurrActor = {
            ...draftCurrActor,
            [effectKeys.PERMAFROST]: 0,
        };
    }

    // Sacred Flames
    if (draftCurrActor.resources[effectKeys.SACRED_FLAMES] > 0) {
        draftCurrActor = tarnish(
            draftCurrActor,
            draftCurrActor.resources[effectKeys.SACRED_FLAMES] *
                constants.BASE_SIN_GAIN,
        );

        draftCurrActor = restoreResources(
            draftCurrActor,
            draftCurrActor.resources[effectKeys.SACRED_FLAMES],
        );
    }

    // Inspiration
    if (draftCurrActor.resources[effectKeys.INSPIRATION] > 0) {
        const insp = draftCurrActor.resources[effectKeys.INSPIRATION];

        draftCurrActor = {
            ...draftCurrActor,
            resources: {
                ...draftCurrActor.resources,
                [effectKeys.INSPIRATION]: 0,
            },
        };

        post = replaceEntity(post, draftCurrActor, currActorKey);
        post = consecrate(post, insp * constants.BASE_PROV_GAIN);
        draftCurrActor = extractEntity(post, currActorKey);
    }

    // Martyr
    if (draftCurrActor.resources[effectKeys.MARTYR] > 0) {
        const sinGained =
            draftCurrActor.resources[effectKeys.MARTYR] *
            constants.BASE_SIN_GAIN;
        const provGained =
            draftCurrActor.resources[effectKeys.MARTYR] *
            constants.BASE_PROV_GAIN;

        draftCurrActor = {
            ...draftCurrActor,
            resources: {
                ...draftCurrActor.resources,
                [effectKeys.MARTYR]: 0,
            },
        };

        draftCurrActor = tarnish(draftCurrActor, sinGained);
        post = replaceEntity(post, draftCurrActor, currActorKey);

        post = consecrate(post, provGained);
        draftCurrActor = extractEntity(post, currActorKey);
    }

    // Sacrilege
    if (draftCurrActor.resources[effectKeys.SACRILEGE] > 0) {
        const sinGained =
            draftCurrActor.resources[effectKeys.SACRILEGE] *
            constants.HIGH_SIN_GAIN;

        draftCurrActor = {
            ...draftCurrActor,
            resources: {
                ...draftCurrActor.resources,
                [effectKeys.SACRILEGE]: 0,
            },
        };

        draftCurrActor = tarnish(draftCurrActor, sinGained);
        post = replaceEntity(post, draftCurrActor, currActorKey);
    }

    // Penitence
    if (draftCurrActor.resources[effectKeys.PENITENCE] > 0) {
        const sinGained =
            draftCurrActor.resources[effectKeys.PENITENCE] *
            constants.BASE_SIN_GAIN;

        draftCurrActor = {
            ...draftCurrActor,
            resources: {
                ...draftCurrActor.resources,
                [effectKeys.PENITENCE]: 0,
            },
        };

        draftCurrActor = tarnish(draftCurrActor, sinGained);
        post = replaceEntity(post, draftCurrActor, currActorKey);
    }

    // Motes of Ruin
    if (
        draftCurrActor.resources[effectKeys.MOTES_OF_RUIN] >=
        constants.MOTE_CONVERSION
    ) {
        const starGain = Math.floor(
            draftCurrActor.resources[effectKeys.MOTES_OF_RUIN] /
                constants.MOTE_CONVERSION,
        );
        const remainingMote =
            draftCurrActor.resources[effectKeys.MOTES_OF_RUIN] %
            constants.MOTE_CONVERSION;

        draftCurrActor = {
            ...draftCurrActor,
            [effectKeys.STARS_OF_APOCALYPSE]:
                draftCurrActor[effectKeys.STARS_OF_APOCALYPSE] + starGain,
            resources: {
                ...draftCurrActor.resources,
                [effectKeys.MOTES_OF_RUIN]: remainingMote,
            },
        };
    }

    // Bad Omen
    if (draftCurrActor[effectKeys.BAD_OMEN] > 0) {
        const pdGained = Math.floor(
            draftCurrActor[effectKeys.BAD_OMEN] / constants.PROPHECY_GAIN_RATE,
        );

        draftCurrActor = {
            ...draftCurrActor,
            [effectKeys.BAD_OMEN]: 0,
            resources: {
                ...draftCurrActor.resources,
                [effectKeys.PROPHECY_OF_DOOM]:
                    draftCurrActor.resources[effectKeys.PROPHECY_OF_DOOM] +
                    pdGained,
            },
        };
    }

    // Shattered
    if (isElementActive(draftCurrActor, elementalKeys.SHATTERED)) {
        post = replaceEntity(post, draftCurrActor, currActorKey);

        post = newDealDmg(
            post,
            draftCurrActor[effectKeys.MOONLIGHT],
            currActorKey,
            dmgTypes.LUNIC,
            null,
        );

        draftCurrActor = extractEntity(post, currActorKey);
    }

    // Mana Overflow
    if (
        draftCurrActor.resources[effectKeys.MANA_OVERFLOW] > 0 &&
        !draftCurrActor.states.dimmingDarkness
    ) {
        const overflow = draftCurrActor.resources.manaOverflow;

        draftCurrActor = {
            ...draftCurrActor,
            resources: {
                ...draftCurrActor.resources,
                manaOverflow: 0,
            },
        };

        post = {
            ...post,
            entities: {
                ...post.entities,
                [currActorKey]: draftCurrActor,
                [nextActorKey]: draftNextActor,
            },
        };

        post = newDealDmg(post, overflow, currActorKey, dmgTypes.TRUE, null);

        draftCurrActor = { ...post.entities[currActorKey] };
        draftNextActor = { ...post.entities[nextActorKey] };
    }

    // Dissonance
    if (draftCurrActor.resources[effectKeys.DISSONANCE] > 0) {
        const dissonance = draftCurrActor.resources[effectKeys.DISSONANCE];

        draftCurrActor = {
            ...draftCurrActor,
            resources: {
                ...draftCurrActor.resources,
                [effectKeys.DISSONANCE]: 0,
            },
        };

        post = {
            ...post,
            entities: {
                ...post.entities,
                [currActorKey]: draftCurrActor,
                [nextActorKey]: draftNextActor,
            },
        };

        post = newDealDmg(post, dissonance, currActorKey, dmgTypes.TRUE, null);

        draftCurrActor = { ...post.entities[currActorKey] };
        draftNextActor = { ...post.entities[nextActorKey] };
    }

    // Radiance
    if (draftCurrActor.resources[effectKeys.RADIANCE] > 0) {
        const radiance = draftCurrActor.resources[effectKeys.RADIANCE];

        draftCurrActor = {
            ...draftCurrActor,
            resources: {
                ...draftCurrActor.resources,
                [effectKeys.RADIANCE]: 0,
            },
        };

        post = {
            ...post,
            entities: {
                ...post.entities,
                [currActorKey]: draftCurrActor,
                [nextActorKey]: draftNextActor,
            },
        };

        post = newDealDmg(post, radiance, currActorKey, dmgTypes.TRUE, null);

        draftCurrActor = { ...post.entities[currActorKey] };
        draftNextActor = { ...post.entities[nextActorKey] };
    }

    // Moonshine
    if (draftCurrActor.resources[effectKeys.MOONSHINE] > 0) {
        const moonshine = draftCurrActor.resources[effectKeys.MOONSHINE];

        draftCurrActor = {
            ...draftCurrActor,
            resources: {
                ...draftCurrActor.resources,
                [effectKeys.MOONSHINE]: 0,
            },
        };

        post = {
            ...post,
            entities: {
                ...post.entities,
                [currActorKey]: draftCurrActor,
                [nextActorKey]: draftNextActor,
            },
        };

        post = newDealDmg(post, moonshine, currActorKey, dmgTypes.TRUE, null);

        draftCurrActor = { ...post.entities[currActorKey] };
        draftNextActor = { ...post.entities[nextActorKey] };
    }

    // Gravitation
    if (draftCurrActor[effectKeys.GRAVITATION] > 0) {
        draftCurrActor = {
            ...draftCurrActor,
            [effectKeys.GRAVITATION]: 0,
        };
    }

    // Accretion
    if (draftCurrActor[effectKeys.ACCRETION] > 0) {
        draftCurrActor = {
            ...draftCurrActor,
            [effectKeys.ACCRETION]: 0,
        };
    }

    // Stargate
    if (draftCurrActor[effectKeys.STARGATE] > 0) {
        draftCurrActor = {
            ...draftCurrActor,
            [effectKeys.STARGATE]: 0,
        };
    }

    // Constellation
    if (draftCurrActor[effectKeys.CONSTELLATION] > 0) {
        draftCurrActor = {
            ...draftCurrActor,
            [effectKeys.CONSTELLATION]: 0,
        };
    }

    // Azure Constellation
    if (draftCurrActor[effectKeys.AZURE_CONSTELLATION] > 0) {
        draftCurrActor = {
            ...draftCurrActor,
            [effectKeys.AZURE_CONSTELLATION]: 0,
        };
    }

    // Crimson Constellation
    if (draftCurrActor[effectKeys.CRIMSON_CONSTELLATION] > 0) {
        draftCurrActor = {
            ...draftCurrActor,
            [effectKeys.CRIMSON_CONSTELLATION]: 0,
        };
    }

    // Laser used
    draftCurrActor = {
        ...draftCurrActor,
        lasersUsedThisTurn: 0,
        virtuesUsedThisTurn: 0,
    };

    const newQueue = post.playerQueue.slice(1);

    return processDeathCheck({
        ...post,
        playerQueue: newQueue,
        status: turnStatus.ROUND_TRANSITION,
        entities: {
            ...post.entities,
            [currActorKey]: {
                ...draftCurrActor,
            },
            [nextActorKey]: {
                ...draftNextActor,
            },
        },
    });
}

export function buildRoundQueue(prev) {
    const currIndex = prev.roundIndex;
    const newQueue = prev.roundQueue
        ? [...prev.roundQueue.slice(0, currIndex + 1)]
        : [];

    const p1 = prev.entities[entityKeys.PLAYER_ONE];
    const p2 = prev.entities[entityKeys.PLAYER_TWO];

    // Round Start
    if (!newQueue.includes(roundPhases.ROUND_START)) {
        newQueue.push(roundPhases.ROUND_START);
    }

    // Reckoning
    if (
        prev?.btt?.[effectKeys.EYE_OF_HEAVENS] !== eyeKeys.DORMANT &&
        !newQueue.includes(roundPhases.RECKONING) &&
        !newQueue.includes(roundPhases.PLAYER_ONE_TURN) &&
        !newQueue.includes(roundPhases.PLAYER_TWO_TURN)
    ) {
        newQueue.push(roundPhases.RECKONING);
    }

    // Anointment
    const hasAnointed =
        p1.states[effectKeys.ANOINTED_PROXY] ||
        p2.states[effectKeys.ANOINTED_PROXY];
    const hasAbandoned =
        p1.states[effectKeys.ABANDONED_BY_GRACE] ||
        p2.states[effectKeys.ABANDONED_BY_GRACE];
    if (
        hasAbandoned &&
        !hasAnointed &&
        !newQueue.includes(roundPhases.ANOINTMENT)
    ) {
        newQueue.push(roundPhases.ANOINTMENT);
    }

    // Trial
    if (
        p1.states[effectKeys.ANOINTED_PROXY] &&
        !newQueue.includes(roundPhases.P1_PROSECUTION)
    ) {
        newQueue.push(roundPhases.P1_PROSECUTION);
    }

    if (
        p2.states[effectKeys.ANOINTED_PROXY] &&
        !newQueue.includes(roundPhases.P2_PROSECUTION)
    ) {
        newQueue.push(roundPhases.P2_PROSECUTION);
    }

    // Player Logic Helper
    const playerLogic = (entityKey, turnKey, starfallKey, singularityKey) => {
        // Player Turn
        if (!newQueue.includes(turnKey)) {
            newQueue.push(turnKey);
        }

        // Starfall
        const player = prev.entities[entityKey];
        const hasStars = getEntityColoredStars(player) > 0;

        if (
            !newQueue.includes(starfallKey) &&
            player.states[effectKeys.STARGAZER] &&
            hasStars
        ) {
            newQueue.push(starfallKey);
        }

        // Singularity
        if (
            !newQueue.includes(singularityKey) &&
            player.states[effectKeys.EVENT_HORIZON]
        ) {
            newQueue.push(singularityKey);
        }
    };

    // Player Logic Order
    if (prev.startingPlayer === entityKeys.PLAYER_ONE) {
        playerLogic(
            entityKeys.PLAYER_ONE,
            roundPhases.PLAYER_ONE_TURN,
            roundPhases.P1_STARS_TURN,
            roundPhases.P1_SINGULARITY,
        );

        playerLogic(
            entityKeys.PLAYER_TWO,
            roundPhases.PLAYER_TWO_TURN,
            roundPhases.P2_STARS_TURN,
            roundPhases.P2_SINGULARITY,
        );
    } else {
        playerLogic(
            entityKeys.PLAYER_TWO,
            roundPhases.PLAYER_TWO_TURN,
            roundPhases.P2_STARS_TURN,
            roundPhases.P2_SINGULARITY,
        );

        playerLogic(
            entityKeys.PLAYER_ONE,
            roundPhases.PLAYER_ONE_TURN,
            roundPhases.P1_STARS_TURN,
            roundPhases.P1_SINGULARITY,
        );
    }

    // Moon Phase
    if (
        (p1.states[effectKeys.SELENIAN] || p2.states[effectKeys.SELENIAN]) &&
        !newQueue.includes(roundPhases.MOON_TURN)
    ) {
        newQueue.push(roundPhases.MOON_TURN);
    }

    // Round End
    if (!newQueue.includes(roundPhases.ROUND_END)) {
        newQueue.push(roundPhases.ROUND_END);
    }

    return processDeathCheck({
        ...prev,
        roundQueue: newQueue,
    });
}

export function processStarfallTurn(prev, masterKey, nonMasterKey) {
    const master = { ...prev.entities[masterKey] };

    const currentPhase = prev.starQueue[0];
    const newQueue = prev.starQueue.slice(1);

    // Exit Condition: Is Starfall End
    if (currentPhase === starfallPhases.STARFALL_END) {
        return processDeathCheck({
            ...prev,
            starQueue: null, // clears the queue
            status: turnStatus.ROUND_TRANSITION, // advances to the next round phase
        });
    }

    let newGameState = {
        ...prev,
        starQueue: newQueue,
        status: turnStatus.STARFALL_TRANSITION,
    };

    switch (currentPhase) {
        case starfallPhases.RED_STAR: {
            if (master.stars[effectKeys.RED_STAR] > 0) {
                newGameState = processROYGBIVStar(
                    newGameState,
                    masterKey,
                    nonMasterKey,
                    effectKeys.RED_STAR,
                );
            }
            break;
        }

        case starfallPhases.ORANGE_STAR: {
            if (master.stars[effectKeys.ORANGE_STAR] > 0) {
                newGameState = processROYGBIVStar(
                    newGameState,
                    masterKey,
                    nonMasterKey,
                    effectKeys.ORANGE_STAR,
                );
            }
            break;
        }

        case starfallPhases.YELLOW_STAR: {
            if (master.stars[effectKeys.YELLOW_STAR] > 0) {
                newGameState = processROYGBIVStar(
                    newGameState,
                    masterKey,
                    nonMasterKey,
                    effectKeys.YELLOW_STAR,
                );
            }
            break;
        }

        case starfallPhases.GREEN_STAR: {
            if (master.stars[effectKeys.GREEN_STAR] > 0) {
                newGameState = processROYGBIVStar(
                    newGameState,
                    masterKey,
                    nonMasterKey,
                    effectKeys.GREEN_STAR,
                );
            }
            break;
        }

        case starfallPhases.BLUE_STAR: {
            if (master.stars[effectKeys.BLUE_STAR] > 0) {
                newGameState = processROYGBIVStar(
                    newGameState,
                    masterKey,
                    nonMasterKey,
                    effectKeys.BLUE_STAR,
                );
            }
            break;
        }

        case starfallPhases.INDIGO_STAR: {
            if (master.stars[effectKeys.INDIGO_STAR] > 0) {
                newGameState = processROYGBIVStar(
                    newGameState,
                    masterKey,
                    nonMasterKey,
                    effectKeys.INDIGO_STAR,
                );
            }
            break;
        }

        case starfallPhases.VIOLET_STAR: {
            if (master.stars[effectKeys.VIOLET_STAR] > 0) {
                newGameState = processROYGBIVStar(
                    newGameState,
                    masterKey,
                    nonMasterKey,
                    effectKeys.VIOLET_STAR,
                );
            }
            break;
        }

        default: {
            break;
        }
    }

    // Process Death Checks
    newGameState = processDeathCheck(newGameState);

    // Death Override
    if (newGameState.status !== turnStatus.STARFALL_TRANSITION) {
        newGameState = {
            ...newGameState,
            starQueue: prev.starQueue,
        };
    }

    return newGameState;
}

export function processMoonPhase(prev) {
    const players = [entityKeys.PLAYER_ONE, entityKeys.PLAYER_TWO];

    let newGameState = { ...prev };

    for (let p of players) {
        let draftEntity = {
            ...newGameState.entities[p],
        };

        // Only affects Selenian entities
        if (!draftEntity.states[effectKeys.SELENIAN]) {
            continue;
        }

        const moon = draftEntity[effectKeys.MIRRORED_MOON];
        let newMoon = moon;

        if (
            moon === moonKeys.HIDDEN ||
            moon === moonKeys.WANING ||
            moon === moonKeys.CORONAL
        ) {
            newMoon = moonKeys.WAXING;
        } else if (moon === moonKeys.BLOODSTAINED || moon === moonKeys.WAXING) {
            newMoon = moonKeys.WANING;
        }

        let newMoonlight = draftEntity[effectKeys.MOONLIGHT];

        // Moonlight gain
        if (moon === moonKeys.BLOODSTAINED || moon === moonKeys.CORONAL) {
            newMoonlight += constants.BLOOD_CORONA_ML_GAIN;
        }
        if (moon === moonKeys.HIDDEN) {
            newMoonlight += constants.HIDDEN_MOON_ML_GAIN;
        }
        if (isElementActive(draftEntity, elementalKeys.ALBEDO)) {
            newMoonlight += constants.ALBEDO_ML_GAIN;
        }

        // Moonlit Tears: every 5 converts into 1 Moonlight, remainder stays
        const tears = draftEntity.resources[effectKeys.MOONLIT_TEARS] ?? 0;
        const tearsConverted = Math.floor(tears / constants.MOONLIT_TEARS_RATE);
        newMoonlight += tearsConverted;

        draftEntity = {
            ...draftEntity,
            [effectKeys.MOONLIGHT]: newMoonlight,
            [effectKeys.MIRRORED_MOON]: newMoon,
            resources: {
                ...draftEntity.resources,
                [effectKeys.MOONLIT_TEARS]:
                    tears - tearsConverted * constants.MOONLIT_TEARS_RATE,
            },
        };

        newGameState = {
            ...newGameState,
            entities: {
                ...newGameState.entities,
                [p]: draftEntity,
            },
        };
    }

    return processDeathCheck({
        ...newGameState,
        status: turnStatus.ROUND_TRANSITION,
    });
}

// Warns if using an action would taint or abandon the agent, by simulating it
// Same pipeline as the hover/Shift preview: blasphemy, action, then commit and starfall
export function simulatePreview(prev, agentKey, nonAgentKey, specs) {
    let sim = null;

    if (specs?.blasphemy) {
        sim = processDeathCheck(
            buildRoundQueue(
                expungeBlas(prev, agentKey, nonAgentKey, specs.blasphemy),
            ),
        );
    }

    if (specs?.action) {
        sim = processDeathCheck(
            buildRoundQueue(
                processActionUse(
                    sim ? sim : prev,
                    agentKey,
                    nonAgentKey,
                    specs.action,
                ),
            ),
        );

        const currPhase = prev.roundQueue && prev.roundQueue[prev.roundIndex];
        const isExtraTurn = playerMap[agentKey].extra.includes(currPhase);

        sim = isExtraTurn
            ? processExtraTurn(sim, agentKey, specs.action)
            : processPlan(sim, agentKey, specs.action);
    }

    // Plays on with empty action phases until the target cell is processed
    if (specs?.target) {
        const base = sim ? sim : prev;
        const target =
            specs.target === DEFAULT_TARGET
                ? getDefaultTarget(base, agentKey)
                : specs.target;
        sim = simulateUntil(base, stopAfterCell(target));
    }

    return sim;
}

// Simulated warning (lethal, abandoned or tainted) and whether the turn continues
export function getActionInfo(prev, agentKey, nonAgentKey, action, specs = {}) {
    if (!canUseAction(prev, agentKey, action)) {
        return { warning: null, free: false };
    }

    const afterAction = simulatePreview(prev, agentKey, nonAgentKey, {
        action,
    });
    // Free actions keep the plan phase (normal turns) or the turn going (extra turns)
    const currPhase = prev.roundQueue && prev.roundQueue[prev.roundIndex];
    const free =
        afterAction.status === turnStatus.ONGOING &&
        (playerMap[agentKey].extra.includes(currPhase) ||
            afterAction.playerQueue?.[0] === playerTurnPhases.PLAN);

    // With Shift, warnings also cover everything up to the Shift target
    const sim = specs.target
        ? simulatePreview(afterAction, agentKey, nonAgentKey, {
              target: specs.target,
          })
        : afterAction;

    const before = extractEntity(prev, agentKey);
    const after = extractEntity(sim, agentKey);

    let warning = null;
    if (!isEntityDead(before) && isEntityDead(after)) {
        warning = "lethal";
    } else if (after.states[effectKeys.ABANDONED_BY_GRACE]) {
        warning = "abandoned";
    } else if (
        after[effectKeys.TAINTED_SOUL] > before[effectKeys.TAINTED_SOUL]
    ) {
        warning = "tainted";
    }

    return { warning, free };
}

export function processActionUse(
    prev,
    agentKey,
    nonAgentKey,
    action,
    log = false,
) {
    // Cancel action if it cannot be used
    if (!canUseAction(prev, agentKey, action)) {
        if (log) {
            console.error(
                `${agentKey} (${extractEntity(prev, agentKey)?.controller} failed to use ${actionMap?.[action]?.name} (str: ${extractEntity(prev, agentKey).attributes.str.value}, def: ${extractEntity(prev, agentKey).attributes.def.value}); enemy: ${extractEntity(prev, nonAgentKey)?.controller} (str: ${extractEntity(prev, nonAgentKey).attributes.str.value}, def: ${extractEntity(prev, nonAgentKey).attributes.def.value}))`,
            );
        }

        return addToHistory(prev, {
            event: eventKeys.FAILED_ACTION,
            player: agentKey,
            action: action,
        });
    }

    let processedGame = addToHistory(prev, {
        event: eventKeys.USE_ACTION,
        player: agentKey,
        action: action,
    });

    // Run the action
    const agent = processedGame.entities[agentKey];
    const nonAgent = processedGame.entities[nonAgentKey];

    const context = {
        agent,
        agentKey,
        nonAgent,
        nonAgentKey,
        prev: processedGame,
    };

    const sim = simulators?.[action];
    const simulationResult = sim ? sim(context) : processedGame;

    // Process effects on Action Type
    processedGame = processActionTypeUsed(
        simulationResult,
        agentKey,
        nonAgentKey,
        action,
    );

    return processDeathCheck(processedGame);
}

export function processExtraTurn(prev, agentKey, action) {
    let post = processDeathCheck(prev);
    const currPhase = post?.roundQueue && post.roundQueue[post.roundIndex];

    if (
        post.status !== turnStatus.ONGOING ||
        !playerMap?.[agentKey].extra.includes(currPhase)
    ) {
        return buildRoundQueue(post);
    }

    let isFreeAction = FREE_ACTIONS.includes(action);

    const isAbandoned =
        getVirtue(extractEntity(prev, entityKeys.PLAYER_ONE)) <= 0 ||
        getVirtue(extractEntity(prev, entityKeys.PLAYER_TWO)) <= 0;

    const tempAgent = extractEntity(post, agentKey);
    if (
        action &&
        !isFreeAction &&
        isEdictActive(tempAgent, edictKeys.VIRTUES) &&
        !isAbandoned
    ) {
        const provNecessary = getProvForVirtues(tempAgent);

        if (post.btt[effectKeys.PROVIDENCE] >= provNecessary) {
            post = defile(post, provNecessary);
            isFreeAction = true;

            let draftAgent = extractEntity(post, agentKey);
            draftAgent = {
                ...draftAgent,
                virtuesUsedThisTurn: draftAgent.virtuesUsedThisTurn + 1,
            };
            post = replaceEntity(post, draftAgent, agentKey);
        }
    }

    // Free actions do not end singularity
    const newStatus =
        isFreeAction && !isAbandoned
            ? turnStatus.ONGOING
            : turnStatus.ROUND_TRANSITION;

    return buildRoundQueue({
        ...post,
        status: newStatus,
    });
}

export function processPlan(prev, agentKey, action) {
    let post = processDeathCheck(prev);

    if (
        post.status !== turnStatus.ONGOING ||
        !post?.playerQueue ||
        post.playerQueue.length === 0
    ) {
        return buildRoundQueue(post);
    }

    let isFreeAction = FREE_ACTIONS.includes(action);

    const isAbandoned =
        getVirtue(extractEntity(prev, entityKeys.PLAYER_ONE)) <= 0 ||
        getVirtue(extractEntity(prev, entityKeys.PLAYER_TWO)) <= 0;

    const tempAgent = extractEntity(post, agentKey);
    if (
        action &&
        !isFreeAction &&
        isEdictActive(tempAgent, edictKeys.VIRTUES) &&
        !isAbandoned
    ) {
        const provNecessary = getProvForVirtues(tempAgent);

        if (post.btt[effectKeys.PROVIDENCE] >= provNecessary) {
            post = defile(post, provNecessary);
            isFreeAction = true;

            let draftAgent = extractEntity(post, agentKey);
            draftAgent = {
                ...draftAgent,
                virtuesUsedThisTurn: draftAgent.virtuesUsedThisTurn + 1,
            };
            post = replaceEntity(post, draftAgent, agentKey);
        }
    }

    // Free actions do not advance turn subphase
    const newQueue =
        isFreeAction && !isAbandoned
            ? post.playerQueue
            : post.playerQueue.slice(1);

    // Guarantes Commit executes without a round transition
    const newStatus =
        newQueue[0] === playerTurnPhases.COMMIT
            ? turnStatus.ONGOING
            : post.status;

    return buildRoundQueue({
        ...post,
        status: newStatus,
        playerQueue: newQueue,
    });
}

export function processReckoning(prev) {
    let post = {
        ...prev,
    };

    let eye = post.btt[effectKeys.EYE_OF_HEAVENS];
    // Disables the Eye
    if (
        !isChoirActive(
            extractEntity(post, entityKeys.PLAYER_ONE),
            choirKeys.NINTH,
        ) &&
        !isChoirActive(
            extractEntity(post, entityKeys.PLAYER_TWO),
            choirKeys.NINTH,
        )
    ) {
        eye = eyeKeys.DORMANT;
    }

    // Switch Eye
    if (eye === eyeKeys.OPEN) {
        eye = eyeKeys.CLOSED;
    } else if (eye === eyeKeys.CLOSED) {
        eye = eyeKeys.OPEN;
    }

    return processDeathCheck({
        ...post,
        status: turnStatus.ROUND_TRANSITION,
        btt: {
            ...post.btt,
            [effectKeys.EYE_OF_HEAVENS]: eye,
        },
    });
}

export function processAnointment(prev) {
    let post = {
        ...prev,
    };

    let p1 = extractEntity(post, entityKeys.PLAYER_ONE);
    let p2 = extractEntity(post, entityKeys.PLAYER_TWO);

    if (p1.states[effectKeys.ABANDONED_BY_GRACE]) {
        if (p2.states[effectKeys.ABANDONED_BY_GRACE]) {
            p1 = deleteCondition(p1);
            p2 = deleteCondition(p2);
        } else {
            p2 = {
                ...p2,
                states: {
                    ...p2.states,
                    [effectKeys.ANOINTED_PROXY]: true,
                },
            };
        }
    } else if (p2.states[effectKeys.ABANDONED_BY_GRACE]) {
        p1 = {
            ...p1,
            states: {
                ...p1.states,
                [effectKeys.ANOINTED_PROXY]: true,
            },
        };
    } else {
        console.error("Invalid Anointment");

        return processDeathCheck({
            ...post,
            status: turnStatus.ROUND_TRANSITION,
        });
    }

    post = replaceEntity(post, p1, entityKeys.PLAYER_ONE);
    post = replaceEntity(post, p2, entityKeys.PLAYER_TWO);

    return processDeathCheck({
        ...post,
        status: turnStatus.ROUND_TRANSITION,
        btt: {
            ...post.btt,
            [effectKeys.EYE_OF_HEAVENS]: eyeKeys.OPEN,
        },
    });
}

export function startGame(prev) {
    let post = {
        ...prev,
    };

    const startingPlayer =
        post.whoStarts === whoStartsKeys.PLAYER_ONE ||
        (Math.random() < 0.5 && post.whoStarts === whoStartsKeys.RANDOM)
            ? entityKeys.PLAYER_ONE
            : entityKeys.PLAYER_TWO;

    if (
        post?.progressMode &&
        extractEntity(post, entityKeys.PLAYER_TWO)?.controller ===
            aiKeys.BLOODKNIGHT &&
        post?.progressStatus?.[aiKeys.BLOODKNIGHT] === progKeys.OPEN_UNDEFEATED
    ) {
        const enemy = extractEntity(post, entityKeys.PLAYER_TWO);
        post = replaceEntity(
            post,
            {
                ...enemy,
                states: {
                    ...enemy.states,
                    [effectKeys.TUTORIAL]: true,
                },
            },
            entityKeys.PLAYER_TWO,
        );
    }

    return addToHistory(
        {
            ...post,
            paused: false,
            status: turnStatus.ONGOING,
            startingPlayer: startingPlayer,
            undoPile: [],
            redoPile: [],
            aiQueue: [],
            simSpecs: null,
            speed: post?.speed
                ? post?.speed === speedKeys.INF
                    ? speedKeys.FOUR
                    : post?.speed
                : speedKeys.ONE,
        },
        { event: eventKeys.BATTLE_START },
    );
}

// Resources and effects that make the commit take longer to show
const SLOW_COMMIT_RESOURCES = [
    effectKeys.SACRED_FLAMES,
    effectKeys.INSPIRATION,
    effectKeys.MARTYR,
    effectKeys.SACRILEGE,
    effectKeys.PENITENCE,
    effectKeys.MOTES_OF_RUIN,
    effectKeys.MANA_OVERFLOW,
    effectKeys.DISSONANCE,
    effectKeys.RADIANCE,
    effectKeys.MOONSHINE,
];

function isSlowCommit(entity) {
    if (!entity) {
        return false;
    }

    return (
        SLOW_COMMIT_RESOURCES.some((key) => entity.resources[key] > 0) ||
        entity[effectKeys.BAD_OMEN] > 0 ||
        isElementActive(entity, elementalKeys.SHATTERED)
    );
}

// Phase owner of each round phase
const PHASE_OWNERS = {
    [roundPhases.P1_STARS_TURN]: entityKeys.PLAYER_ONE,
    [roundPhases.PLAYER_ONE_TURN]: entityKeys.PLAYER_ONE,
    [roundPhases.P1_SINGULARITY]: entityKeys.PLAYER_ONE,
    [roundPhases.P1_PROSECUTION]: entityKeys.PLAYER_ONE,
    [roundPhases.P2_STARS_TURN]: entityKeys.PLAYER_TWO,
    [roundPhases.PLAYER_TWO_TURN]: entityKeys.PLAYER_TWO,
    [roundPhases.P2_SINGULARITY]: entityKeys.PLAYER_TWO,
    [roundPhases.P2_PROSECUTION]: entityKeys.PLAYER_TWO,
};

const PHASE_HISTORY_KEYS = {
    [roundPhases.ROUND_START]: eventKeys.ROUND_START,
    [roundPhases.MOON_TURN]: eventKeys.MOON_PHASE,
    [roundPhases.ANOINTMENT]: eventKeys.ANOINTMENT,
    [roundPhases.RECKONING]: eventKeys.RECKONING,
    [roundPhases.P1_SINGULARITY]: eventKeys.SINGULARITY,
    [roundPhases.P2_SINGULARITY]: eventKeys.SINGULARITY,
    [roundPhases.P1_PROSECUTION]: eventKeys.PROSECUTION,
    [roundPhases.P2_PROSECUTION]: eventKeys.PROSECUTION,
};

// Advances everything that happens without player input; null while waiting for input.
// delay is in base ms, before the game speed is applied.
// skipInput ends every action phase with no action (previews)
export function stepTurn(prev, { skipInput = false } = {}) {
    if (prev.status === turnStatus.ROUND_TRANSITION) {
        return {
            state: {
                ...prev,
                status: turnStatus.ONGOING,
                roundIndex: prev.roundIndex + 1,
            },
            delay: 900,
        };
    }

    if (prev.status === turnStatus.STARFALL_TRANSITION) {
        return {
            state: { ...prev, status: turnStatus.ONGOING },
            delay: 700,
        };
    }

    if (prev.status !== turnStatus.ONGOING) {
        return null;
    }

    const gameState = buildRoundQueue({
        ...prev,
        roundIndex: prev.roundIndex ? prev.roundIndex : 0,
    });

    const currPhase = gameState.roundQueue[gameState.roundIndex];
    const targetKey = PHASE_OWNERS[currPhase] ?? null;
    const nonTargetKey = targetKey ? getOtherEntity(targetKey) : null;
    let historyKey = PHASE_HISTORY_KEYS[currPhase] ?? null;
    let nextState = null;
    let delay = 0;

    switch (currPhase) {
        case roundPhases.ROUND_START: {
            nextState = {
                ...gameState,
                roundCount: gameState.roundCount + 1,
                roundIndex: gameState.roundIndex + 1,
            };
            delay = gameState.roundCount > 0 ? 600 : 0;
            break;
        }

        case roundPhases.MOON_TURN: {
            nextState = processMoonPhase(gameState);
            delay = 800;
            break;
        }

        case roundPhases.ANOINTMENT: {
            nextState = processAnointment(gameState);
            delay = 800;
            break;
        }

        case roundPhases.RECKONING: {
            nextState = processReckoning(gameState);
            delay = 800;
            break;
        }

        case roundPhases.ROUND_END: {
            nextState = { ...gameState, roundIndex: 0 };
            delay = 600;
            break;
        }

        case roundPhases.P1_STARS_TURN:
        case roundPhases.P2_STARS_TURN: {
            if (!gameState.starQueue) {
                nextState = {
                    ...gameState,
                    starQueue: Object.values(starfallPhases),
                };
                historyKey = eventKeys.STARFALL_START;
            } else {
                nextState = processStarfallTurn(
                    gameState,
                    targetKey,
                    nonTargetKey,
                );
            }
            break;
        }

        case roundPhases.PLAYER_ONE_TURN:
        case roundPhases.PLAYER_TWO_TURN: {
            const currPlayerPhase = gameState.playerQueue?.[0];

            if (!currPlayerPhase) {
                nextState = {
                    ...gameState,
                    playerQueue: Object.values(playerTurnPhases),
                };
                historyKey = eventKeys.PLAYER_TURN_START;
            } else if (currPlayerPhase === playerTurnPhases.UPKEEP) {
                nextState = processUpkeep(gameState, targetKey, nonTargetKey);
            } else if (currPlayerPhase === playerTurnPhases.COMMIT) {
                delay = isSlowCommit(gameState.entities[targetKey]) ? 800 : 0;
                nextState = commitTurn(gameState, targetKey, nonTargetKey);
            }
            break;
        }

        default:
            break;
    }

    // Blocked player, or no input in a preview: the action phase ends with no action
    const actvPlayer = getCurrActivePlayer(gameState);
    if (
        !nextState &&
        actvPlayer &&
        (skipInput ||
            !canUseCombatInteractions(gameState, actvPlayer, true, false))
    ) {
        const currPlayerPhase = gameState.playerQueue?.[0];
        if (
            [roundPhases.PLAYER_ONE_TURN, roundPhases.PLAYER_TWO_TURN].includes(
                currPhase,
            ) &&
            currPlayerPhase === playerTurnPhases.PLAN
        ) {
            nextState = processPlan(gameState, actvPlayer, null);
        }

        if (playerMap[actvPlayer].extra.includes(currPhase)) {
            nextState = processExtraTurn(gameState, actvPlayer, null);
        }
    }

    // Extra phases are played out by the player/AI, so log them once when they start
    const isExtraPhase =
        targetKey && playerMap[targetKey].extra.includes(currPhase);
    const isExtraLogged =
        isExtraPhase && isPhaseLogged(gameState, historyKey, targetKey);

    if (!nextState && isExtraPhase && !isExtraLogged) {
        nextState = gameState;
    }

    if (!nextState) {
        return null;
    }

    nextState = addToHistory(
        buildRoundQueue(nextState),
        isExtraLogged
            ? null
            : {
                  event: historyKey,
                  player: targetKey,
                  roundCount: nextState?.roundCount,
              },
    );

    return { state: { ...nextState, simGame: null }, delay };
}

const MAX_SIM_STEPS = 500;

// Steps with no input until stopFn(state) is true, the match ends or nothing advances
export function simulateUntil(prev, stopFn) {
    let sim = prev;

    for (let i = 0; i < MAX_SIM_STEPS; i++) {
        if (stopFn(sim)) {
            return sim;
        }

        const step = stepTurn(sim, { skipInput: true });
        if (!step) {
            return sim;
        }

        sim = step.state;
    }

    return sim;
}

// === Timeline cells ===
// A cell is { round, phase, sub }: sub is the turn or starfall subphase, null for phases without one

export const DEFAULT_TARGET = "default";

const TURN_PHASES = [roundPhases.PLAYER_ONE_TURN, roundPhases.PLAYER_TWO_TURN];
const STARFALL_PHASES = [roundPhases.P1_STARS_TURN, roundPhases.P2_STARS_TURN];
// From the enum: constants.js is still initializing when this module loads (import cycle)
const STARFALL_COLORS = Object.values(starfallPhases).filter(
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

export function isSameCell(a, b) {
    return (
        !!a &&
        !!b &&
        a.round === b.round &&
        a.phase === b.phase &&
        a.sub === b.sub
    );
}

// Stops once the target cell has been processed, its phase was passed, or its round ended
function stopAfterCell(target) {
    let reached = false;

    return (sim) => {
        const cell = getCell(sim);

        if (isSameCell(cell, target)) {
            reached = true;
            return false;
        }
        if (reached || cell.round > target.round) {
            return true;
        }

        const targetIndex = sim.roundQueue?.indexOf(target.phase) ?? -1;
        return (
            cell.round === target.round &&
            targetIndex !== -1 &&
            targetIndex < sim.roundIndex
        );
    };
}

// The agent's last starfall subphase, else their commit; an extra turn targets itself
export function getDefaultTarget(prev, agentKey) {
    // Star changes don't rebuild the stored queue right away
    const state = buildRoundQueue(prev);
    const cell = getCell(state);

    if (playerMap[agentKey].extra.includes(cell.phase)) {
        return { ...cell, sub: null };
    }

    const starfallKey =
        agentKey === entityKeys.PLAYER_ONE
            ? roundPhases.P1_STARS_TURN
            : roundPhases.P2_STARS_TURN;

    if (state.roundQueue?.indexOf(starfallKey) >= state.roundIndex) {
        return {
            round: cell.round,
            phase: starfallKey,
            sub: STARFALL_COLORS[STARFALL_COLORS.length - 1],
        };
    }

    return {
        round: cell.round,
        phase: playerMap[agentKey].turn[0],
        sub: playerTurnPhases.COMMIT,
    };
}

// Round queues of the current and next round, playing on with empty action phases
export function projectTimeline(prev) {
    const startRound = getCell(prev).round;
    const queues = { [startRound]: prev.roundQueue ?? [] };

    simulateUntil(prev, (sim) => {
        const round = getCell(sim).round;
        if (round > startRound + 1) {
            return true;
        }

        queues[round] = sim.roundQueue ?? [];
        return false;
    });

    return [
        { round: startRound, phases: queues[startRound] },
        { round: startRound + 1, phases: queues[startRound + 1] ?? [] },
    ];
}

// Index of a cell in an ordered cell list; between subphases (x.5) before a turn or starfall starts or after it ends
export function getCellPosition(cells, cell, status) {
    const indexes = cells
        .map((c, i) => (c.round === cell.round && c.phase === cell.phase ? i : -1))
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
    return isAfter
        ? indexes[indexes.length - 1] + 0.5
        : indexes[0] - 0.5;
}
