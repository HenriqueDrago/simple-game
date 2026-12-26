import { useEffect, useState } from "react";
import { DESCRIPTIONS } from "../utils/dictionary";
import { UIContext } from "./UIContext";
import {
    effectKeys,
    entityKeys,
    numberModeKeys,
    storageKeys,
    turnStatus,
} from "../utils/enums";
import { isSaveCompatible } from "../utils/general";
import { createInitialGameState } from "../utils/entities";
import {
    INITIAL_GLOSSARY_SPECS,
    INITIAL_PERSISTENT_UI,
} from "../utils/constants";

const NO_HELD_KEYS = {
    shift: false,
    alt: false,
    // Ctrl or Cmd
    ctrl: false,
    ctrlKey: false,
    metaKey: false,
};

function hasOngoingSavedGame() {
    try {
        const savedData = localStorage.getItem(storageKeys.CHECKPOINT);
        if (!savedData) {
            return false;
        }

        const parsed = JSON.parse(savedData);
        const finishedStatuses = [
            turnStatus.VICTORY,
            turnStatus.DRAW,
            turnStatus.DEFEAT,
            turnStatus.SETUP,
        ];
        return (
            !finishedStatuses.includes(parsed.status) &&
            isSaveCompatible(parsed?.ivn, createInitialGameState().ivn)
        );
    } catch {
        return false;
    }
}

function isNewcomer() {
    try {
        const savedData = localStorage.getItem(storageKeys.CHECKPOINT);
        if (!savedData) {
            return true;
        }

        const parsed = JSON.parse(savedData);
        return parsed?.newcomer ?? true;
    } catch {
        return true;
    }
}

function loadPersistentUI() {
    try {
        const savedData = localStorage.getItem(storageKeys.PERSISTENT_UI);
        if (!savedData) {
            return { ...INITIAL_PERSISTENT_UI };
        }

        const parsed = JSON.parse(savedData);

        return {
            ...INITIAL_PERSISTENT_UI,
            ...parsed,
        };
    } catch {
        return {
            ...INITIAL_PERSISTENT_UI,
        };
    }
}

