import { ArrowLeft, ArrowRight } from "lucide-react";
import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { useGame } from "../contexts/GameContext";
import { useUI } from "../contexts/UIContext";
import {
    entryTypesMap,
    presetAi,
    ALL_CATEGORY_KEY,
    CHRONOMANCER_ENTRIES,
    INITIAL_GLOSSARY_SPECS,
} from "../utils/constants";
import { DESCRIPTIONS } from "../utils/descriptions";
import { removeMarkers } from "../utils/dictionary";
import { aiKeys, progKeys } from "../utils/enums";
import Backdrop from "./Backdrop";
import "./Glossary.css";
import Parser from "./Parser";

function escapeRegExp(string) {
    return string.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function Glossary() {
    const { game } = useGame();
    const {
        UIElements,
        setUIElements,
        glossarySpecs,
        setGlossarySpecs,
        persistentUI,
    } = useUI();

    const detailRef = useRef(null);

    const handleClose = () => {
        setUIElements((prev) => ({
            ...prev,
            glossary: false,
        }));
        setGlossarySpecs(INITIAL_GLOSSARY_SPECS);
    };

    // Close on Escape key
    useEffect(() => {
        function handleKeyDown(e) {
            if (e.key === "Escape") {
                setUIElements((prev) => ({
                    ...prev,
                    glossary: false,
                }));
                setGlossarySpecs(INITIAL_GLOSSARY_SPECS);
            }
        }

        if (UIElements.glossary) {
            window.addEventListener("keydown", handleKeyDown);
        }

        return () => {
            window.removeEventListener("keydown", handleKeyDown);
        };
    }, [UIElements.glossary, setGlossarySpecs, setUIElements]);

    const availableCategories = useMemo(() => {
        return Object.entries(presetAi).filter(([aiKey, aiObj]) => {
            if (!aiObj.desc) return false;
            if (
                game.progressMode &&
                game.progressStatus[aiKey] === progKeys.LOCKED
            ) {
                return false;
            }
            return true;
        });
    }, [game.progressMode, game.progressStatus]);

    const isAllSelected = glossarySpecs?.selectedCategory === ALL_CATEGORY_KEY;
    const activeCategoryKey = isAllSelected
        ? ALL_CATEGORY_KEY
        : availableCategories.some(
                ([key]) => key === glossarySpecs?.selectedCategory,
            )
          ? glossarySpecs?.selectedCategory
          : ALL_CATEGORY_KEY;

    const isChronoUnlocked = persistentUI.chronomancerUnlocked;
    const rawItems = useMemo(() => {
        const isShown = (key) =>
            isChronoUnlocked || !CHRONOMANCER_ENTRIES.includes(key);
        if (activeCategoryKey === ALL_CATEGORY_KEY) {
            const allItemKeys = [];
            availableCategories.forEach(([, aiObj]) => {
                if (aiObj.desc) {
                    allItemKeys.push(...aiObj.desc);
                }
            });
            return Array.from(new Set(allItemKeys)).filter(isShown);
        }
        const activeData = presetAi[activeCategoryKey];
        return (activeData?.desc || []).filter(isShown);
    }, [activeCategoryKey, availableCategories, isChronoUnlocked]);

    const activeCategoryName =
        activeCategoryKey === ALL_CATEGORY_KEY
            ? "All"
            : activeCategoryKey === aiKeys.HUMAN
              ? "General"
              : presetAi[activeCategoryKey]?.name;

    const filteredItems = useMemo(() => {
        const query = glossarySpecs?.searchQuery.trim();
        if (!query) return rawItems;

        try {
            const escaped = escapeRegExp(query);
            const pattern = glossarySpecs?.matchWholeWord
                ? `\\b${escaped}\\b`
                : escaped;
            const flags = glossarySpecs?.matchCase ? "" : "i";
            const regex = new RegExp(pattern, flags);

            const exactName = new RegExp(`^${escaped}$`, flags);

            // Exact name, then other names, then types and descriptions
            const getRank = (itemKey) => {
                const name = DESCRIPTIONS[itemKey].name || "";
                return exactName.test(name) ? 0 : regex.test(name) ? 1 : 2;
            };

            const matches = rawItems.filter((itemKey) => {
                const descData = DESCRIPTIONS[itemKey];
                if (!descData) return false;

                const nameMatch = regex.test(descData.name || "");
                const descMatch = regex.test(
                    removeMarkers(descData.description || ""),
                );
                const typeMatch = regex.test(
                    entryTypesMap[descData.type] || "",
                );

                return nameMatch || descMatch || typeMatch;
            });

            return matches.sort((a, b) => getRank(a) - getRank(b));
        } catch {
            return rawItems;
        }
    }, [rawItems, glossarySpecs]);

    // Search, category, and scroll position being shown
    const getCurrentPlace = () => ({
        selectedCategory: glossarySpecs.selectedCategory,
        searchQuery: glossarySpecs.searchQuery,
        matchCase: glossarySpecs.matchCase,
        matchWholeWord: glossarySpecs.matchWholeWord,
        scrollTarget: { scrollTop: detailRef.current.scrollTop },
    });

    // Goes to an entry, saving the current place
    const handleSelectEntry = (entryKey) => {
        setGlossarySpecs({
            ...glossarySpecs,
            searchQuery: "",
            selectedCategory: rawItems.includes(entryKey)
                ? activeCategoryKey
                : ALL_CATEGORY_KEY,
            scrollTarget: { entryKey },
            backStack: [...glossarySpecs.backStack, getCurrentPlace()],
            forwardStack: [],
        });
    };

    const handleBack = () => {
        setGlossarySpecs({
            ...glossarySpecs.backStack.at(-1),
            backStack: glossarySpecs.backStack.slice(0, -1),
            forwardStack: [...glossarySpecs.forwardStack, getCurrentPlace()],
        });
    };

    const handleForward = () => {
        setGlossarySpecs({
            ...glossarySpecs.forwardStack.at(-1),
            backStack: [...glossarySpecs.backStack, getCurrentPlace()],
            forwardStack: glossarySpecs.forwardStack.slice(0, -1),
        });
    };

    // Scrolls to the selected entry or saved place
    const { scrollTarget } = glossarySpecs;
    useLayoutEffect(() => {
        if (!scrollTarget || !detailRef.current) {
            return;
        }

        if (!scrollTarget.entryKey) {
            detailRef.current.scrollTop = scrollTarget.scrollTop;
            return;
        }

        const entry = detailRef.current.querySelector(
            `[data-entry="${scrollTarget.entryKey}"]`,
        );
        entry?.scrollIntoView({ block: "start" });
        entry?.animate(
            [
                { backgroundColor: "rgba(255, 255, 255, 0.25)" },
                { backgroundColor: "transparent" },
            ],
            { duration: 1500, easing: "ease-out" },
        );
    }, [scrollTarget]);

    if (!UIElements.glossary) {
        return null;
    }

    return (
        <Backdrop onClick={handleClose}>
            <div
                className="glossary-container"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="glossary-header-container">
                    <span>Glossary</span>
                    <div className="glossary-history-buttons">
                        <button
                            className="btn-secondary glossary-history-button"
                            onClick={handleBack}
                            disabled={glossarySpecs.backStack.length === 0}
                            aria-label="Back"
                            data-hover-name
                        >
                            <ArrowLeft size={18} />
                        </button>
                        <button
                            className="btn-secondary glossary-history-button"
                            onClick={handleForward}
                            disabled={glossarySpecs.forwardStack.length === 0}
                            aria-label="Forward"
                            data-hover-name
                        >
                            <ArrowRight size={18} />
                        </button>
                    </div>
                    <button
                        className="btn-secondary btn-close"
                        aria-label="Close"
                        onClick={handleClose}
                    >
                        &times;
                    </button>
                </div>

                <div className="glossary-main-layout">
                    {/* Navigation Sidebar */}
                    <nav className="glossary-sidebar">
                        <button
                            className={`btn-item glossary-nav-item ${
                                activeCategoryKey === ALL_CATEGORY_KEY
                                    ? "is-active"
                                    : ""
                            }`}
                            onClick={() =>
                                setGlossarySpecs((prev) => ({
                                    ...prev,
                                    selectedCategory: ALL_CATEGORY_KEY,
                                }))
                            }
                        >
                            <span>All</span>
                        </button>

                        {availableCategories.map(([aiKey, aiObj]) => {
                            const name =
                                aiKey === aiKeys.HUMAN ? "General" : aiObj.name;
                            const isSelected = aiKey === activeCategoryKey;

                            return (
                                <button
                                    key={aiKey}
                                    className={`btn-item glossary-nav-item ${
                                        isSelected ? "is-active" : ""
                                    }`}
                                    onClick={() =>
                                        setGlossarySpecs((prev) => ({
                                            ...prev,
                                            selectedCategory: aiKey,
                                        }))
                                    }
                                >
                                    <span>{name}</span>
                                </button>
                            );
                        })}
                    </nav>

                    {/* Detail Content Area */}
                    <div className="glossary-detail-view" ref={detailRef}>
                        <div className="glossary-detail-header">
                            <h2>{activeCategoryName}</h2>
                            <div className="glossary-search-container">
                                <div className="glossary-search-input-wrapper">
                                    <input
                                        type="text"
                                        className="glossary-search-input"
                                        placeholder="Search entries..."
                                        value={glossarySpecs?.searchQuery ?? ""}
                                        onChange={(e) =>
                                            setGlossarySpecs((prev) => ({
                                                ...prev,
                                                searchQuery: e.target.value,
                                            }))
                                        }
                                    />
                                    {glossarySpecs?.searchQuery && (
                                        <button
                                            className="glossary-search-clear"
                                            aria-label="Clear Search"
                                            onClick={() =>
                                                setGlossarySpecs((prev) => ({
                                                    ...prev,
                                                    searchQuery: "",
                                                }))
                                            }
                                        >
                                            &times;
                                        </button>
                                    )}
                                </div>

                                <div className="glossary-search-toggles">
                                    <button
                                        type="button"
                                        className={`btn-item glossary-search-toggle-btn ${
                                            glossarySpecs?.matchCase
                                                ? "is-active"
                                                : ""
                                        }`}
                                        onClick={() =>
                                            setGlossarySpecs((prev) => ({
                                                ...prev,
                                                matchCase: !prev?.matchCase,
                                            }))
                                        }
                                        aria-label="Match Case"
                                        data-hover-name
                                    >
                                        Aa
                                    </button>
                                    <button
                                        type="button"
                                        className={`btn-item glossary-search-toggle-btn ${
                                            glossarySpecs?.matchWholeWord
                                                ? "is-active"
                                                : ""
                                        }`}
                                        onClick={() =>
                                            setGlossarySpecs((prev) => ({
                                                ...prev,
                                                matchWholeWord:
                                                    !prev?.matchWholeWord,
                                            }))
                                        }
                                        aria-label="Match Whole Word"
                                        data-hover-name
                                    >
                                        "W"
                                    </button>
                                </div>
                            </div>
                        </div>

                        <div className="glossary-detail-items">
                            {filteredItems.length === 0 ? (
                                <div className="glossary-no-results">
                                    No matching entries found.
                                </div>
                            ) : (
                                filteredItems.map((item) => {
                                    const descData = DESCRIPTIONS[item];

                                    if (!descData) {
                                        return null;
                                    }

                                    return (
                                        <div
                                            className="glossary-item"
                                            key={item}
                                            data-entry={item}
                                        >
                                            <div className="glossary-item-header">
                                                <span className="glossary-item-title">
                                                    {descData.name}
                                                </span>
                                                <span className="glossary-item-type">
                                                    {
                                                        entryTypesMap[
                                                            descData.type
                                                        ]
                                                    }
                                                </span>
                                            </div>
                                            <div className="glossary-item-body">
                                                <Parser
                                                    rawText={
                                                        descData.description
                                                    }
                                                    onSelect={handleSelectEntry}
                                                    color={
                                                        !!persistentUI?.colorfulText
                                                    }
                                                />
                                            </div>
                                        </div>
                                    );
                                })
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </Backdrop>
    );
}

export default Glossary;
