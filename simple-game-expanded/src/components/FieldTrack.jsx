import "./FieldTrack.css";

export default function FieldTrack({
    provPct,
    simProvPct,
    onProvMouseDown,
    onDefilMouseDown,
}) {
    const chunkLeft = Math.min(provPct, simProvPct);
    const chunkWidth = Math.abs(simProvPct - provPct);
    const chunkClass =
        simProvPct > provPct ? "btt-chunk-consecrate" : "btt-chunk-defile";

    return (
        <div className="btt-field-track">
            <div
                className="btt-fill btt-fill-providence"
                style={{ width: `${provPct}%` }}
                onMouseDown={onProvMouseDown}
            />
            <div
                className="btt-fill btt-fill-defilement"
                style={{ width: `${100 - provPct}%` }}
                onMouseDown={onDefilMouseDown}
            />

            {chunkWidth > 0 && (
                <div
                    className={`btt-chunk ${chunkClass}`}
                    style={{ left: `${chunkLeft}%`, width: `${chunkWidth}%` }}
                />
            )}
        </div>
    );
}
