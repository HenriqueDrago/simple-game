import { useEffect, useRef } from "react";
import { useGame } from "../contexts/GameContext";
import { useUI } from "../contexts/UIContext";
import "./History.css";
import { groupHistory } from "../utils/cells";
import { getEntityLabel } from "../utils/entities";
import { entityKeys } from "../utils/enums";
import HistoryBlock from "./HistoryBlock";
import TurnGroup from "./TurnGroup";

export default function History() {
    const {
        realGame: game,
        historySelected,
        historyReplayFailed,
        handleHistorySelect,
    } = useGame();
    const { persistentUI, setPersistentUI } = useUI();

    const history = game.history;
    const simHistory = game.simGame?.history;
    const previewEntries =
        simHistory && history && simHistory.length > history.length
            ? simHistory.slice(history.length)
            : [];
    const listRef = useRef(null);
    const wasAtBottomRef = useRef(true);

    const handleScroll = () => {
        if (!listRef.current) {
            return;
        }
        const { scrollTop, scrollHeight, clientHeight } = listRef.current;
        wasAtBottomRef.current = scrollHeight - scrollTop - clientHeight <= 30;
    };

    useEffect(() => {
        if (listRef.current && wasAtBottomRef.current) {
            listRef.current.scrollTop = listRef.current.scrollHeight;
        }
    }, [history, previewEntries.length, game.phaseLog?.length]);

    if (!history || history.length <= 0 || !persistentUI.history) {
        return null;
    }

    const realLog = game.phaseLog ?? [];
    const simLog = game.simGame?.phaseLog;
    const phaseLog =
        simHistory?.length >= history.length && simLog?.length > realLog.length
            ? simLog
            : realLog;

    const groups = groupHistory(
        [
            ...history.map((entry, index) => ({
                entry,
                key: index,
                className: index === history.length - 1 ? "history-latest" : "",
            })),
            ...previewEntries.map((entry, index) => ({
                entry,
                key: `preview-${index}`,
                className: "history-preview",
                isPreview: true,
            })),
        ],
        phaseLog.map((mark, index) => ({
            ...mark,
            isPreview: index >= realLog.length,
        })),
    );
    const inputAt = new Map(
        (game.inputLog ?? []).map((input, index) => [input.historyAt, index]),
    );
    const getTarget = (block) => {
        if (block.isPreview) {
            return null;
        }
        if (block.kind === "input") {
            const index = inputAt.get(block.items[0].key);
            return index === undefined ? null : { kind: "input", index };
        }
        return block.markIndex === undefined ||
            block.markIndex >= realLog.length
            ? null
            : { kind: "cell", index: block.markIndex };
    };

    const playerLabels = {
        [entityKeys.PLAYER_ONE]: getEntityLabel(game, entityKeys.PLAYER_ONE),
        [entityKeys.PLAYER_TWO]: getEntityLabel(game, entityKeys.PLAYER_TWO),
    };

    return (
        <div
            className={`history-list-container${persistentUI.historyColor ? " history-colorful" : ""}`}
        >
            <div className="history-header">
                <span>History</span>
                <select
                    className="history-color-select"
                    value={
                        persistentUI.historyColor ? "colorful" : "monochrome"
                    }
                    onChange={(e) =>
                        setPersistentUI((prev) => ({
                            ...prev,
                            historyColor: e.target.value === "colorful",
                        }))
                    }
                >
                    <option value="colorful">Colorful</option>
                    <option value="monochrome">Monochrome</option>
                </select>
                <button
                    onClick={() => {
                        handleHistorySelect(null);
                        setPersistentUI((prev) => ({
                            ...prev,
                            history: false,
                        }));
                    }}
                >
                    &times;
                </button>
            </div>
            <div
                ref={listRef}
                onScroll={handleScroll}
                className="history-list-items"
            >
                {historyReplayFailed && (
                    <span className="history-warning">
                        Past states can't be rebuilt for this match
                    </span>
                )}
                {groups.map((group) => (
                    <TurnGroup key={group.key} cell={group.cell}>
                        {group.blocks.map((block) => {
                            const target = getTarget(block);
                            return (
                                <HistoryBlock
                                    key={block.key}
                                    kind={block.kind}
                                    cell={block.cell}
                                    items={block.items}
                                    isPreview={block.isPreview}
                                    isSelected={
                                        !!target &&
                                        historySelected?.kind === target.kind &&
                                        historySelected?.index === target.index
                                    }
                                    onSelect={
                                        target
                                            ? () => handleHistorySelect(target)
                                            : null
                                    }
                                    playerLabels={playerLabels}
                                />
                            );
                        })}
                    </TurnGroup>
                ))}
            </div>
        </div>
    );
}
