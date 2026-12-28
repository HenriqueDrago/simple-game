import { useGame } from "../contexts/GameContext";
import { DEATHMATCH_PENALTIES } from "../utils/constants";
import { interfaceText } from "../utils/language";
import { deathmatchKeys } from "../utils/enums";
import { formatPenalty, formatText } from "../utils/general";
import { getPenaltyOutlook, isPenaltyEnabled } from "../utils/entities";
import "./DeathmatchStatus.css";

export default function DeathmatchStatus() {
    const { game } = useGame();

    const renderRow = (penalty) => {
        const { key, descKey, label, desc, isNegative } = penalty;
        const { isActive, current, roundsLeft, increase } = getPenaltyOutlook(
            game,
            key,
        );
        const isToggle = key === deathmatchKeys.BANK_INCREMENT;

        let next = interfaceText.deathmatch.noMoreChanges;
        if (roundsLeft !== null) {
            const isOne = roundsLeft === 1;
            const { changesInOne, changesInMany, startsInOne, startsInMany } =
                interfaceText.deathmatch;
            next = formatText(
                isActive
                    ? isOne
                        ? changesInOne
                        : changesInMany
                    : isOne
                      ? startsInOne
                      : startsInMany,
                { rounds: roundsLeft },
            );
        } else if (isToggle) {
            next = "-";
        }

        return (
            <tr key={key}>
                <td data-tooltip={descKey}>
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
                          ? interfaceText.deathmatch.on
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
                    <th>{interfaceText.deathmatch.penalty}</th>
                    <th>{interfaceText.deathmatch.current}</th>
                    <th>{interfaceText.deathmatch.next}</th>
                    <th>{interfaceText.deathmatch.change}</th>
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
