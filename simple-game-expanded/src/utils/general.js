// Roman numerals helper
export function toRoman(num) {
    if (!num || num <= 0) {
        return "∅";
    }

    const matrix = [
        ["M", 1000],
        ["CM", 900],
        ["D", 500],
        ["CD", 400],
        ["C", 100],
        ["XC", 90],
        ["L", 50],
        ["XL", 40],
        ["X", 10],
        ["IX", 9],
        ["V", 5],
        ["IV", 4],
        ["I", 1],
    ];

    let roman = "";
    for (const [letter, value] of matrix) {
        while (num >= value) {
            roman += letter;
            num -= value;
        }
    }
    return roman;
}

export function roundNumber(num, houses) {
    const divider = Math.pow(10, Math.max(0, houses));

    return divider > 0 ? Math.round(num * divider) / divider : Math.round(num);
}

// Semantic version helper
export function parseVersion(version) {
    if (typeof version !== "string") {
        return null;
    }
    const match = /^(\d+)\.(\d+)\.(\d+)$/.exec(version);
    if (!match) {
        return null;
    }
    return {
        major: Number(match[1]),
        minor: Number(match[2]),
        patch: Number(match[3]),
    };
}

// Saves only load if MAJOR and MINOR match
export function isSaveCompatible(savedVersion, currentVersion) {
    const saved = parseVersion(savedVersion);
    const current = parseVersion(currentVersion);
    if (!saved || !current) {
        return false;
    }
    return saved.major === current.major && saved.minor === current.minor;
}

// Color along hex stops
export function sampleGradient(stops, t) {
    const pos = Math.min(1, Math.max(0, t)) * (stops.length - 1);
    const i = Math.min(stops.length - 2, Math.floor(pos));
    const f = pos - i;
    const a = parseInt(stops[i].slice(1), 16);
    const b = parseInt(stops[i + 1].slice(1), 16);
    const channel = (shift) =>
        Math.round(((a >> shift) & 255) * (1 - f) + ((b >> shift) & 255) * f);
    return `rgb(${channel(16)}, ${channel(8)}, ${channel(0)})`;
}

// Statistic rounded to one decimal
export function formatStat(value) {
    return Math.round(value * 10) / 10;
}

// Deathmatch penalty value with sign and unit
export function formatPenalty({ unit, isNegative }, value) {
    return `${isNegative ? "-" : ""}${value}${unit}`;
}

// Milliseconds as m:ss, rounded up
export function formatClock(ms) {
    const total = Math.ceil(Math.max(0, ms ?? 0) / 1000);
    const minutes = Math.floor(total / 60);
    const seconds = String(total % 60).padStart(2, "0");
    return `${minutes}:${seconds}`;
}
