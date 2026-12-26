import { useGame } from "../contexts/GameContext";
import { constants } from "../utils/constants";
import { extractEntity, getDefilement, getVirtue } from "../utils/entities";
import { effectKeys, entityKeys } from "../utils/enums";
import EyeOfHeavens from "./EyeOfHeavens";
import DualTrack from "./DualTrack";
import "./FieldTracker.css";
import { formatNumber, roundNumber } from "../utils/general";
import { DESCRIPTIONS } from "../utils/dictionary";

export default function FieldTracker() {
    const { game } = useGame();

    const simGame = game?.simGame;
    const btt = game.btt;
    const simBtt = simGame?.btt;

    const p1 = extractEntity(game, entityKeys.PLAYER_ONE);
    const p2 = extractEntity(game, entityKeys.PLAYER_TWO);

    // Hidden while Providence and both Virtues are full
    if (
        [btt[effectKeys.PROVIDENCE], getVirtue(p1), getVirtue(p2)].every(
            (value) => roundNumber(value, 2) >= 100,
        )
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
                    data-tooltip={effectKeys.PROVIDENCE}
                >
                    <span className="btt-label">
                        {DESCRIPTIONS[effectKeys.PROVIDENCE].title}
                    </span>
                    <span
                        className={`btt-numeric-value ${
                            isProvChanged ? "is-preview" : ""
                        }`}
                    >
                        {formatNumber(displayProv)}%
                    </span>
                </div>
                <div
                    className="btt-readout btt-readout-right"
                    data-tooltip={effectKeys.DEFILEMENT}
                >
                    <span
                        className={`btt-numeric-value ${
                            isProvChanged ? "is-preview" : ""
                        }`}
                    >
                        {formatNumber(displayDefil)}%
                    </span>
                    <span className="btt-label btt-label-defilement">
                        {DESCRIPTIONS[effectKeys.DEFILEMENT].title}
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
                    leftTooltip={effectKeys.PROVIDENCE}
                    rightTooltip={effectKeys.DEFILEMENT}
                />

                <div className="btt-center">
                    <EyeOfHeavens />
                </div>
            </div>
        </div>
    );
}
