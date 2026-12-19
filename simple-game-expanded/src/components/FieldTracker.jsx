import { useGame } from "../contexts/GameContext";
import { constants } from "../utils/constants";
import { extractEntity, getDefilement } from "../utils/entities";
import { effectKeys, entityKeys, eyeKeys } from "../utils/enums";
import EyeOfHeavens from "./EyeOfHeavens";
import DualTrack from "./DualTrack";
import "./FieldTracker.css";
import { useUI } from "../contexts/UIContext";
import { roundNumber } from "../utils/general";

export default function FieldTracker() {
    const { game } = useGame();
    const { handleSpawnTooltip } = useUI();

    const simGame = game?.simGame;
    const btt = game.btt;
    const simBtt = simGame?.btt;

    const p1 = extractEntity(game, entityKeys.PLAYER_ONE);
    const p2 = extractEntity(game, entityKeys.PLAYER_TWO);

    if (
        btt[effectKeys.EYE_OF_HEAVENS] === eyeKeys.DORMANT &&
        !p1.states[effectKeys.ASCENDANCE_OF_SPIRIT] &&
        !p1.states[effectKeys.BOUNDARY_OF_SELF] &&
        !p2.states[effectKeys.ASCENDANCE_OF_SPIRIT] &&
        !p2.states[effectKeys.BOUNDARY_OF_SELF]
    ) {
        return null;
    }

    const realProv = btt[effectKeys.PROVIDENCE];
    const simProv = simBtt ? simBtt[effectKeys.PROVIDENCE] : realProv;
    const isProvChanged = simBtt && simProv !== realProv;
    const displayProv = simBtt ? simProv : realProv;

    const realDefil = getDefilement(game);
    const displayDefil = simGame ? getDefilement(simGame) : realDefil;

    const toPct = (prov) =>
        Math.max(0, Math.min(100, (prov / constants.MAX_PROVIDENCE) * 100));

    return (
        <div className="btt-tracker-container">
            <div className="btt-header">
                <div
                    className="btt-readout btt-readout-left"
                    onMouseDown={(e) =>
                        handleSpawnTooltip(e, effectKeys.PROVIDENCE)
                    }
                >
                    <span className="btt-label">Providence</span>
                    <span
                        className={`btt-numeric-value ${
                            isProvChanged ? "is-preview" : ""
                        }`}
                    >
                        {roundNumber(displayProv, 2)}%
                    </span>
                </div>
                <div
                    className="btt-readout btt-readout-right"
                    onMouseDown={(e) =>
                        handleSpawnTooltip(e, effectKeys.DEFILEMENT)
                    }
                >
                    <span
                        className={`btt-numeric-value ${
                            isProvChanged ? "is-preview" : ""
                        }`}
                    >
                        {roundNumber(displayDefil, 2)}%
                    </span>
                    <span className="btt-label btt-label-defilement">
                        Defilement
                    </span>
                </div>
            </div>

            <div className="btt-track-row">
                <DualTrack
                    className="btt-field-track"
                    leftPct={toPct(realProv)}
                    simLeftPct={toPct(simProv)}
                    leftFillClass="btt-fill-providence"
                    rightFillClass="btt-fill-defilement"
                    onLeftMouseDown={(e) =>
                        handleSpawnTooltip(e, effectKeys.PROVIDENCE)
                    }
                    onRightMouseDown={(e) =>
                        handleSpawnTooltip(e, effectKeys.DEFILEMENT)
                    }
                />

                <div className="btt-center">
                    <EyeOfHeavens />
                </div>
            </div>
        </div>
    );
}
