import { useRef } from "react";
import "./Backdrop.css";

export default function Backdrop({ children, onClick, zIndex = 9990 }) {
    const pressedRef = useRef(false);

    // Dragging out of the content never counts as a click
    const handleClick = (e) => {
        if (onClick && pressedRef.current) {
            onClick(e);
        }
    };

    return (
        <div
            className="backdrop"
            style={{ zIndex }}
            onMouseDown={(e) => {
                pressedRef.current = e.target === e.currentTarget;
            }}
            onClick={handleClick}
            onContextMenu={(e) => {
                e.preventDefault();
                if (onClick) onClick(e);
            }}
        >
            {children}
        </div>
    );
}
