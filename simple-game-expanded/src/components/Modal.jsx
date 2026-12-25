import { useEffect, useRef } from "react";
import Backdrop from "./Backdrop";
import MenuKeyHint from "./MenuKeyHint";
import "./Modal.css";
import { interfaceText } from "../utils/constants";

function Modal({
    isConfirmOnly = true,
    mainText,
    subText = null,
    confirmText = interfaceText.common.ok,
    rejectText,
    confirmAction = () => {},
    rejectAction = () => {},
    // Space confirms, and the buttons show their keys
    hasKeys = false,
}) {
    const containerRef = useRef(null);

    useEffect(() => {
        const handleKeyDown = (event) => {
            if (event.key === "Escape") {
                if (isConfirmOnly) {
                    confirmAction(event);
                } else {
                    rejectAction(event);
                }
            } else if (
                hasKeys &&
                event.code === "Space" &&
                !event.repeat &&
                // A focused button of the modal keeps its own Space
                !containerRef.current?.contains(event.target)
            ) {
                event.preventDefault();
                confirmAction(event);
            }
        };

        window.addEventListener("keydown", handleKeyDown);

        return () => {
            window.removeEventListener("keydown", handleKeyDown);
        };
    }, [isConfirmOnly, confirmAction, rejectAction, hasKeys]);

    // Space must not press the button that opened the modal
    useEffect(() => {
        if (hasKeys) {
            document.activeElement?.blur();
        }
    }, [hasKeys]);

    const handleBackdropClick = (e) => {
        if (isConfirmOnly) {
            confirmAction(e);
        } else {
            rejectAction(e);
        }
    };

    return (
        <Backdrop onClick={handleBackdropClick} zIndex={9999}>
            <div
                className="modal-container"
                ref={containerRef}
                onClick={(e) => e.stopPropagation()}
            >
                <div className="modal-text-container">
                    <span className="modal-main-text">{mainText}</span>
                    {subText && (
                        <span className="modal-sub-text">{subText}</span>
                    )}
                </div>
                <div className="modal-button-container">
                    <button
                        onClick={confirmAction}
                        className="btn-main modal-confirm"
                    >
                        {confirmText}
                        {hasKeys && <MenuKeyHint label="Space" />}
                    </button>
                    {!isConfirmOnly && (
                        <button
                            onClick={rejectAction}
                            className="btn-main modal-reject"
                        >
                            {rejectText}
                            {hasKeys && <MenuKeyHint label="Esc" />}
                        </button>
                    )}
                </div>
            </div>
        </Backdrop>
    );
}

export default Modal;
