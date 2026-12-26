/* global process */
import { CHRONOMANCER_ENTRIES, ENTRY_GROUPS } from "../utils/constants";
import en from "../locales/en.json";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

// Usage: npx tsx src/cli/checkLocales.js
const LOCALES_DIR = fileURLToPath(new URL("../locales", import.meta.url));

// Path of every text, such as "entries.game.match.name"
function getTexts(node, prefix = "") {
    return Object.entries(node).flatMap(([key, value]) =>
        Array.isArray(value)
            ? []
            : value && typeof value === "object"
              ? getTexts(value, `${prefix}${key}.`)
              : [[`${prefix}${key}`, value]],
    );
}

// The code decides the entries, and English decides which have an interaction or unlocked description and the interface texts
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
        .filter((textPath) =>
            /\.(interaction|unlockedDescription)$/.test(textPath),
        ),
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

    return [
        ...problems,
        ...getUnlockedProblems(locale),
        ...getLinkProblems(locale),
    ];
}

// Unlocked descriptions only add the names of the Chronomancer entries
function getUnlockedProblems(locale) {
    const names = CHRONOMANCER_ENTRIES.map(
        (key) => locale.entries.game?.[key]?.name,
    ).filter(Boolean);

    return Object.entries(locale.entries).flatMap(([group, items]) =>
        Object.entries(items)
            .filter(
                ([, { description, unlockedDescription }]) =>
                    unlockedDescription !== undefined &&
                    names.reduce(
                        (text, name) => text.replaceAll(`${name}, `, ""),
                        String(unlockedDescription),
                    ) !== description,
            )
            .map(
                ([key]) =>
                    `different from description: entries.${group}.${key}.unlockedDescription`,
            ),
    );
}

// Terms and words in braces
function getLinkProblems(locale) {
    const problems = [];
    const entries = Object.entries(locale.entries).flatMap(([group, items]) =>
        Object.entries(items).map(([key, entry]) => ({
            entryPath: `entries.${group}.${key}`,
            entry,
            english: en.entries[group]?.[key],
        })),
    );
    const terms = new Map();

    const addTerm = (word, wordPath) => {
        if (typeof word !== "string" || !word.trim()) {
            problems.push(`empty: ${wordPath}`);
        } else if (terms.has(word)) {
            problems.push(`same word: ${terms.get(word)} and ${wordPath}`);
        } else {
            terms.set(word, wordPath);
        }
    };

    for (const { entryPath, entry, english } of entries) {
        if (entry.terms !== undefined && !Array.isArray(entry.terms)) {
            problems.push(`not a list: ${entryPath}.terms`);
        }
        [entry.terms ?? []]
            .flat()
            .forEach((word) =>
                addTerm(String(word).toLowerCase(), `${entryPath}.terms`),
            );
        if (english?.terms?.length > 0 && !(entry.terms?.length > 0)) {
            problems.push(`missing: ${entryPath}.terms`);
        }
    }

    for (const { entryPath, entry } of entries) {
        for (const field of [
            "description",
            "unlockedDescription",
            "interaction",
        ]) {
            for (const [, word] of (entry[field] ?? "").matchAll(
                /\{([^}]*)\}/g,
            )) {
                if (!terms.has(word.toLowerCase())) {
                    problems.push(
                        `unknown term {${word}}: ${entryPath}.${field}`,
                    );
                }
            }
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
