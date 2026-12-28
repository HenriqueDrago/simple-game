export const turnStatus = Object.freeze({
    SETUP: "setup",
    VICTORY: "victory",
    DEFEAT: "defeat",
    DRAW: "draw",
    ONGOING: "ongoing",
    ROUND_TRANSITION: "roundTrans",
    STARFALL_TRANSITION: "starfallTrans",
});

export const roundPhases = Object.freeze({
    ROUND_START: "roundStart",
    PLAYER_ONE_TURN: "p1turn",
    PLAYER_TWO_TURN: "p2turn",

    P1_STARS_TURN: "p1starfall",
    MOON_TURN: "moonPhaseTurn",
    P2_STARS_TURN: "p2Starfall",

    P1_SINGULARITY: "p1Singularity",
    P2_SINGULARITY: "p2Singularity",

    RECKONING: "reckoning",
    ANOINTMENT: "anointment",
    P1_PROSECUTION: "p1Trial",
    P2_PROSECUTION: "p2Trial",

    ROUND_END: "roundEnd",
});

export const entityKeys = Object.freeze({
    PLAYER_ONE: "p1",
    PLAYER_TWO: "p2",
});

export const aiKeys = Object.freeze({
    HUMAN: "human",
    SIMPLE: "simple",
    BLOODKNIGHT: "bloodknight",
    WARLOCK: "warlock",
    PALADIN: "paladin",
    AUGUR: "augur",
    SHADOW_SORCERER: "shadowSorcerer",
    CYBORG: "cyborg",
    MAESTRO: "maestro",
    LUNATIC: "lunatic",
    VOYAGER: "voyager",
    SERAPH: "seraph",
});

export const sdmKeys = Object.freeze({
    CUSTOM: "custom",
    BEST: "best",
    FULL_DEF: "fullDef",
    FULL_STR: "fullStr",
    BALANCED: "balanced",
});

export const elementalKeys = Object.freeze({
    DULLED: "dull",

    NATURE: "nature",
    FROST: "frost",
    SCORCH: "scorch",

    OCEAN: "ocean",
    ASH: "ash",
    WITHER: "wither",

    ALBEDO: "albedo",

    SHATTERED: "shattered",
});

export const whoStartsKeys = Object.freeze({
    RANDOM: 0,
    PLAYER_ONE: entityKeys.PLAYER_ONE,
    PLAYER_TWO: entityKeys.PLAYER_TWO,
});

export const dmgTypes = Object.freeze({
    PHYSICAL: "phys",
    PIERCING: "pierce",
    TRUE: "true",
    LUNIC: "lunic",
});

export const actionKeys = Object.freeze({
    ATTACK: "attack",
    HEAL: "heal",
    GUARD: "guard",
    SPECIAL_ATTACK: "spAtk",
    SACRIFICE: "sacrifice",

    AEGIS: "aegis",
    SHADOW_PACT: "shadowPact",
    BLACK_MAYHEM: "blackMayhem",
    SHADOW_MANTLE: "shadowMantle",
    RITUAL_OF_ASH: "ritualOfAsh",
    DARK_PROMISE: "darkPromise",
    ATTUNE: "attune",
    DA_CAPO: "daCapo",
    SOUND_OF_SILENCE: "soundOfSilence",
    DEPLOY: "deploy",
    LASER: "laser",
    MELTDOWN: "meltdown",
    BABEL: "babel",
    CHART: "chart",

    REFRACT: "refract",
    MIRROR: "mirror",
    LUNAR_STRIKE: "lunarStrike",
    LUNAR_SHED: "lunarShed",
    LUNAR_GROWTH: "lunarGrowth",
    LUNAR_SMITE: "lunarSmite",
    LUNAR_TIDE: "lunarTide",
    LUNAR_SHROUD: "lunarShroud",
    SHATTER: "shatter",
    CHALK: "chalk",

    CARVE: "carve",
    CURSE: "curse",

    // Seraph
    ASCEND: "ascend",
    TRANSCEND: "transcend",
    ATTAIN: "attain",
    CHASTEN: "chasten",
    SUPPLICATE: "supplicate",
    DISCERN: "discern",
    ATONE: "atone",
    JUDGEMENT: "judgement",
});

