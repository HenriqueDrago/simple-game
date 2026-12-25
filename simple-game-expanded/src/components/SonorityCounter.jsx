import { useGame } from "../contexts/GameContext";
import { constants } from "../utils/constants";
import { effectKeys } from "../utils/enums";
import "./SonorityCounter.css";
import { roundNumber } from "../utils/general";
import { DESCRIPTIONS } from "../utils/dictionary";

function SonorityCounter({ entityKey }) {
    const { game } = useGame();

    const entity = game?.entities?.[entityKey];
    const simEntity = game?.simGame?.entities?.[entityKey];

    if (!entity?.states?.[effectKeys.RESONANT]) {
        return null;
    }

    const realSonority = entity?.[effectKeys.SONORITY] ?? 0;
    const simSonority = simEntity
        ? (simEntity?.[effectKeys.SONORITY] ?? realSonority)
        : realSonority;

    const isNumberChanged = simEntity && simSonority !== realSonority;
    const displaySonority = simEntity ? simSonority : realSonority;

    const disNonFill = Math.max(
        0,
        ((Math.min(displaySonority, 0) - constants.SONORITY_LOWER_LIMIT) *
            100) /
            -constants.SONORITY_LOWER_LIMIT,
    );
    const disFill = 100 - disNonFill;

    const harFill = Math.max(
        0,
        (Math.min(displaySonority, constants.SONORITY_HIGHER_LIMIT) * 100) /
            constants.SONORITY_HIGHER_LIMIT,
    );
    const harNonFill = 100 - harFill;

    return (
        <div
            className={`sonority-counter-container`}
            data-tooltip={effectKeys.SONORITY}
        >
            <div className="sonority-counter-upper-labels">
                <span className={`${isNumberChanged ? "is-preview" : ""}`}>
                    {`${DESCRIPTIONS[effectKeys.SONORITY].title}: ${roundNumber(displaySonority, 2)}%`}
                </span>
            </div>
            <div className="sonority-bar-container">
                <div
                    className="dissonance-non-fill"
                    style={{
                        width: `${disNonFill}%`,
                    }}
                ></div>
                <div
                    className="dissonance-fill"
                    style={{
                        width: `${disFill}%`,
                    }}
                ></div>
                <div
                    className="harmony-fill"
                    style={{
                        width: `${harFill}%`,
                    }}
                ></div>
                <div
                    className="harmony-non-fill"
                    style={{
                        width: `${harNonFill}%`,
                    }}
                ></div>
            </div>
            <div className="sonority-counter-lower-labels">
                <span>{constants.SONORITY_LOWER_LIMIT}%</span>
                <span>0</span>
                <span>{constants.SONORITY_HIGHER_LIMIT}%</span>
            </div>
        </div>
    );
}

export default SonorityCounter;
