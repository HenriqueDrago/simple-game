import { useGame } from "../contexts/GameContext";
import { useUI } from "../contexts/UIContext";
import { NUMBER_MODE_LABELS } from "../utils/constants";
import { getNumberMode } from "../utils/entities";
import "./NumberModeDisplay.css";

export default function NumberModeDisplay({ entityKey }) {
    const { game } = useGame();
    const { persistentUI, numberModes } = useUI();

    const mode = getNumberMode(
        game,
        entityKey,
        numberModes[entityKey],
        persistentUI.actionShortcuts,
    );

    if (!persistentUI.numberShortcuts || !mode) {
        return null;
    }

    return <div className="number-mode">{NUMBER_MODE_LABELS[mode]}</div>;
}
