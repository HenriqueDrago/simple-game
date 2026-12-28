import { useGame } from "../contexts/GameContext";
import { constants, OVERHEAT_GRADIENT } from "../utils/constants";
import { interfaceText } from "../utils/language";
import { effectKeys } from "../utils/enums";
import "./CyborgTracker.css";
import GradientBar from "./GradientBar";
import { DESCRIPTIONS } from "../utils/dictionary";

export default function CyborgTracker({ entityKey }) {
    const { game } = useGame();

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
            <div data-tooltip={effectKeys.ENERGY_LEVEL}>
                <div className="energy-line-row">
                    <span className="energy-line-label">
                        {interfaceText.match.energyLevel}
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
                        label={DESCRIPTIONS[effectKeys.OVERHEAT].title}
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
                        label={DESCRIPTIONS[effectKeys.DYNAMO].title}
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
