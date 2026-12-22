import { useGame } from "../contexts/GameContext";
import { isChoirActive } from "../utils/entities";

import StateBadges from "./StateBadges";
import "./AngelPanel.css";
import EnlightenmentBar from "./EnlightenmentBar";
import OrdinancesTracker from "./OrdinancesTracker";
import AngelAttr from "./AngelAttr";
import ChoirTracker from "./ChoirTracker";
import HallowedEchoesBar from "./HallowedEchoesBar";
import CodexOfBlasphemy from "./CodexOfBlasphemy";
import CelestialStars from "./CelestialStars";
import { choirKeys } from "../utils/enums";

export default function AngelPanel({ entityKey }) {
    const { game } = useGame();

    const entity = game.entities[entityKey];
    const simEntity = game?.simGame?.entities?.[entityKey];

    return (
        <div className="angel-panel-container">
            <StateBadges entityKey={entityKey} />

            <EnlightenmentBar entity={entity} simEntity={simEntity} />

            <OrdinancesTracker entityKey={entityKey} />

            <AngelAttr entityKey={entityKey} />

            {isChoirActive(entity, choirKeys.SEVENTH) && (
                <div className="stars-codex-container">
                    <CodexOfBlasphemy entityKey={entityKey} />

                    <CelestialStars entityKey={entityKey} />
                </div>
            )}

            <HallowedEchoesBar entityKey={entityKey} />

            <ChoirTracker entityKey={entityKey} />
        </div>
    );
}
