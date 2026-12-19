import {
    simpleAI,
    bloodknightAI,
    paladinAI,
    warlockAI,
    shadowSorcererAI,
    cyborgAI,
    maestroAI,
    lunaticAI,
    augurAI,
    voyagerAI,
    seraphAI,
} from "./aiControllers.js";
import {
    AUGUR_DESCRIPTIONS,
    BLOODKNIGHT_DESCRIPTIONS,
    CYBORG_DESCRIPTIONS,
    GENERAL_DESCRIPTIONS,
    LUNATIC_DESCRIPTIONS,
    MAESTRO_DESCRIPTIONS,
    PALADIN_DESCRIPTIONS,
    SHADOW_SORCERER_DESCRIPTIONS,
    VOYAGER_DESCRIPTIONS,
    WARLOCK_DESCRIPTIONS,
    SERAPH_DESCRIPTIONS,
} from "./descriptions.js";
import { createBaseEntity, distributePoints } from "./entities.js";

import {
    aiKeys,
    actionKeys,
    effectKeys,
    starfallPhases,
    turnStatus,
    whoStartsKeys,
    progKeys,
    sdmKeys,
    entityKeys,
    entryTypes,
    roundPhases,
    elementalKeys,
    moonKeys,
    speedKeys,
    eyeKeys,
    edictKeys,
    choirKeys,
} from "./enums.js";

export const ATTRIBUTE_NAMES = [effectKeys.STR, effectKeys.DEF];

