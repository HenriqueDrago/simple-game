import { useGame } from "../contexts/GameContext";
import { useUI } from "../contexts/UIContext";
import { constants } from "../utils/constants";
import { effectKeys } from "../utils/enums";
import "./FlameBar.css";
import GradientBar from "./GradientBar";

export default function FlameBar({ entityKey }) {
    const { game } = useGame();
    const { handleSpawnTooltip } = useUI();

    const entity = game.entities[entityKey];

    if (!entity?.states?.[effectKeys.BOUNDARY_OF_SELF]) {
        return null;
    }

    return (
        <div
            className="flame-bar"
            onMouseDown={(e) =>
                handleSpawnTooltip(e, effectKeys.FLAME_OF_DIVINITY)
            }
        >
            <GradientBar
                label={"Flame of Divinity"}
                resourceKey={effectKeys.FLAME_OF_DIVINITY}
                maxResource={constants.MAX_FLAME_OF_DIVINITY}
                entityKey={entityKey}
                trackStyle={{
                    backgroundImage: `linear-gradient(
                                        90deg,
                                        #f7e7a9 0%,
                                        #d4af37 25%,
                                        #ffe87c 50%,
                                        #d4af37 75%,
                                        #f7e7a9 100%
                                    )`,
                }}
                showPercent={true}
                isAlwaysActive={true}
            />
        </div>
    );
}
