import "./TurnGroup.css";
import { getCellLabel } from "../utils/dictionary";

export default function TurnGroup({ cell, children }) {
    return (
        <div className="turn-group">
            <span className="turn-group-title">
                {getCellLabel(cell) || "Match Start"}
            </span>
            <div className="turn-group-items">{children}</div>
        </div>
    );
}
