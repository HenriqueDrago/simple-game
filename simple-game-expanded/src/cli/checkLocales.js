/* global process */
import { ENTRY_GROUPS } from "../utils/constants";
import en from "../locales/en.json";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

// Usage: npx tsx src/cli/checkLocales.js
const LOCALES_DIR = fileURLToPath(new URL("../locales", import.meta.url));

// Path of every text, such as "entries.game.match.name"
function getTexts(node, prefix = "") {
    return Object.entries(node).flatMap(([key, value]) =>
        value && typeof value === "object"
            ? getTexts(value, `${prefix}${key}.`)
            : [[`${prefix}${key}`, value]],
    );
}

// The code decides the entries, and English decides which have an interaction and the interface texts
const expectedPaths = new Set([
    ...Object.entries(ENTRY_GROUPS).flatMap(([group, entries]) =>
        Object.keys(entries).flatMap((key) =>
            ["name", "title", "description"].map(
                (field) => `entries.${group}.${key}.${field}`,
            ),
        ),
    ),
    ...getTexts(en.entries, "entries.")
        .map(([textPath]) => textPath)
        .filter((textPath) => textPath.endsWith(".interaction")),
    ...getTexts(en.interface, "interface.").map(([textPath]) => textPath),
]);

const englishTexts = new Map(getTexts(en));

function getPlaceholders(text) {
    return [...String(text).matchAll(/\{\w+\}/g)]
        .map(([placeholder]) => placeholder)
        .sort()
        .join();
}

function getProblems(locale) {
    const problems = [];
    const texts = new Map(getTexts(locale));

    for (const textPath of expectedPaths) {
        if (!texts.has(textPath)) {
            problems.push(`missing: ${textPath}`);
        }
    }

    const pathsByName = {};
    for (const [textPath, text] of texts) {
        if (!expectedPaths.has(textPath)) {
            problems.push(`unknown: ${textPath}`);
        }
        if (typeof text !== "string" || !text.trim()) {
            problems.push(`empty: ${textPath}`);
        }
        const expectedText = englishTexts.get(textPath);
        if (
            textPath.startsWith("interface.") &&
            expectedText !== undefined &&
            getPlaceholders(text) !== getPlaceholders(expectedText)
        ) {
            problems.push(`different placeholders: ${textPath}`);
        }
        if (/^entries\..*\.name$/.test(textPath)) {
            if (pathsByName[text]) {
                problems.push(
                    `same name: ${pathsByName[text]} and ${textPath}`,
                );
            }
            pathsByName[text] = textPath;
        }
    }

    return problems;
}

for (const file of fs.readdirSync(LOCALES_DIR)) {
    if (!file.endsWith(".json")) {
        continue;
    }
    const locale = JSON.parse(
        fs.readFileSync(path.join(LOCALES_DIR, file), "utf8"),
    );
    const problems = getProblems(locale);
    console.log(
        `${file}: ${getTexts(locale).length} texts, ${problems.length} problems`,
    );
    problems.forEach((problem) => console.log(`  ${problem}`));
    if (problems.length > 0) {
        process.exitCode = 1;
    }
}
