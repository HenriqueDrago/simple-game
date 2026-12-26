import Parser from "./Parser";
import "./InteractionBox.css";

// How the player uses an entry on the screen
export default function InteractionBox({ text, depth, color, onSelect }) {
    if (!text) {
        return null;
    }

    return (
        <div className="interaction-box">
            <Parser
                rawText={text}
                depth={depth}
                color={color}
                onSelect={onSelect}
            />
        </div>
    );
}
