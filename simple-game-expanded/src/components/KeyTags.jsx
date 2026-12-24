import "./KeyTags.css";
import { useGame } from "../contexts/GameContext.js";
import { useUI } from "../contexts/UIContext.js";
import { turnStatus } from "../utils/enums.js";

const IS_MAC = /Mac|iPhone|iPad/.test(navigator.userAgent);

// Active modifier keys
export default function KeyTags() {
    const { realGame } = useGame();
    const { heldKeys, persistentUI } = useUI();
    const ctrlOn = !!realGame?.simSpecs?.ctrl;
    const shiftOn = !!realGame?.simSpecs?.shift;

    if (realGame?.status === turnStatus.SETUP) {
        return null;
    }

    // Toggled Ctrl shows the usual key of the system
    const { ctrlToggle } = persistentUI;
    const tags = [
        {
            label: "Ctrl",
            isOn: ctrlToggle ? ctrlOn && !IS_MAC : heldKeys.ctrlKey,
        },
        { label: "Shift", isOn: shiftOn },
        {
            label: "Cmd",
            isOn: ctrlToggle ? ctrlOn && IS_MAC : heldKeys.metaKey,
        },
        { label: "Alt", isOn: heldKeys.alt },
    ];

    return (
        <div className="key-tags">
            {tags.map(({ label, isOn }) => (
                <span
                    key={label}
                    className={`key-tag${isOn ? "" : " is-hidden"}`}
                >
                    {label}
                </span>
            ))}
        </div>
    );
}
