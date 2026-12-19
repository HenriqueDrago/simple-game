import { useGame } from "../contexts/GameContext";
import { useUI } from "../contexts/UIContext";
import { constants, OVERHEAT_GRADIENT } from "../utils/constants";
import { effectKeys } from "../utils/enums";
import "./CyborgTracker.css";
import GradientBar from "./GradientBar";

export default function CyborgTracker({ entityKey }) {
    const { game } = useGame();
    const { handleSpawnTooltip } = useUI();

    const entity = game?.entities?.[entityKey];
    const simEntity = game?.simGame?.entities?.[entityKey];

    const isCyborgActive = entity?.states?.[effectKeys.WEAPONS_DEPLOYED];

    if (!entity || !isCyborgActive) {
        return null;
    }

    const realEnergy = entity?.[effectKeys.ENERGY_LEVEL] ?? 0;
    const simEnergy = simEntity
        ? (simEntity?.[effectKeys.ENERGY_LEVEL] ?? realEnergy)
        : realEnergy;

    const isChanged = simEntity && simEnergy !== realEnergy;
    const displayEnergy = simEntity ? simEnergy : realEnergy;

    const realLasers = entity?.lasersUsedThisTurn ?? 0;
    const simLasers = simEntity
        ? (simEntity?.lasersUsedThisTurn ?? realLasers)
        : realLasers;

    return (
        <div className="cyborg-tracker-container">
            <div
                onMouseDown={(e) =>
                    handleSpawnTooltip(e, effectKeys.ENERGY_LEVEL)
                }
            >
                <div className="energy-line-row">
                    <span className="energy-line-label">
                        ENERGY LEVEL
                        {simLasers > 0 && (
                            <span className="laser-use-count">
                                x{simLasers}
                            </span>
                        )}
                    </span>
                    <span
                        className={`energy-line-value ${isChanged ? "is-simulating-energy" : ""}`}
                    >
                        {displayEnergy}
                    </span>
                </div>
            </div>

            <div className="cyborg-gauges-grid">
                <div className="gauge-card overheat-card">
                    <GradientBar
                        label={"Overheat"}
                        resourceKey={effectKeys.OVERHEAT}
                        maxResource={constants.MAX_OVERHEAT}
                        entityKey={entityKey}
                        trackStyle={{
                            backgroundImage: `linear-gradient(to right, ${OVERHEAT_GRADIENT.join(", ")})`,
                        }}
                        showAnimation={false}
                        showPercent={true}
                        tooltip={effectKeys.OVERHEAT}
                        isAlwaysActive={true}
                    />
                </div>

                <div className="gauge-card dynamo-card">
                    <GradientBar
                        label={"Dynamo"}
                        resourceKey={effectKeys.DYNAMO}
                        maxResource={constants.MAX_DYNAMO}
                        entityKey={entityKey}
                        trackStyle={{
                            backgroundImage: `linear-gradient(to right, cyan, lime, yellow)`,
                        }}
                        showAnimation={false}
                        showPercent={true}
                        tooltip={effectKeys.DYNAMO}
                        isAlwaysActive={true}
                    />
                </div>
            </div>
        </div>
    );
}
