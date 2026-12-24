import { useGame } from "../contexts/GameContext";
import { effectKeys, turnStatus } from "../utils/enums";

import ControlPanel from "./ControlPanel";
import NextTurnClock from "./NextTurnClock";
import PlayerClock from "./PlayerClock";
import PlayerController from "./PlayerController";
import LeftPanel from "./LeftPanel";
import RightPanel from "./RightPanel";
import StarsPanel from "./StarsPanel";

import "./PlayerPanel.css";
import VirtueSinBar from "./VirtueSinBar";
import AngelPanel from "./AngelPanel";
import EdictTracker from "./EdictTracker";

export default function PlayerPanel({ entityKey, reversed = false }) {
    const { game } = useGame();

    const entity = game.entities[entityKey];
    const states = entity.states;

    const isStargazer = states?.[effectKeys.STARGAZER];
    const isAscended =
        states?.[effectKeys.ASCENDANCE_OF_SPIRIT] ||
        states?.[effectKeys.BOUNDARY_OF_SELF];

    const stateClassMap = {
        [effectKeys.UMBRAL_CORE]: "state-umbral",
        [effectKeys.RESONANT]: "state-resonant",
        [effectKeys.WEAPONS_DEPLOYED]: "state-weapons-deployed",
        [effectKeys.THERMAL_OVERLOAD]: "state-thermal-overload",
        [effectKeys.GUARDING_STATE]: "state-guarding",
        [effectKeys.CEREMONIAL]: "state-CEREMONIAL",
        [effectKeys.RADIANT]: "state-radiant",
        [effectKeys.ARMORED_DEPLOYMENT]: "state-deployment",
        [effectKeys.DARK_EMBRACE]: "state-dark-embrace",
        [effectKeys.DIMMING_DARKNESS]: "state-dimming",
        [effectKeys.BLEAK_DECEPTION]: "state-bleak-deception",
        [effectKeys.STARGAZER]: "state-stargazer",
        [effectKeys.SELENIAN]: "state-selenian",
        [effectKeys.PRISMATIC]: "state-prismatic",
        [effectKeys.MOON_DEW]: "state-moon-dew",
        [effectKeys.VISIONARY]: "state-visionary",
        [effectKeys.ABANDONED_BY_GRACE]: "state-abandoned-by-grace",
        [effectKeys.ANOINTED_PROXY]: "state-anointed-proxy",
        [effectKeys.ASCENDANCE_OF_SPIRIT]: "state-ascendance-of-spirit",
        [effectKeys.BOUNDARY_OF_SELF]: "state-ascendance-of-spirit",
    };

    const activeStates = Object.keys(stateClassMap)
        .filter((key) => states?.[key])
        .map((key) => stateClassMap[key])
        .filter((cls, i, arr) => arr.indexOf(cls) === i);

    const statesClass = activeStates.join(" ");

    return (
        <div className="player-panel-super-container">
            <div
                className={`player-panel-container ${statesClass} ${
                    reversed ? "horizontal-reversed" : ""
                }`}
            >
                <ControlPanel entityKey={entityKey} />
                {game.status !== turnStatus.SETUP && (
                    <div className="player-panel-header">
                        <PlayerController entityKey={entityKey} />
                        <div className="player-panel-clocks">
                            <PlayerClock entityKey={entityKey} />
                            <NextTurnClock entityKey={entityKey} />
                        </div>
                    </div>
                )}

                <div className="player-panel-secondary-container">
                    <LeftPanel entityKey={entityKey} />

                    {isAscended && <EdictTracker entityKey={entityKey} />}

                    {isStargazer && (
                        <StarsPanel entityKey={entityKey} reversed={reversed} />
                    )}

                    {!isAscended ? (
                        <RightPanel entityKey={entityKey} />
                    ) : (
                        <AngelPanel entityKey={entityKey} />
                    )}
                </div>

                <VirtueSinBar entityKey={entityKey} />
            </div>
        </div>
    );
}