export const constants = Object.freeze({
    // Shadow Sorcerer
    EMBRACE_RESTORE: 1,
    RITUAL_SHADOW_ASH: 0.5,
    MAX_SHADOWS_PACT: 15,
    PACT_DEF_GAIN: 1,
    PACT_STR_GAIN: 1,
    MAYHEM_CINDERS: 1,
    PROMISE_MULT: 1,
    EMBER_DECAY: 0.5,

    // Lunatic
    SHROUD_MULT: 2,
    REFRACT_LUNACY_RATE: 1.25,
    ALBEDO_ML_GAIN: 1,
    MIRROR_ML_GAIN: 3,
    BLOOD_CORONA_ML_GAIN: 1,
    LUNAR_GROWTH_MULT: 2,
    HIDDEN_MOON_ML_GAIN: 5,
    SILVER_BLOOD_LUNACY_MULT: 2.5,
    MOONLIT_TEARS_RATE: 5,
    LUNACY_TEARS_RATE: 2.5,
    SELENIAN_BS_LUNACY_MULT: 2.5,
    LUNAR_TIDE_MULT: 2,
    MAX_LUNACY: 100,
    MOONSHINE_LUNACY_GAIN: 2.5,
    LUNACY_CHALK: 5,
    SHED_LOSS: 0.5,
    LUNAR_STRIKE_MULT: 1 / 4,

    // Paladin
    HALO_DIVINE_RATE: 1,
    HALO_GEN_MULT: 2,
    MAX_DIVINE_SPARK: 100,
    DIVINE_SPARK_STR_CONVERSION: 5,
    SPARK_RESTORE_RATE: 2,

    // Cyborg
    MAX_OVERHEAT: 100,
    MAX_DYNAMO: 100,
    STARTING_ENERGY: 1,

    OVERHEAT_ENERGY_LOSS: 10,
    OVERHEAT_STR_LOSS: 5,
    CHARGE_BARRIER_RATE: 5,

    DYNAMO_GAIN_LASER: 10,
    LASER_OVERHEAT_GAIN: 10,
    LASER_OVERHEAT_EXTRA: 10,
    MELTDOWN_OVERHEAT_RATE: 10,

    // Bloodknight
    BS_DR: 1,
    DEFENSE_BS: 1,
    SAC_HP_CONSUMPTION: 0.5,

    // Seraph
    MEDIUM_SIN_GAIN: 1.25,
    SIN_DISGRACE: 0.5,
    SIN_MALE: 0.5,
    RADIANCE_FLAME: 2.5,
    VIRTUE_BENE: 0.5,
    VIRTUE_GRACE: 0.5,
    ARCHANGELS_GRACE: 1,
    TARNISH_SIN_CONVERSION: 0.5,
    MAX_ENLIT_TAINT: 2.5,
    TAINT_ORDINANCE: 1,
    ENLIT_REFILL_TAINT: 0.75,
    MAX_SIN: 100,
    MAX_PROVIDENCE: 100,
    DISCERN_RATE: 1 / 10,
    BASE_SIN_GAIN: 0.25,
    BASE_PROV_GAIN: 2.5,
    POWERS_RATE: 1 / 10,
    BASE_VIRTUES_COST: 10,
    VIRTUES_EXTRA_COST: 10,
    STAR_GAIN_RATE: 1 / 2.5,
    APOC_DISGRACE: 2.5,
    GENE_BENE: 2.5,
    SERAPHIM_MULT: 0.5,
    HALLOW_CHASTEN: -10,
    HALLOW_SUPPLICATE: 10,
    MIN_HALLOW: -50,
    MAX_HALLOW: 50,
    HIGH_SIN_GAIN: 2.5,
    TRANSCEND_COST: 12.5,
    MAX_FLAME_OF_DIVINITY: 100,
    ASCEND_TARNISH_RATE: 1 / 2,
    YEST_SIN_RATE: 1 / 10,
    ANGEL_DEFILE: 1 / 10,
    STIGMA_RANK: 3,
    MOTE_CONVERSION: 4,
    PIOUS_MULT: 0.5,
    SPIRITUAL_TAINT: 0.5,

    IRRAD_DMG_EXCESS: 10,
    MAX_IRRADIATION: 100,
    IRRADIATION_GAIN_RATE: 10,
    BASE_HEALTH: 20,
    BASE_MANA: 10,

    ACC_STARBLIGHT_CONVERSION: 5,

    // Sonority
    BABEL_RATE: 1 / 10,
    SILENCE_RATE: 1 / 10,
    SONORITY_ON_DEFENSE: 15,
    SONORITY_ON_OFFENSE: -15,
    STARTING_SONORITY: 0,
    SONORITY_LOWER_LIMIT: -75,
    SONORITY_HIGHER_LIMIT: 75,

    // === Augur ===
    // Verdandi
    VERDANDI_HEALTH_REGEN: 0.15,
    VERDANDI_STR_LOSS: 0.3,

    // Skuld
    SKULD_MANA_REGEN: 0.4,
    SKULD_WEAK: 0.3,
    BAD_OMEN_EXCESS_CONVERT_RATE: 5,
    VERDANDI_OMEN_GAIN: 30,
    MAX_BAD_OMEN: 100,
    PROPHECY_GAIN_RATE: 5,
    PROPHECY_FRAGILITY: 2.5,
    PROPHECY_WEAKNESS: 2.5,

    // URD
    URD_DEF_REC: 50,
    MAX_RECOLLECTION: 100,
    URD_MEMORY_RATE: 0.6,
    RECOLLECTION_EXCESS_RATE: 10,
    URD_DEF_LOSS: 0.3,

    CURSE_EMPTY_RUNE_DMG: 0.3,

    GRAVITATION_GAIN: 2.5,
    MAX_GRAVITATION: 100,
    MAX_ACCRETION: 100,

    INITIAL_POINTS_AVAILABLE: 10,
    SP_ATTACK_COST: 0.6,

    STANDARD_DR_INCREASE: 0.5,
    GUARD_MANA_REGEN: 0.3,

    CHART_STAR_GAIN: 3,
    STARDUST_RATE_CONVERSION: 3,
});

export const MITIGATION_RESOURCES = [
    effectKeys.SANCTUARY,
    effectKeys.FAULTY_FIRMAMENT,
    effectKeys.FRACTURED_DOME,
    effectKeys.HALO,
    effectKeys.REFRACTED_DIVINITY,
    effectKeys.CONJECTURE,
    effectKeys.CHARGE_BARRIER,
    effectKeys.FUNERARY_URN,
    effectKeys.LINGERING_EMBER,
    effectKeys.HARMONY,
    effectKeys.MYCELIUM,
];

