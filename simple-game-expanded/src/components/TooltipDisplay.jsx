import { useEffect, useRef } from "react";
import InteractionBox from "./InteractionBox";
import Parser from "./Parser";
import "./TooltipDisplay.css";
import {
    DESCRIPTIONS,
    getDescription,
    keywordDictionary,
} from "../utils/dictionary";
import { entryTypesMap, presetAi } from "../utils/constants";
import { useUI } from "../contexts/UIContext";
import { useGame } from "../contexts/GameContext";
import { progKeys } from "../utils/enums";

function TooltipDisplay() {
    const scrollRef = useRef(null);

    const { tooltipStack, handleSetTooltip, persistentUI } = useUI();
    const { game } = useGame();

    // Scroll to the start of the newest definition
    useEffect(() => {
        const items = scrollRef.current?.children;
        if (items?.length > 0) {
            scrollRef.current.scrollTop =
                items[items.length - 1].offsetTop - items[0].offsetTop;
        }
    }, [tooltipStack]);

    // Return early if stack empty
    if (!tooltipStack || tooltipStack.length === 0) {
        return null;
    }

    // Dictates panel's position based on the first item
    const rootPosition = tooltipStack[0];
    const dynamicPositionStyle = {
        left: `${rootPosition.x}px`,
        top: `${rootPosition.y}px`,
        zIndex: 9999,
    };

    return (
        <div
            className="tooltip-display-container single-panel-scroll"
            style={dynamicPositionStyle}
            ref={scrollRef}
            onMouseDown={(e) => {
                e.stopPropagation(); // Prevents clicks from hitting the backdrop
            }}
        >
            {tooltipStack.map((activeTooltip, depth) => {
                // Click handler for looking up the type field's definition
                const handleTypeMouseDown = (e) => {
                    if (e.button === 1 || e.button === 0) {
                        e.preventDefault(); // Stops auto-scroll icons
                        e.stopPropagation(); // Prevents closing the tooltip chain

                        if (game.progressMode) {
                            for (let ai of Object.entries(presetAi)) {
                                if (
                                    ai[1].desc.includes(activeTooltip.type) &&
                                    game.progressStatus[ai[0]] ===
                                        progKeys.LOCKED
                                ) {
                                    return;
                                }
                            }
                        }

                        const entry = DESCRIPTIONS[activeTooltip.type];
                        if (entry) {
                            handleSetTooltip(
                                {
                                    keyword: entry.name,
                                    type: entry.type,
                                    description: entry.description,
                                    x: e.clientX,
                                    y: e.clientY,
                                },
                                depth + 1,
                            ); // Increments depth to chain it forward
                        }
                    }
                };

                return (
                    <div key={depth} className="tooltip-stack-item">
                        <div className="tooltip-header">
                            <span className="tooltip-title">
                                {activeTooltip.keyword}
                            </span>
                            <span
                                className="tooltip-type"
                                onMouseDown={handleTypeMouseDown}
                            >
                                {entryTypesMap[activeTooltip.type]}
                            </span>
                        </div>

                        <div className="tooltip-body">
                            <Parser
                                rawText={getDescription(
                                    keywordDictionary[activeTooltip.keyword] ??
                                        activeTooltip,
                                    persistentUI.chronomancerUnlocked,
                                )}
                                depth={depth}
                            />
                        </div>

                        <InteractionBox
                            text={
                                keywordDictionary[activeTooltip.keyword]
                                    ?.interaction
                            }
                            depth={depth}
                        />
                    </div>
                );
            })}
        </div>
    );
}

export default TooltipDisplay;
