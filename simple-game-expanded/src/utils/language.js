import { languageKeys, storageKeys } from "./enums.js";
import en from "../locales/en.json";
import ptBR from "../locales/pt-BR.json";

const LOCALES = {
    [languageKeys.EN]: en,
    [languageKeys.PT_BR]: ptBR,
};

// Each language with its own name
export const LANGUAGE_OPTIONS = Object.entries(LOCALES).map(
    ([key, locale]) => ({
        key,
        label: locale.interface.settings.languageName,
        shortLabel: locale.interface.settings.languageShort,
    }),
);

// First language of the browser that the game has, in any regional variant
function detectLanguage() {
    const getBase = (tag) => tag.toLowerCase().split("-")[0];

    for (const tag of navigator.languages) {
        const key = Object.keys(LOCALES).find(
            (key) => getBase(key) === getBase(tag),
        );
        if (key) {
            return key;
        }
    }
    return languageKeys.EN;
}

// Workers and the command line have no storage, and use English
function loadLanguage() {
    try {
        const saved = localStorage.getItem(storageKeys.LANGUAGE);
        return LOCALES[saved] ? saved : detectLanguage();
    } catch {
        return languageKeys.EN;
    }
}

// Chosen when the page loads
export const language = loadLanguage();

export const interfaceText = LOCALES[language].interface;

// Text of every Glossary entry, without the groups
export const entryTexts = Object.assign(
    {},
    ...Object.values(LOCALES[language].entries),
);

// The texts are read when the page loads
export function changeLanguage(key) {
    if (key === language) {
        return;
    }
    try {
        localStorage.setItem(storageKeys.LANGUAGE, key);
        window.location.reload();
    } catch (error) {
        console.error("Failed to save language:", error);
    }
}
