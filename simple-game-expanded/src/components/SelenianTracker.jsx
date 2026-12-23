import { useGame } from "../contexts/GameContext";

import { canUseCombatInteractions, getEntityElement } from "../utils/entities";
import {
    effectKeys,
    elementalKeys,
    moonKeys,
    numberModeKeys,
} from "../utils/enums";
import KeyHint from "./KeyHint";
import "./SelenianTracker.css";
import { DESCRIPTIONS } from "../utils/descriptions";

const moonClassMap = {
    [moonKeys.HIDDEN]: "moon-hidden",
    [moonKeys.WAXING]: "moon-waxing",
    [moonKeys.WANING]: "moon-waning",
    [moonKeys.BLOODSTAINED]: "moon-bloodstained",
    [moonKeys.CORONAL]: "moon-coronal",
};

const labelClassMap = {
    [elementalKeys.DULLED]: "label-default",
    [elementalKeys.NATURE]: "label-nature",
    [elementalKeys.FROST]: "label-frost",
    [elementalKeys.SCORCH]: "label-scorch",
    [elementalKeys.OCEAN]: "label-ocean",
    [elementalKeys.WITHER]: "label-wither",
    [elementalKeys.ASH]: "label-ash",
    [elementalKeys.ALBEDO]: "label-albedo",
    [elementalKeys.SHATTERED]: "label-shattered",
};

function SelenianTracker({ entityKey }) {
    const { game, handleElementChange } = useGame();

    const entity = game?.entities?.[entityKey];
    const simEntity = game?.simGame?.entities?.[entityKey];

    if (!entity || !entity.states[effectKeys.SELENIAN]) {
        return null;
    }

    // Mirrored Moon Phase
    const realPhase = entity[effectKeys.MIRRORED_MOON];
    const simPhase = simEntity
        ? (simEntity?.[effectKeys.MIRRORED_MOON] ?? realPhase)
        : realPhase;

    const isPhaseChanged = simEntity && simPhase !== realPhase;
    const displayPhase = simEntity ? simPhase : realPhase;

    const moonLabel = DESCRIPTIONS[displayPhase]?.title;
    const moonClass = moonClassMap[displayPhase];

    // Elemental Crystals Mapping
    const currElement = getEntityElement(entity);
    const crystalLabel = DESCRIPTIONS[currElement]?.title;

    const labelClass = labelClassMap[currElement];

    // Determine if the crystals are in a shattered state
    const isShattered = currElement === elementalKeys.SHATTERED;

    const clickable = canUseCombatInteractions(game, entityKey);

    // Class name constructor helper
    const crystalClass = (elementKey) => {
        const isActive = entity[effectKeys.ELEMENTAL_CRYSTALS].includes(
            elementKey,
        )
            ? "active"
            : "";
        const isLocked = !clickable ? "interaction-disabled" : "";
        const shatteredState = isShattered ? "shattered-crystal" : "";

        return `${isActive} ${isLocked} ${shatteredState}`.trim();
    };

    // Moonlight
    const realAmount = entity?.[effectKeys.MOONLIGHT] ?? 0;

    const simAmount = simEntity
        ? (simEntity?.[effectKeys.MOONLIGHT] ?? realAmount)
        : realAmount;

    const isNumberChanged = simEntity && simAmount !== realAmount;
    const displayAmount = simEntity ? simAmount : realAmount;

    return (
        <div className="selenian-grid-container">
            <div
                className="graphic-column-cell"
                data-tooltip={effectKeys.MIRRORED_MOON}
            >
                <div className={`moon-orb ${moonClass}`}>
                    <div className="moon-corona" />
                    <div
                        className={`moon-sphere ${moonClass} ${
                            isPhaseChanged ? "is-preview" : ""
                        }`}
                    />
                </div>
            </div>
            <span
                className={`panel-text-label label-default ${
                    isPhaseChanged ? "is-preview" : ""
                }`}
                data-tooltip={displayPhase}
            >
                {moonLabel}
            </span>
            <span
                className={`moonlight-panel-value ${
                    isNumberChanged ? "is-preview" : ""
                }`}
                data-tooltip={effectKeys.MOONLIGHT}
            >
                {displayAmount}
            </span>

            <div
                className="graphic-column-cell"
                data-tooltip={effectKeys.ELEMENTAL_CRYSTALS}
            >
                <div className="canvas-container">
                    <button
                        className={`box box-green ${crystalClass(elementalKeys.NATURE)}`}
                        aria-label={DESCRIPTIONS[elementalKeys.NATURE].title}
                        data-tooltip={elementalKeys.NATURE}
                        onClick={() => {
                            clickable &&
                                handleElementChange(
                                    entityKey,
                                    elementalKeys.NATURE,
                                );
                        }}
                    >
                        <KeyHint
                            entityKey={entityKey}
                            mode={numberModeKeys.ELEMENTS}
                            target={elementalKeys.NATURE}
                        />
                    </button>
                    <button
                        className={`box box-cyan ${crystalClass(elementalKeys.FROST)}`}
                        aria-label={DESCRIPTIONS[elementalKeys.FROST].title}
                        data-tooltip={elementalKeys.FROST}
                        onClick={() =>
                            clickable &&
                            handleElementChange(entityKey, elementalKeys.FROST)
                        }
                    >
                        <KeyHint
                            entityKey={entityKey}
                            mode={numberModeKeys.ELEMENTS}
                            target={elementalKeys.FROST}
                        />
                    </button>
                    <button
                        className={`box box-red ${crystalClass(elementalKeys.SCORCH)}`}
                        aria-label={DESCRIPTIONS[elementalKeys.SCORCH].title}
                        data-tooltip={elementalKeys.SCORCH}
                        onClick={() =>
                            clickable &&
                            handleElementChange(entityKey, elementalKeys.SCORCH)
                        }
                    >
                        <KeyHint
                            entityKey={entityKey}
                            mode={numberModeKeys.ELEMENTS}
                            target={elementalKeys.SCORCH}
                        />
                    </button>
                </div>
            </div>
            <span
                className={`panel-text-label ${labelClass}`}
                data-tooltip={currElement}
            >
                {crystalLabel}
            </span>
            <div className="grid-spacer-cell" />
        </div>
    );
}

export default SelenianTracker;
