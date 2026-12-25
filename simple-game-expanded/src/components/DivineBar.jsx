import { useGame } from "../contexts/GameContext";
import { useUI } from "../contexts/UIContext";
import { constants } from "../utils/constants";
import {
    canUseAction,
    canUseCombatInteractions,
    getButtonColors,
    getShownWarning,
} from "../utils/entities";
import { actionKeys, effectKeys, entityKeys } from "../utils/enums";
import "./DivineBar.css";
import GradientBar from "./GradientBar";
import KeyHint from "./KeyHint";
import { DESCRIPTIONS } from "../utils/dictionary";

export default function DivineBar({ entityKey }) {
    const { game, actionWarnings, handleAction } = useGame();
    const { handleClearTooltip, persistentUI } = useUI();
    const colors = getButtonColors(persistentUI);

    const entity = game.entities[entityKey];
    const otherEntityKey =
        entityKey === entityKeys.PLAYER_ONE
            ? entityKeys.PLAYER_TWO
            : entityKeys.PLAYER_ONE;

    if (entity[effectKeys.DIVINE_SPARK] <= 0) {
        return null;
    }

    const canUseAscend = canUseAction(game, entityKey, actionKeys.ASCEND);

    const isAgentInfo = actionWarnings?.agentKey === entityKey;
    const ascendWarning = isAgentInfo
        ? getShownWarning(actionWarnings.warnings[actionKeys.ASCEND], colors)
        : null;
    const isAscendFree = isAgentInfo && actionWarnings.free[actionKeys.ASCEND];

    return (
        <div className="divine-bar">
            <div data-tooltip={effectKeys.DIVINE_SPARK}>
                <GradientBar
                    label={DESCRIPTIONS[effectKeys.DIVINE_SPARK].title}
                    resourceKey={effectKeys.DIVINE_SPARK}
                    maxResource={constants.MAX_DIVINE_SPARK}
                    entityKey={entityKey}
                    trackStyle={{
                        backgroundImage: `linear-gradient(
                                            90deg,
                                            #fff9d4 0%,
                                            #ffd93b 25%,
                                            #ffe87c 50%,
                                            #ffd93b 75%,
                                            #fff9d4 100%
                                        )`,
                    }}
                    showPercent={true}
                    isAlwaysActive={true}
                />
            </div>
            <button
                className={`${canUseAscend ? "ascend-enabled" : ""} ${colors.isColored(actionKeys.ASCEND) ? "" : "is-plain"} ${ascendWarning ? `action-${ascendWarning}` : ""} ${isAscendFree ? "action-free" : ""}`}
                onClick={() => {
                    handleClearTooltip();
                    handleAction(actionKeys.ASCEND, entityKey, otherEntityKey);
                }}
                data-tooltip={actionKeys.ASCEND}
                data-quiet
                disabled={
                    !canUseAscend ||
                    !canUseCombatInteractions(game, entityKey, true, true)
                }
            >
                {DESCRIPTIONS[actionKeys.ASCEND].title}
                {canUseAscend && <KeyHint entityKey={entityKey} label="A" />}
            </button>
        </div>
    );
}
