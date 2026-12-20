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

    const entity = game?.entities?.[entityKey];
    const simEntity = game?.simGame?.entities?.[entityKey];

    const realVirtue = getVirtue(entity);
    const p1 = extractEntity(game, entityKeys.PLAYER_ONE);
    const p2 = extractEntity(game, entityKeys.PLAYER_TWO);
    const isAnyAscended =
        p1?.states?.[effectKeys.ASCENDANCE_OF_SPIRIT] ||
        p1?.states?.[effectKeys.BOUNDARY_OF_SELF] ||
        p2?.states?.[effectKeys.ASCENDANCE_OF_SPIRIT] ||
        p2?.states?.[effectKeys.BOUNDARY_OF_SELF];

    if (!isAnyAscended && realVirtue >= constants.MAX_SIN) return null;

    const simVirtue = simEntity ? getVirtue(simEntity) : realVirtue;
    const isChanged = simEntity && simVirtue !== realVirtue;

    const realSin = entity[effectKeys.TARNISHED_SIN];
    const simSin = simEntity ? simEntity[effectKeys.TARNISHED_SIN] : realSin;
    const isSinChanged = simEntity && simSin !== realSin;

    const realTaint = entity[effectKeys.TAINTED_SOUL];
    const simTaint = simEntity ? simEntity[effectKeys.TAINTED_SOUL] : realTaint;
    const isTaintChanged = simEntity && simTaint !== realTaint;

    const toPct = (value) =>
        Math.max(0, Math.min(100, (value / constants.MAX_SIN) * 100));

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
                    className={`virtue-sin-readout virtue-sin-readout-center ${
                        realTaint > 0 || simTaint > 0 ? "" : "is-hidden"
                    }`}
                    onMouseDown={(e) =>
                        handleSpawnTooltip(e, effectKeys.TAINTED_SOUL)
                    }
                >
                    <span className="virtue-sin-label virtue-sin-label-taint">
                        Tainted Soul
                    </span>
                    <span
                        className={`virtue-sin-value ${
                            isTaintChanged ? "is-preview" : ""
                        }`}
                    >
                        {roundNumber(simTaint, 2)}%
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
                            isSinChanged ? "is-preview" : ""
                        }`}
                    >
                        {roundNumber(simSin, 2)}%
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
                leftExtraPct={toPct(realTaint) / 2}
                simLeftExtraPct={toPct(simTaint) / 2}
                rightExtraPct={toPct(realTaint) / 2}
                simRightExtraPct={toPct(simTaint) / 2}
                extraFillClass="virtue-sin-fill-taint"
                onExtraMouseDown={(e) =>
                    handleSpawnTooltip(e, effectKeys.TAINTED_SOUL)
                }
            />
        </div>
    );
}
