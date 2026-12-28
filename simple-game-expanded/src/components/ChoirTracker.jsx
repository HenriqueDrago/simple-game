import { useGame } from "../contexts/GameContext";
import { entryTypes } from "../utils/enums";
import "./ChoirTracker.css";
import { choirMap } from "../utils/constants";
import { interfaceText } from "../utils/language";
import { formatText } from "../utils/general";

export default function ChoirTracker({ entityKey }) {
    const { game } = useGame();

    const entity = game.entities[entityKey];
    const simEntity = game?.simGame?.entities?.[entityKey];

    const currChoir = simEntity
        ? simEntity[entryTypes.HEAVENLY_CHOIR]
        : entity[entryTypes.HEAVENLY_CHOIR];
    const choirData = choirMap[currChoir];

    return (
        <div className="choir-tracker" data-tooltip={currChoir}>
            <div className="choir-header">
                <span className="choir-divider-line" />
                <span className="choir-label">
                    {interfaceText.match.heavenlyChoir}
                </span>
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
                {formatText(interfaceText.match.choir, {
                    choir: choirData?.name ?? interfaceText.match.unknownChoir,
                })}
            </div>
        </div>
    );
}
