import { Minus, Plus } from "lucide-react";
import StarIcon from "./StarIcon";
import "./StarRow.css";
import { effectKeys } from "../utils/enums";
import { useGame } from "../contexts/GameContext";
import { useUI } from "../contexts/UIContext";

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
    const { handleSpawnTooltip } = useUI();

    const isStarGlowing = currentPhase === starPhase && isPlayerStarfall;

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
                    onClick={() => {
                        handleStarChange(entityKey, starKey, -1);
                    }}
                    onContextMenu={(e) => {
                        e.preventDefault();
                        e.stopPropagation();

                        handleStarChange(entityKey, starKey, -10);
                    }}
                    disabled={isMinusDisabled}
                >
                    <Minus size={18} strokeWidth={3} />
                </button>

                <span
                    className={`star-row-count ${isStarsSimulating ? "is-preview" : ""}`}
                >
                    {simStars}
                </span>

                <button
                    onClick={() => {
                        handleStarChange(entityKey, starKey, 1);
                    }}
                    onContextMenu={(e) => {
                        e.preventDefault();
                        e.stopPropagation();

                        handleStarChange(entityKey, starKey, 10);
                    }}
                    disabled={isPlusDisabled}
                >
                    <Plus size={18} strokeWidth={3} />
                </button>
            </div>

            <div
                className="star-row-icon"
                onMouseDown={(e) => handleSpawnTooltip(e, starKey)}
            >
                <StarIcon
                    size={25}
                    fill={color}
                    stroke="none"
                    strokeWidth={0}
                    opacity={1.0}
                    glowing={isStarGlowing}
                />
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
