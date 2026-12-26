import { useRef } from "react";
import { useGame } from "../contexts/GameContext";
import { useUI } from "../contexts/UIContext";
import { presetAi } from "../utils/constants";
import { keywordDictionary } from "../utils/dictionary";
import { entryTypes, progKeys } from "../utils/enums";
import "./KeywordTooltip.css";

// Pixels the mouse can move and still click
const DRAG_DISTANCE = 4;

const entryTypeClassMap = {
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

function getEntryTypeClass(type, originalKey) {
    if (type === entryTypes.CATEGORY && entryTypeClassMap[originalKey]) {
        return entryTypeClassMap[originalKey];
    }

    return entryTypeClassMap[type] || "type-category";
}

function KeywordTooltip({
    keyword,
    type,
    depth,
    originalKey,
    color = true,
    onSelect = null,
}) {
    const { game } = useGame();
    const { handleSetTooltip } = useUI();
    const pressRef = useRef(null);

    const isLocked = () => {
        if (game.progressMode) {
            for (let ai of Object.entries(presetAi)) {
                if (
                    ai[1].desc.includes(originalKey) &&
                    game.progressStatus[ai[0]] === progKeys.LOCKED
                ) {
                    return true;
                }
            }
        }

        return false;
    };

    // Links open on release, so dragging from them selects text
    const handleClick = (e) => {
        const press = pressRef.current;
        const isDrag =
            !!press &&
            Math.hypot(e.clientX - press.x, e.clientY - press.y) >
                DRAG_DISTANCE;

        if (onSelect && !isLocked() && !isDrag) {
            onSelect(originalKey);
        }
    };

    const handleMouseDown = (e) => {
        if (onSelect && e.button === 0) {
            pressRef.current = { x: e.clientX, y: e.clientY };
            return;
        }

        if (e.button === 1 || e.button === 0) {
            e.preventDefault();
            e.stopPropagation();
            const entry = keywordDictionary[keyword];

            if (isLocked()) {
                return;
            }

            if (onSelect) {
                onSelect(originalKey);
            } else if (entry) {
                handleSetTooltip(
                    {
                        keyword: entry.name,
                        type: type,
                        description: entry.description,
                        x: e.clientX,
                        y: e.clientY,
                    },
                    depth + 1,
                );
            }
        }
    };

    const typeClass = color
        ? getEntryTypeClass(type, originalKey)
        : "no-color-keyword";

    return (
        <span
            className={`keyword-text ${typeClass} ${isLocked() ? "locked" : ""}`}
            onMouseDown={handleMouseDown}
            onClick={handleClick}
        >
            {keyword}
        </span>
    );
}

export default KeywordTooltip;