export const effectKeys = Object.freeze({
    PERCEPTION: "perception",
    CHARGE_BARRIER: "chargeBarrier",
    INTUITION: "intuition",
    UNRELENTING_SHADOWS: "unrelentingShadows",
    MAX_UNRELENTING_SHADOWS: "maxUnrelentingShadows",
    TUTORIAL: "tutorial",
    GUARDING_STATE: "guarding",
    MANA_OVERFLOW: "manaOverflow",
    RADIANCE: "radiance",
    RESOURCES: "resources",
    UMBRAL_CORE: "umbralCore",
    SHADOWFLAME: "shadowflame",
    DARK_EMBRACE: "darkEmbrace",
    LINGERING_EMBER: "lingeringEmber",
    DIMMING_DARKNESS: "dimmingDarkness",
    CINDERS: "cinders",
    RADIANT: "radiant",
    BLOOD_SACRIFICE: "bloodSacrifice",
    PERMAFROST: "permafrost",
    FRIGID_BLOOD: "frigidBlood",
    SONORITY: "sonority",
    RESONANT: "resonant",
    HALO: "halo",
    CEREMONIAL: "ceremonial",

    GIBBOUS: "gibbous",

    ARMORED_DEPLOYMENT: "deployment",
    WEAPONS_DEPLOYED: "weaponsDeployed",
    OVERHEAT: "currOverheat",
    THERMAL_OVERLOAD: "thermalOverload",
    BLEAK_DECEPTION: "bleakDeception",
    HEALTH: "currHp",
    MANA: "currMana",
    MAX_MANA: "maxMana",
    MAX_HEALTH: "maxHp",
    STR: "str",
    DEF: "def",
    DAMAGE_REDUCTION: "dr",
    WHITE_STAR: "white",
    GRAY_STAR: "gray",
    RED_STAR: "red",
    ORANGE_STAR: "orange",
    YELLOW_STAR: "yellow",
    GREEN_STAR: "green",
    BLUE_STAR: "blue",
    INDIGO_STAR: "indigo",
    VIOLET_STAR: "violet",
    STARDUST: "stardust",
    STARGAZER: "stargazer",
    STARFALL: "starfall",
    FRACTURED_DOME: "fracturedDome",
    RED_STARFALL: "redStarfall",
    ORANGE_STARFALL: "orangeStarfall",
    YELLOW_STARFALL: "yellowStarfall",
    GREEN_STARFALL: "greenStarfall",
    BLUE_STARFALL: "blueStarfall",
    INDIGO_STARFALL: "indigoStarfall",
    VIOLET_STARFALL: "violetStarfall",

    DIVINE_SPARK: "currDivineSpark",
    FLAME_OF_DIVINITY: "flameOfDivinity",

    DYNAMO: "dynamo",
    ENERGY_LEVEL: "energyLevel",
    MIRRORED_MOON: "mirrorMoon",
    MOONLIGHT: "moonlight",
    ELEMENTAL_CRYSTALS: "elementalCrystals",
    SELENIAN: "selenian",
    LUNACY: "lunacy",
    REFRACTED_DIVINITY: "refractedDivinity",
    PRISMATIC: "prismatic",
    MYCELIUM: "mycelium",
    MOONSHINE: "moonshine",
    THIN_ICE: "thinIce",
    MOONLIT_TEARS: "moonlitTears",
    SILVER_BLOOD: "silverBlood",
    MOON_DEW: "moonDew",
    TURN: "turn",
    ROUND: "round",
    ACTIONS: "actions",
    UPKEEP: "upkeep",
    PLAN: "plan",
    COMMIT: "commit",
    MANA_IMBALANCE: "manaImbalance",

    OFFENSIVE_ACTIONS: "offensiveActions",
    DEFENSIVE_ACTIONS: "defensiveActions",
    TRANSFORMATIVE_ACTIONS: "transformativeActions",

    MOON_PHASE: "moonPhase",

    FRAGILITY: "fragility",
    DAMAGE_BONUS: "dmgBonus",
    WEAKNESS: "weakness",
    EFFECTIVE_DEF: "effectiveDef",
    FUNERARY_URN: "funeraryUrn",

    HARMONY: "harmony",
    DISSONANCE: "dissonance",

    STARGATE: "starblight",
    CONSTELLATION: "constellation",
    CRIMSON_CONSTELLATION: "crimsonConstellation",
    AZURE_CONSTELLATION: "azureConstellation",

    FAULTY_FIRMAMENT: "faultyFirmament",

    GRAVITATION: "gravitation",
    SINGULARITY: "singularity",

    // Runic Array
    RUNES: "runes",
    RUNIC_ARRAY: "runicArray",
    VISIONARY: "visionary",
    RECOLLECTION: "recollection",
    PRECOGNITION: "precognition",
    PAST_MEMORIES: "pastMemories",
    CONJECTURE: "conjecture",
    BAD_OMEN: "badOmen",
    PROPHECY_OF_DOOM: "prophecyOfDoom",

    PREMONITION: "premonition",

    EVENT_HORIZON: "eventHorizon",

    SIMPLE_GAME: "simpleGame",
    CONTROLLER: "controller",
    PROGRESSION_MODE: "progressMode",
    MATCH: "match",
    GAME_OVER: "gameOver",
    CONDITION: "condition",
    STATISTICS: "statistics",
    MATCH_FILE: "matchFile",
    SETUP_CODE: "setupCode",
    SETTINGS: "settings",
    SHORTCUTS: "shortcuts",
    TURN_TIMER: "turnTimer",
    TIMEOUT: "timeout",
    FULL_TIMEOUT: "fullTimeout",
    DEATHMATCH: "deathmatch",
    CHRONOMANCER: "chronomancer",
    TIME_IMMEMORIAL: "timeImmemorial",

    IRRADIATION: "irradiation",

    // Seraph
    ENLIGHTENMENT: "currEnlightenment",
    MAX_ENLIGHTENMENT: "maxEnlightenment",
    REVELATION: "revelation",
    PROVIDENCE: "providence",
    FORTITUDE: "fortitude",
    ASCENDANCE_OF_SPIRIT: "ascendanceOfSpirit",

    INSIGHT: "insight",
    TARNISHED_SIN: "tarnishedSin",
    TAINTED_SOUL: "taintedSoul",
    EMPYREAN_VIRTUE: "empyreanVirtue",
    ABANDONED_BY_GRACE: "abandonedByGrace",
    EYE_OF_HEAVENS: "eyeOfHeavens",
    ANOINTED_PROXY: "anointedProxy",
    BOUNDARY_OF_SELF: "boundaryOfSelf",
    CUTOFF_WINGS: "cutoffWings",
    INTEGRITY: "integrity",
    DEFILEMENT: "defilement",
    MALEDICTION: "malediction",
    BENEDICTION: "benediction",
    GRACE: "grace",
    DISGRACE: "disgrace",
    SANCTUARY: "sanctuary",
    SACRILEGE: "sacrilege",
    IMMACULATE: "immaculate",
    SACRED_FLAMES: "sacredFlames",
    HALLOWED_ECHOES: "hallowedEchoes",
    CODEX_OF_BLASPHEMY: "codexOfBlasphemy",

    STARS_OF_APOCALYPSE: "starsOfApocalypse",
    STARS_OF_GENESIS: "starsOfGenesis",
    BURDEN_OF_STIGMA: "burdenOfStigma",
    MARTYR: "martyr",
    PROSECUTION: "trial",
    INSPIRATION: "inspiration",

    MOTES_OF_RUIN: "moteRuin",
    MOTES_OF_CREATION: "moteCreation",
    PENITENCE: "penitence",

    // other
    TURN_START: "turnStart",
    ACTIVE_PHASE: "activePhase",
    TURN_END: "turnEnd",
    COMBAT_INTERACTIONS: "combatInteractions",
    EXTRA_TURN: "extraTurn",
    FREE_ACTION: "freeAction",
    ROUNDED_DOWN: "roundedDown",
    ROUNDED_UP: "roundedUp",
    FOR_EVERY: "forEvery",
    ENTITY: "entity",
    CAP: "capResource",
    FILL: "fillResource",
    MISSING: "missingAmount",
    CURRENT: "currentAmount",
    TOTAL: "totalAmount",
    BASE: "baseAmount",
    FINAL: "finalAmount",
    SUPPRESSION: "suppression",
    CLOGGED: "clogged",
    AUGMENTED: "augmented",
    BATTLEFIELD: "battlefield",
    TOOLTIPS: "tooltips",
    GLOSSARY: "glossary",
    SIMULATION: "simulation",
    TIMELINE: "timeline",
    PLANNER: "planner",
    HISTORY: "history",
});

