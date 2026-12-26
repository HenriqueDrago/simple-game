import { Sword, Shield, HeartCrack, ChevronsDown } from "lucide-react";
import "./ModifiersTracker.css";
import { effectKeys } from "../utils/enums";
import { useGame } from "../contexts/GameContext";
import {
    getEntityDamageBonus,
    getEntityDR,
    getEntityFragility,
    getEntityWeakness,
} from "../utils/entities";
import { formatNumber, roundNumber } from "../utils/general";

export default function ModifiersTracker({ entityKey }) {
    const { game } = useGame();

    const simGame = game?.simGame;

    const realDmg = roundNumber(
        (getEntityDamageBonus(game, entityKey) - 1) * 100,
        2,
    );
    const simDmg = simGame
        ? roundNumber((getEntityDamageBonus(simGame, entityKey) - 1) * 100, 2)
        : realDmg;
    const isDmgChanged = simGame && simDmg !== realDmg;
    const displayDmg = simGame ? simDmg : realDmg;

    const realWeak = roundNumber(
        (1 - getEntityWeakness(game, entityKey)) * 100,
        2,
    );
    const simWeak = simGame
        ? roundNumber((1 - getEntityWeakness(simGame, entityKey)) * 100, 2)
        : realWeak;
    const isWeakChanged = simGame && simWeak !== realWeak;
    const displayWeak = simGame ? simWeak : realWeak;

    const realDR = roundNumber((1 - getEntityDR(game, entityKey)) * 100, 2);
    const simDR = simGame
        ? roundNumber((1 - getEntityDR(simGame, entityKey)) * 100, 2)
        : realDR;
    const isDRChanged = simGame && simDR !== realDR;
    const displayDR = simGame ? simDR : realDR;

    const realFrag = roundNumber(
        (getEntityFragility(game, entityKey) - 1) * 100,
        2,
    );
    const simFrag = simGame
        ? roundNumber((getEntityFragility(simGame, entityKey) - 1) * 100, 2)
        : realFrag;
    const isFragChanged = simGame && simFrag !== realFrag;
    const displayFrag = simGame ? simFrag : realFrag;

    return (
        <div className="modifiers-tracker-container">
            <span
                className={isDmgChanged ? "is-preview" : ""}
                data-tooltip={effectKeys.DAMAGE_BONUS}
            >
                <Sword size={18} />
                {formatNumber(displayDmg)}%
            </span>
            <span
                className={isWeakChanged ? "is-preview" : ""}
                data-tooltip={effectKeys.WEAKNESS}
            >
                <ChevronsDown size={18} />
                {formatNumber(displayWeak)}%
            </span>
            <span
                className={isDRChanged ? "is-preview" : ""}
                data-tooltip={effectKeys.DAMAGE_REDUCTION}
            >
                <Shield size={18} />
                {formatNumber(displayDR)}%
            </span>
            <span
                className={isFragChanged ? "is-preview" : ""}
                data-tooltip={effectKeys.FRAGILITY}
            >
                <HeartCrack size={18} />
                {formatNumber(displayFrag)}%
            </span>
        </div>
    );
}
