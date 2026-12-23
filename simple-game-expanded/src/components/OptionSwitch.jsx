import "./OptionSwitch.css";

export default function OptionSwitch({
    value,
    options,
    handleSelect,
    disabled,
}) {
    return (
        <div className="option-switch">
            {options.map(({ key, label }) => (
                <button
                    key={key}
                    className={`btn-item${key === value ? " is-active" : ""}`}
                    disabled={disabled}
                    onClick={() => handleSelect(key)}
                >
                    {label}
                </button>
            ))}
        </div>
    );
}