export const runeKeys = Object.freeze({
    EMPTY: "empty",
    URD: "urd",
    VERDANDI: "verdandi",
    SKULD: "skuld",
});

export const moonKeys = Object.freeze({
    HIDDEN: "hidden",
    WAXING: "waxing",
    WANING: "waning",
    BLOODSTAINED: "bloodstained",
    CORONAL: "coronal",
});

export const entryTypes = Object.freeze({
    ACTION: "action",
    STATE: "state",
    DAMAGE_TYPE: "damageType",
    FIELD_EFFECT: "fieldEffect",
    MECHANIC: "mechanic",
    ATTRIBUTES: "stat",
    MITIGATION_RESOURCE: "mitigationResource",
    FREE_RESOURCE: "freeResource",
    LIMITED_RESOURCE: "limitedResource",
    CATEGORY: "category",
    BATTLE_PHASE: "battlePhase",
    FIXED_RESOURCE: "fixedResource",
    STAR: "star",
    RANKED_RESOURCE: "rankedResource",
    OVERFLOW_RESOURCE: "overflowResource",
    DAMAGE_MODIFIERS: "damageModifiers",
    OFFENSIVE_ACTION: "offensiveActions",
    DEFENSIVE_ACTION: "defensiveActions",
    TRANSFORMATIVE_ACTION: "transformativeActions",
    BASE_ATTRIBUTES: "baseStats",
    SPECIAL_ATTRIBUTES: "alternateStats",
    RUNES: "runes",
    CONTROLLER: "controller",

    TRIBULATION_TYPE: "tribulationType",
    SPIRITUAL_ORDINANCE: "spiritualOrdinance",
    BLASPHEMY: "blasphemy",
    CELESTIAL_STAR: "celestialStar",
    JOINT_RESOURCE: "jointResource",
    EDICT: "edict",
    HEAVENLY_CHOIR: "heavenlyChoir",
    RESOURCE: "resource",
});

