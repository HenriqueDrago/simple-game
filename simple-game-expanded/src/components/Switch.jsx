import "./Switch.css";

function Switch({ label, checked, handleToggle, disabled }) {
    return (
        <button
            role="switch"
            aria-checked={!!checked}
            aria-label={label}
            disabled={disabled}
            className={`toggle-switch ${checked ? "checked" : ""}`}
            onClick={handleToggle}
        >
            <span className="toggle-thumb" />
        </button>
    );
}

export default Switch;
