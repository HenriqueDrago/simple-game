import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useUI } from "../contexts/UIContext";
import { DESCRIPTIONS } from "../utils/dictionary";
import "./HoverName.css";
import { interfaceText } from "../utils/constants";

const DELAY = 400;
const GAP = 8;
const CHECK_INTERVAL = 200;

// Named element under the mouse; elements marked quiet show nothing
function findNamed(target) {
    const el = target.closest?.(
        "[data-tooltip], [data-hover-name], [data-quiet]",
    );
    return el && !("quiet" in el.dataset) ? el : null;
}

function getEntry(el) {
    const key = el.dataset.tooltip;
    return key ? (DESCRIPTIONS[key] ?? null) : null;
}

function getName(el) {
    return getEntry(el)?.title ?? el.getAttribute("aria-label");
}

// Name of the hovered element, and how to open its tooltip
export default function HoverName() {
    const { tooltipStack, persistentUI } = useUI();
    const [hovered, setHovered] = useState(null);
    const boxRef = useRef(null);

    const isEnabled = persistentUI.hoverNames && tooltipStack.length === 0;

    useEffect(() => {
        if (!isEnabled) {
            return;
        }

        let current = null;
        let timeout = null;

        function hide() {
            clearTimeout(timeout);
            setHovered(null);
        }

        function handleOver(e) {
            const el = findNamed(e.target);
            if (el === current) {
                return;
            }

            current = el;
            hide();
            if (el) {
                timeout = setTimeout(() => {
                    if (el.isConnected && getName(el)) {
                        setHovered({
                            el,
                            name: getName(el),
                            hasEntry: !!getEntry(el),
                            rect: el.getBoundingClientRect(),
                        });
                    }
                }, DELAY);
            }
        }

        function handleLeave() {
            current = null;
            hide();
        }

        document.addEventListener("mouseover", handleOver);
        document.documentElement.addEventListener("mouseleave", handleLeave);
        window.addEventListener("mousedown", hide, true);
        window.addEventListener("scroll", hide, true);
        window.addEventListener("blur", handleLeave);

        return () => {
            hide();
            document.removeEventListener("mouseover", handleOver);
            document.documentElement.removeEventListener(
                "mouseleave",
                handleLeave,
            );
            window.removeEventListener("mousedown", hide, true);
            window.removeEventListener("scroll", hide, true);
            window.removeEventListener("blur", handleLeave);
        };
    }, [isEnabled]);

    // The board can change while the mouse stays still
    useEffect(() => {
        if (!hovered) {
            return;
        }

        const interval = setInterval(() => {
            const { el, name } = hovered;
            if (!el.isConnected || getName(el) !== name) {
                setHovered(null);
            }
        }, CHECK_INTERVAL);
        return () => clearInterval(interval);
    }, [hovered]);

    // Above the element, or below it when there is no space
    useLayoutEffect(() => {
        const box = boxRef.current;
        if (!box) {
            return;
        }

        const { rect } = hovered;
        const { offsetWidth: width, offsetHeight: height } = box;
        const left = rect.left + rect.width / 2 - width / 2;
        const top = rect.top - height - GAP;

        box.style.left = `${Math.max(GAP, Math.min(left, window.innerWidth - width - GAP))}px`;
        box.style.top = `${top >= GAP ? top : rect.bottom + GAP}px`;
    }, [hovered]);

    if (!hovered) {
        return null;
    }

    return (
        <div className="hover-name" ref={boxRef} aria-hidden="true">
            <span className="hover-name-title">{hovered.name}</span>
            {hovered.hasEntry && (
                <span className="hover-name-hint">
                    {interfaceText.common.middleClick}
                </span>
            )}
        </div>
    );
}
