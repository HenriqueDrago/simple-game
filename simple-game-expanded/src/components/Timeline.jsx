import { useGame } from "../contexts/GameContext";
import { turnStatus } from "../utils/enums";
import { isSameCell } from "../utils/cells";
import TimelineCell from "./TimelineCell";
import "./Timeline.css";

export default function Timeline() {
    const {
        game,
        realGame,
        gameSettings,
        timeline,
        handleTimelineHover,
        handleTimelineTarget,
    } = useGame();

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
    const specs = realGame.simSpecs;
    const showNextRound =
        (gameSettings.nextRound && !!specs?.ctrl) ||
        (!!specs?.shift && shiftTarget?.round === lines[1]?.round);

    const renderLine = (line, isHidden, isNext) => (
        <div
            // Keyed by position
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

    // Visible lines share one hover box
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
