import "./DualTrack.css";

function getChunk(real, sim) {
    return {
        left: Math.min(real, sim),
        width: Math.abs(sim - real),
        className: sim > real ? "dual-chunk-raise" : "dual-chunk-lower",
    };
}

export default function DualTrack({
    leftPct,
    simLeftPct,
    leftFillClass,
    rightFillClass,
    onLeftMouseDown,
    onRightMouseDown,
    leftExtraPct = 0,
    simLeftExtraPct = 0,
    rightExtraPct = 0,
    simRightExtraPct = 0,
    extraFillClass = "",
    onExtraMouseDown,
    className = "",
}) {
    // Extra parts sit at the outer edges, outside each side
    const chunks = [
        getChunk(leftExtraPct, simLeftExtraPct),
        getChunk(leftExtraPct + leftPct, simLeftExtraPct + simLeftPct),
        {
            ...getChunk(100 - simRightExtraPct, 100 - rightExtraPct),
            className:
                simRightExtraPct > rightExtraPct
                    ? "dual-chunk-raise"
                    : "dual-chunk-lower",
        },
    ];

    return (
        <div className={`dual-track ${className}`}>
            {leftExtraPct > 0 && (
                <div
                    className={`dual-fill ${extraFillClass}`}
                    style={{ width: `${leftExtraPct}%` }}
                    onMouseDown={onExtraMouseDown}
                />
            )}
            <div
                className={`dual-fill ${leftFillClass}`}
                style={{ width: `${leftPct}%` }}
                onMouseDown={onLeftMouseDown}
            />
            <div
                className={`dual-fill ${rightFillClass}`}
                style={{
                    width: `${Math.max(0, 100 - leftExtraPct - leftPct - rightExtraPct)}%`,
                }}
                onMouseDown={onRightMouseDown}
            />
            {rightExtraPct > 0 && (
                <div
                    className={`dual-fill ${extraFillClass}`}
                    style={{ width: `${rightExtraPct}%` }}
                    onMouseDown={onExtraMouseDown}
                />
            )}

            {chunks.map(
                (chunk, i) =>
                    chunk.width > 0 && (
                        <div
                            key={i}
                            className={`dual-chunk ${chunk.className}`}
                            style={{
                                left: `${chunk.left}%`,
                                width: `${chunk.width}%`,
                            }}
                        />
                    ),
            )}
        </div>
    );
}
