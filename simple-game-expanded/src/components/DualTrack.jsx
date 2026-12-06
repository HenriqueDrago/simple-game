import "./DualTrack.css";

export default function DualTrack({
    leftPct,
    simLeftPct,
    leftFillClass,
    rightFillClass,
    onLeftMouseDown,
    onRightMouseDown,
    rightExtraPct = 0,
    simRightExtraPct = 0,
    rightExtraFillClass = "",
    onRightExtraMouseDown,
    className = "",
}) {
    const chunkLeft = Math.min(leftPct, simLeftPct);
    const chunkWidth = Math.abs(simLeftPct - leftPct);
    const chunkClass =
        simLeftPct > leftPct ? "dual-chunk-raise" : "dual-chunk-lower";

    // Extra part of the right side, anchored at the right edge
    const extraChunkLeft = 100 - Math.max(rightExtraPct, simRightExtraPct);
    const extraChunkWidth = Math.abs(simRightExtraPct - rightExtraPct);
    const extraChunkClass =
        simRightExtraPct > rightExtraPct
            ? "dual-chunk-raise"
            : "dual-chunk-lower";

    return (
        <div className={`dual-track ${className}`}>
            <div
                className={`dual-fill ${leftFillClass}`}
                style={{ width: `${leftPct}%` }}
                onMouseDown={onLeftMouseDown}
            />
            <div
                className={`dual-fill ${rightFillClass}`}
                style={{
                    width: `${Math.max(0, 100 - leftPct - rightExtraPct)}%`,
                }}
                onMouseDown={onRightMouseDown}
            />
            {rightExtraPct > 0 && (
                <div
                    className={`dual-fill ${rightExtraFillClass}`}
                    style={{ width: `${rightExtraPct}%` }}
                    onMouseDown={onRightExtraMouseDown}
                />
            )}

            {chunkWidth > 0 && (
                <div
                    className={`dual-chunk ${chunkClass}`}
                    style={{ left: `${chunkLeft}%`, width: `${chunkWidth}%` }}
                />
            )}
            {extraChunkWidth > 0 && (
                <div
                    className={`dual-chunk ${extraChunkClass}`}
                    style={{
                        left: `${extraChunkLeft}%`,
                        width: `${extraChunkWidth}%`,
                    }}
                />
            )}
        </div>
    );
}