export const FREE_RESOURCES = [
    effectKeys.SHADOWFLAME,
    effectKeys.CINDERS,
    effectKeys.DISSONANCE,
    effectKeys.PRECOGNITION,
    effectKeys.PROPHECY_OF_DOOM,
    effectKeys.STARDUST,
    effectKeys.MOONLIT_TEARS,
    effectKeys.MOONSHINE,
    effectKeys.THIN_ICE,
    effectKeys.RADIANCE,
    effectKeys.SACRILEGE,
    effectKeys.MARTYR,
    effectKeys.PENITENCE,
    effectKeys.INSPIRATION,
    effectKeys.MOTES_OF_RUIN,
    effectKeys.MOTES_OF_CREATION,
    effectKeys.SACRED_FLAMES,
];

export const presetAi = {
    [aiKeys.HUMAN]: {
        name: "Human (No AI)",
        best: {
            str: 5,
            def: 5,
        },
        caller: simpleAI,
        desc: [...Object.keys(GENERAL_DESCRIPTIONS)],
    },
    [aiKeys.WARLOCK]: {
        name: "Warlock",
        best: {
            str: 10,
            def: 0,
        },
        caller: warlockAI,
        desc: [...Object.keys(WARLOCK_DESCRIPTIONS)],
    },
    [aiKeys.BLOODKNIGHT]: {
        name: "Bloodknight",
        best: {
            str: 10,
            def: 0,
        },
        caller: bloodknightAI,
        desc: [...Object.keys(BLOODKNIGHT_DESCRIPTIONS)],
    },
    [aiKeys.PALADIN]: {
        name: "Paladin",
        best: {
            str: 0,
            def: 10,
        },
        caller: paladinAI,
        desc: [...Object.keys(PALADIN_DESCRIPTIONS)],
    },
    [aiKeys.SHADOW_SORCERER]: {
        name: "Shadow Sorcerer",
        best: {
            str: 0,
            def: 10,
        },
        caller: shadowSorcererAI,
        desc: [...Object.keys(SHADOW_SORCERER_DESCRIPTIONS)],
    },
    [aiKeys.CYBORG]: {
        name: "Cyborg",
        best: {
            str: 10,
            def: 0,
        },
        caller: cyborgAI,
        desc: [...Object.keys(CYBORG_DESCRIPTIONS)],
    },
    [aiKeys.MAESTRO]: {
        name: "Maestro",
        best: {
            str: 5,
            def: 5,
        },
        caller: maestroAI,
        desc: [...Object.keys(MAESTRO_DESCRIPTIONS)],
    },
    [aiKeys.AUGUR]: {
        name: "Augur",
        best: {
            str: 10,
            def: 0,
        },
        caller: augurAI,
        desc: [...Object.keys(AUGUR_DESCRIPTIONS)],
    },
    [aiKeys.VOYAGER]: {
        name: "Voyager",
        best: {
            str: 0,
            def: 10,
        },
        caller: voyagerAI,
        desc: [...Object.keys(VOYAGER_DESCRIPTIONS)],
    },
    [aiKeys.LUNATIC]: {
        name: "Lunatic",
        best: {
            str: 0,
            def: 10,
        },
        caller: lunaticAI,
        desc: [...Object.keys(LUNATIC_DESCRIPTIONS)],
    },
    [aiKeys.SERAPH]: {
        name: "Seraph",
        best: {
            str: 10,
            def: 0,
        },
        caller: seraphAI,
        desc: [...Object.keys(SERAPH_DESCRIPTIONS)],
    },
};

const offensiveActions = [
    actionKeys.ATTACK,
    actionKeys.SPECIAL_ATTACK,
    actionKeys.SACRIFICE,

    actionKeys.BLACK_MAYHEM,

    actionKeys.LASER,
    actionKeys.MELTDOWN,

    actionKeys.LUNAR_STRIKE,
    actionKeys.LUNAR_SMITE,
    actionKeys.LUNAR_SHED,
    actionKeys.CHALK,

    actionKeys.CHASTEN,
];

