import { useUI } from "../contexts/UIContext";
import { DESCRIPTIONS } from "../utils/descriptions";
import { effectKeys } from "../utils/enums";
import "./RoundingMarker.css";

const roundingClassMap = {
    [effectKeys.ROUNDED_DOWN]: "rounded-down",
    [effectKeys.ROUNDED_UP]: "rounded-up",
};

function RoundingMarker({
    roundingKey,
    depth,
    color = true,
    onSelect = null,
    children,
}) {
    const { handleSetTooltip } = useUI();

    const handleMouseDown = (e) => {
        if (e.button === 1 || e.button === 0) {
            e.preventDefault();
            e.stopPropagation();

            if (onSelect) {
                onSelect(roundingKey);
                return;
            }

            const entry = DESCRIPTIONS[roundingKey];
            handleSetTooltip(
                {
                    keyword: entry.name,
                    type: entry.type,
                    description: entry.description,
                    x: e.clientX,
                    y: e.clientY,
                },
                depth + 1,
            );
        }
    };

    return (
        <span
            className={`rounding-marker ${roundingClassMap[roundingKey]} ${color ? "" : "no-color"}`}
            onMouseDown={handleMouseDown}
        >
            {children}
        </span>
    );
}

export default RoundingMarker;
