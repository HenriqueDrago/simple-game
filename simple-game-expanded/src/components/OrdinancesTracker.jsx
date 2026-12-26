import { Sword, ChevronsDown, Shield, HeartCrack } from "lucide-react";
import "./OrdinancesTracker.css";
import { effectKeys } from "../utils/enums";
import { useGame } from "../contexts/GameContext";
import {
    getMalediction,
    getBenediction,
    getGrace,
    getDisgrace,
} from "../utils/entities";
import { formatNumber, roundNumber } from "../utils/general";

export default function OrdinancesTracker({ entityKey }) {
    const { game } = useGame();

    const simGame = game?.simGame;

    const realMale = roundNumber(
        (getMalediction(game, entityKey) - 1) * 100,
        2,
    );
    const simMale = simGame
        ? roundNumber((getMalediction(simGame, entityKey) - 1) * 100, 2)
        : realMale;
    const isMaleChanged = simGame && simMale !== realMale;
    const displayMale = simGame ? simMale : realMale;

    const realBene = roundNumber(
        (1 - getBenediction(game, entityKey)) * 100,
        2,
    );
    const simBene = simGame
        ? roundNumber((1 - getBenediction(simGame, entityKey)) * 100, 2)
        : realBene;
    const isBeneChanged = simGame && simBene !== realBene;
    const displayBene = simGame ? simBene : realBene;

    const realGrace = roundNumber((1 - getGrace(game, entityKey)) * 100, 2);
    const simGrace = simGame
        ? roundNumber((1 - getGrace(simGame, entityKey)) * 100, 2)
        : realGrace;
    const isGraceChanged = simGame && simGrace !== realGrace;
    const displayGrace = simGame ? simGrace : realGrace;

    const realDisgrace = roundNumber(
        (getDisgrace(game, entityKey) - 1) * 100,
        2,
    );
    const simDisgrace = simGame
        ? roundNumber((getDisgrace(simGame, entityKey) - 1) * 100, 2)
        : realDisgrace;
    const isDisgraceChanged = simGame && simDisgrace !== realDisgrace;
    const displayDisgrace = simGame ? simDisgrace : realDisgrace;

    return (
        <div className="ordinances-tracker-container">
            <span
                className={`ordinance-male ${isMaleChanged ? "is-preview" : ""}`}
                data-tooltip={effectKeys.MALEDICTION}
            >
                <Sword size={18} />
                {formatNumber(displayMale)}%
            </span>
            <span
                className={`ordinance-bene ${isBeneChanged ? "is-preview" : ""}`}
                data-tooltip={effectKeys.BENEDICTION}
            >
                <ChevronsDown size={18} />
                {formatNumber(displayBene)}%
            </span>
            <span
                className={`ordinance-grace ${isGraceChanged ? "is-preview" : ""}`}
                data-tooltip={effectKeys.GRACE}
            >
                <Shield size={18} />
                {formatNumber(displayGrace)}%
            </span>
            <span
                className={`ordinance-disgrace ${isDisgraceChanged ? "is-preview" : ""}`}
                data-tooltip={effectKeys.DISGRACE}
            >
                <HeartCrack size={18} />
                {formatNumber(displayDisgrace)}%
            </span>
        </div>
    );
}