const defensiveActions = [
    actionKeys.GUARD,
    actionKeys.HEAL,
    actionKeys.AEGIS,

    actionKeys.SHADOW_MANTLE,
    actionKeys.RITUAL_OF_ASH,

    actionKeys.LUNAR_GROWTH,
    actionKeys.LUNAR_TIDE,
    actionKeys.LUNAR_SHROUD,

    actionKeys.SUPPLICATE,
];

const transformativeActions = [
    actionKeys.DEPLOY,

    actionKeys.ATTUNE,
    actionKeys.DA_CAPO,
    actionKeys.SOUND_OF_SILENCE,
    actionKeys.BABEL,

    actionKeys.SHADOW_PACT,
    actionKeys.DARK_PROMISE,

    actionKeys.CARVE,
    actionKeys.CURSE,

    actionKeys.CHART,
    actionKeys.REFRACT,
    actionKeys.MIRROR,
    actionKeys.SHATTER,

    actionKeys.ASCEND,
    actionKeys.TRANSCEND,
    actionKeys.ATTAIN,
    actionKeys.JUDGEMENT,
    actionKeys.DISCERN,

    actionKeys.ATONE,
];

export const actionsClass = {
    offensiveActions,
    defensiveActions,
    transformativeActions,
};

export const coloredStars = [
    {
        name: "red",
        color: "#ff5a5f",
        star: effectKeys.RED_STAR,
        starPhase: starfallPhases.RED_STAR,
    },
    {
        name: "orange",
        color: "#ffb347",
        star: effectKeys.ORANGE_STAR,
        starPhase: starfallPhases.ORANGE_STAR,
    },
    {
        name: "yellow",
        color: "#fff275",
        star: effectKeys.YELLOW_STAR,
        starPhase: starfallPhases.YELLOW_STAR,
    },
    {
        name: "green",
        color: "#7dff8a",
        star: effectKeys.GREEN_STAR,
        starPhase: starfallPhases.GREEN_STAR,
    },
    {
        name: "blue",
        color: "#6ec6ff",
        star: effectKeys.BLUE_STAR,
        starPhase: starfallPhases.BLUE_STAR,
    },
    {
        name: "indigo",
        color: "#8b7dff",
        star: effectKeys.INDIGO_STAR,
        starPhase: starfallPhases.INDIGO_STAR,
    },
    {
        name: "violet",
        color: "#d291ff",
        star: effectKeys.VIOLET_STAR,
        starPhase: starfallPhases.VIOLET_STAR,
    },
];

// Overheat bar color stops, also used to tint LASER
export const OVERHEAT_GRADIENT = [
    "#ffffff",
    "#ffff00",
    "#ffa500",
    "#ff4500",
    "#ff0000",
];

export const gameSpeeds = Object.freeze({
    [speedKeys.ONE]: {
        label: "1x",
        mod: 1,
    },
    [speedKeys.ONE_AND_HALF]: {
        label: "1.5x",
        mod: 2 / 3,
    },
    [speedKeys.TWO]: {
        label: "2x",
        mod: 0.5,
    },
    [speedKeys.FOUR]: {
        label: "4x",
        mod: 0.25,
    },
    [speedKeys.INF]: {
        label: "INF",
        mod: 0,
    },
});

