import "./PlannerAddStep.css";
import { useState } from "react";
import { useGame } from "../contexts/GameContext";
import { presetAi } from "../utils/constants";
import { interfaceText } from "../utils/language";
import { extractEntity, getEntityLabel } from "../utils/entities";
import { aiKeys } from "../utils/enums";
import { getCellLabel } from "../utils/dictionary";
import { getCell } from "../utils/cells";
import PlannerCommandEditor from "./PlannerCommandEditor";
import { formatText } from "../utils/general";

const AI_OPTIONS = Object.keys(presetAi).filter((key) => key !== aiKeys.HUMAN);

export default function PlannerAddStep({
    state,
    player,
    stepCount,
    busy,
    onAdd,
    onSuggest,
}) {
    const { game, gameSettings } = useGame();
    const controller = extractEntity(state, player)?.controller;
    const [chosenAi, setChosenAi] = useState({});
    const preferred = chosenAi[player] ?? controller;
    const aiKey = AI_OPTIONS.includes(preferred) ? preferred : AI_OPTIONS[0];

    return (
        <div className="planner-add">
            <div className="planner-add-title">
                <span>
                    {formatText(interfaceText.planner.next, {
                        player: getEntityLabel(state, player),
                    })}
                </span>
                <span className="planner-add-cell">
                    {getCellLabel(getCell(state))}
                </span>
            </div>

            <PlannerCommandEditor
                key={stepCount}
                state={state}
                player={player}
                submitLabel={interfaceText.planner.addStep}
                onSubmit={(command) => onAdd(player, command)}
            />

            {!game.progressMode && gameSettings.plannerAi && (
                <div className="planner-add-ai">
                    <select
                        value={aiKey}
                        onChange={(e) =>
                            setChosenAi((prev) => ({
                                ...prev,
                                [player]: e.target.value,
                            }))
                        }
                    >
                        {AI_OPTIONS.map((key) => (
                            <option key={key} value={key}>
                                {presetAi[key].name}
                            </option>
                        ))}
                    </select>
                    <button
                        className="btn-main"
                        disabled={busy}
                        onClick={() => onSuggest(aiKey)}
                    >
                        {busy
                            ? interfaceText.planner.thinking
                            : interfaceText.planner.letAiChoose}
                    </button>
                </div>
            )}
        </div>
    );
}
