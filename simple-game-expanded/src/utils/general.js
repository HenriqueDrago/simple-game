import { language } from "./constants.js";
import { STORAGE_PREFIX } from "./enums.js";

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

// Whole word pattern that counts accented letters, for regexes with the u flag
export function toWholeWord(pattern) {
    return `(?<![\\p{L}\\p{N}_])${pattern}(?![\\p{L}\\p{N}_])`;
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

const numberFormat = new Intl.NumberFormat(language, { useGrouping: false });

// Number written in the current language, only for display
export function formatNumber(value, houses = 2) {
    // Adding 0 removes the sign of -0
    return numberFormat.format(roundNumber(value, houses) + 0);
}

// Statistic rounded to one decimal
export function formatStat(value) {
    return formatNumber(value, 1);
}

// Deathmatch penalty value with sign and unit
export function formatPenalty({ unit, isNegative }, value) {
    return `${isNegative ? "-" : ""}${formatNumber(value)}${unit}`;
}

// Milliseconds as m:ss, rounded up
export function formatClock(ms) {
    const total = Math.ceil(Math.max(0, ms ?? 0) / 1000);
    const minutes = Math.floor(total / 60);
    const seconds = String(total % 60).padStart(2, "0");
    return `${minutes}:${seconds}`;
}

// Local date and time for file names, as 2026-01-31-1542
export function getFileStamp(date = new Date()) {
    const pad = (value) => String(value).padStart(2, "0");
    return [
        date.getFullYear(),
        pad(date.getMonth() + 1),
        pad(date.getDate()),
        `${pad(date.getHours())}${pad(date.getMinutes())}`,
    ].join("-");
}

export function downloadJson(name, data) {
    const url = URL.createObjectURL(
        new Blob([JSON.stringify(data)], { type: "application/json" }),
    );
    const link = document.createElement("a");
    link.href = url;
    link.download = name;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// Text of a file picked by the user, null when it is over the size limit
export function pickTextFile(onText, maxSize = Infinity) {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = ".json,application/json";
    input.onchange = async () => {
        const file = input.files?.[0];
        if (file) {
            onText(file.size > maxSize ? null : await file.text());
        }
    };
    input.click();
}

// Text with its {placeholders} replaced by the values
export function formatText(text, values) {
    return text.replace(/\{(\w+)\}/g, (match, name) => values[name] ?? match);
}

// Deletes only the data of this game
export function clearStorage() {
    for (let key of Object.keys(localStorage)) {
        if (key.startsWith(STORAGE_PREFIX)) {
            localStorage.removeItem(key);
        }
    }
}
