import "./KeyTags.css";
import { useGame } from "../contexts/GameContext.js";
import { turnStatus } from "../utils/enums.js";

const CTRL_LABEL = /Mac|iPhone|iPad/.test(navigator.userAgent)
    ? "Cmd"
    : "Ctrl";

// Active modifier keys
export default function KeyTags() {
    const { realGame } = useGame();
    const ctrlOn = !!realGame?.simSpecs?.ctrl;
    const shiftOn = !!realGame?.simSpecs?.shift;

    if (realGame?.status === turnStatus.SETUP) {
        return null;
    }

    return (
        <div className="key-tags">
            <span className={`key-tag${ctrlOn ? "" : " is-hidden"}`}>
                {CTRL_LABEL}
            </span>
            <span className={`key-tag${shiftOn ? "" : " is-hidden"}`}>
                Shift
            </span>
        </div>
    );
}
