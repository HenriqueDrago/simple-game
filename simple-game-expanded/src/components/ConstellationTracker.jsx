import { useGame } from "../contexts/GameContext";
import { canUseCombatInteractions } from "../utils/entities";
import { effectKeys, numberModeKeys } from "../utils/enums";
import { toRoman, formatText } from "../utils/general";
import KeyHint from "./KeyHint";
import "./ConstellationTracker.css";
import { interfaceText } from "../utils/constants";

export default function ConstellationTracker({ entityKey }) {
    const { game, handleConstellation } = useGame();

    const entity = game.entities[entityKey];
    const totalConstellation =
        entity[effectKeys.CONSTELLATION] +
        entity[effectKeys.AZURE_CONSTELLATION] +
        entity[effectKeys.CRIMSON_CONSTELLATION];

    if (totalConstellation <= 0) {
        return null;
    }

    let activeClass = "yellow-constellation";
    if (entity[effectKeys.AZURE_CONSTELLATION] > 0) {
        activeClass = "azure-constellation";
    } else if (entity[effectKeys.CRIMSON_CONSTELLATION] > 0) {
        activeClass = "crimson-constellation";
    }

    const buttonActive = canUseCombatInteractions(game, entityKey);

    return (
        <div className={`constellation-tracker-container ${activeClass}`}>
            <span
                className="constellation-display"
                data-tooltip={effectKeys.CONSTELLATION}
            >
                {formatText(interfaceText.match.constellation, {
                    rank: toRoman(totalConstellation),
                })}
            </span>
            <div>
                <button
                    className="constellation-crimson-button"
                    data-tooltip={effectKeys.CRIMSON_CONSTELLATION}
                    onClick={() =>
                        handleConstellation(
                            entityKey,
                            effectKeys.CRIMSON_CONSTELLATION,
                        )
                    }
                    disabled={!buttonActive}
                >
                    {interfaceText.match.crimson}
                    <KeyHint
                        entityKey={entityKey}
                        mode={numberModeKeys.STARS}
                        target={effectKeys.CRIMSON_CONSTELLATION}
                    />
                </button>
                <button
                    className="constellation-azure-button"
                    data-tooltip={effectKeys.AZURE_CONSTELLATION}
                    onClick={() =>
                        handleConstellation(
                            entityKey,
                            effectKeys.AZURE_CONSTELLATION,
                        )
                    }
                    disabled={!buttonActive}
                >
                    {interfaceText.match.azure}
                    <KeyHint
                        entityKey={entityKey}
                        mode={numberModeKeys.STARS}
                        target={effectKeys.AZURE_CONSTELLATION}
                    />
                </button>
            </div>
        </div>
    );
}