export const starfallPhases = Object.freeze({
    STARFALL_INIT: "starfallInit",
    RED_STAR: effectKeys.RED_STAR,
    ORANGE_STAR: effectKeys.ORANGE_STAR,
    YELLOW_STAR: effectKeys.YELLOW_STAR,
    GREEN_STAR: effectKeys.GREEN_STAR,
    BLUE_STAR: effectKeys.BLUE_STAR,
    INDIGO_STAR: effectKeys.INDIGO_STAR,
    VIOLET_STAR: effectKeys.VIOLET_STAR,
    STARFALL_END: "starfallEnd",
});

export const playerTurnPhases = Object.freeze({
    UPKEEP: "upkeep",
    PLAN: "plan",
    COMMIT: "commit",
});

export const progKeys = Object.freeze({
    ALWAYS_OPEN: 0,
    DEFEATED: 1,
    OPEN_UNDEFEATED: 2,
    LOCKED: 3,
    SKIPPED: 4,
});

export const eventKeys = Object.freeze({
    BATTLE_START: "battleStart",
    ROUND_START: "roundStart",
    PLAYER_TURN_START: "playerTurnStart",
    USE_ACTION: "useAction",
    SET_ELEMENT: "setElement",
    MOON_PHASE: "moonPhase",
    STARFALL_START: "starfallStart",
    FAILED_ACTION: "failedAction",
    TOOK_DMG: "tookDmg",
    TIME_DMG: "timeDmg",
    STARFALL_SUBPHASE: "starfallSub",
    SINGULARITY: "singularity",
    PROSECUTION: "prosecution",
    GAME_OVER: "gameOver",
    SET_EDICT: "setEdict",
    USE_CELESTIAL_STARS: "useCelestialStars",
    EXPUNGE_BLASPHEMY: "expungeBlasphemy",
    SET_CONSTELLATION: "setConstellation",
    ANOINTMENT: "anointment",
    RECKONING: "reckoning",
    ADD_RUNE: "addRune",
    DETONATE_RUNE: "detonateRune",
    ADD_BLASPHEMY: "addBlasphemy",
    TIMEOUT: "timeout",
    FULL_TIMEOUT: "fullTimeout",
    DEATHMATCH: "deathmatch",
    CHANGE_CONTROLLER: "changeController",
});

