import "./TurnGroup.css";
import { getCellLabel } from "../utils/dictionary";
import { interfaceText } from "../utils/constants";

export default function TurnGroup({ cell, children }) {
    return (
        <div className="turn-group">
            <span className="turn-group-title">
                {getCellLabel(cell) || interfaceText.common.matchStart}
            </span>
            <div className="turn-group-items">{children}</div>
        </div>
    );
}
