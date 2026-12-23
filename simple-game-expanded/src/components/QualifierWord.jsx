import { useUI } from "../contexts/UIContext";
import { keywordDictionary } from "../utils/dictionary";
import "./QualifierWord.css";

function QualifierWord({ word, depth, color = true, onSelect = null }) {
    const { handleSetTooltip } = useUI();

    const handleMouseDown = (e) => {
        if (e.button === 1 || e.button === 0) {
            e.preventDefault();
            e.stopPropagation();

            const name = word.toUpperCase();
            const entry = keywordDictionary[name];
            if (onSelect) {
                onSelect(entry?.originalKey);
            } else if (entry) {
                handleSetTooltip(
                    {
                        keyword: name,
                        type: entry.type,
                        description: entry.description,
                        x: e.clientX,
                        y: e.clientY,
                    },
                    depth + 1,
                );
            }
        }
    };

    return (
        <span
            className={`qualifier-word ${color ? "" : "no-color"}`}
            onMouseDown={handleMouseDown}
        >
            {word}
        </span>
    );
}

export default QualifierWord;
