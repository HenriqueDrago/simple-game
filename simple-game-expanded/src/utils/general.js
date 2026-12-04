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