export const INITIAL_GAME_STATE = {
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

    // other
    whoStarts: whoStartsKeys.PLAYER_ONE,
    startingPlayer: entityKeys.PLAYER_ONE,
    progressMode: false,
    simGame: null,
    paused: false,
    undoPile: [],
    redoPile: [],
    aiQueue: [],
    newcomer: true,
    ivn: "2.1.0",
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

export const CHECKPOINT_STATES = [
    turnStatus.SETUP,
    turnStatus.VICTORY,
    turnStatus.DEFEAT,
    turnStatus.DRAW,
    turnStatus.ROUND_TRANSITION,
];

export const roundPhasesMap = {
    [roundPhases.ROUND_START]: {
        descKey: roundPhases.ROUND_START,
        name: "Round Start",
    },
    [roundPhases.PLAYER_ONE_TURN]: {
        descKey: effectKeys.TURN,
        name: "Player One Turn",
    },
    [roundPhases.PLAYER_TWO_TURN]: {
        descKey: effectKeys.TURN,
        name: "Player Two Turn",
    },
    [roundPhases.P1_STARS_TURN]: {
        descKey: effectKeys.STARFALL,
        name: "Player One Starfall",
    },
    [roundPhases.MOON_TURN]: {
        descKey: effectKeys.MOON_PHASE,
        name: "Moon Phase",
    },
    [roundPhases.P2_STARS_TURN]: {
        descKey: effectKeys.STARFALL,
        name: "Player Two Starfall",
    },
    [roundPhases.P1_SINGULARITY]: {
        descKey: effectKeys.SINGULARITY,
        name: "Player One Singularity",
    },
    [roundPhases.P2_SINGULARITY]: {
        descKey: effectKeys.SINGULARITY,
        name: "Player Two Singularity",
    },
    [roundPhases.RECKONING]: {
        descKey: roundPhases.RECKONING,
        name: "Reckoning",
    },
    [roundPhases.ANOINTMENT]: {
        descKey: roundPhases.ANOINTMENT,
        name: "Anointment",
    },
    [roundPhases.P1_PROSECUTION]: {
        descKey: effectKeys.PROSECUTION,
        name: "Player One Prosecution",
    },
    [roundPhases.P2_PROSECUTION]: {
        descKey: effectKeys.PROSECUTION,
        name: "Player Two Prosecution",
    },
    [roundPhases.ROUND_END]: {
        descKey: roundPhases.ROUND_END,
        name: "Round End",
    },
};

export const elementsMap = {
    [elementalKeys.ALBEDO]: "ALBEDO",

    [elementalKeys.NATURE]: "NATURE",
    [elementalKeys.FROST]: "FROST",
    [elementalKeys.SCORCH]: "SCORCH",

    [elementalKeys.OCEAN]: "OCEAN",
    [elementalKeys.WITHER]: "WITHER",
    [elementalKeys.ASH]: "ASH",

    [elementalKeys.SHATTERED]: "SHATTERED",

    [elementalKeys.DULLED]: "DULLED",
};

export const moonMap = {
    [moonKeys.HIDDEN]: "HIDDEN",

    [moonKeys.WAXING]: "WAXING",
    [moonKeys.BLOODSTAINED]: "BLOODSTAINED",

    [moonKeys.WANING]: "WANING",
    [moonKeys.CORONAL]: "CORONAL",
};

export const entryTypesMap = {
    [entryTypes.ACTION]: "ACTION",
    [entryTypes.STATE]: "STATE",
    [entryTypes.DAMAGE_TYPE]: "DAMAGE TYPE",
    [entryTypes.FIELD_EFFECT]: "FIELD EFFECT",
    [entryTypes.MECHANIC]: "MECHANIC",
    [entryTypes.ATTRIBUTES]: "ATTRIBUTES",
    [entryTypes.BASE_ATTRIBUTES]: "BASE ATTRIBUTES",
    [entryTypes.SPECIAL_ATTRIBUTES]: "SPECIAL ATTRIBUTES",
    [entryTypes.MITIGATION_RESOURCE]: "MITIGATION RESOURCE",
    [entryTypes.FREE_RESOURCE]: "FREE RESOURCE",
    [entryTypes.LIMITED_RESOURCE]: "LIMITED RESOURCE",
    [entryTypes.CATEGORY]: "CATEGORY",
    [entryTypes.BATTLE_PHASE]: "BATTLE PHASE",
    [entryTypes.FIXED_RESOURCE]: "FIXED RESOURCE",
    [entryTypes.STAR]: "STAR",
    [entryTypes.RANKED_RESOURCE]: "RANKED RESOURCE",
    [entryTypes.OVERFLOWN_RESOURCE]: "OVERFLOWN RESOURCE",
    [entryTypes.DAMAGE_MODIFIERS]: "DAMAGE MODIFIER",
    [entryTypes.OFFENSIVE_ACTION]: "OFFENSIVE ACTION",
    [entryTypes.DEFENSIVE_ACTION]: "DEFENSIVE ACTION",
    [entryTypes.TRANSFORMATIVE_ACTION]: "TRANSFORMATIVE ACTION",
    [entryTypes.RUNES]: "RUNE",
    [entryTypes.CONTROLLER]: "CONTROLLER",
    [entryTypes.TRIBULATION_TYPE]: "TRIBULATION TYPE",
    [entryTypes.SPIRITUAL_ORDINANCE]: "SPIRITUAL ORDINANCE",
    [entryTypes.BLASPHEMY]: "BLASPHEMY",
    [entryTypes.CELESTIAL_STAR]: "CELESTIAL STAR",
    [entryTypes.JOINT_RESOURCE]: "JOINT RESOURCE",
    [entryTypes.EDICT]: "EDICT",
    [entryTypes.HEAVENLY_CHOIR]: "HEAVENLY CHOIR",
};
export const actionMap = {
    [actionKeys.ATTACK]: { name: "Attack", specialClass: "" },
    [actionKeys.HEAL]: { name: "Heal", specialClass: "action-verdandi" },
    [actionKeys.GUARD]: { name: "Guard", specialClass: "action-urd" },
    [actionKeys.SPECIAL_ATTACK]: {
        name: "Special Attack",
        specialClass: "action-skuld",
    },
    [actionKeys.SACRIFICE]: { name: "Sacrifice", specialClass: "" },
    [actionKeys.AEGIS]: { name: "Aegis", specialClass: "" },
    [actionKeys.SHADOW_PACT]: { name: "Shadow Pact", specialClass: "" },
    [actionKeys.BLACK_MAYHEM]: { name: "Black Mayhem", specialClass: "" },
    [actionKeys.SHADOW_MANTLE]: { name: "Shadow Mantle", specialClass: "" },
    [actionKeys.RITUAL_OF_ASH]: { name: "Ritual of Ash", specialClass: "" },
    [actionKeys.DARK_PROMISE]: { name: "Dark Promise", specialClass: "" },
    [actionKeys.ATTUNE]: { name: "Attune", specialClass: "" },
    [actionKeys.DA_CAPO]: { name: "Da Capo", specialClass: "action-sonority" },
    [actionKeys.SOUND_OF_SILENCE]: {
        name: "The Sound of Silence",
        specialClass: "action-sonority",
    },
    [actionKeys.DEPLOY]: { name: "Deploy", specialClass: "" },
    [actionKeys.LASER]: { name: "Laser", specialClass: "action-overheat" },
    [actionKeys.MELTDOWN]: {
        name: "Meltdown",
        specialClass: "meltdown-button",
    },
    [actionKeys.BABEL]: { name: "Babel", specialClass: "action-sonority" },
    [actionKeys.CHART]: { name: "Chart", specialClass: "" },

    [actionKeys.REFRACT]: { name: "Refract", specialClass: "" },
    [actionKeys.MIRROR]: { name: "Mirror", specialClass: "" },
    [actionKeys.LUNAR_STRIKE]: {
        name: "Lunar Strike",
        specialClass: "action-lunar lunar-scorch",
    },
    [actionKeys.LUNAR_SHED]: {
        name: "Lunar Shed",
        specialClass: "action-lunar lunar-wither",
    },
    [actionKeys.LUNAR_GROWTH]: {
        name: "Lunar Growth",
        specialClass: "action-lunar lunar-nature",
    },
    [actionKeys.LUNAR_SMITE]: {
        name: "Lunar Smite",
        specialClass: "action-lunar lunar-ash",
    },
    [actionKeys.LUNAR_TIDE]: {
        name: "Lunar Tide",
        specialClass: "action-lunar lunar-ocean",
    },
    [actionKeys.LUNAR_SHROUD]: {
        name: "Lunar Shroud",
        specialClass: "action-lunar lunar-frost",
    },
    [actionKeys.SHATTER]: {
        name: "Shatter",
        specialClass: "action-lunar lunar-albedo",
    },
    [actionKeys.CHALK]: {
        name: "Chalk",
        specialClass: "action-lunar lunar-shattered",
    },

    [actionKeys.CARVE]: { name: "Carve", specialClass: "" },
    [actionKeys.CURSE]: { name: "Curse", specialClass: "action-runes" },

    [actionKeys.ASCEND]: { name: "Ascend", specialClass: "action-ascend" },
    [actionKeys.TRANSCEND]: { name: "Transcend", specialClass: "" },
    [actionKeys.ATTAIN]: { name: "Attain", specialClass: "" },
    [actionKeys.JUDGEMENT]: {
        name: "Judgement",
        specialClass: "action-judgement",
    },
    [actionKeys.CHASTEN]: { name: "Chasten", specialClass: "" },
    [actionKeys.SUPPLICATE]: { name: "Supplicate", specialClass: "" },
    [actionKeys.DISCERN]: { name: "Discern", specialClass: "" },
    [actionKeys.ATONE]: { name: "Atone", specialClass: "" },
};

export const entryTypeClassMap = {
    [entryTypes.ACTION]: "type-action",
    [entryTypes.OFFENSIVE_ACTION]: "type-offensive-action",
    [entryTypes.DEFENSIVE_ACTION]: "type-defensive-action",
    [entryTypes.TRANSFORMATIVE_ACTION]: "type-transformative-action",
    [entryTypes.STATE]: "type-state",
    [entryTypes.FIELD_EFFECT]: "type-field-effect",
    [entryTypes.DAMAGE_TYPE]: "type-damage-type",
    [entryTypes.DAMAGE_MODIFIERS]: "type-damage-modifiers",
    [entryTypes.RESOURCE]: "type-resource",
    [entryTypes.MITIGATION_RESOURCE]: "type-mitigation-resource",
    [entryTypes.FREE_RESOURCE]: "type-free-resource",
    [entryTypes.LIMITED_RESOURCE]: "type-limited-resource",
    [entryTypes.FIXED_RESOURCE]: "type-fixed-resource",
    [entryTypes.RANKED_RESOURCE]: "type-ranked-resource",
    [entryTypes.OVERFLOWN_RESOURCE]: "type-overflown-resource",
    [entryTypes.ATTRIBUTES]: "type-stat",
    [entryTypes.BASE_ATTRIBUTES]: "type-base-stats",
    [entryTypes.SPECIAL_ATTRIBUTES]: "type-alternate-stats",
    [entryTypes.BATTLE_PHASE]: "type-battle-phase",
    [entryTypes.MECHANIC]: "type-mechanic",
    [entryTypes.CATEGORY]: "type-category",
    [entryTypes.STAR]: "type-star",
    [entryTypes.RUNES]: "type-runes",
    [entryTypes.CONTROLLER]: "type-controller",
    [entryTypes.TRIBULATION_TYPE]: "type-tribulation-type",
    [entryTypes.SPIRITUAL_ORDINANCE]: "type-spiritual-ordinance",
    [entryTypes.BLASPHEMY]: "type-blasphemy",
    [entryTypes.CELESTIAL_STAR]: "type-celestial-star",
    [entryTypes.JOINT_RESOURCE]: "type-joint-resource",
    [entryTypes.EDICT]: "type-edict",
    [entryTypes.HEAVENLY_CHOIR]: "type-heavenly-choir",
};

export const getEntryTypeClass = (type, originalKey) => {
    if (type === entryTypes.CATEGORY && entryTypeClassMap[originalKey]) {
        return entryTypeClassMap[originalKey];
    }

    return entryTypeClassMap[type] || "type-category";
};

export const FIXED_RESOURCES = [
    effectKeys.DIVINE_SPARK,
    effectKeys.OVERHEAT,
    effectKeys.DYNAMO,
    effectKeys.SONORITY,
    effectKeys.BAD_OMEN,
    effectKeys.RECOLLECTION,
    effectKeys.GRAVITATION,
    effectKeys.ACCRETION,
    effectKeys.IRRADIATION,
    effectKeys.LUNACY,
    effectKeys.HALLOWED_ECHOES,
];

export const RANKED_RESOURCES = [
    effectKeys.STARGATE,
    effectKeys.CONSTELLATION,
    effectKeys.AZURE_CONSTELLATION,
    effectKeys.CRIMSON_CONSTELLATION,
    effectKeys.BURDEN_OF_STIGMA,
    effectKeys.PAST_MEMORIES,
];

export const FREE_ACTIONS = [
    actionKeys.LASER,
    actionKeys.CURSE,
    actionKeys.ASCEND,
    actionKeys.TRANSCEND,
    actionKeys.ATTAIN,
    actionKeys.SHATTER,
    actionKeys.ATTUNE,
];

export const ALL_CATEGORY_KEY = "ALL";

export const INITIAL_GLOSSARY_SPECS = {
    selectedCategory: ALL_CATEGORY_KEY,
    searchQuery: "",
    matchCase: false,
    matchWholeWord: false,
};

export const shortcutList = Object.freeze([
    { keys: "Space", description: "Start a match, or pause/resume a match" },
    { keys: "Middle Click", description: "Open a tooltip on a term or element" },
    { keys: "Hover Action", description: "Simulate the action's outcome" },
    { keys: "Hover Blasphemy", description: "Simulate the blasphemy's outcome" },
    { keys: "Right Click (Stars)", description: "Add or subtract stars in batches of 10" },
    { keys: "Right Click (Celestial)", description: "Use celestial stars in batches of 10" },
    { keys: "Hover Timeline", description: "Simulate up to the hovered phase" },
    { keys: "Click Timeline", description: "Select the phase Shift simulates up to" },
    { keys: "Shift (Hold)", description: "Simulate up to the selected phase and show the next round" },
    { keys: "Shift + ← / →", description: "Move the selected phase" },
    { keys: "F", description: "Cycle game speed" },
    { keys: "1 / 2 / 3 / 4 / 5", description: "Set game speed (1x, 1.5x, 2x, 4x, Inf)" },
    { keys: "Z / X", description: "Undo or redo on the current turn" },
    { keys: "G", description: "Toggle the Glossary" },
    { keys: "H", description: "Toggle the History" },
    { keys: "C", description: "Toggle the Code panel (setup)" },
    { keys: "Q", description: "Toggle this panel" },
    { keys: "Shift + R", description: "Restart the current match" },
    { keys: "Alt + R", description: "Reset the match to setup" },
    { keys: "P", description: "Toggle who starts (setup)" },
]);

export const INITIAL_PERSISTENT_UI = {
    history: false,
    historyColor: false,
    glossaryColor: false,
};

export const playerMap = Object.freeze({
    [entityKeys.PLAYER_ONE]: {
        turn: [
            roundPhases.PLAYER_ONE_TURN,
            roundPhases.P1_SINGULARITY,
            roundPhases.P1_PROSECUTION,
        ],
        extra: [roundPhases.P1_SINGULARITY, roundPhases.P1_PROSECUTION],
    },
    [entityKeys.PLAYER_TWO]: {
        turn: [
            roundPhases.PLAYER_TWO_TURN,
            roundPhases.P2_SINGULARITY,
            roundPhases.P2_PROSECUTION,
        ],
        extra: [roundPhases.P2_SINGULARITY, roundPhases.P2_PROSECUTION],
    },
});

export const edictChoirMap = Object.freeze({
    [edictKeys.ANGELS]: choirKeys.FIRST,
    [edictKeys.ARCHANGELS]: choirKeys.SECOND,
    [edictKeys.PRINCIPALITIES]: choirKeys.THIRD,
    [edictKeys.POWERS]: choirKeys.FOURTH,
    [edictKeys.VIRTUES]: choirKeys.FIFTH,
    [edictKeys.DOMINIONS]: choirKeys.SIXTH,
    [edictKeys.THRONES]: choirKeys.SEVENTH,
    [edictKeys.CHERUBIM]: choirKeys.EIGHTH,
    [edictKeys.SERAPHIM]: choirKeys.NINTH,
});

export const MAX_UNDO_DEPTH = 99;
