import { useGame } from "../contexts/GameContext";
import { useUI } from "../contexts/UIContext";
import { effectKeys } from "../utils/enums";
import {
    extractEntity,
    getFortitude,
    getRevelation,
    replaceEntity,
} from "../utils/entities";
import "./AngelAttr.css";

const WHITE = [255, 255, 255];
const TARNISHED = [255, 77, 94];
const GOLD_GLOW = [255, 215, 0, 0.5];
const TARNISHED_GLOW = [179, 0, 27, 0.85];

const mix = (from, to, t) => from.map((c, i) => c + (to[i] - c) * t);

// Penitence and Immaculate removed, to measure how much they lower the attributes
function withoutPenalties(sim, entityKey) {
    const entity = extractEntity(sim, entityKey);
    return replaceEntity(
        sim,
        {
            ...entity,
            resources: { ...entity.resources, [effectKeys.PENITENCE]: 0 },
            states: { ...entity.states, [effectKeys.IMMACULATE]: false },
        },
        entityKey,
    );
}

// White with a gold glow at full value, shifting to tarnished red as the penalties bring it closer to 0
function getCountStyle(value, unpenalized) {
    const lowered = unpenalized > 0 ? 1 - value / unpenalized : 0;
    if (lowered <= 0) {
        return {};
    }

    const [r, g, b] = mix(WHITE, TARNISHED, lowered).map(Math.round);
    const [gr, gg, gb, ga] = mix(GOLD_GLOW, TARNISHED_GLOW, lowered);
    const blur = 8 + 4 * lowered;
    return {
        color: `rgb(${r}, ${g}, ${b})`,
        textShadow: `0 0 ${blur}px rgba(${Math.round(gr)}, ${Math.round(gg)}, ${Math.round(gb)}, ${ga})`,
    };
}

export default function AngelAttr({ entityKey }) {
    const { game } = useGame();
    const { handleSpawnTooltip } = useUI();

    const simGame = game?.simGame;
    const displayGame = simGame ?? game;

    const realRev = getRevelation(game, entityKey);
    const simRev = simGame ? getRevelation(simGame, entityKey) : realRev;
    const isRevChanged = simGame && simRev !== realRev;
    const displayRev = simGame ? simRev : realRev;

    const realFort = getFortitude(game, entityKey);
    const simFort = simGame ? getFortitude(simGame, entityKey) : realFort;
    const isFortChanged = simGame && simFort !== realFort;
    const displayFort = simGame ? simFort : realFort;

    // Any Inspiration raises Revelation, so the bar frames from 1
    const inspiration =
        extractEntity(displayGame, entityKey)?.resources?.[
            effectKeys.INSPIRATION
        ] ?? 0;
    const isInspired = inspiration > 0;

    const unpenalizedGame = withoutPenalties(displayGame, entityKey);
    const revStyle = getCountStyle(
        displayRev,
        getRevelation(unpenalizedGame, entityKey),
    );
    const fortStyle = getCountStyle(
        displayFort,
        getFortitude(unpenalizedGame, entityKey),
    );

    return (
        <div
            className={`angel-attr-bar ${isInspired ? "is-inspired" : ""}`}
        >
            <div
                className="attr-node"
                onMouseDown={(e) => handleSpawnTooltip(e, effectKeys.REVELATION)}
            >
                <span className="attr-title">REV</span>
                <span
                    className={`attr-count ${isRevChanged ? "is-preview" : ""}`}
                    style={revStyle}
                >
                    {displayRev}
                </span>
            </div>

            <div className="attr-center-mark">
                <span className="mark-line" />
                <span className="mark-gem">✦</span>
                <span className="mark-line" />
            </div>

            <div
                className="attr-node"
                onMouseDown={(e) => handleSpawnTooltip(e, effectKeys.FORTITUDE)}
            >
                <span className="attr-title">FORT</span>
                <span
                    className={`attr-count ${isFortChanged ? "is-preview" : ""}`}
                    style={fortStyle}
                >
                    {displayFort}
                </span>
            </div>
        </div>
    );
}
