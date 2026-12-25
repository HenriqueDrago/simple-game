import { useGame } from "../contexts/GameContext";
import { constants } from "../utils/constants";
import { effectKeys } from "../utils/enums";
import "./FlameBar.css";
import GradientBar from "./GradientBar";
import { DESCRIPTIONS } from "../utils/dictionary";

export default function FlameBar({ entityKey }) {
    const { game } = useGame();

    const entity = game.entities[entityKey];

    if (!entity?.states?.[effectKeys.BOUNDARY_OF_SELF]) {
        return null;
    }

    return (
        <div className="flame-bar" data-tooltip={effectKeys.FLAME_OF_DIVINITY}>
            <GradientBar
                label={DESCRIPTIONS[effectKeys.FLAME_OF_DIVINITY].title}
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
