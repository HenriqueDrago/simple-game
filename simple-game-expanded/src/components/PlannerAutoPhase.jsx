import "./PlannerAutoPhase.css";
import { getSubphaseLabel } from "../utils/dictionary";
import HistoryEvent from "./HistoryEvent";

export default function PlannerAutoPhase({
    id,
    cell,
    events,
    isSelected,
    onSelect,
}) {
    return (
        <div
            className={`planner-auto${isSelected ? " planner-auto-selected" : ""}`}
            onClick={() => onSelect(id)}
        >
            <span className="planner-auto-label">{getSubphaseLabel(cell)}</span>
            {events.length > 0 && (
                <div className="planner-auto-events">
                    {events.map((event, i) => (
                        <div key={i} className="planner-auto-event">
                            <HistoryEvent event={event} />
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
