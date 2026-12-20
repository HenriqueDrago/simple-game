/* eslint-disable react-hooks/exhaustive-deps */
import { useMemo, useState } from "react";
import { replayMatch } from "../utils/planner";

export function useHistoryPreview(game) {
    const [stored, setStored] = useState(null);
    const selected =
        game.matchStart && stored?.matchStart === game.matchStart
            ? stored
            : null;
    const isSelected = selected !== null;

    const replay = useMemo(
        () => (isSelected ? replayMatch(game) : null),
        [isSelected, game.matchStart, game.inputLog],
    );

    const selectedState =
        replay?.valid && selected
            ? ((selected.kind === "cell"
                  ? replay.cellEnds[selected.index]
                  : replay.inputStates[selected.index]) ?? null)
            : null;

    function handleHistorySelect(target) {
        setStored((prev) =>
            !target ||
            (prev?.matchStart === game.matchStart &&
                prev?.kind === target.kind &&
                prev?.index === target.index)
                ? null
                : { ...target, matchStart: game.matchStart },
        );
    }

    return {
        historySelected: selected,
        historySelectedState: selectedState,
        historyReplayFailed: !!replay && !replay.valid,
        handleHistorySelect,
    };
}
