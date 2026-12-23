import "./PlannerPanel.css";
import { Download, Upload } from "lucide-react";
import { useEffect, useRef } from "react";
import { useGame } from "../contexts/GameContext";
import { useUI } from "../contexts/UIContext";
import { turnStatus } from "../utils/enums";
import { getCellLabel } from "../utils/dictionary";
import { getCell } from "../utils/cells";
import MenuKeyHint from "./MenuKeyHint";
import PlannerAddStep from "./PlannerAddStep";
import PlannerAutoPhase from "./PlannerAutoPhase";
import PlannerStep from "./PlannerStep";
import TurnGroup from "./TurnGroup";

export default function PlannerPanel({ handlePlanImport }) {
    const {
        game,
        gameSettings,
        plan,
        planRun,
        planTimeline,
        planInSync,
        planBusy,
        handlePlanStart,
        handlePlanExport,
        handlePlanRebase,
        handlePlanClear,
        handlePlanAdd,
        handlePlanEdit,
        handlePlanRemove,
        handlePlanSelect,
        handlePlanAutoPlay,
        handlePlanSuggest,
    } = useGame();
    const { persistentUI, setPersistentUI } = useUI();
    const timelineRef = useRef(null);
    const stepCount = plan?.steps.length ?? 0;

    useEffect(() => {
        if (timelineRef.current) {
            timelineRef.current.scrollTop = timelineRef.current.scrollHeight;
        }
    }, [stepCount]);

    // Keep the selected step visible
    useEffect(() => {
        timelineRef.current
            ?.querySelector(".planner-step-selected, .planner-auto-selected")
            ?.scrollIntoView({ block: "nearest" });
    }, [plan?.selected]);

    if (
        !gameSettings.planner ||
        !persistentUI.planner ||
        game.status === turnStatus.SETUP
    ) {
        return null;
    }

    const hasInvalid = planRun?.results.some(
        (result) => result.status !== "valid",
    );

    return (
        <div
            className={`planner-container${persistentUI.colorfulText ? " history-colorful" : ""}`}
        >
            <div className="planner-header">
                <span className="planner-title">Planner</span>
                <div className="planner-header-buttons">
                    <button
                        className="btn-secondary"
                        aria-label="Import Plan"
                        data-hover-name
                        disabled={game.progressMode}
                        onClick={handlePlanImport}
                    >
                        <Upload size={16} />
                        <MenuKeyHint label="Shift+I" />
                    </button>
                    <button
                        className="btn-secondary"
                        aria-label="Export Plan"
                        data-hover-name
                        disabled={stepCount === 0}
                        onClick={handlePlanExport}
                    >
                        <Download size={16} />
                        <MenuKeyHint label="Shift+O" />
                    </button>
                    <button
                        className="btn-secondary"
                        aria-label="Close"
                        onClick={() => {
                            handlePlanSelect(null);
                            setPersistentUI((prev) => ({
                                ...prev,
                                planner: false,
                            }));
                        }}
                    >
                        &times;
                    </button>
                </div>
            </div>

            {!planRun ? (
                <div className="planner-empty">
                    <button className="btn-main" onClick={handlePlanStart}>
                        Plan from the current state
                    </button>
                </div>
            ) : (
                <>
                    <div className="planner-toolbar">
                        <button
                            className={`btn-main${plan.autoPlay ? " is-active" : ""}`}
                            disabled={
                                !gameSettings.plannerAutoPlay ||
                                (!planInSync && !plan.autoPlay)
                            }
                            onClick={() => handlePlanAutoPlay(!plan.autoPlay)}
                        >
                            Auto-play
                        </button>
                        <button
                            className="btn-main"
                            disabled={planInSync}
                            onClick={handlePlanRebase}
                        >
                            Update to current
                        </button>
                        <button
                            className="btn-main"
                            disabled={plan.steps.length === 0 && planInSync}
                            onClick={handlePlanClear}
                        >
                            Clear
                        </button>
                    </div>
                    {plan.notice && (
                        <span className="planner-warning">
                            Auto-play stopped: {plan.notice}
                        </span>
                    )}
                    {!planInSync && (
                        <span className="planner-warning">
                            The game has moved on since this plan was made
                        </span>
                    )}

                    <div className="planner-list" ref={timelineRef}>
                        <div
                            className={`planner-start${plan.selected === -1 ? " planner-step-selected" : ""}`}
                            onClick={() => handlePlanSelect(-1)}
                        >
                            Start · {getCellLabel(getCell(planRun.start))}
                        </div>

                        {planTimeline.map((group) => (
                            <TurnGroup key={group.id} cell={group.cell}>
                                {group.items.map((item) =>
                                    item.kind === "step" ? (
                                        <PlannerStep
                                            key={item.id}
                                            index={item.index}
                                            step={item.step}
                                            result={planRun.results[item.index]}
                                            isSelected={
                                                plan.selected === item.index
                                            }
                                            onSelect={handlePlanSelect}
                                            onEdit={handlePlanEdit}
                                            onRemove={handlePlanRemove}
                                        />
                                    ) : (
                                        <PlannerAutoPhase
                                            key={item.id}
                                            id={item.id}
                                            cell={item.cell}
                                            events={item.events}
                                            isSelected={
                                                plan.selected === item.id
                                            }
                                            onSelect={handlePlanSelect}
                                        />
                                    ),
                                )}
                            </TurnGroup>
                        ))}
                    </div>

                    <div className="planner-next">
                        {hasInvalid ? (
                            <span className="planner-warning">
                                Fix or remove the invalid step to keep planning
                            </span>
                        ) : planRun.nextPlayer ? (
                            <PlannerAddStep
                                state={planRun.end}
                                player={planRun.nextPlayer}
                                stepCount={plan.steps.length}
                                busy={planBusy}
                                onAdd={handlePlanAdd}
                                onSuggest={handlePlanSuggest}
                            />
                        ) : (
                            <span className="planner-warning">
                                The match ends here
                            </span>
                        )}
                    </div>
                </>
            )}
        </div>
    );
}
