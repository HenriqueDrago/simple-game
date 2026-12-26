import { useGame } from "../contexts/GameContext";
import { presetAi } from "../utils/constants";
import { canChangeController } from "../utils/interactions";
import { aiKeys, effectKeys } from "../utils/enums";
import "./PlayerController.css";
import { DESCRIPTIONS } from "../utils/dictionary";

export default function PlayerController({ entityKey }) {
    const {
        game,
        realGame,
        isStateView,
        gameSettings,
        handleControllerChange,
    } = useGame();

    const { controller } = game.entities[entityKey];
    const canChange =
        gameSettings.controllerChange &&
        (realGame.paused ||
            (gameSettings.humanControllerChange &&
                controller === aiKeys.HUMAN)) &&
        !isStateView &&
        canChangeController(realGame);

    return (
        <div className="player-controller" data-tooltip={effectKeys.CONTROLLER}>
            <label
                className="control-box-label"
                htmlFor={`player-controller-${entityKey}`}
            >
                {DESCRIPTIONS[effectKeys.CONTROLLER].title}
            </label>
            <div className="player-controller-menu" data-tooltip={controller}>
                <select
                    id={`player-controller-${entityKey}`}
                    value={controller}
                    disabled={!canChange}
                    onChange={(e) =>
                        handleControllerChange(e.target.value, entityKey)
                    }
                >
                    {Object.entries(presetAi).map(([aiKey, { name }]) => (
                        <option key={aiKey} value={aiKey}>
                            {name}
                        </option>
                    ))}
                </select>
            </div>
        </div>
    );
}
