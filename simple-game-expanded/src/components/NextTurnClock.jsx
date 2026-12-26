import { Timer } from "lucide-react";
import { useGame } from "../contexts/GameContext";
import { chronoModeKeys, effectKeys, turnStatus } from "../utils/enums";
import {
    getTurnShift,
    isActionPhase,
    isChronomancerOn,
} from "../utils/entities";
import { formatClock, formatNumber } from "../utils/general";
import "./NextTurnClock.css";
import { interfaceText } from "../utils/constants";

export default function NextTurnClock({ entityKey }) {
    const { game, realGame, timerLimits } = useGame();
    const { perTurn } = timerLimits;

    if (
        realGame.status === turnStatus.SETUP ||
        !isChronomancerOn(realGame) ||
        realGame.chronomancer.mode === chronoModeKeys.BANK ||
        perTurn === null
    ) {
        return null;
    }

    // Changes during the player's turn belong to the header clock
    const shownGame = { ...(game.simGame ?? game), viewOnly: false };
    const isActing = isActionPhase(shownGame, entityKey, true, false);
    const shift = isActing ? 0 : getTurnShift(shownGame, entityKey, perTurn);
    const seconds = Math.round(Math.abs(shift) / 100) / 10;
    const changeClass = shift < 0 ? " is-lost" : " is-gained";

    return (
        <div
            className={`next-turn-clock${shift !== 0 ? changeClass : ""}`}
            data-tooltip={effectKeys.CHRONOMANCER}
        >
            <span className="next-turn-clock-label">
                {interfaceText.match.nextTurn}
            </span>
            <Timer size={12} />
            <span>{formatClock(perTurn + shift)}</span>
            {shift !== 0 && (
                <span>
                    ({shift < 0 ? "-" : "+"}
                    {formatNumber(seconds)} s)
                </span>
            )}
        </div>
    );
}
