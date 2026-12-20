import "./HistoryBlock.css";
import { describeEvent, getSubphaseLabel } from "../utils/dictionary";
import HistoryEvent from "./HistoryEvent";

export default function HistoryBlock({
    kind,
    cell,
    items,
    isPreview,
    isSelected,
    onSelect,
    playerLabels,
}) {
    const first = items[0]?.entry;

    return (
        <div
            className={`history-block history-block-${kind}${isPreview ? " is-preview" : ""}${onSelect ? " is-selectable" : ""}${isSelected ? " is-selected" : ""}`}
            onClick={onSelect ?? undefined}
        >
            {kind === "input" ? (
                <div className="history-block-header">
                    <span className="history-block-title">
                        {describeEvent(first)}
                    </span>
                    <span className="history-block-meta">
                        {playerLabels[first?.player] ?? ""}
                    </span>
                </div>
            ) : (
                cell?.sub && (
                    <span className="history-block-label">
                        {getSubphaseLabel(cell)}
                    </span>
                )
            )}
            {items.length > 0 && (
                <div className="history-block-events">
                    {items.map((item) => (
                        <div
                            key={item.key}
                            className={`history-entry${item.className ? ` ${item.className}` : ""}`}
                        >
                            <HistoryEvent event={item.entry} />
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
