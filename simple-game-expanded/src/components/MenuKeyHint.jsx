import { useUI } from "../contexts/UIContext";
import "./MenuKeyHint.css";

// Key of a button outside of the combat
export default function MenuKeyHint({ label }) {
    const { persistentUI, heldKeys } = useUI();

    // A held modifier leaves only the key to press
    const prefix = ["Shift+", "Alt+"].find(
        (name) =>
            label.startsWith(name) && heldKeys[name.slice(0, -1).toLowerCase()],
    );

    return persistentUI.menuKeyHints ? (
        <span className="menu-key-hint">
            {prefix ? label.slice(prefix.length) : label}
        </span>
    ) : null;
}
