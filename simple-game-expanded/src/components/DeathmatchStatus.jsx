import { useGame } from "../contexts/GameContext";
import { useUI } from "../contexts/UIContext";
import { DEATHMATCH_PENALTIES } from "../utils/constants";
import { deathmatchKeys } from "../utils/enums";
import { formatPenalty } from "../utils/general";
import { getPenaltyOutlook, isPenaltyEnabled } from "../utils/entities";
import "./DeathmatchStatus.css";

export default function DeathmatchStatus() {
    const { game } = useGame();
    const { handleSpawnTooltip } = useUI();

    const renderRow = (penalty) => {
        const { key, descKey, label, desc, isNegative } = penalty;
        const { isActive, current, roundsLeft, increase } = getPenaltyOutlook(
            game,
            key,
        );
        const isToggle = key === deathmatchKeys.BANK_INCREMENT;
        const rounds = `${roundsLeft} round${roundsLeft === 1 ? "" : "s"}`;

        let next = "No more changes";
        if (roundsLeft !== null) {
            next = isActive ? `Changes in ${rounds}` : `Starts in ${rounds}`;
        } else if (isToggle) {
            next = "-";
        }

        return (
            <tr key={key}>
                <td onMouseDown={(e) => handleSpawnTooltip(e, descKey)}>
                    <div className="deathmatch-panel-text">
                        <span className="deathmatch-panel-label">{label}</span>
                        <span className="deathmatch-panel-desc">{desc}</span>
                    </div>
                </td>
                <td
                    className={`deathmatch-status-value${isActive ? " is-active" : ""}`}
                >
                    {!isActive
                        ? "-"
                        : isToggle
                          ? "On"
                          : formatPenalty(penalty, current)}
                </td>
                <td>{next}</td>
                <td className="deathmatch-status-value">
                    {roundsLeft === null || isToggle
                        ? "-"
                        : `${isNegative ? "" : "+"}${formatPenalty(penalty, increase)}`}
                </td>
            </tr>
        );
    };

    return (
        <table className="deathmatch-panel-table deathmatch-status-table">
            <thead>
                <tr>
                    <th>Penalty</th>
                    <th>Current</th>
                    <th>Next</th>
                    <th>Change</th>
                </tr>
            </thead>
            <tbody>
                {DEATHMATCH_PENALTIES.filter(({ key }) =>
                    isPenaltyEnabled(game, key),
                ).map(renderRow)}
            </tbody>
        </table>
    );
}
