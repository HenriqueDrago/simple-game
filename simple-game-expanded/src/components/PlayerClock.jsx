import { Hourglass } from "lucide-react";
import { useGame } from "../contexts/GameContext";
import { useUI } from "../contexts/UIContext";
import { effectKeys, turnStatus } from "../utils/enums";
import { isTurnTimerOn } from "../utils/entities";
import { formatClock } from "../utils/general";
import "./PlayerClock.css";

export default function PlayerClock({ entityKey, reversed = false }) {
    const { realGame, clocks, timerLimits, timedPlayer } = useGame();
    const { handleSpawnTooltip } = useUI();

    if (
        realGame.status === turnStatus.SETUP ||
        !isTurnTimerOn(realGame) ||
        timerLimits.bank === null
    ) {
        return null;
    }

    const bank = clocks[entityKey]?.bank;

    return (
        <div
            className={`player-clock${reversed ? " is-reversed" : ""}${
                timedPlayer === entityKey ? " is-counting" : ""
            }${bank !== null && bank <= 0 ? " is-empty" : ""}`}
            onMouseDown={(e) => handleSpawnTooltip(e, effectKeys.TURN_TIMER)}
        >
            <Hourglass size={14} />
            <span>{formatClock(bank)}</span>
        </div>
    );
}
