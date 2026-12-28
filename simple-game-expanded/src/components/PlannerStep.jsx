import "./PlannerStep.css";
import { useState } from "react";
import { presetAi } from "../utils/constants";
import { interfaceText } from "../utils/language";
import { extractEntity, getEntityLabel } from "../utils/entities";
import { effectKeys } from "../utils/enums";
import { describeCommand } from "../utils/dictionary";
import HistoryEvent from "./HistoryEvent";
import PlannerCommandEditor from "./PlannerCommandEditor";
import { formatText } from "../utils/general";

export default function PlannerStep({
    index,
    step,
    result,
    isSelected,
    onSelect,
    onEdit,
    onRemove,
}) {
    const [isEditing, setIsEditing] = useState(false);
    const status = result?.status ?? "skipped";
    const before = result?.before;
    const codex = before
        ? extractEntity(before, step.player)?.[effectKeys.CODEX_OF_BLASPHEMY]
        : [];

    return (
        <div
            className={`planner-step planner-step-${status}${isSelected && status === "valid" ? " planner-step-selected" : ""}`}
        >
            <div
                className="planner-step-header"
                onClick={() => status === "valid" && onSelect(index)}
            >
                <span className="planner-step-index">{index + 1}</span>
                <div className="planner-step-title">
                    <span className="planner-step-command">
                        {describeCommand(step.command, codex)}
                    </span>
                    <span className="planner-step-meta">
                        {before ? getEntityLabel(before, step.player) : ""}
                        {step.source
                            ? ` · ${formatText(interfaceText.planner.source, { controller: presetAi[step.source]?.name ?? step.source })}`
                            : ""}
                    </span>
                </div>
                <div className="planner-step-buttons">
                    {before && (
                        <button
                            className="btn-main"
                            onClick={(e) => {
                                e.stopPropagation();
                                setIsEditing((prev) => !prev);
                            }}
                        >
                            {interfaceText.planner.edit}
                        </button>
                    )}
                    <button
                        aria-label={interfaceText.planner.removeStep}
                        className="btn-main"
                        onClick={(e) => {
                            e.stopPropagation();
                            onRemove(index);
                        }}
                    >
                        &times;
                    </button>
                </div>
            </div>

            {status === "invalid" && (
                <span className="planner-step-reason">{result.reason}</span>
            )}
            {status === "skipped" && (
                <span className="planner-step-reason">
                    {interfaceText.planner.notRun}
                </span>
            )}

            {isEditing && before && (
                <PlannerCommandEditor
                    state={before}
                    player={step.player}
                    initial={step.command}
                    submitLabel={interfaceText.planner.save}
                    onSubmit={(command) => {
                        onEdit(index, command);
                        setIsEditing(false);
                    }}
                    onCancel={() => setIsEditing(false)}
                />
            )}

            {status === "valid" && result.events.length > 0 && (
                <div className="planner-step-events">
                    {result.events.map((event, i) => (
                        <div key={i} className="planner-step-event">
                            <HistoryEvent event={event} />
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