export default function UIProvider({ children }) {
    // === States ===
    const [UIElements, setUIElements] = useState({
        continueModal: hasOngoingSavedGame(),
        resetModal: false,
        hardResetModal: false,
        newcomerModal: isNewcomer(),
        insertCode: false,
        completionModal: false,
        settingsPanel: false,
        shortcutsPanel: false,
        timerPanel: false,
        deathmatchPanel: false,
        matchStats: false,
        playFromHereModal: false,
        // Error message
        fileModal: null,

        glossary: false,
    });
    const [tooltipStack, setTooltipStack] = useState([]);
    const [glossarySpecs, setGlossarySpecs] = useState(INITIAL_GLOSSARY_SPECS);
    const [persistentUI, setPersistentUI] = useState(loadPersistentUI());

    const [numberModes, setNumberModes] = useState({
        [entityKeys.PLAYER_ONE]: numberModeKeys.ACTIONS,
        [entityKeys.PLAYER_TWO]: numberModeKeys.ACTIONS,
    });
    const [selectedStars, setSelectedStars] = useState({
        [entityKeys.PLAYER_ONE]: effectKeys.RED_STAR,
        [entityKeys.PLAYER_TWO]: effectKeys.RED_STAR,
    });

    // Option selected by keys on the setup screen: { entityKey, option }
    const [setupCursor, setSetupCursor] = useState(null);

    // Modifiers physically held, whatever the toggle settings
    const [heldKeys, setHeldKeys] = useState(NO_HELD_KEYS);

    // === Handles ===
    function handleNumberMode(entityKey, mode) {
        setNumberModes((prev) => ({ ...prev, [entityKey]: mode }));
    }

    function handleStarSelect(entityKey, starKey) {
        setSelectedStars((prev) => ({ ...prev, [entityKey]: starKey }));
    }

    function handleSetTooltip(tooltipData, depth = 0) {
        setTooltipStack((prev) => {
            const newStack = depth === 0 ? [] : [...prev];

            // Prevent appending the exact same keyword back-to-back
            if (
                depth > 0 &&
                prev.length > 0 &&
                prev[prev.length - 1].keyword === tooltipData.keyword
            ) {
                return prev;
            }

            // Only calculate position for the initial box (Depth 0)
            if (depth === 0) {
                const TOOLTIP_WIDTH = 320;
                const MAX_TOOLTIP_HEIGHT = 400;
                const MARGIN = 20;
                const OFFSET = 15;

                const clampedX = Math.max(
                    MARGIN,
                    Math.min(
                        tooltipData.x + OFFSET,
                        window.innerWidth - TOOLTIP_WIDTH - MARGIN,
                    ),
                );
                // Short windows give up the top margin first
                const clampedY = Math.max(
                    0,
                    Math.min(
                        Math.max(MARGIN, tooltipData.y - OFFSET),
                        window.innerHeight - MAX_TOOLTIP_HEIGHT - MARGIN,
                    ),
                );

                newStack.push({ ...tooltipData, x: clampedX, y: clampedY });
            } else {
                // Child tooltips only appends, no need for coordinates
                newStack.push(tooltipData);
            }

            return newStack;
        });
    }

    function handleClearTooltip() {
        setTooltipStack([]);
    }

    // Middle click opens the entry declared by the element in data-tooltip
    useEffect(() => {
        function handleMouseDown(e) {
            const el = e.target.closest?.("[data-tooltip]");
            if (e.button !== 1 || !el) {
                return;
            }

            e.preventDefault(); // Prevents the browser's auto-scroll icon from popping up

            const itemKey = el.dataset.tooltip;
            const entry = DESCRIPTIONS[itemKey];
            if (entry) {
                handleSetTooltip({
                    keyword: entry.name,
                    type: entry.type,
                    description: entry.description,
                    x: e.clientX,
                    y: e.clientY - 30,
                });
            } else {
                console.error(`Entry [${itemKey}] not found.`);
            }
        }

        window.addEventListener("mousedown", handleMouseDown);
        return () => window.removeEventListener("mousedown", handleMouseDown);
    }, []);

    // Track the held modifiers, also when their keyup was missed
    useEffect(() => {
        function updateHeld(held) {
            setHeldKeys((prev) =>
                Object.keys(held).every((key) => prev[key] === held[key])
                    ? prev
                    : held,
            );
        }
        // The event of a modifier itself may not count it yet
        const isHeld = (e, key, flag) =>
            e.key === key ? e.type === "keydown" : flag;
        const handleEvent = (e) => {
            const ctrlKey = isHeld(e, "Control", e.ctrlKey);
            const metaKey = isHeld(e, "Meta", e.metaKey);
            updateHeld({
                shift: isHeld(e, "Shift", e.shiftKey),
                alt: isHeld(e, "Alt", e.altKey),
                ctrl: ctrlKey || metaKey,
                ctrlKey,
                metaKey,
            });
        };
        const handleBlur = () => updateHeld(NO_HELD_KEYS);
        const events = ["keydown", "keyup", "mousemove", "mousedown"];

        events.forEach((name) =>
            window.addEventListener(name, handleEvent, true),
        );
        window.addEventListener("blur", handleBlur);
        return () => {
            events.forEach((name) =>
                window.removeEventListener(name, handleEvent, true),
            );
            window.removeEventListener("blur", handleBlur);
        };
    }, []);

    // Escape closes tooltips before anything else
    useEffect(() => {
        function handleKeyDown(e) {
            if (e.key === "Escape") {
                e.stopImmediatePropagation();
                handleClearTooltip();
            }
        }

        if (tooltipStack.length > 0) {
            window.addEventListener("keydown", handleKeyDown, true);
        }

        return () => {
            window.removeEventListener("keydown", handleKeyDown, true);
        };
    }, [tooltipStack.length]);

    // Auxiliary Functions
    function isAnyOverlayOpen(exceptions = null) {
        if (tooltipStack?.length > 0) {
            return true;
        }

        for (let k of Object.keys(UIElements)) {
            if (UIElements[k] && !exceptions?.includes(k)) {
                return true;
            }
        }

        return false;
    }

    useEffect(() => {
        // Persistent UI data
        if (persistentUI) {
            try {
                localStorage.setItem(
                    storageKeys.PERSISTENT_UI,
                    JSON.stringify(persistentUI),
                );
            } catch (error) {
                console.error("Failed to save persistent UI data:", error);
            }
        }
    }, [persistentUI]);

    return (
        <UIContext.Provider
            value={{
                UIElements,
                setUIElements,
                tooltipStack,
                setTooltipStack,
                persistentUI,
                setPersistentUI,

                numberModes,
                handleNumberMode,
                selectedStars,
                handleStarSelect,
                setupCursor,
                setSetupCursor,
                heldKeys,

                handleClearTooltip,
                handleSetTooltip,

                glossarySpecs,
                setGlossarySpecs,

                isAnyOverlayOpen,
            }}
        >
            {children}
        </UIContext.Provider>
    );
}
