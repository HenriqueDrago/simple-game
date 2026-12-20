import { useGame } from "../contexts/GameContext";
import { useUI } from "../contexts/UIContext";
import { entryTypes } from "../utils/enums";
import "./ChoirTracker.css";
import { choirMap } from "../utils/constants";

export default function ChoirTracker({ entityKey }) {
    const { game } = useGame();
    const { handleSpawnTooltip } = useUI();

    const entity = game.entities[entityKey];
    const simEntity = game?.simGame?.entities?.[entityKey];

    const currChoir = simEntity
        ? simEntity[entryTypes.HEAVENLY_CHOIR]
        : entity[entryTypes.HEAVENLY_CHOIR];
    const choirData = choirMap[currChoir];

    return (
        <div
            className="choir-tracker"
            onMouseDown={(e) => handleSpawnTooltip(e, currChoir)}
        >
            <div className="choir-header">
                <span className="choir-divider-line" />
                <span className="choir-label">HEAVENLY CHOIR</span>
                <span className="choir-divider-line" />
            </div>
            <div
                className="choir-name"
                style={{
                    color: choirData?.color ?? "#6e5210",
                    textShadow: choirData
                        ? `0 0 8px ${choirData.glow}, 0 0 16px ${choirData.glow}`
                        : "none",
                }}
            >
                The {choirData?.name ?? "Unknown"}
            </div>
        </div>
    );
}
