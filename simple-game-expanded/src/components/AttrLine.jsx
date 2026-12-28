import "./AttrLine.css";

import {
    effectKeys,
    elementalKeys,
    runeKeys,
    sdmKeys,
    turnStatus,
} from "../utils/enums";
import {
    countRunes,
    getEntityDef,
    getEntityStr,
    getSetupCursor,
    isElementActive,
} from "../utils/entities";

import { constants, OVERHEAT_GRADIENT } from "../utils/constants";
import { interfaceText } from "../utils/language";
import { sampleGradient, formatText } from "../utils/general";
import { useUI } from "../contexts/UIContext";
import { useGame } from "../contexts/GameContext";

const EFFECT_COLORS = {
    URD: "var(--color-rune-urd)",
    VERDANDI: "var(--color-rune-verdandi)",
    SKULD: "var(--color-rune-skuld)",
    SCORCH: "var(--scorch-color)",
    CRIMSON_CONSTELLATION: "#dc143c",
    AZURE_CONSTELLATION: "#00bfff",
    CONSTELLATION: "#DAA520",
    DIVINE_SPARK: "#ffd93b",
    BLOOD_SACRIFICE: "#da291c",
    PAST_MEMORIES: "#c58bff",
    IRRADIATION: "#1e88e5",
};

const gettersMap = {
    str: getEntityStr,
    def: getEntityDef,
};

function getStatColors(attr, entity) {
    if (!entity) {
        return [];
    }

    const colors = [];

    if (attr === "str") {
        if (countRunes(entity[effectKeys.RUNIC_ARRAY], runeKeys.VERDANDI) > 0) {
            colors.push(EFFECT_COLORS.VERDANDI);
        }
        if (entity[effectKeys.IRRADIATION] > 0) {
            colors.push(EFFECT_COLORS.IRRADIATION);
        }
        if (entity[effectKeys.OVERHEAT] > 0) {
            colors.push(
                sampleGradient(
                    OVERHEAT_GRADIENT,
                    entity[effectKeys.OVERHEAT] / constants.MAX_OVERHEAT,
                ),
            );
        }
        if (entity[effectKeys.BLOOD_SACRIFICE] > 0) {
            colors.push(EFFECT_COLORS.BLOOD_SACRIFICE);
        }
        if (entity[effectKeys.PAST_MEMORIES] > 0) {
            colors.push(EFFECT_COLORS.PAST_MEMORIES);
        }
        if (
            isElementActive(entity, elementalKeys.SCORCH) &&
            entity[effectKeys.MOONLIGHT] > 0
        ) {
            colors.push(EFFECT_COLORS.SCORCH);
        }
        if (entity[effectKeys.CRIMSON_CONSTELLATION] > 0) {
            colors.push(EFFECT_COLORS.CRIMSON_CONSTELLATION);
        }
        if (entity[effectKeys.CONSTELLATION] > 0) {
            colors.push(EFFECT_COLORS.CONSTELLATION);
        }
        if (
            entity[effectKeys.DIVINE_SPARK] >=
            constants.DIVINE_SPARK_STR_CONVERSION
        ) {
            colors.push(EFFECT_COLORS.DIVINE_SPARK);
        }
    }

    if (attr === "def") {
        if (
            isElementActive(entity, elementalKeys.SCORCH) &&
            entity[effectKeys.MOONLIGHT] > 1
        ) {
            colors.push(EFFECT_COLORS.SCORCH);
        }
        if (entity[effectKeys.BLOOD_SACRIFICE] > 1) {
            colors.push(EFFECT_COLORS.BLOOD_SACRIFICE);
        }
        if (countRunes(entity[effectKeys.RUNIC_ARRAY], runeKeys.URD) > 0) {
            colors.push(EFFECT_COLORS.URD);
        }
        if (entity[effectKeys.IRRADIATION] > 0) {
            colors.push(EFFECT_COLORS.IRRADIATION);
        }
        if (entity[effectKeys.AZURE_CONSTELLATION] > 0) {
            colors.push(EFFECT_COLORS.AZURE_CONSTELLATION);
        }
        if (entity[effectKeys.CONSTELLATION] > 1) {
            colors.push(EFFECT_COLORS.CONSTELLATION);
        }
        if (entity.states[effectKeys.RADIANT]) {
            colors.push(EFFECT_COLORS.DIVINE_SPARK);
        }
    }

    return colors;
}

export default function AttrLine({ attr, entityKey }) {
    const { game, handleUpdateStatsPoints } = useGame();
    const { setupCursor } = useUI();

    const entity = game.entities[entityKey];
    const simEntity = game?.simGame?.entities?.[entityKey];
    const battleState = game.status;

    const realVal = gettersMap[attr](entity);
    const simVal = simEntity ? gettersMap[attr](simEntity) : realVal;
    const isValChanged = simEntity && simVal !== realVal;
    const displayVal = simEntity ? simVal : realVal;

    const activeEntity = simEntity || entity;
    const activeColors = getStatColors(attr, activeEntity);

    let specialClass = "";
    let customStyle = undefined;

    if (activeColors.length === 1) {
        customStyle = { color: activeColors[0] };
    } else if (activeColors.length > 1) {
        specialClass = "attr-multi-gradient";
        customStyle = {
            backgroundImage: `linear-gradient(90deg, ${activeColors.join(", ")})`,
        };
    }

    const showControls =
        entity.statDistributionMode === sdmKeys.CUSTOM &&
        battleState === turnStatus.SETUP;

    const cursor = getSetupCursor(game, setupCursor);
    const isSelected =
        cursor?.entityKey === entityKey && cursor.option === attr;

    return (
        <div
            className={`status-line-container${
                isSelected ? " setup-selected" : ""
            }`}
        >
            {showControls ? (
                <p className="changeable-status" data-tooltip={attr}>
                    {`${interfaceText.common.attributes[attr]}: ${displayVal}`}
                </p>
            ) : (
                <p className="non-changeable-status" data-tooltip={attr}>
                    {`${interfaceText.common.attributes[attr]}: `}
                    <span
                        className={`${specialClass} ${
                            isValChanged ? "is-preview" : ""
                        }`}
                        style={customStyle}
                    >
                        {displayVal}
                    </span>
                </p>
            )}

            {showControls && (
                <div className="point-assign-container">
                    <button
                        aria-label={formatText(
                            interfaceText.setup.lowerAttribute,
                            {
                                attribute:
                                    interfaceText.common.attributes[attr],
                            },
                        )}
                        className="btn-main"
                        onClick={() => {
                            handleUpdateStatsPoints(entityKey, attr, -1);
                        }}
                        disabled={entity.attributes[attr].points <= 0}
                    >
                        -
                    </button>

                    <p>{entity.attributes[attr].points}</p>

                    <button
                        aria-label={formatText(
                            interfaceText.setup.raiseAttribute,
                            {
                                attribute:
                                    interfaceText.common.attributes[attr],
                            },
                        )}
                        className="btn-main"
                        onClick={() => {
                            handleUpdateStatsPoints(entityKey, attr, 1);
                        }}
                        disabled={entity.unspentPoints <= 0}
                    >
                        +
                    </button>
                </div>
            )}
        </div>
    );
}