export const simSourceKeys = Object.freeze({
    ACTION: "action",
    TIMELINE: "timeline",
    PLANNER: "planner",
    HISTORY: "history",
    SHIFT: "shift",
});

export const speedKeys = Object.freeze({
    ONE: "one",
    ONE_AND_HALF: "oneAndHalf",
    TWO: "two",
    FOUR: "four",
    INF: "inf",
});

export const numberModeKeys = Object.freeze({
    ACTIONS: "actions",
    ELEMENTS: "elements",
    STARS: "stars",
    EDICTS: "edicts",
});

// Attributes are setup options too, under their own keys
export const setupOptionKeys = Object.freeze({
    DISTRIBUTION: "distribution",
    CONTROLLER: "controller",
});

// Same as the names of the locale files
export const languageKeys = Object.freeze({
    EN: "en",
    PT_BR: "pt-BR",
});

export const keyHintKeys = Object.freeze({
    OFF: "off",
    CTRL: "ctrl",
    MODE: "mode",
});

export const edictKeys = Object.freeze({
    ANGELS: "angels",
    ARCHANGELS: "archangels",
    PRINCIPALITIES: "principalities",
    POWERS: "powers",
    VIRTUES: "virtues",
    DOMINIONS: "dominions",
    THRONES: "thrones",
    CHERUBIM: "cherubim",
    SERAPHIM: "seraphim",
});

export const eyeKeys = Object.freeze({
    DORMANT: "dormant",
    CLOSED: "closed",
    OPEN: "open",
});

export const tribulationTypes = Object.freeze({
    PHYSICAL: "physicalTarnishment",
    MENTAL: "piercingTarnishment",
    SPIRITUAL: "trueTarnishment",
    CELESTIAL: "lunicTarnishment",
});

export const choirKeys = Object.freeze({
    NONE: "none",
    FIRST: "first",
    SECOND: "second",
    THIRD: "third",
    FOURTH: "fourth",
    FIFTH: "fifth",
    SIXTH: "sixth",
    SEVENTH: "seventh",
    EIGHTH: "eighth",
    NINTH: "ninth",
});

export const blasphemyKeys = Object.freeze({
    NONE: "none",
    YESTERDAY: "yesterday",
    TODAY: "today",
    TOMORROW: "tomorrow",
});

export const commandKeys = Object.freeze({
    USE_ACTION: "useAction",
    ASSIGN_STARS: "assignStars",
    SET_ELEMENT: "setElement",
    USE_CELESTIAL_STARS: "celestialStars",
    SET_EDICTS: "setEdicts",
    EXPUNGE_BLAS: "expunge",
    SET_CONSTELLATION: "constellation",
    TOGGLE_EDICT: "toggleEdict",
});

export const fileKeys = Object.freeze({
    MATCH: "match",
    PLAN: "plan",
});

export const chronoModeKeys = Object.freeze({
    BANK: "bank",
    TURN: "turn",
    BOTH: "both",
});

export const deathmatchKeys = Object.freeze({
    MAX_HEALTH: "maxHealth",
    TRUE_DMG: "trueDmg",
    FRAGILITY: "fragility",
    DAMAGE_REDUCTION: "damageReduction",
    TURN_TIME: "turnTime",
    TIME_BANK: "timeBank",
    BANK_INCREMENT: "bankIncrement",
});

export const glossaryGroupKeys = Object.freeze({
    GAME: "game",
    TOOLS: "tools",
    TURNS: "turns",
    ACTIONS: "actions",
    RESOURCES: "resources",
    COMBAT: "combat",
    TERMS: "terms",
});

// Shared with other games on some sites, so every key has the prefix
export const STORAGE_PREFIX = "simple-game-hd:";

export const storageKeys = Object.freeze({
    CHECKPOINT: `${STORAGE_PREFIX}gameCheckpoint`,
    PROGRESSION: `${STORAGE_PREFIX}gameProgression`,
    SETTINGS: `${STORAGE_PREFIX}gameSettings`,
    PERSISTENT_UI: `${STORAGE_PREFIX}persistentUI`,
    TURN_CLOCKS: `${STORAGE_PREFIX}turnClocks`,
    LANGUAGE: `${STORAGE_PREFIX}language`,
});
