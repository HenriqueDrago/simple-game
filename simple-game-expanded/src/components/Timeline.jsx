import { useGame } from "../contexts/GameContext";
import { turnStatus } from "../utils/enums";
import { isSameCell } from "../utils/turnManagement";
import TimelineCell from "./TimelineCell";
import "./Timeline.css";

export default function Timeline() {
    const { game, timeline, handleTimelineHover, handleTimelineTarget } =
        useGame();

    if (game.status === turnStatus.SETUP || !timeline) {
        return <div className="timeline-empty-box"></div>;
    }

    const { lines, cells, currentPos, shiftTarget, previewTarget, canPreview } =
        timeline;

    const indexOf = (target) =>
        target ? cells.findIndex((cell) => isSameCell(cell, target)) : -1;
    const previewPos = indexOf(previewTarget);
    const shiftPos = indexOf(shiftTarget);
    const hoverPos = indexOf(timeline.hoverCell);
    const showNextRound = !!game.simSpecs?.shift;

    const renderLine = (line, isHidden, isNext) => (
        <div
            // Keyed by position, so cells persist across rounds and their colors transition
            key={isNext ? "next" : "current"}
            className={`timeline-line ${isNext ? "timeline-line-next" : ""} ${isHidden ? "timeline-line-hidden" : ""}`}
        >
            {line.phases.map((phase) => {
                const phaseStart = cells.findIndex(
                    (cell) => cell.round === line.round && cell.phase === phase,
                );
                const phaseCells = cells.filter(
                    (cell) => cell.round === line.round && cell.phase === phase,
                );

                return (
                    <TimelineCell
                        key={phase}
                        phase={phase}
                        phaseCells={phaseCells}
                        startIndex={phaseStart}
                        currentPos={currentPos}
                        previewPos={previewPos}
                        shiftPos={shiftPos}
                        hoverPos={hoverPos}
                        isInteractive={canPreview && !isHidden}
                        onHover={handleTimelineHover}
                        onTarget={handleTimelineTarget}
                    />
                );
            })}
        </div>
    );

    const [currentLine, nextLine] = lines;

    // Visible lines share one box, so moving between them keeps the preview;
    // the hidden next round sits outside it, only reserving its height
    return (
        <div className="timeline-container">
            <div
                className="timeline-lines"
                onMouseLeave={() => handleTimelineHover(null)}
            >
                {renderLine(currentLine, false, false)}
                {showNextRound && renderLine(nextLine, false, true)}
            </div>
            {!showNextRound && renderLine(nextLine, true, true)}
        </div>
    );
}
