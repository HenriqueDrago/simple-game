import "./DualTrack.css";

export default function DualTrack({
    leftPct,
    simLeftPct,
    leftFillClass,
    rightFillClass,
    onLeftMouseDown,
    onRightMouseDown,
    className = "",
}) {
    const chunkLeft = Math.min(leftPct, simLeftPct);
    const chunkWidth = Math.abs(simLeftPct - leftPct);
    const chunkClass =
        simLeftPct > leftPct ? "dual-chunk-raise" : "dual-chunk-lower";
    const emptyClass =
        leftPct <= 0 ? "is-left-empty" : leftPct >= 100 ? "is-right-empty" : "";

    return (
        <div className={`dual-track ${emptyClass} ${className}`}>
            <div
                className={`dual-fill ${leftFillClass}`}
                style={{ width: `${leftPct}%` }}
                onMouseDown={onLeftMouseDown}
            />
            <div
                className={`dual-fill ${rightFillClass}`}
                style={{ width: `${100 - leftPct}%` }}
                onMouseDown={onRightMouseDown}
            />

            {chunkWidth > 0 && (
                <div
                    className={`dual-chunk ${chunkClass}`}
                    style={{ left: `${chunkLeft}%`, width: `${chunkWidth}%` }}
                />
            )}
        </div>
    );
}
