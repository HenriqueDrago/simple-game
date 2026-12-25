import { Minus, Plus } from "lucide-react";
import StarIcon from "./StarIcon";
import KeyHint from "./KeyHint";
import { DESCRIPTIONS } from "../utils/dictionary";
import "./StarRow.css";
import { effectKeys, keyHintKeys, numberModeKeys } from "../utils/enums";
import { getNumberMode } from "../utils/entities";
import { useGame } from "../contexts/GameContext";
import { useUI } from "../contexts/UIContext";
import { interfaceText } from "../utils/constants";
import { formatText } from "../utils/general";

function StarRow({
    entityKey,
    entity,
    color,
    starKey,
    showButton,
    starPhase,
    currentPhase,
    reversed,
    isPlayerStarfall,
    split,
    realSplit,
}) {
    const { game, handleStarChange } = useGame();
    const { persistentUI, numberModes, selectedStars, heldKeys } = useUI();

    // Color selected by the number keys
    const isSelected =
        showButton &&
        persistentUI.numberShortcuts &&
        selectedStars[entityKey] === starKey &&
        getNumberMode(
            game,
            entityKey,
            numberModes[entityKey],
            persistentUI.actionShortcuts,
        ) === numberModeKeys.STARS;

    // Clicks take batches with Alt or Ctrl, the keys only with Alt
    const isBatch = heldKeys.alt || heldKeys.ctrl;
    const isBatchClick = (e) => e.altKey || e.ctrlKey || e.metaKey;
    const showStepKeys =
        isSelected &&
        (!heldKeys.ctrl ||
            persistentUI.interactionKeyHints === keyHintKeys.CTRL);

    const isStarGlowing =
        isSelected || (currentPhase === starPhase && isPlayerStarfall);

    const realStars = entity.stars[starKey];
    const simEntity = game?.simGame?.entities?.[entityKey];
    const simStars = simEntity ? simEntity.stars[starKey] : realStars;
    const isStarsSimulating = simEntity && simStars !== realStars;

    const hasCurrentStars = entity.stars[starKey] > 0;
    const hasWhiteStars = entity.stars[effectKeys.WHITE_STAR] > 0;

    const isMinusDisabled = !showButton || !hasCurrentStars;
    const isPlusDisabled = !showButton || !hasWhiteStars;

    return (
        <div
            className={`colored-star-row ${isStarGlowing ? "star-row-active" : ""}`}
            style={{
                flexDirection: reversed ? "row-reverse" : "row",
                "--star-color": color,
            }}
        >
            <div className="star-row-buttons">
                <button
                    aria-label={formatText(interfaceText.match.subtractStar, {
                        star: DESCRIPTIONS[starKey].title,
                    })}
                    onClick={(e) => {
                        handleStarChange(
                            entityKey,
                            starKey,
                            isBatchClick(e) ? -10 : -1,
                        );
                    }}
                    onContextMenu={(e) => {
                        e.preventDefault();
                        e.stopPropagation();

                        handleStarChange(entityKey, starKey, -10);
                    }}
                    disabled={isMinusDisabled}
                >
                    {isBatch ? (
                        <span className="star-row-batch">-10</span>
                    ) : (
                        <Minus size={18} strokeWidth={3} />
                    )}
                    {showStepKeys && (
                        <KeyHint
                            entityKey={entityKey}
                            mode={numberModeKeys.STARS}
                            label="-"
                        />
                    )}
                </button>

                <span
                    className={`star-row-count ${isStarsSimulating ? "is-preview" : ""}`}
                >
                    {simStars}
                </span>

                <button
                    aria-label={formatText(interfaceText.match.addStar, {
                        star: DESCRIPTIONS[starKey].title,
                    })}
                    onClick={(e) => {
                        handleStarChange(
                            entityKey,
                            starKey,
                            isBatchClick(e) ? 10 : 1,
                        );
                    }}
                    onContextMenu={(e) => {
                        e.preventDefault();
                        e.stopPropagation();

                        handleStarChange(entityKey, starKey, 10);
                    }}
                    disabled={isPlusDisabled}
                >
                    {isBatch ? (
                        <span className="star-row-batch">+10</span>
                    ) : (
                        <Plus size={18} strokeWidth={3} />
                    )}
                    {showStepKeys && (
                        <KeyHint
                            entityKey={entityKey}
                            mode={numberModeKeys.STARS}
                            label="="
                        />
                    )}
                </button>
            </div>

            <div className="star-row-icon" data-tooltip={starKey}>
                <StarIcon
                    size={25}
                    fill={color}
                    stroke="none"
                    strokeWidth={0}
                    opacity={1.0}
                    glowing={isStarGlowing}
                />
                {showButton && (
                    <KeyHint
                        entityKey={entityKey}
                        mode={numberModeKeys.STARS}
                        target={starKey}
                    />
                )}
                {split.normal > 0 && (
                    <span
                        className={`star-row-split star-row-normal ${split.normal !== realSplit.normal ? "is-preview" : ""}`}
                    >
                        {split.normal}
                    </span>
                )}
                {split.augmented > 0 && (
                    <span
                        className={`star-row-split star-row-augmented ${split.augmented !== realSplit.augmented ? "is-preview" : ""}`}
                    >
                        {split.augmented}
                    </span>
                )}
            </div>
        </div>
    );
}

export default StarRow;
