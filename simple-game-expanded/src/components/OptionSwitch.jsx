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
                    className={key === value ? "selected" : ""}
                    disabled={disabled}
                    onClick={() => handleSelect(key)}
                >
                    {label}
                </button>
            ))}
        </div>
    );
}
