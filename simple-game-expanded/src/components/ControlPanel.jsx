import "./ControlPanel.css";
import MenuKeyHint from "./MenuKeyHint";
import { presetAi } from "../utils/constants";
import { interfaceText } from "../utils/language";
import {
    effectKeys,
    entryTypes,
    progKeys,
    sdmKeys,
    entityKeys,
    setupOptionKeys,
    turnStatus,
} from "../utils/enums";
import { Dices } from "lucide-react";
import { useGame } from "../contexts/GameContext";
import { useUI } from "../contexts/UIContext";
import { getSetupCursor, getSetupValues } from "../utils/entities";
import { DESCRIPTIONS } from "../utils/dictionary";
import { formatText } from "../utils/general";

function ControlPanel({ entityKey }) {
    const {
        game,
        handleDistributionModeChange,
        handleRandomizeStats,
        handleAiChange,
    } = useGame();
    const { setupCursor } = useUI();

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
                    data-tooltip={entryTypes.BASE_ATTRIBUTES}
                >
                    <label
                        className="control-box-label"
                        htmlFor={`distribution-mode-${entityKey}`}
                    >
                        {interfaceText.setup.attributes}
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
                            <option value={sdmKeys.CUSTOM}>
                                {interfaceText.setup.custom}
                            </option>
                            <option
                                value={sdmKeys.BEST}
                                disabled={!distributions.includes(sdmKeys.BEST)}
                            >
                                {interfaceText.setup.challenge}
                            </option>
                            <option value={sdmKeys.FULL_DEF}>
                                {interfaceText.setup.fullDef}
                            </option>
                            <option value={sdmKeys.FULL_STR}>
                                {interfaceText.setup.fullStr}
                            </option>
                            <option value={sdmKeys.BALANCED}>
                                {interfaceText.setup.balanced}
                            </option>
                        </select>

                        <button
                            className="btn-main sharp-btn-icon"
                            onClick={() => handleRandomizeStats(entityKey)}
                            disabled={
                                entity.statDistributionMode !== sdmKeys.CUSTOM
                            }
                            aria-label={interfaceText.setup.randomizeStats}
                            data-hover-name
                        >
                            <Dices size={18} />
                            {isPlayerSelected && <MenuKeyHint label="R" />}
                        </button>
                    </div>
                </div>
            )}

            {!(game.progressMode && entityKey === entityKeys.PLAYER_ONE) && (
                <div
                    className={boxClass(setupOptionKeys.CONTROLLER)}
                    data-tooltip={effectKeys.CONTROLLER}
                >
                    <label
                        className="control-box-label"
                        htmlFor={`player-ai-${entityKey}`}
                    >
                        {DESCRIPTIONS[effectKeys.CONTROLLER].title}
                    </label>
                    <div
                        className="control-box-input-group"
                        data-tooltip={entity.controller}
                    >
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
                                    {game.progressMode &&
                                    game.progressStatus[aiKey] ===
                                        progKeys.SKIPPED
                                        ? formatText(
                                              interfaceText.setup.skipped,
                                              { controller: aiData.name },
                                          )
                                        : aiData.name}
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
