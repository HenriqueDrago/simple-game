import { useGame } from "../contexts/GameContext";

import "./StateBadges.css";
import { STATE_BADGE_KEYS } from "../utils/constants";
import { DESCRIPTIONS } from "../utils/descriptions";

function StateBadges({ entityKey }) {
    const { game } = useGame();

    const states = game?.entities?.[entityKey]?.states;

    if (!states) {
        return null;
    }

    const activeBadges = STATE_BADGE_KEYS.filter((key) => states[key]);

    if (activeBadges.length === 0) return null;

    return (
        <div className="state-badges-container">
            {activeBadges.map((key) => (
                <span key={key} className="state-badge" data-tooltip={key}>
                    {DESCRIPTIONS[key].title}
                </span>
            ))}
        </div>
    );
}

export default StateBadges;
