import {
    ENTRY_GROUPS,
    coloredStars,
    roundPhasesMap,
    subphaseDescKeys,
} from "./constants.js";
import { entryTexts, interfaceText } from "./language.js";
import { commandKeys, effectKeys, eventKeys, starfallPhases } from "./enums.js";
import { formatText } from "./general.js";

// Type and text of every Glossary entry
export const DESCRIPTIONS = {};
// Group of every Glossary entry
export const entryGroupMap = {};
for (const [group, entries] of Object.entries(ENTRY_GROUPS)) {
    for (const [key, type] of Object.entries(entries)) {
        DESCRIPTIONS[key] = { ...entryTexts[key], type };
        entryGroupMap[key] = group;
    }
}

// Combine all entries values (as an array without their keys)
const allEntries = [...Object.entries(DESCRIPTIONS)];

// Entries by name, matched exactly outside braces
export const keywordDictionary = {};
// Entries by lowercase term, matched inside braces
export const termDictionary = {};
for (const [originalKey, entry] of allEntries) {
    const { name, description, unlockedDescription, interaction, type } = entry;
    const linked = {
        name,
        description,
        unlockedDescription,
        interaction,
        type,
        originalKey,
    };
    keywordDictionary[name] = linked;
    for (const term of entry.terms ?? []) {
        termDictionary[term.toLowerCase()] = linked;
    }
}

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

// Description of an entry, with the Chronomancer entries once unlocked
export function getDescription(entry, isChronoUnlocked) {
    return (isChronoUnlocked && entry.unlockedDescription) || entry.description;
}

export function getKeyName(key) {
    return DESCRIPTIONS[key]?.title ?? String(key);
}

export function getCellLabel(cell) {
    if (!cell?.phase) {
        return "";
    }
    return formatText(interfaceText.common.roundPhase, {
        round: cell.round,
        phase: roundPhasesMap[cell.phase]?.name ?? cell.phase,
    });
}

export function getSubphaseLabel(cell) {
    if (!cell?.sub) {
        return roundPhasesMap[cell?.phase]?.name ?? "";
    }
    if (subphaseDescKeys[cell.sub]) {
        return getKeyName(subphaseDescKeys[cell.sub]);
    }
    return cell.sub === starfallPhases.STARFALL_INIT
        ? interfaceText.phases.starfallStart
        : cell.sub === starfallPhases.STARFALL_END
          ? interfaceText.phases.starfallEnd
          : cell.sub;
}

export function describeEvent(event) {
    switch (event?.event) {
        case eventKeys.USE_ACTION:
            return getKeyName(event.action);
        case eventKeys.FAILED_ACTION:
            return formatText(interfaceText.commands.failed, {
                action: getKeyName(event.action),
            });
        case eventKeys.SET_ELEMENT:
            return formatText(interfaceText.commands.element, {
                element: getKeyName(event.element),
            });
        case eventKeys.SET_EDICT:
            return formatText(
                event.enabled
                    ? interfaceText.commands.enableEdict
                    : interfaceText.commands.disableEdict,
                { edict: getKeyName(event.edict) },
            );
        case eventKeys.SET_CONSTELLATION:
            return getKeyName(event.constellation);
        case eventKeys.USE_CELESTIAL_STARS:
            return `${getKeyName(event.starKey)} (${event.amount})`;
        case eventKeys.EXPUNGE_BLASPHEMY:
            return formatText(interfaceText.commands.expunge, {
                blasphemy: getKeyName(event.blasphemy),
            });
        case eventKeys.CHANGE_CONTROLLER:
            return formatText(interfaceText.commands.controller, {
                controller: getKeyName(event.controller),
            });
        default:
            return "";
    }
}

export function describeCommand(command, codex = []) {
    switch (command?.type) {
        case commandKeys.USE_ACTION:
            return getKeyName(command.field);
        case commandKeys.SET_ELEMENT:
            return formatText(interfaceText.commands.element, {
                element: getKeyName(command.field),
            });
        case commandKeys.ASSIGN_STARS: {
            const parts = Object.values(coloredStars)
                .filter(({ star }) => command.field[star] > 0)
                .map(
                    ({ star }) => `${command.field[star]} ${getKeyName(star)}`,
                );
            return formatText(interfaceText.commands.stars, {
                stars: parts.join(", ") || interfaceText.commands.none,
            });
        }
        case commandKeys.SET_CONSTELLATION:
            return getKeyName(command.field);
        case commandKeys.TOGGLE_EDICT:
            return formatText(interfaceText.commands.toggleEdict, {
                edict: getKeyName(command.field),
            });
        case commandKeys.SET_EDICTS: {
            const enabled = Object.entries(command.field)
                .filter(([, on]) => on)
                .map(([edict]) => getKeyName(edict));
            return formatText(interfaceText.commands.edicts, {
                edicts: enabled.join(", ") || interfaceText.commands.none,
            });
        }
        case commandKeys.EXPUNGE_BLAS:
            return formatText(interfaceText.commands.expunge, {
                blasphemy: getKeyName(codex[command.field]),
            });
        case commandKeys.USE_CELESTIAL_STARS: {
            const amount =
                command.amount === undefined || command.amount === Infinity
                    ? interfaceText.commands.all
                    : command.amount;
            return `${getKeyName(command.field)} (${amount})`;
        }
        default:
            return interfaceText.commands.unknown;
    }
}
