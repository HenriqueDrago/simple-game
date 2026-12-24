import { Hourglass } from "lucide-react";
import { useGame } from "../contexts/GameContext";
import { effectKeys, turnStatus } from "../utils/enums";
import { getTimeShift, isTurnTimerOn } from "../utils/entities";
import { formatClock } from "../utils/general";
import "./PlayerClock.css";

export default function PlayerClock({ entityKey }) {
    const { game, realGame, clocks, clocksGame, timerLimits, timedPlayer } =
        useGame();

    if (
        realGame.status === turnStatus.SETUP ||
        !isTurnTimerOn(realGame) ||
        timerLimits.bank === null
    ) {
        return null;
    }

    // Chronomancer time of the simulation
    const shownGame = game.simGame ?? game;
    const change =
        getTimeShift(shownGame, entityKey).bank -
        getTimeShift(clocksGame, entityKey).bank;
    const saved = clocks[entityKey]?.bank;
    const bank = saved ? Math.max(0, saved + change * 1000) : saved;
    const changeClass = change < 0 ? " is-lost" : " is-gained";

    return (
        <div
            className={`player-clock${
                timedPlayer === entityKey ? " is-counting" : ""
            }${change !== 0 ? changeClass : ""}${
                bank <= 0 && bank !== null ? " is-empty" : ""
            }`}
            data-tooltip={effectKeys.TURN_TIMER}
        >
            <Hourglass size={14} />
            <span>{bank === undefined ? "-:--" : formatClock(bank)}</span>
        </div>
    );
}
