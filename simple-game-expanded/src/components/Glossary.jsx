import { ArrowLeft, ArrowRight } from "lucide-react";
import {
    Fragment,
    useEffect,
    useLayoutEffect,
    useMemo,
    useRef,
    useState,
} from "react";
import { useGame } from "../contexts/GameContext";
import { useUI } from "../contexts/UIContext";
import {
    entryTypesMap,
    presetAi,
    ALL_CATEGORY_KEY,
    CHRONOMANCER_ENTRIES,
    GENERAL_GROUPS,
    INITIAL_GLOSSARY_SPECS,
} from "../utils/constants";
import { interfaceText } from "../utils/language";
import {
    DESCRIPTIONS,
    entryGroupMap,
    getDescription,
    removeMarkers,
} from "../utils/dictionary";
import { aiKeys, progKeys } from "../utils/enums";
import { toWholeWord } from "../utils/general";
import Backdrop from "./Backdrop";
import "./Glossary.css";
import InteractionBox from "./InteractionBox";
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
    const [readGroup, setReadGroup] = useState(null);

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
            ? interfaceText.common.all
            : activeCategoryKey === aiKeys.HUMAN
              ? interfaceText.glossary.general
              : presetAi[activeCategoryKey]?.name;

    const filteredItems = useMemo(() => {
        const query = glossarySpecs?.searchQuery.trim();
        if (!query) return rawItems;

        try {
            const escaped = escapeRegExp(query);
            const pattern = glossarySpecs?.matchWholeWord
                ? toWholeWord(escaped)
                : escaped;
            const flags = glossarySpecs?.matchCase ? "u" : "iu";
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
                    removeMarkers(
                        getDescription(descData, isChronoUnlocked) || "",
                    ),
                );
                const interactionMatch = regex.test(
                    removeMarkers(descData.interaction || ""),
                );
                const typeMatch = regex.test(
                    entryTypesMap[descData.type] || "",
                );

                return nameMatch || descMatch || interactionMatch || typeMatch;
            });

            return matches.sort((a, b) => getRank(a) - getRank(b));
        } catch {
            return rawItems;
        }
    }, [rawItems, glossarySpecs, isChronoUnlocked]);

    // Search results are sorted by relevance, so they have no subheadings
    const hasSubheadings =
        !glossarySpecs?.searchQuery.trim() &&
        [ALL_CATEGORY_KEY, aiKeys.HUMAN].includes(activeCategoryKey);

    // Entries split by group, or all together without subheadings
    const sections = [];
    for (const itemKey of filteredItems) {
        const group = hasSubheadings ? entryGroupMap[itemKey] : null;
        if (sections.length === 0 || sections.at(-1).group !== group) {
            sections.push({ group, items: [] });
        }
        sections.at(-1).items.push(itemKey);
    }

    // Group at the top of the view, marked in the sidebar
    const activeGroup = sections.some(({ group }) => group === readGroup)
        ? readGroup
        : sections[0]?.group;

    const handleScroll = () => {
        const viewTop = detailRef.current.getBoundingClientRect().top;
        const passed = [
            ...detailRef.current.querySelectorAll("[data-group]"),
        ].filter(
            (section) => section.getBoundingClientRect().top - viewTop <= 40,
        );
        setReadGroup(passed.at(-1)?.dataset.group ?? null);
    };

    const handleSelectCategory = (category) => {
        setGlossarySpecs((prev) => ({
            ...prev,
            selectedCategory: category,
            scrollTarget: { scrollTop: 0 },
        }));
    };

    // Goes to a group of the general entries
    const handleSelectGroup = (group) => {
        setGlossarySpecs((prev) => ({
            ...prev,
            searchQuery: "",
            selectedCategory: aiKeys.HUMAN,
            scrollTarget: { group },
        }));
    };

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

        if (scrollTarget.group) {
            detailRef.current
                .querySelector(`[data-group="${scrollTarget.group}"]`)
                ?.scrollIntoView({ block: "start" });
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
                    <span>{interfaceText.glossary.title}</span>
                    <div className="glossary-history-buttons">
                        <button
                            className="btn-secondary glossary-history-button"
                            onClick={handleBack}
                            disabled={glossarySpecs.backStack.length === 0}
                            aria-label={interfaceText.glossary.back}
                            data-hover-name
                        >
                            <ArrowLeft size={18} />
                        </button>
                        <button
                            className="btn-secondary glossary-history-button"
                            onClick={handleForward}
                            disabled={glossarySpecs.forwardStack.length === 0}
                            aria-label={interfaceText.glossary.forward}
                            data-hover-name
                        >
                            <ArrowRight size={18} />
                        </button>
                    </div>
                    <button
                        className="btn-secondary btn-close"
                        aria-label={interfaceText.common.close}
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
                                handleSelectCategory(ALL_CATEGORY_KEY)
                            }
                        >
                            <span>{interfaceText.common.all}</span>
                        </button>

                        {availableCategories.map(([aiKey, aiObj]) => {
                            const name =
                                aiKey === aiKeys.HUMAN
                                    ? interfaceText.glossary.general
                                    : aiObj.name;
                            const isSelected = aiKey === activeCategoryKey;

                            return (
                                <Fragment key={aiKey}>
                                    <button
                                        className={`btn-item glossary-nav-item ${
                                            isSelected ? "is-active" : ""
                                        }`}
                                        onClick={() =>
                                            handleSelectCategory(aiKey)
                                        }
                                    >
                                        <span>{name}</span>
                                    </button>
                                    {isSelected && aiKey === aiKeys.HUMAN && (
                                        <div className="glossary-nav-groups">
                                            {Object.keys(GENERAL_GROUPS).map(
                                                (group) => (
                                                    <button
                                                        key={group}
                                                        className={`btn-item glossary-nav-item glossary-nav-subitem ${
                                                            group ===
                                                            activeGroup
                                                                ? "is-reading"
                                                                : ""
                                                        }`}
                                                        onClick={() =>
                                                            handleSelectGroup(
                                                                group,
                                                            )
                                                        }
                                                    >
                                                        <span>
                                                            {
                                                                interfaceText
                                                                    .glossary
                                                                    .groups[
                                                                    group
                                                                ]
                                                            }
                                                        </span>
                                                    </button>
                                                ),
                                            )}
                                        </div>
                                    )}
                                </Fragment>
                            );
                        })}
                    </nav>

                    {/* Detail Content Area */}
                    <div
                        className="glossary-detail-view"
                        ref={detailRef}
                        onScroll={handleScroll}
                    >
                        <div className="glossary-detail-header">
                            <h2>{activeCategoryName}</h2>
                            <div className="glossary-search-container">
                                <div className="glossary-search-input-wrapper">
                                    <input
                                        type="text"
                                        className="glossary-search-input"
                                        placeholder={
                                            interfaceText.glossary.search
                                        }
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
                                            aria-label={
                                                interfaceText.glossary
                                                    .clearSearch
                                            }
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
                                        aria-label={
                                            interfaceText.glossary.matchCase
                                        }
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
                                        aria-label={
                                            interfaceText.glossary
                                                .matchWholeWord
                                        }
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
                                    {interfaceText.glossary.noResults}
                                </div>
                            ) : (
                                sections.map(({ group, items }) => (
                                    <section
                                        key={group ?? "all"}
                                        className="glossary-group"
                                        data-group={group ?? undefined}
                                    >
                                        {group && (
                                            <h3 className="glossary-subheading">
                                                {interfaceText.glossary.groups[
                                                    group
                                                ] ?? presetAi[group].name}
                                            </h3>
                                        )}
                                        {items.map((item) => {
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
                                                                    descData
                                                                        .type
                                                                ]
                                                            }
                                                        </span>
                                                    </div>
                                                    <div className="glossary-item-body">
                                                        <Parser
                                                            rawText={getDescription(
                                                                descData,
                                                                isChronoUnlocked,
                                                            )}
                                                            onSelect={
                                                                handleSelectEntry
                                                            }
                                                            color={
                                                                !!persistentUI?.colorfulText
                                                            }
                                                        />
                                                    </div>
                                                    <InteractionBox
                                                        text={
                                                            descData.interaction
                                                        }
                                                        onSelect={
                                                            handleSelectEntry
                                                        }
                                                        color={
                                                            !!persistentUI?.colorfulText
                                                        }
                                                    />
                                                </div>
                                            );
                                        })}
                                    </section>
                                ))
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </Backdrop>
    );
}

export default Glossary;
