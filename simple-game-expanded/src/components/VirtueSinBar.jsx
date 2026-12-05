import { useGame } from "../contexts/GameContext";
import { useUI } from "../contexts/UIContext";
import { constants } from "../utils/constants";
import { extractEntity, getVirtue } from "../utils/entities";
import { effectKeys, entityKeys } from "../utils/enums";
import { roundNumber } from "../utils/general";
import DualTrack from "./DualTrack";
import "./VirtueSinBar.css";

export default function VirtueSinBar({ entityKey }) {
    const { game } = useGame();
    const { handleSpawnTooltip } = useUI();

    const p1 = extractEntity(game, entityKeys.PLAYER_ONE);
    const p2 = extractEntity(game, entityKeys.PLAYER_TWO);

    const isP1Enabling =
        p1?.states?.[effectKeys.ASCENDENCE_OF_SPIRIT] ||
        p1?.[effectKeys.TARNISHED_SIN] > 0;
    const isP2Enabling =
        p2?.states?.[effectKeys.ASCENDENCE_OF_SPIRIT] ||
        p2?.[effectKeys.TARNISHED_SIN] > 0;

    if (!isP1Enabling && !isP2Enabling) {
        return null;
    }

    const entity = game?.entities?.[entityKey];
    const simEntity = game?.simGame?.entities?.[entityKey];

    const realVirtue = getVirtue(entity);
    const simVirtue = simEntity ? getVirtue(simEntity) : realVirtue;
    const isChanged = simEntity && simVirtue !== realVirtue;

    const toPct = (virtue) =>
        Math.max(0, Math.min(100, (virtue / constants.MAX_SIN) * 100));

    return (
        <div className="virtue-sin-bar-container">
            <div className="virtue-sin-header">
                <div
                    className="virtue-sin-readout"
                    onMouseDown={(e) =>
                        handleSpawnTooltip(e, effectKeys.EMPYREAN_VIRTUE)
                    }
                >
                    <span className="virtue-sin-label virtue-sin-label-virtue">
                        Empyrean Virtue
                    </span>
                    <span
                        className={`virtue-sin-value ${
                            isChanged ? "is-preview" : ""
                        }`}
                    >
                        {roundNumber(simVirtue, 2)}%
                    </span>
                </div>
                <div
                    className="virtue-sin-readout virtue-sin-readout-right"
                    onMouseDown={(e) =>
                        handleSpawnTooltip(e, effectKeys.TARNISHED_SIN)
                    }
                >
                    <span className="virtue-sin-label virtue-sin-label-sin">
                        Tarnished Sin
                    </span>
                    <span
                        className={`virtue-sin-value ${
                            isChanged ? "is-preview" : ""
                        }`}
                    >
                        {roundNumber(constants.MAX_SIN - simVirtue, 2)}%
                    </span>
                </div>
            </div>

            <DualTrack
                className="virtue-sin-track"
                leftPct={toPct(realVirtue)}
                simLeftPct={toPct(simVirtue)}
                leftFillClass="virtue-sin-fill-virtue"
                rightFillClass="virtue-sin-fill-sin"
                onLeftMouseDown={(e) =>
                    handleSpawnTooltip(e, effectKeys.EMPYREAN_VIRTUE)
                }
                onRightMouseDown={(e) =>
                    handleSpawnTooltip(e, effectKeys.TARNISHED_SIN)
                }
            />
        </div>
    );
}
