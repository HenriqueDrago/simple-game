import { useGame } from "../contexts/GameContext";
import { useUI } from "../contexts/UIContext";
import { CELESTIAL_KEYS, NUMBER_ROW } from "../utils/constants";
import {
    canUseCombatInteractions,
    getNumberMode,
    getNumberTargets,
} from "../utils/entities";
import { keyHintKeys, numberModeKeys } from "../utils/enums";
import "./KeyHint.css";

// Key of an action or interaction, without a mode for ascend
export default function KeyHint({ entityKey, mode = null, target, label }) {
    const { game, realGame, isStateView } = useGame();
    const { persistentUI, numberModes } = useUI();

    const isAction =
        !mode ||
        (mode === numberModeKeys.ACTIONS &&
            typeof target !== "number" &&
            !CELESTIAL_KEYS.includes(target));
    const setting = isAction
        ? persistentUI.actionKeyHints
        : persistentUI.interactionKeyHints;

    if (
        isStateView ||
        !persistentUI.numberShortcuts ||
        (!mode && !persistentUI.ascendShortcut) ||
        setting === keyHintKeys.OFF ||
        (setting === keyHintKeys.CTRL && !realGame?.simSpecs?.ctrl) ||
        !canUseCombatInteractions(game, entityKey)
    ) {
        return null;
    }

    if (
        mode &&
        mode !==
            getNumberMode(
                game,
                entityKey,
                numberModes[entityKey],
                persistentUI.actionShortcuts,
            )
    ) {
        return null;
    }

    const shownLabel =
        label ??
        NUMBER_ROW[
            getNumberTargets(
                game,
                entityKey,
                mode,
                persistentUI.actionShortcuts,
            ).indexOf(target)
        ]?.label;

    return shownLabel ? <span className="key-hint">{shownLabel}</span> : null;
}
