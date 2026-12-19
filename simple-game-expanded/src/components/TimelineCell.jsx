import { useUI } from "../contexts/UIContext";
import { coloredStars, roundPhasesMap } from "../utils/constants";
import { effectKeys, playerTurnPhases, starfallPhases } from "../utils/enums";
import "./TimelineCell.css";

// Glossary entry of each subphase
const subphaseDescKeys = {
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

const starColors = Object.fromEntries(
    coloredStars.map((star) => [star.starPhase, star.color]),
);

export default function TimelineCell({
    phase,
    phaseCells,
    startIndex,
    currentPos,
    previewPos,
    shiftPos,
    hoverPos,
    isInteractive,
    onHover,
    onTarget,
}) {
    const { handleSpawnTooltip } = useUI();

    const lastIndex = startIndex + phaseCells.length - 1;
    const isPast = lastIndex < currentPos;
    const isCurrent = !isPast && startIndex - 0.5 <= currentPos;

    // Only cells after the current one can be previewed or targeted
    const isFuture = (index) => isInteractive && index > currentPos;

    // Past and current cells clear the preview; leaving the timeline is handled by its container
    const handleEnter = (index) => {
        onHover(isFuture(index) ? phaseCells[index - startIndex] : null);
    };

    const handleClick = (e, index) => {
        e.stopPropagation();
        if (isFuture(index)) {
            onTarget(phaseCells[index - startIndex]);
        }
    };

    // A phase without subphases is one whole cell; a cell lights up once every subphase is simulated
    const isWhole = phaseCells.length === 1;
    const isSimulated = !isPast && !isCurrent && previewPos >= lastIndex;
    const stateClasses = [
        isWhole ? "timeline-whole" : "timeline-split",
        isSimulated ? "timeline-simulated" : "",
        isWhole && shiftPos === startIndex ? "timeline-shift-target" : "",
        isWhole && hoverPos === startIndex ? "timeline-hovered" : "",
    ].join(" ");

    const cellClass = isPast
        ? "timeline-past-phase"
        : isCurrent
          ? "timeline-curr-phase"
          : "timeline-future-phase";

    return (
        <div
            className={`timeline-item-container ${cellClass} ${stateClasses} ${isFuture(lastIndex) ? "timeline-interactive" : ""}`}
            onMouseDown={(e) =>
                handleSpawnTooltip(e, roundPhasesMap[phase].descKey)
            }
            onMouseMove={(e) => {
                // The area above the subphases previews the whole phase
                if (!e.target.closest(".timeline-subphases")) {
                    handleEnter(lastIndex);
                }
            }}
            onClick={(e) => handleClick(e, lastIndex)}
        >
            <span>{roundPhasesMap[phase].name}</span>

            {!isWhole && (
                <div className="timeline-subphases">
                    {phaseCells.map((cell, i) => {
                        const index = startIndex + i;
                        const stateClass =
                            index < currentPos
                                ? "is-past"
                                : index === currentPos
                                  ? "is-current"
                                  : previewPos !== -1 && index <= previewPos
                                    ? "is-simulated"
                                    : "is-future";

                        return (
                            <div
                                key={cell.sub ?? "phase"}
                                className={`timeline-subphase ${stateClass} ${isFuture(index) ? "is-interactive" : ""} ${index === shiftPos ? "is-shift-target" : ""} ${index === hoverPos ? "is-hovered" : ""}`}
                                style={{
                                    "--subphase-color":
                                        starColors[cell.sub] ?? null,
                                    "--subphase-faint": starColors[cell.sub]
                                        ? 0.3
                                        : null,
                                }}
                                onMouseDown={(e) =>
                                    handleSpawnTooltip(
                                        e,
                                        subphaseDescKeys[cell.sub],
                                    )
                                }
                                onMouseEnter={() => handleEnter(index)}
                                onClick={(e) => handleClick(e, index)}
                            />
                        );
                    })}
                </div>
            )}
        </div>
    );
}
