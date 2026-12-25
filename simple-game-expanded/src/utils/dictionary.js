import {
    ENTRY_GROUPS,
    coloredStars,
    roundPhasesMap,
    subphaseDescKeys,
} from "./constants.js";
import { commandKeys, effectKeys, eventKeys, starfallPhases } from "./enums.js";
import en from "../locales/en.json";

export const interfaceText = en.interface;

// Type and text of every Glossary entry
export const DESCRIPTIONS = {};
// Group of every Glossary entry
export const entryGroupMap = {};
for (const [group, entries] of Object.entries(ENTRY_GROUPS)) {
    for (const [key, type] of Object.entries(entries)) {
        DESCRIPTIONS[key] = { ...en.entries[group][key], type };
        entryGroupMap[key] = group;
    }
}

// Combine all entries values (as an array without their keys)
const allEntries = [...Object.entries(DESCRIPTIONS)];

// Generate a dict with the names as keys
// reduce loops through the array and accumulates the entries generated in acc
export const keywordDictionary = allEntries.reduce((acc, entry) => {
    acc[entry[1].name] = {
        description: entry[1].description,
        type: entry[1].type,
        originalKey: entry[0],
    };
    return acc;
}, {});

// Sort by length for the correct parsing
export const sortedKeywordList = Object.keys(keywordDictionary).sort(
    (a, b) => b.length - a.length,
);

// Rounding entry of each marker
export const roundingMarkerMap = {
    "⌊": effectKeys.ROUNDED_DOWN,
    "⌈": effectKeys.ROUNDED_UP,
};

// Captures the marked chunks with their markers
export const markerRegex = /(⌊[^⌋]*⌋|⌈[^⌉]*⌉|\{[^}]*\})/g;

export function removeMarkers(text) {
    return text.replace(/[⌊⌋⌈⌉{}]/g, "");
}

export function getKeyName(key) {
    return DESCRIPTIONS[key]?.title ?? String(key);
}

export function getCellLabel(cell) {
    if (!cell?.phase) {
        return "";
    }
    return `Round ${cell.round} · ${roundPhasesMap[cell.phase]?.name ?? cell.phase}`;
}

export function getSubphaseLabel(cell) {
    if (!cell?.sub) {
        return roundPhasesMap[cell?.phase]?.name ?? "";
    }
    if (subphaseDescKeys[cell.sub]) {
        return getKeyName(subphaseDescKeys[cell.sub]);
    }
    return cell.sub === starfallPhases.STARFALL_INIT
        ? "STARFALL START"
        : cell.sub === starfallPhases.STARFALL_END
          ? "STARFALL END"
          : cell.sub;
}

export function describeEvent(event) {
    switch (event?.event) {
        case eventKeys.USE_ACTION:
            return getKeyName(event.action);
        case eventKeys.FAILED_ACTION:
            return `${getKeyName(event.action)} (failed)`;
        case eventKeys.SET_ELEMENT:
            return `Element: ${getKeyName(event.element)}`;
        case eventKeys.SET_EDICT:
            return `${event.enabled ? "Enable" : "Disable"} ${getKeyName(event.edict)}`;
        case eventKeys.SET_CONSTELLATION:
            return getKeyName(event.constellation);
        case eventKeys.USE_CELESTIAL_STARS:
            return `${getKeyName(event.starKey)} (${event.amount})`;
        case eventKeys.EXPUNGE_BLASPHEMY:
            return `Expunge ${getKeyName(event.blasphemy)}`;
        case eventKeys.CHANGE_CONTROLLER:
            return `Controller: ${getKeyName(event.controller)}`;
        default:
            return "";
    }
}

export function describeCommand(command, codex = []) {
    switch (command?.type) {
        case commandKeys.USE_ACTION:
            return getKeyName(command.field);
        case commandKeys.SET_ELEMENT:
            return `Element: ${getKeyName(command.field)}`;
        case commandKeys.ASSIGN_STARS: {
            const parts = Object.values(coloredStars)
                .filter(({ star }) => command.field[star] > 0)
                .map(
                    ({ star }) => `${command.field[star]} ${getKeyName(star)}`,
                );
            return `Stars: ${parts.length > 0 ? parts.join(", ") : "none"}`;
        }
        case commandKeys.SET_CONSTELLATION:
            return getKeyName(command.field);
        case commandKeys.TOGGLE_EDICT:
            return `Toggle ${getKeyName(command.field)}`;
        case commandKeys.SET_EDICTS: {
            const enabled = Object.entries(command.field)
                .filter(([, on]) => on)
                .map(([edict]) => getKeyName(edict));
            return `Edicts: ${enabled.length > 0 ? enabled.join(", ") : "none"}`;
        }
        case commandKeys.EXPUNGE_BLAS:
            return `Expunge ${getKeyName(codex[command.field]) ?? command.field}`;
        case commandKeys.USE_CELESTIAL_STARS: {
            const amount =
                command.amount === undefined || command.amount === Infinity
                    ? "all"
                    : command.amount;
            return `${getKeyName(command.field)} (${amount})`;
        }
        default:
            return "Unknown";
    }
}
