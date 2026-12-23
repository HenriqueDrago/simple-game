import "./ControlPanel.css";
import MenuKeyHint from "./MenuKeyHint";
import { presetAi } from "../utils/constants";
import {
    effectKeys,
    entryTypes,
    sdmKeys,
    entityKeys,
    setupOptionKeys,
    turnStatus,
} from "../utils/enums";
import { RotateCcw } from "lucide-react";
import { useGame } from "../contexts/GameContext";
import { useUI } from "../contexts/UIContext";
import { getSetupCursor, getSetupValues } from "../utils/entities";

function ControlPanel({ entityKey }) {
    const {
        game,
        handleDistributionModeChange,
        handleRandomizeStats,
        handleAiChange,
    } = useGame();
    const { setupCursor, handleSpawnTooltip } = useUI();

    if (game.status !== turnStatus.SETUP) {
        return null;
    }

    const entity = game.entities[entityKey];
    const cursor = getSetupCursor(game, setupCursor);
    const isPlayerSelected = cursor?.entityKey === entityKey;
    const boxClass = (option) =>
        `control-box${
            isPlayerSelected && cursor.option === option
                ? " setup-selected"
                : ""
        }`;
    const distributions = getSetupValues(
        game,
        entityKey,
        setupOptionKeys.DISTRIBUTION,
    );
    const controllers = getSetupValues(
        game,
        entityKey,
        setupOptionKeys.CONTROLLER,
    );

    return (
        <div className="control-panel-container">
            {!(game.progressMode && entityKey === entityKeys.PLAYER_TWO) && (
                <div
                    className={boxClass(setupOptionKeys.DISTRIBUTION)}
                    onMouseDown={(e) =>
                        handleSpawnTooltip(e, entryTypes.BASE_ATTRIBUTES)
                    }
                >
                    <label
                        className="control-box-label"
                        htmlFor={`distribution-mode-${entityKey}`}
                    >
                        Attributes
                    </label>
                    <div className="control-box-input-group">
                        <select
                            id={`distribution-mode-${entityKey}`}
                            value={entity.statDistributionMode}
                            onChange={(e) =>
                                handleDistributionModeChange(
                                    e.target.value,
                                    entityKey,
                                )
                            }
                        >
                            <option value={sdmKeys.CUSTOM}>Custom</option>
                            <option
                                value={sdmKeys.BEST}
                                disabled={!distributions.includes(sdmKeys.BEST)}
                            >
                                "Challenge"
                            </option>
                            <option value={sdmKeys.FULL_DEF}>Full Def</option>
                            <option value={sdmKeys.FULL_STR}>Full Str</option>
                            <option value={sdmKeys.BALANCED}>Balanced</option>
                        </select>

                        <button
                            className="btn-main sharp-btn-icon"
                            onClick={() => handleRandomizeStats(entityKey)}
                            disabled={
                                entity.statDistributionMode !== sdmKeys.CUSTOM
                            }
                            title="Randomize Stats"
                        >
                            <RotateCcw size={16} strokeWidth={2.5} />
                            {isPlayerSelected && <MenuKeyHint label="R" />}
                        </button>
                    </div>
                </div>
            )}

            {!(game.progressMode && entityKey === entityKeys.PLAYER_ONE) && (
                <div
                    className={boxClass(setupOptionKeys.CONTROLLER)}
                    onMouseDown={(e) =>
                        handleSpawnTooltip(e, effectKeys.CONTROLLER)
                    }
                >
                    <label
                        className="control-box-label"
                        htmlFor={`player-ai-${entityKey}`}
                    >
                        Controller
                    </label>
                    <div className="control-box-input-group">
                        <select
                            id={`player-ai-${entityKey}`}
                            value={entity.controller}
                            onChange={(e) =>
                                handleAiChange(e.target.value, entityKey)
                            }
                        >
                            {Object.entries(presetAi).map(([aiKey, aiData]) => (
                                <option
                                    key={aiKey}
                                    value={aiKey}
                                    disabled={!controllers.includes(aiKey)}
                                >
                                    {aiData.name}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>
            )}
        </div>
    );
}

export default ControlPanel;
