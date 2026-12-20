import { useUI } from "../contexts/UIContext";
import {
    coloredStars,
    roundPhasesMap,
    subphaseDescKeys,
} from "../utils/constants";
import "./TimelineCell.css";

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

    // Only future cells are interactive
    const isFuture = (index) => isInteractive && index > currentPos;

    // Past cells clear the preview
    const handleEnter = (index) => {
        onHover(isFuture(index) ? phaseCells[index - startIndex] : null);
    };

    const handleClick = (e, index) => {
        e.stopPropagation();
        if (isFuture(index)) {
            onTarget(phaseCells[index - startIndex]);
        }
    };

    // Phase without subphases is one cell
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
                // Whole phase preview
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

                        const starColor = coloredStars.find(
                            (star) => star.starPhase === cell.sub,
                        )?.color;

                        return (
                            <div
                                key={cell.sub ?? "phase"}
                                className={`timeline-subphase ${stateClass} ${isFuture(index) ? "is-interactive" : ""} ${index === shiftPos ? "is-shift-target" : ""} ${index === hoverPos ? "is-hovered" : ""}`}
                                style={{
                                    "--subphase-color": starColor ?? null,
                                    "--subphase-faint": starColor ? 0.3 : null,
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
