import {
    aiKeys,
    actionKeys,
    effectKeys,
    starfallPhases,
    entityKeys,
    entryTypes,
    roundPhases,
    speedKeys,
    edictKeys,
    choirKeys,
    playerTurnPhases,
    blasphemyKeys,
    keyHintKeys,
    numberModeKeys,
    commandKeys,
    eventKeys,
    deathmatchKeys,
    dmgTypes,
    runeKeys,
    sdmKeys,
    whoStartsKeys,
    chronoModeKeys,
    tribulationTypes,
    elementalKeys,
    eyeKeys,
    moonKeys,
    turnStatus,
    glossaryGroupKeys,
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

    IRRAD_DMG_EXCESS: 10,
    MAX_IRRADIATION: 100,
    IRRADIATION_GAIN_RATE: 10,
    BASE_HEALTH: 20,
    BASE_MANA: 10,

    ACC_STARBLIGHT_CONVERSION: 2.5,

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
    URD_MEMORY_RATE: 0.3,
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

// === Glossary entries and their types ===
export const GENERAL_GROUPS = {
    [glossaryGroupKeys.GAME]: {
        [effectKeys.SIMPLE_GAME]: entryTypes.MECHANIC,
        [turnStatus.SETUP]: entryTypes.BATTLE_PHASE,
        [effectKeys.CONTROLLER]: entryTypes.MECHANIC,
        [aiKeys.HUMAN]: entryTypes.CONTROLLER,
        [effectKeys.PROGRESSION_MODE]: entryTypes.MECHANIC,
        [effectKeys.TURN_TIMER]: entryTypes.MECHANIC,
        [effectKeys.TIMEOUT]: entryTypes.MECHANIC,
        [effectKeys.FULL_TIMEOUT]: entryTypes.MECHANIC,
        [effectKeys.CHRONOMANCER]: entryTypes.MECHANIC,
        [effectKeys.TIME_IMMEMORIAL]: entryTypes.STATE,
        [effectKeys.DEATHMATCH]: entryTypes.MECHANIC,
        [effectKeys.SHORTCUTS]: entryTypes.MECHANIC,
    },
    [glossaryGroupKeys.TURNS]: {
        [effectKeys.MATCH]: entryTypes.MECHANIC,
        [entryTypes.BATTLE_PHASE]: entryTypes.CATEGORY,
        [effectKeys.ROUND]: entryTypes.BATTLE_PHASE,
        [roundPhases.ROUND_START]: entryTypes.BATTLE_PHASE,
        [roundPhases.ROUND_END]: entryTypes.BATTLE_PHASE,
        [effectKeys.TURN]: entryTypes.BATTLE_PHASE,
        [effectKeys.TURN_START]: entryTypes.BATTLE_PHASE,
        [effectKeys.ACTIVE_PHASE]: entryTypes.BATTLE_PHASE,
        [effectKeys.TURN_END]: entryTypes.BATTLE_PHASE,
        [effectKeys.EXTRA_TURN]: entryTypes.MECHANIC,
    },
    [glossaryGroupKeys.ACTIONS]: {
        [entryTypes.ACTION]: entryTypes.CATEGORY,
        [entryTypes.OFFENSIVE_ACTION]: entryTypes.CATEGORY,
        [entryTypes.DEFENSIVE_ACTION]: entryTypes.CATEGORY,
        [entryTypes.TRANSFORMATIVE_ACTION]: entryTypes.CATEGORY,
        [effectKeys.FREE_ACTION]: entryTypes.MECHANIC,
    },
    [glossaryGroupKeys.RESOURCES]: {
        [entryTypes.RESOURCE]: entryTypes.CATEGORY,
        [entryTypes.LIMITED_RESOURCE]: entryTypes.CATEGORY,
        [effectKeys.HEALTH]: entryTypes.LIMITED_RESOURCE,
        [effectKeys.MAX_HEALTH]: entryTypes.MECHANIC,
        [effectKeys.MANA]: entryTypes.LIMITED_RESOURCE,
        [effectKeys.MAX_MANA]: entryTypes.MECHANIC,
        [entryTypes.OVERFLOWN_RESOURCE]: entryTypes.CATEGORY,
        [effectKeys.MANA_OVERFLOW]: entryTypes.OVERFLOWN_RESOURCE,
        [entryTypes.FREE_RESOURCE]: entryTypes.CATEGORY,
        [entryTypes.FIXED_RESOURCE]: entryTypes.CATEGORY,
        [entryTypes.MITIGATION_RESOURCE]: entryTypes.CATEGORY,
        [entryTypes.RANKED_RESOURCE]: entryTypes.CATEGORY,
        [entryTypes.JOINT_RESOURCE]: entryTypes.CATEGORY,
    },
    [glossaryGroupKeys.COMBAT]: {
        [entryTypes.ATTRIBUTES]: entryTypes.CATEGORY,
        [entryTypes.BASE_ATTRIBUTES]: entryTypes.CATEGORY,
        [effectKeys.STR]: entryTypes.BASE_ATTRIBUTES,
        [effectKeys.DEF]: entryTypes.BASE_ATTRIBUTES,
        [entryTypes.SPECIAL_ATTRIBUTES]: entryTypes.CATEGORY,
        [entryTypes.DAMAGE_TYPE]: entryTypes.CATEGORY,
        [dmgTypes.PHYSICAL]: entryTypes.DAMAGE_TYPE,
        [dmgTypes.PIERCING]: entryTypes.DAMAGE_TYPE,
        [dmgTypes.TRUE]: entryTypes.DAMAGE_TYPE,
        [entryTypes.DAMAGE_MODIFIERS]: entryTypes.CATEGORY,
        [effectKeys.WEAKNESS]: entryTypes.DAMAGE_MODIFIERS,
        [effectKeys.DAMAGE_REDUCTION]: entryTypes.DAMAGE_MODIFIERS,
        [effectKeys.FRAGILITY]: entryTypes.DAMAGE_MODIFIERS,
        [effectKeys.DAMAGE_BONUS]: entryTypes.DAMAGE_MODIFIERS,
        [entryTypes.STATE]: entryTypes.CATEGORY,
        [effectKeys.CONDITION]: entryTypes.MECHANIC,
    },
    [glossaryGroupKeys.TERMS]: {
        [entryTypes.CATEGORY]: entryTypes.CATEGORY,
        [entryTypes.MECHANIC]: entryTypes.CATEGORY,
        [effectKeys.MISSING]: entryTypes.MECHANIC,
        [effectKeys.CURRENT]: entryTypes.MECHANIC,
        [effectKeys.TOTAL]: entryTypes.MECHANIC,
        [effectKeys.BASE]: entryTypes.MECHANIC,
        [effectKeys.FINAL]: entryTypes.MECHANIC,
        [effectKeys.ROUNDED_DOWN]: entryTypes.MECHANIC,
        [effectKeys.ROUNDED_UP]: entryTypes.MECHANIC,
    },
};

export const GENERAL_ENTRIES = Object.assign(
    {},
    ...Object.values(GENERAL_GROUPS),
);

export const WARLOCK_ENTRIES = {
    [aiKeys.WARLOCK]: entryTypes.CONTROLLER,
    [actionKeys.ATTACK]: entryTypes.OFFENSIVE_ACTION,
    [actionKeys.GUARD]: entryTypes.DEFENSIVE_ACTION,
    [effectKeys.GUARDING_STATE]: entryTypes.STATE,
    [actionKeys.HEAL]: entryTypes.DEFENSIVE_ACTION,
    [actionKeys.SPECIAL_ATTACK]: entryTypes.OFFENSIVE_ACTION,
};

export const BLOODKNIGHT_ENTRIES = {
    [aiKeys.BLOODKNIGHT]: entryTypes.CONTROLLER,
    [effectKeys.TUTORIAL]: entryTypes.STATE,
    [actionKeys.SACRIFICE]: entryTypes.OFFENSIVE_ACTION,
    [effectKeys.CEREMONIAL]: entryTypes.STATE,
    [effectKeys.BLOOD_SACRIFICE]: entryTypes.LIMITED_RESOURCE,
};

export const PALADIN_ENTRIES = {
    [aiKeys.PALADIN]: entryTypes.CONTROLLER,
    [actionKeys.AEGIS]: entryTypes.DEFENSIVE_ACTION,
    [effectKeys.RADIANT]: entryTypes.STATE,
    [effectKeys.HALO]: entryTypes.MITIGATION_RESOURCE,
    [effectKeys.RADIANCE]: entryTypes.FREE_RESOURCE,
    [effectKeys.DIVINE_SPARK]: entryTypes.FIXED_RESOURCE,
};

export const SHADOW_SORCERER_ENTRIES = {
    [aiKeys.SHADOW_SORCERER]: entryTypes.CONTROLLER,
    [actionKeys.SHADOW_PACT]: entryTypes.TRANSFORMATIVE_ACTION,
    [effectKeys.UMBRAL_CORE]: entryTypes.STATE,
    [effectKeys.BLEAK_DECEPTION]: entryTypes.STATE,
    [effectKeys.SHADOWFLAME]: entryTypes.FREE_RESOURCE,
    [effectKeys.LINGERING_EMBER]: entryTypes.MITIGATION_RESOURCE,
    [effectKeys.UNRELENTING_SHADOWS]: entryTypes.LIMITED_RESOURCE,
    [effectKeys.MAX_UNRELENTING_SHADOWS]: entryTypes.MECHANIC,
    [actionKeys.BLACK_MAYHEM]: entryTypes.OFFENSIVE_ACTION,
    [effectKeys.CINDERS]: entryTypes.FREE_RESOURCE,
    [actionKeys.SHADOW_MANTLE]: entryTypes.DEFENSIVE_ACTION,
    [effectKeys.DARK_EMBRACE]: entryTypes.STATE,
    [actionKeys.RITUAL_OF_ASH]: entryTypes.DEFENSIVE_ACTION,
    [actionKeys.DARK_PROMISE]: entryTypes.TRANSFORMATIVE_ACTION,
    [effectKeys.DIMMING_DARKNESS]: entryTypes.STATE,
};

export const CYBORG_ENTRIES = {
    [aiKeys.CYBORG]: entryTypes.CONTROLLER,
    [actionKeys.DEPLOY]: entryTypes.TRANSFORMATIVE_ACTION,
    [effectKeys.ARMORED_DEPLOYMENT]: entryTypes.STATE,
    [effectKeys.WEAPONS_DEPLOYED]: entryTypes.STATE,
    [actionKeys.LASER]: entryTypes.OFFENSIVE_ACTION,
    [effectKeys.ENERGY_LEVEL]: entryTypes.SPECIAL_ATTRIBUTES,
    [effectKeys.DYNAMO]: entryTypes.FIXED_RESOURCE,
    [effectKeys.CHARGE_BARRIER]: entryTypes.MITIGATION_RESOURCE,
    [effectKeys.OVERHEAT]: entryTypes.FIXED_RESOURCE,
    [effectKeys.THERMAL_OVERLOAD]: entryTypes.STATE,
    [actionKeys.MELTDOWN]: entryTypes.OFFENSIVE_ACTION,
};

export const MAESTRO_ENTRIES = {
    [aiKeys.MAESTRO]: entryTypes.CONTROLLER,
    [actionKeys.ATTUNE]: entryTypes.TRANSFORMATIVE_ACTION,
    [effectKeys.RESONANT]: entryTypes.STATE,
    [effectKeys.SONORITY]: entryTypes.FIXED_RESOURCE,
    [actionKeys.DA_CAPO]: entryTypes.TRANSFORMATIVE_ACTION,
    [actionKeys.SOUND_OF_SILENCE]: entryTypes.TRANSFORMATIVE_ACTION,
    [effectKeys.HARMONY]: entryTypes.MITIGATION_RESOURCE,
    [actionKeys.BABEL]: entryTypes.TRANSFORMATIVE_ACTION,
    [effectKeys.DISSONANCE]: entryTypes.FREE_RESOURCE,
};

export const AUGUR_ENTRIES = {
    [aiKeys.AUGUR]: entryTypes.CONTROLLER,
    [actionKeys.CARVE]: entryTypes.TRANSFORMATIVE_ACTION,
    [effectKeys.VISIONARY]: entryTypes.STATE,
    [effectKeys.RUNIC_ARRAY]: entryTypes.MECHANIC,
    [entryTypes.RUNES]: entryTypes.CATEGORY,
    [runeKeys.URD]: entryTypes.RUNES,
    [effectKeys.RECOLLECTION]: entryTypes.FIXED_RESOURCE,
    [effectKeys.PRECOGNITION]: entryTypes.FREE_RESOURCE,
    [effectKeys.PAST_MEMORIES]: entryTypes.LIMITED_RESOURCE,
    [runeKeys.VERDANDI]: entryTypes.RUNES,
    [effectKeys.CONJECTURE]: entryTypes.MITIGATION_RESOURCE,
    [runeKeys.SKULD]: entryTypes.RUNES,
    [effectKeys.BAD_OMEN]: entryTypes.FIXED_RESOURCE,
    [effectKeys.PROPHECY_OF_DOOM]: entryTypes.FREE_RESOURCE,
    [actionKeys.CURSE]: entryTypes.TRANSFORMATIVE_ACTION,
};

export const VOYAGER_ENTRIES = {
    [aiKeys.VOYAGER]: entryTypes.CONTROLLER,
    [actionKeys.CHART]: entryTypes.TRANSFORMATIVE_ACTION,
    [effectKeys.STARGAZER]: entryTypes.STATE,
    [entryTypes.STAR]: entryTypes.CATEGORY,
    [effectKeys.STARFALL]: entryTypes.BATTLE_PHASE,
    [effectKeys.RED_STARFALL]: entryTypes.BATTLE_PHASE,
    [effectKeys.ORANGE_STARFALL]: entryTypes.BATTLE_PHASE,
    [effectKeys.YELLOW_STARFALL]: entryTypes.BATTLE_PHASE,
    [effectKeys.GREEN_STARFALL]: entryTypes.BATTLE_PHASE,
    [effectKeys.BLUE_STARFALL]: entryTypes.BATTLE_PHASE,
    [effectKeys.INDIGO_STARFALL]: entryTypes.BATTLE_PHASE,
    [effectKeys.VIOLET_STARFALL]: entryTypes.BATTLE_PHASE,
    [effectKeys.WHITE_STAR]: entryTypes.STAR,
    [effectKeys.RED_STAR]: entryTypes.STAR,
    [effectKeys.ORANGE_STAR]: entryTypes.STAR,
    [effectKeys.GRAY_STAR]: entryTypes.STAR,
    [effectKeys.YELLOW_STAR]: entryTypes.STAR,
    [effectKeys.GRAVITATION]: entryTypes.FIXED_RESOURCE,
    [effectKeys.EVENT_HORIZON]: entryTypes.STATE,
    [effectKeys.SINGULARITY]: entryTypes.BATTLE_PHASE,
    [effectKeys.ACCRETION]: entryTypes.FIXED_RESOURCE,
    [effectKeys.STARGATE]: entryTypes.RANKED_RESOURCE,
    [effectKeys.CONSTELLATION]: entryTypes.RANKED_RESOURCE,
    [effectKeys.AZURE_CONSTELLATION]: entryTypes.RANKED_RESOURCE,
    [effectKeys.CRIMSON_CONSTELLATION]: entryTypes.RANKED_RESOURCE,
    [effectKeys.GREEN_STAR]: entryTypes.STAR,
    [effectKeys.BLUE_STAR]: entryTypes.STAR,
    [effectKeys.FRACTURED_DOME]: entryTypes.MITIGATION_RESOURCE,
    [effectKeys.FAULTY_FIRMAMENT]: entryTypes.MITIGATION_RESOURCE,
    [effectKeys.IRRADIATION]: entryTypes.FIXED_RESOURCE,
    [effectKeys.INDIGO_STAR]: entryTypes.STAR,
    [effectKeys.STARDUST]: entryTypes.FREE_RESOURCE,
    [effectKeys.VIOLET_STAR]: entryTypes.STAR,
};

export const LUNATIC_ENTRIES = {
    [aiKeys.LUNATIC]: entryTypes.CONTROLLER,
    [actionKeys.REFRACT]: entryTypes.TRANSFORMATIVE_ACTION,
    [effectKeys.SELENIAN]: entryTypes.STATE,
    [actionKeys.MIRROR]: entryTypes.TRANSFORMATIVE_ACTION,
    [effectKeys.MOONLIGHT]: entryTypes.SPECIAL_ATTRIBUTES,
    [effectKeys.MIRRORED_MOON]: entryTypes.MECHANIC,
    [moonKeys.HIDDEN]: entryTypes.MECHANIC,
    [moonKeys.WAXING]: entryTypes.MECHANIC,
    [moonKeys.WANING]: entryTypes.MECHANIC,
    [moonKeys.BLOODSTAINED]: entryTypes.MECHANIC,
    [moonKeys.CORONAL]: entryTypes.MECHANIC,
    [effectKeys.MOON_PHASE]: entryTypes.BATTLE_PHASE,
    [effectKeys.ELEMENTAL_CRYSTALS]: entryTypes.MECHANIC,
    [elementalKeys.DULLED]: entryTypes.MECHANIC,
    [elementalKeys.FROST]: entryTypes.MECHANIC,
    [effectKeys.PERMAFROST]: entryTypes.LIMITED_RESOURCE,
    [effectKeys.FRIGID_BLOOD]: entryTypes.LIMITED_RESOURCE,
    [effectKeys.THIN_ICE]: entryTypes.FREE_RESOURCE,
    [actionKeys.LUNAR_SHROUD]: entryTypes.DEFENSIVE_ACTION,
    [effectKeys.PRISMATIC]: entryTypes.STATE,
    [effectKeys.REFRACTED_DIVINITY]: entryTypes.MITIGATION_RESOURCE,
    [effectKeys.MOONSHINE]: entryTypes.FREE_RESOURCE,
    [effectKeys.LUNACY]: entryTypes.FIXED_RESOURCE,
    [elementalKeys.NATURE]: entryTypes.MECHANIC,
    [effectKeys.SILVER_BLOOD]: entryTypes.OVERFLOWN_RESOURCE,
    [effectKeys.MOONLIT_TEARS]: entryTypes.FREE_RESOURCE,
    [actionKeys.LUNAR_GROWTH]: entryTypes.DEFENSIVE_ACTION,
    [effectKeys.MOON_DEW]: entryTypes.STATE,
    [elementalKeys.SCORCH]: entryTypes.MECHANIC,
    [actionKeys.LUNAR_STRIKE]: entryTypes.OFFENSIVE_ACTION,
    [elementalKeys.OCEAN]: entryTypes.MECHANIC,
    [actionKeys.LUNAR_TIDE]: entryTypes.DEFENSIVE_ACTION,
    [elementalKeys.WITHER]: entryTypes.MECHANIC,
    [actionKeys.LUNAR_SHED]: entryTypes.OFFENSIVE_ACTION,
    [effectKeys.GIBBOUS]: entryTypes.STATE,
    [effectKeys.MYCELIUM]: entryTypes.MITIGATION_RESOURCE,
    [elementalKeys.ASH]: entryTypes.MECHANIC,
    [effectKeys.FUNERARY_URN]: entryTypes.MITIGATION_RESOURCE,
    [actionKeys.LUNAR_SMITE]: entryTypes.OFFENSIVE_ACTION,
    [elementalKeys.ALBEDO]: entryTypes.MECHANIC,
    [actionKeys.SHATTER]: entryTypes.TRANSFORMATIVE_ACTION,
    [elementalKeys.SHATTERED]: entryTypes.MECHANIC,
    [actionKeys.CHALK]: entryTypes.OFFENSIVE_ACTION,
    [dmgTypes.LUNIC]: entryTypes.DAMAGE_TYPE,
};

export const SERAPH_ENTRIES = {
    [aiKeys.SERAPH]: entryTypes.CONTROLLER,
    [actionKeys.ASCEND]: entryTypes.TRANSFORMATIVE_ACTION,
    [effectKeys.FLAME_OF_DIVINITY]: entryTypes.FIXED_RESOURCE,
    [effectKeys.BOUNDARY_OF_SELF]: entryTypes.STATE,
    [actionKeys.TRANSCEND]: entryTypes.TRANSFORMATIVE_ACTION,
    [actionKeys.ATTAIN]: entryTypes.TRANSFORMATIVE_ACTION,
    [effectKeys.REVELATION]: entryTypes.SPECIAL_ATTRIBUTES,
    [effectKeys.FORTITUDE]: entryTypes.SPECIAL_ATTRIBUTES,
    [effectKeys.PROVIDENCE]: entryTypes.JOINT_RESOURCE,
    [effectKeys.DEFILEMENT]: entryTypes.JOINT_RESOURCE,
    [effectKeys.ENLIGHTENMENT]: entryTypes.LIMITED_RESOURCE,
    [effectKeys.MAX_ENLIGHTENMENT]: entryTypes.MECHANIC,
    [effectKeys.INSIGHT]: entryTypes.OVERFLOWN_RESOURCE,
    [effectKeys.TARNISHED_SIN]: entryTypes.JOINT_RESOURCE,
    [effectKeys.EMPYREAN_VIRTUE]: entryTypes.JOINT_RESOURCE,
    [effectKeys.TAINTED_SOUL]: entryTypes.JOINT_RESOURCE,
    [effectKeys.ABANDONED_BY_GRACE]: entryTypes.STATE,
    [roundPhases.ANOINTMENT]: entryTypes.BATTLE_PHASE,
    [effectKeys.ANOINTED_PROXY]: entryTypes.STATE,
    [effectKeys.PROSECUTION]: entryTypes.BATTLE_PHASE,
    [actionKeys.JUDGEMENT]: entryTypes.TRANSFORMATIVE_ACTION,
    [effectKeys.ASCENDANCE_OF_SPIRIT]: entryTypes.STATE,
    [effectKeys.CUTOFF_WINGS]: entryTypes.STATE,
    [entryTypes.TRIBULATION_TYPE]: entryTypes.CATEGORY,
    [tribulationTypes.PHYSICAL]: entryTypes.TRIBULATION_TYPE,
    [tribulationTypes.MENTAL]: entryTypes.TRIBULATION_TYPE,
    [tribulationTypes.SPIRITUAL]: entryTypes.TRIBULATION_TYPE,
    [tribulationTypes.CELESTIAL]: entryTypes.TRIBULATION_TYPE,
    [entryTypes.SPIRITUAL_ORDINANCE]: entryTypes.CATEGORY,
    [effectKeys.MALEDICTION]: entryTypes.SPIRITUAL_ORDINANCE,
    [effectKeys.BENEDICTION]: entryTypes.SPIRITUAL_ORDINANCE,
    [effectKeys.GRACE]: entryTypes.SPIRITUAL_ORDINANCE,
    [effectKeys.DISGRACE]: entryTypes.SPIRITUAL_ORDINANCE,
    [entryTypes.HEAVENLY_CHOIR]: entryTypes.CATEGORY,
    [actionKeys.CHASTEN]: entryTypes.OFFENSIVE_ACTION,
    [effectKeys.PENITENCE]: entryTypes.FREE_RESOURCE,
    [actionKeys.SUPPLICATE]: entryTypes.DEFENSIVE_ACTION,
    [effectKeys.IMMACULATE]: entryTypes.STATE,
    [actionKeys.DISCERN]: entryTypes.TRANSFORMATIVE_ACTION,
    [effectKeys.INSPIRATION]: entryTypes.FREE_RESOURCE,
    [actionKeys.ATONE]: entryTypes.TRANSFORMATIVE_ACTION,
    [effectKeys.BURDEN_OF_STIGMA]: entryTypes.RANKED_RESOURCE,
    [entryTypes.EDICT]: entryTypes.CATEGORY,
    [choirKeys.FIRST]: entryTypes.HEAVENLY_CHOIR,
    [edictKeys.ANGELS]: entryTypes.EDICT,
    [choirKeys.SECOND]: entryTypes.HEAVENLY_CHOIR,
    [edictKeys.ARCHANGELS]: entryTypes.EDICT,
    [effectKeys.MARTYR]: entryTypes.FREE_RESOURCE,
    [choirKeys.THIRD]: entryTypes.HEAVENLY_CHOIR,
    [edictKeys.PRINCIPALITIES]: entryTypes.EDICT,
    [effectKeys.SANCTUARY]: entryTypes.MITIGATION_RESOURCE,
    [effectKeys.SACRILEGE]: entryTypes.FREE_RESOURCE,
    [choirKeys.FOURTH]: entryTypes.HEAVENLY_CHOIR,
    [edictKeys.POWERS]: entryTypes.EDICT,
    [effectKeys.SACRED_FLAMES]: entryTypes.FREE_RESOURCE,
    [choirKeys.FIFTH]: entryTypes.HEAVENLY_CHOIR,
    [edictKeys.VIRTUES]: entryTypes.EDICT,
    [choirKeys.SIXTH]: entryTypes.HEAVENLY_CHOIR,
    [edictKeys.DOMINIONS]: entryTypes.EDICT,
    [effectKeys.HALLOWED_ECHOES]: entryTypes.FIXED_RESOURCE,
    [choirKeys.SEVENTH]: entryTypes.HEAVENLY_CHOIR,
    [edictKeys.THRONES]: entryTypes.EDICT,
    [effectKeys.CODEX_OF_BLASPHEMY]: entryTypes.MECHANIC,
    [entryTypes.BLASPHEMY]: entryTypes.CATEGORY,
    [blasphemyKeys.YESTERDAY]: entryTypes.BLASPHEMY,
    [blasphemyKeys.TODAY]: entryTypes.BLASPHEMY,
    [blasphemyKeys.TOMORROW]: entryTypes.BLASPHEMY,
    [choirKeys.EIGHTH]: entryTypes.HEAVENLY_CHOIR,
    [edictKeys.CHERUBIM]: entryTypes.EDICT,
    [effectKeys.MOTES_OF_RUIN]: entryTypes.FREE_RESOURCE,
    [effectKeys.MOTES_OF_CREATION]: entryTypes.FREE_RESOURCE,
    [entryTypes.CELESTIAL_STAR]: entryTypes.CATEGORY,
    [effectKeys.STARS_OF_APOCALYPSE]: entryTypes.CELESTIAL_STAR,
    [effectKeys.STARS_OF_GENESIS]: entryTypes.CELESTIAL_STAR,
    [choirKeys.NINTH]: entryTypes.HEAVENLY_CHOIR,
    [effectKeys.EYE_OF_HEAVENS]: entryTypes.MECHANIC,
    [roundPhases.RECKONING]: entryTypes.BATTLE_PHASE,
    [eyeKeys.CLOSED]: entryTypes.MECHANIC,
    [eyeKeys.OPEN]: entryTypes.MECHANIC,
    [edictKeys.SERAPHIM]: entryTypes.EDICT,
};

// Every Glossary entry, by the group it's shown under
export const ENTRY_GROUPS = {
    ...GENERAL_GROUPS,
    [aiKeys.WARLOCK]: WARLOCK_ENTRIES,
    [aiKeys.BLOODKNIGHT]: BLOODKNIGHT_ENTRIES,
    [aiKeys.PALADIN]: PALADIN_ENTRIES,
    [aiKeys.SHADOW_SORCERER]: SHADOW_SORCERER_ENTRIES,
    [aiKeys.CYBORG]: CYBORG_ENTRIES,
    [aiKeys.MAESTRO]: MAESTRO_ENTRIES,
    [aiKeys.AUGUR]: AUGUR_ENTRIES,
    [aiKeys.VOYAGER]: VOYAGER_ENTRIES,
    [aiKeys.LUNATIC]: LUNATIC_ENTRIES,
    [aiKeys.SERAPH]: SERAPH_ENTRIES,
};

export const presetAi = {
    [aiKeys.HUMAN]: {
        name: "Human (No AI)",
        best: {
            str: 5,
            def: 5,
        },
        desc: [...Object.keys(GENERAL_ENTRIES)],
    },
    [aiKeys.WARLOCK]: {
        name: "Warlock",
        best: {
            str: 10,
            def: 0,
        },
        desc: [...Object.keys(WARLOCK_ENTRIES)],
    },
    [aiKeys.BLOODKNIGHT]: {
        name: "Bloodknight",
        best: {
            str: 10,
            def: 0,
        },
        desc: [...Object.keys(BLOODKNIGHT_ENTRIES)],
    },
    [aiKeys.PALADIN]: {
        name: "Paladin",
        best: {
            str: 0,
            def: 10,
        },
        desc: [...Object.keys(PALADIN_ENTRIES)],
    },
    [aiKeys.SHADOW_SORCERER]: {
        name: "Shadow Sorcerer",
        best: {
            str: 10,
            def: 0,
        },
        desc: [...Object.keys(SHADOW_SORCERER_ENTRIES)],
    },
    [aiKeys.CYBORG]: {
        name: "Cyborg",
        best: {
            str: 0,
            def: 10,
        },
        desc: [...Object.keys(CYBORG_ENTRIES)],
    },
    [aiKeys.MAESTRO]: {
        name: "Maestro",
        best: {
            str: 5,
            def: 5,
        },
        desc: [...Object.keys(MAESTRO_ENTRIES)],
    },
    [aiKeys.AUGUR]: {
        name: "Augur",
        best: {
            str: 10,
            def: 0,
        },
        desc: [...Object.keys(AUGUR_ENTRIES)],
    },
    [aiKeys.VOYAGER]: {
        name: "Voyager",
        best: {
            str: 0,
            def: 10,
        },
        desc: [...Object.keys(VOYAGER_ENTRIES)],
    },
    [aiKeys.LUNATIC]: {
        name: "Lunatic",
        best: {
            str: 0,
            def: 10,
        },
        desc: [...Object.keys(LUNATIC_ENTRIES)],
    },
    [aiKeys.SERAPH]: {
        name: "Seraph",
        best: {
            str: 0,
            def: 10,
        },
        desc: [...Object.keys(SERAPH_ENTRIES)],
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

// Overheat bar color stops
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

// Glossary entry of each subphase
export const subphaseDescKeys = {
    [playerTurnPhases.UPKEEP]: effectKeys.TURN_START,
    [playerTurnPhases.PLAN]: effectKeys.ACTIVE_PHASE,
    [playerTurnPhases.COMMIT]: effectKeys.TURN_END,
    [starfallPhases.RED_STAR]: effectKeys.RED_STARFALL,
    [starfallPhases.ORANGE_STAR]: effectKeys.ORANGE_STARFALL,
    [starfallPhases.YELLOW_STAR]: effectKeys.YELLOW_STARFALL,
    [starfallPhases.GREEN_STAR]: effectKeys.GREEN_STARFALL,
    [starfallPhases.BLUE_STAR]: effectKeys.BLUE_STARFALL,
    [starfallPhases.INDIGO_STAR]: effectKeys.INDIGO_STARFALL,
    [starfallPhases.VIOLET_STAR]: effectKeys.VIOLET_STARFALL,
};

export const roundPhasesMap = {
    [roundPhases.ROUND_START]: {
        descKey: roundPhases.ROUND_START,
        name: "Round Start",
        historyKey: eventKeys.ROUND_START,
    },
    [roundPhases.PLAYER_ONE_TURN]: {
        descKey: effectKeys.TURN,
        name: "Player One Turn",
        owner: entityKeys.PLAYER_ONE,
    },
    [roundPhases.PLAYER_TWO_TURN]: {
        descKey: effectKeys.TURN,
        name: "Player Two Turn",
        owner: entityKeys.PLAYER_TWO,
    },
    [roundPhases.P1_STARS_TURN]: {
        descKey: effectKeys.STARFALL,
        name: "Player One Starfall",
        owner: entityKeys.PLAYER_ONE,
    },
    [roundPhases.MOON_TURN]: {
        descKey: effectKeys.MOON_PHASE,
        name: "Moon Phase",
        historyKey: eventKeys.MOON_PHASE,
    },
    [roundPhases.P2_STARS_TURN]: {
        descKey: effectKeys.STARFALL,
        name: "Player Two Starfall",
        owner: entityKeys.PLAYER_TWO,
    },
    [roundPhases.P1_SINGULARITY]: {
        descKey: effectKeys.SINGULARITY,
        name: "Player One Singularity",
        owner: entityKeys.PLAYER_ONE,
        historyKey: eventKeys.SINGULARITY,
    },
    [roundPhases.P2_SINGULARITY]: {
        descKey: effectKeys.SINGULARITY,
        name: "Player Two Singularity",
        owner: entityKeys.PLAYER_TWO,
        historyKey: eventKeys.SINGULARITY,
    },
    [roundPhases.RECKONING]: {
        descKey: roundPhases.RECKONING,
        name: "Reckoning",
        historyKey: eventKeys.RECKONING,
    },
    [roundPhases.ANOINTMENT]: {
        descKey: roundPhases.ANOINTMENT,
        name: "Anointment",
        historyKey: eventKeys.ANOINTMENT,
    },
    [roundPhases.P1_PROSECUTION]: {
        descKey: effectKeys.PROSECUTION,
        name: "Player One Prosecution",
        owner: entityKeys.PLAYER_ONE,
        historyKey: eventKeys.PROSECUTION,
    },
    [roundPhases.P2_PROSECUTION]: {
        descKey: effectKeys.PROSECUTION,
        name: "Player Two Prosecution",
        owner: entityKeys.PLAYER_TWO,
        historyKey: eventKeys.PROSECUTION,
    },
    [roundPhases.ROUND_END]: {
        descKey: roundPhases.ROUND_END,
        name: "Round End",
    },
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
export const FIXED_RESOURCES = [
    effectKeys.DIVINE_SPARK,
    effectKeys.FLAME_OF_DIVINITY,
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

// Number row keys in order, with their numpad equivalents
export const NUMBER_ROW = Object.freeze([
    ...[1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map((n) => ({
        label: `${n}`,
        codes: [`Digit${n}`, `Numpad${n}`],
    })),
    { label: "-", codes: ["Minus", "NumpadSubtract"] },
    { label: "=", codes: ["Equal", "NumpadAdd"] },
]);

export const NUMBER_MODE_LABELS = Object.freeze({
    [numberModeKeys.ACTIONS]: "Actions",
    [numberModeKeys.ELEMENTS]: "Elements",
    [numberModeKeys.STARS]: "Stars",
    [numberModeKeys.EDICTS]: "Edicts",
});

export const ALL_CATEGORY_KEY = "ALL";

export const INITIAL_GLOSSARY_SPECS = {
    selectedCategory: ALL_CATEGORY_KEY,
    searchQuery: "",
    matchCase: false,
    matchWholeWord: false,
    scrollTarget: null,
    backStack: [],
    forwardStack: [],
};

export const shortcutList = Object.freeze([
    {
        keys: "Space",
        description:
            "Start or pause/resume a match, or continue after a win (Progression Mode)",
    },
    {
        keys: "Middle Click",
        description: "Open a tooltip on a term or element",
    },
    { keys: "Hover Action", description: "Simulate the action's outcome" },
    {
        keys: "Hover Blasphemy",
        description: "Simulate the blasphemy's outcome",
    },
    {
        keys: "Hover Celestial",
        description: "Simulate the use of a celestial star",
    },
    {
        keys: "Right / Alt / Ctrl + Click (Stars)",
        description: "Add or subtract stars in batches of 10",
    },
    {
        keys: "Right / Alt / Ctrl + Click (Celestial)",
        description: "Use celestial stars in batches of 10",
    },
    { keys: "Hover Timeline", description: "Simulate up to the hovered phase" },
    {
        keys: "Click Timeline",
        description: "Select the phase Shift simulates up to",
    },
    {
        keys: "Shift",
        toggleSetting: "shiftToggle",
        description: "Simulate up to the selected phase",
    },
    { keys: "Shift + ← / →", description: "Move the selected phase" },
    {
        keys: "Ctrl / Cmd",
        toggleSetting: "ctrlToggle",
        description: "Show the next round",
    },
    { keys: "F", description: "Cycle game speed" },
    { keys: "Shift + F / Click", description: "Cycle game speed backwards" },
    { keys: "V", description: "Toggle Inf speed" },
    { keys: "E", description: "Next number mode" },
    { keys: "Shift + E", description: "Previous number mode" },
    { keys: "1 to =", description: "Use the current number mode" },
    { keys: "1 to 7 (Stars)", description: "Select a star color" },
    {
        keys: "- / = (Stars)",
        description: "Subtract or add a star of the selected color",
    },
    {
        keys: "Alt + - / = (Stars)",
        description: "Subtract or add stars in batches of 10",
    },
    {
        keys: "Alt + 8 / 9 (Celestial)",
        description: "Use celestial stars in batches of 10",
    },
    {
        keys: "Shift + 1 to =",
        description: "Simulate an action, a blasphemy or a celestial star",
    },
    { keys: "A", description: "Ascend" },
    { keys: "Z / X", description: "Undo or redo on the current turn" },
    { keys: "G", description: "Toggle the Glossary" },
    { keys: "H", description: "Toggle the History" },
    {
        keys: "C",
        description:
            "Toggle the Code panel, for unlock and setup codes (setup)",
    },
    { keys: "Q", description: "Toggle the Settings" },
    { keys: "S", description: "Toggle the match statistics (match over)" },
    { keys: "M", description: "Toggle Progression Mode (setup)" },
    {
        keys: "Esc",
        description:
            "Close a tooltip or panel, leave a step or setup option, or end a key simulation",
    },
    { keys: "K", description: "Toggle this panel" },
    { keys: "Shift + R / Click", description: "Restart the current match" },
    { keys: "Alt + R", description: "Reset the match to setup" },
    { keys: "P", description: "Toggle the Planner" },
    { keys: "↑ / ↓", description: "Browse the Planner or History steps" },
    {
        keys: "Home / End",
        description: "Go to the first or last Planner or History step",
    },
    { keys: "L", description: "Play or stop the History steps" },
    {
        keys: "B",
        description:
            "Play from the selected History step (Space continues, Esc cancels)",
    },
    { keys: "O", description: "Export the match (paused or over)" },
    { keys: "I", description: "Import a match (setup or match over)" },
    {
        keys: "Shift + O / I",
        description: "Export or import a plan (Planner open)",
    },
    {
        keys: "Space (screens)",
        description:
            "Press the main button of the welcome, continue and completion screens",
    },
    { keys: "M (welcome)", description: "Play Custom" },
    { keys: "W", description: "Toggle who starts (setup)" },
    { keys: "E (setup)", description: "Switch the selected player" },
    { keys: "↑ / ↓ (setup)", description: "Select an option of the player" },
    { keys: "← / → (setup)", description: "Change the selected option" },
    {
        keys: "R (setup)",
        description: "Randomize the attributes of the selected player",
    },
    {
        keys: "Right click (header)",
        description: "Toggle the turn timer or deathmatch (setup)",
    },
    { keys: "T", description: "Toggle the turn timer (setup)" },
    {
        keys: "Shift + T",
        description: "Toggle the turn timer settings (setup)",
    },
    {
        keys: "D",
        description:
            "Toggle deathmatch (setup) or the deathmatch penalties (match)",
    },
    {
        keys: "Shift + D",
        description: "Toggle the deathmatch settings (setup)",
    },
]);

// Color class of the actions with their own style
export const actionClassMap = {
    [actionKeys.HEAL]: "action-verdandi",
    [actionKeys.GUARD]: "action-urd",
    [actionKeys.SPECIAL_ATTACK]: "action-skuld",
    [actionKeys.DA_CAPO]: "action-sonority",
    [actionKeys.SOUND_OF_SILENCE]: "action-sonority",
    [actionKeys.LASER]: "action-overheat",
    [actionKeys.MELTDOWN]: "meltdown-button",
    [actionKeys.BABEL]: "action-sonority",
    [actionKeys.LUNAR_STRIKE]: "action-lunar lunar-scorch",
    [actionKeys.LUNAR_SHED]: "action-lunar lunar-wither",
    [actionKeys.LUNAR_GROWTH]: "action-lunar lunar-nature",
    [actionKeys.LUNAR_SMITE]: "action-lunar lunar-ash",
    [actionKeys.LUNAR_TIDE]: "action-lunar lunar-ocean",
    [actionKeys.LUNAR_SHROUD]: "action-lunar lunar-frost",
    [actionKeys.SHATTER]: "action-lunar lunar-albedo",
    [actionKeys.CHALK]: "action-lunar lunar-shattered",
    [actionKeys.CURSE]: "action-runes",
    [actionKeys.ASCEND]: "action-ascend",
    [actionKeys.JUDGEMENT]: "action-judgement",
};

// Colors that can be turned off, isWhole groups only as a group
export const BUTTON_COLOR_GROUPS = [
    {
        title: "Runes",
        actions: [
            actionKeys.GUARD,
            actionKeys.HEAL,
            actionKeys.SPECIAL_ATTACK,
            actionKeys.CURSE,
        ],
    },
    {
        title: "Lunar",
        actions: [
            actionKeys.LUNAR_STRIKE,
            actionKeys.LUNAR_SHROUD,
            actionKeys.LUNAR_GROWTH,
            actionKeys.LUNAR_SMITE,
            actionKeys.LUNAR_TIDE,
            actionKeys.LUNAR_SHED,
            actionKeys.SHATTER,
            actionKeys.CHALK,
        ],
    },
    {
        title: "Sonority",
        actions: [actionKeys.BABEL, actionKeys.SOUND_OF_SILENCE],
    },
    {
        title: "Cyborg",
        actions: [actionKeys.LASER, actionKeys.MELTDOWN],
        singles: [actionKeys.MELTDOWN],
    },
    {
        title: "Seraph",
        actions: [actionKeys.ASCEND, actionKeys.JUDGEMENT],
        singles: [actionKeys.JUDGEMENT],
    },
    {
        title: "Ascended",
        actions: [
            actionKeys.CHASTEN,
            actionKeys.SUPPLICATE,
            actionKeys.DISCERN,
            actionKeys.ATONE,
            actionKeys.TRANSCEND,
            actionKeys.ATTAIN,
        ],
        container: "ascended-button-grid",
        isWhole: true,
    },
    {
        title: "Shadow Sorcerer",
        actions: [
            actionKeys.BLACK_MAYHEM,
            actionKeys.SHADOW_MANTLE,
            actionKeys.RITUAL_OF_ASH,
            actionKeys.DARK_PROMISE,
        ],
        container: "shadow-button-grid",
        isWhole: true,
    },
];

// Example values for the colors that change during the match
export const BUTTON_COLOR_SAMPLES = {
    [actionKeys.LASER]: { [effectKeys.OVERHEAT]: constants.MAX_OVERHEAT },
    [actionKeys.BABEL]: {
        [effectKeys.SONORITY]: constants.SONORITY_HIGHER_LIMIT,
    },
    [actionKeys.SOUND_OF_SILENCE]: {
        [effectKeys.SONORITY]: constants.SONORITY_LOWER_LIMIT,
    },
    [actionKeys.CURSE]: {
        [effectKeys.RUNIC_ARRAY]: [
            runeKeys.URD,
            runeKeys.VERDANDI,
            runeKeys.SKULD,
        ],
    },
};

export const INITIAL_PERSISTENT_UI = {
    history: false,
    planner: false,
    colorfulText: true,
    coloredButtons: true,
    lethalColors: true,
    graceColors: true,
    plainActions: [],
    hoverNames: true,
    pauseOnBlur: true,
    shiftToggle: false,
    ctrlToggle: false,
    numberShortcuts: true,
    actionShortcuts: true,
    ascendShortcut: true,
    actionKeyHints: keyHintKeys.MODE,
    interactionKeyHints: keyHintKeys.MODE,
    menuKeyHints: true,
    showGithub: true,
    showVersion: true,
    chronomancerUnlocked: false,
};

export const INITIAL_GAME_SETTINGS = {
    hoverSimulations: true,
    timelineSimulations: true,
    shiftSimulations: true,
    nextRound: true,
    pauseStopsTimer: true,
    controllerChange: true,
    humanControllerChange: false,
    planner: true,
    plannerAutoPlay: true,
    plannerAi: true,
    largeImports: false,
};

// Bytes, unless large imports are on
export const MAX_IMPORT_SIZE = 1024 * 1024;

// Seconds; 0 turns the limit off
export const INITIAL_TURN_TIMER = {
    enabled: false,
    perTurn: 60,
    bank: 600,
    increment: 10,
    minTime: 5,
    extraMinTime: 10,
};

// Seconds lost for each damage or tribulation, by type
export const CHRONO_TYPES = [
    dmgTypes.PHYSICAL,
    dmgTypes.PIERCING,
    dmgTypes.TRUE,
    dmgTypes.LUNIC,
    tribulationTypes.PHYSICAL,
    tribulationTypes.MENTAL,
    tribulationTypes.SPIRITUAL,
    tribulationTypes.CELESTIAL,
];

export const INITIAL_CHRONOMANCER = {
    enabled: false,
    timeSteal: false,
    timeImmemorial: false,
    mode: chronoModeKeys.BANK,
    multipliers: Object.fromEntries(CHRONO_TYPES.map((type) => [type, 1])),
};

export const CHRONOMANCER_CODE = "CHRONOMANCER";

// Glossary entries hidden until Chronomancer is unlocked
export const CHRONOMANCER_ENTRIES = [
    effectKeys.CHRONOMANCER,
    effectKeys.TIME_IMMEMORIAL,
];

// Step or gap 0 never grows, max 0 has no limit
export const INITIAL_DEATHMATCH = {
    enabled: false,
    [deathmatchKeys.MAX_HEALTH]: {
        enabled: false,
        start: 15,
        amount: 5,
        step: 5,
        gap: 1,
        max: 50,
    },
    [deathmatchKeys.TRUE_DMG]: {
        enabled: false,
        start: 15,
        amount: 1,
        step: 1,
        gap: 1,
        max: 0,
    },
    [deathmatchKeys.FRAGILITY]: {
        enabled: true,
        start: 15,
        amount: 10,
        step: 10,
        gap: 1,
        max: 0,
        multiplier: false,
    },
    [deathmatchKeys.DAMAGE_REDUCTION]: {
        enabled: true,
        start: 15,
        amount: 10,
        step: 10,
        gap: 1,
        max: 100,
        multiplier: false,
    },
    [deathmatchKeys.TURN_TIME]: {
        enabled: true,
        start: 15,
        amount: 50,
        step: 0,
        gap: 1,
        max: 50,
    },
    [deathmatchKeys.TIME_BANK]: {
        enabled: false,
        start: 15,
        amount: 10,
        step: 10,
        gap: 1,
        max: 60,
    },
    [deathmatchKeys.BANK_INCREMENT]: {
        enabled: false,
        start: 15,
    },
};

// Display data of the deathmatch penalties
export const DEATHMATCH_PENALTIES = [
    {
        key: deathmatchKeys.MAX_HEALTH,
        descKey: effectKeys.MAX_HEALTH,
        label: "Max Health",
        desc: "Lunic Damage, % of current Max Health",
        unit: "%",
    },
    {
        key: deathmatchKeys.TRUE_DMG,
        descKey: dmgTypes.TRUE,
        label: "True Damage",
        desc: "Dealt to both players",
        unit: "",
    },
    {
        key: deathmatchKeys.FRAGILITY,
        descKey: effectKeys.FRAGILITY,
        label: "Fragility",
        desc: "Raised (Disgrace while ascended)",
        unit: "%",
    },
    {
        key: deathmatchKeys.DAMAGE_REDUCTION,
        descKey: effectKeys.DAMAGE_REDUCTION,
        label: "Damage Reduction",
        desc: "Lowered (Grace while ascended)",
        unit: "%",
        isNegative: true,
    },
    {
        key: deathmatchKeys.TURN_TIME,
        descKey: effectKeys.TURN_TIMER,
        label: "Time per turn",
        desc: "Lowered, needs the turn timer",
        unit: "%",
        isNegative: true,
    },
    {
        key: deathmatchKeys.TIME_BANK,
        descKey: effectKeys.TURN_TIMER,
        label: "Time bank",
        desc: "Seconds lost, needs the turn timer",
        unit: "s",
        isNegative: true,
    },
    {
        key: deathmatchKeys.BANK_INCREMENT,
        descKey: effectKeys.TURN_TIMER,
        label: "No bank increment",
        desc: "Disabled, needs the turn timer",
        unit: "",
    },
];

// Penalties that need the turn timer
export const DEATHMATCH_TIMED = Object.freeze([
    deathmatchKeys.TURN_TIME,
    deathmatchKeys.TIME_BANK,
    deathmatchKeys.BANK_INCREMENT,
]);

// Penalties that never go above 100%
export const DEATHMATCH_CAPPED = Object.freeze([
    deathmatchKeys.MAX_HEALTH,
    deathmatchKeys.DAMAGE_REDUCTION,
    deathmatchKeys.TURN_TIME,
]);

// === Setup Codes ===
export const SETUP_CODE_FORMAT = 2;

export const SETUP_CODE_MODES = Object.freeze({
    [sdmKeys.BEST]: "BEST",
    [sdmKeys.FULL_STR]: "STR",
    [sdmKeys.FULL_DEF]: "DEF",
    [sdmKeys.BALANCED]: "BALANCED",
});

export const SETUP_CODE_STARTS = Object.freeze({
    [whoStartsKeys.RANDOM]: "RANDOM",
    [whoStartsKeys.PLAYER_ONE]: "P1",
    [whoStartsKeys.PLAYER_TWO]: "P2",
});

// Values in the order they are written
export const SETUP_CODE_TIMER = [
    "perTurn",
    "bank",
    "increment",
    "minTime",
    "extraMinTime",
];

export const SETUP_CODE_CHRONO_MODES = Object.freeze({
    [chronoModeKeys.BANK]: "BANK",
    [chronoModeKeys.TURN]: "TURN",
    [chronoModeKeys.BOTH]: "BOTH",
});

// Options written only when they are on
export const SETUP_CODE_CHRONO_FLAGS = Object.freeze({
    timeSteal: "STEAL",
    timeImmemorial: "IMMEMORIAL",
});

export const SETUP_CODE_PENALTIES = Object.freeze({
    [deathmatchKeys.MAX_HEALTH]: {
        name: "HP",
        fields: ["start", "amount", "step", "gap", "max"],
    },
    [deathmatchKeys.TRUE_DMG]: {
        name: "TRUE",
        fields: ["start", "amount", "step", "gap", "max"],
    },
    [deathmatchKeys.FRAGILITY]: {
        name: "FRAG",
        fields: ["start", "amount", "step", "gap", "max"],
        hasMultiplier: true,
    },
    [deathmatchKeys.DAMAGE_REDUCTION]: {
        name: "DR",
        fields: ["start", "amount", "step", "gap", "max"],
        hasMultiplier: true,
    },
    [deathmatchKeys.TURN_TIME]: {
        name: "TIME",
        fields: ["start", "amount", "step", "gap", "max"],
    },
    [deathmatchKeys.TIME_BANK]: {
        name: "BANK",
        fields: ["start", "amount", "step", "gap", "max"],
    },
    [deathmatchKeys.BANK_INCREMENT]: { name: "INC", fields: ["start"] },
});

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

export const MAX_UNDO_DEPTH = 99;

export const choirMap = {
    [choirKeys.NONE]: {
        name: "Fallen",
        color: "#5d4108",
        glow: "rgba(100, 72, 12, 0.3)",
    },
    [choirKeys.FIRST]: {
        name: "First",
        color: "#6e5210",
        glow: "rgba(110, 82, 16, 0.3)",
    },
    [choirKeys.SECOND]: {
        name: "Second",
        color: "#856314",
        glow: "rgba(133, 99, 20, 0.4)",
    },
    [choirKeys.THIRD]: {
        name: "Third",
        color: "#9c7418",
        glow: "rgba(156, 116, 24, 0.4)",
    },
    [choirKeys.FOURTH]: {
        name: "Fourth",
        color: "#b3851c",
        glow: "rgba(179, 133, 28, 0.5)",
    },
    [choirKeys.FIFTH]: {
        name: "Fifth",
        color: "#caa620",
        glow: "rgba(202, 166, 32, 0.5)",
    },
    [choirKeys.SIXTH]: {
        name: "Sixth",
        color: "#e1b724",
        glow: "rgba(225, 183, 36, 0.6)",
    },
    [choirKeys.SEVENTH]: {
        name: "Seventh",
        color: "#f8c828",
        glow: "rgba(248, 200, 40, 0.7)",
    },
    [choirKeys.EIGHTH]: {
        name: "Eighth",
        color: "#ffe159",
        glow: "rgba(255, 225, 89, 0.8)",
    },
    [choirKeys.NINTH]: {
        name: "Ninth",
        color: "#ffffff",
        glow: "rgba(255, 215, 0, 0.95)",
    },
};

export const STATE_BADGE_KEYS = [
    effectKeys.UMBRAL_CORE,
    effectKeys.RESONANT,
    effectKeys.ARMORED_DEPLOYMENT,
    effectKeys.WEAPONS_DEPLOYED,
    effectKeys.THERMAL_OVERLOAD,
    effectKeys.GUARDING_STATE,
    effectKeys.CEREMONIAL,
    effectKeys.RADIANT,
    effectKeys.DARK_EMBRACE,
    effectKeys.DIMMING_DARKNESS,
    effectKeys.STARGAZER,
    effectKeys.SELENIAN,
    effectKeys.PRISMATIC,
    effectKeys.BLEAK_DECEPTION,
    effectKeys.MOON_DEW,
    effectKeys.VISIONARY,
    effectKeys.EVENT_HORIZON,

    effectKeys.ASCENDANCE_OF_SPIRIT,
    effectKeys.BOUNDARY_OF_SELF,
    effectKeys.IMMACULATE,
    effectKeys.CUTOFF_WINGS,
    effectKeys.ANOINTED_PROXY,
    effectKeys.ABANDONED_BY_GRACE,

    effectKeys.GIBBOUS,
    effectKeys.TUTORIAL,
    effectKeys.TIME_IMMEMORIAL,
];

export const progressUnlockMap = Object.freeze({
    ["WARLOCK"]: aiKeys.WARLOCK,
    ["BLOODKNIGHT"]: aiKeys.BLOODKNIGHT,
    ["PALADIN"]: aiKeys.PALADIN,
    ["AUGUR"]: aiKeys.AUGUR,
    ["SHADOW SORCERER"]: aiKeys.SHADOW_SORCERER,
    ["CYBORG"]: aiKeys.CYBORG,
    ["MAESTRO"]: aiKeys.MAESTRO,
    ["LUNATIC"]: aiKeys.LUNATIC,
    ["VOYAGER"]: aiKeys.VOYAGER,
    ["SERAPH"]: aiKeys.SERAPH,
});

export const CELESTIAL_KEYS = [
    effectKeys.STARS_OF_GENESIS,
    effectKeys.STARS_OF_APOCALYPSE,
];

export const COMMAND_KIND_LABELS = {
    [commandKeys.USE_ACTION]: "Action",
    [commandKeys.SET_ELEMENT]: "Element",
    [commandKeys.ASSIGN_STARS]: "Stars",
    [commandKeys.SET_CONSTELLATION]: "Constellation",
    [commandKeys.TOGGLE_EDICT]: "Edict",
    [commandKeys.EXPUNGE_BLAS]: "Blasphemy",
    [commandKeys.USE_CELESTIAL_STARS]: "Celestial Stars",
};

// Maps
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

export const blasphemySymbolMap = {
    [blasphemyKeys.YESTERDAY]: "ל",
    [blasphemyKeys.TODAY]: "ת",
    [blasphemyKeys.TOMORROW]: "ק",
};
