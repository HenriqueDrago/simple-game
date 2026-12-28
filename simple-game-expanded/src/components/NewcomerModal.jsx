import { useEffect } from "react";
import MenuKeyHint from "./MenuKeyHint";
import OptionSwitch from "./OptionSwitch";
import { useGame } from "../contexts/GameContext";
import { useUI } from "../contexts/UIContext";
import "./NewcomerModal.css";
import {
    LANGUAGE_OPTIONS,
    changeLanguage,
    interfaceText,
    language,
} from "../utils/language";
import { DESCRIPTIONS } from "../utils/dictionary";
import { effectKeys } from "../utils/enums";

const SHORT_LANGUAGE_OPTIONS = LANGUAGE_OPTIONS.map(({ key, shortLabel }) => ({
    key,
    label: shortLabel,
}));

function handleNextLanguage() {
    const index = LANGUAGE_OPTIONS.findIndex(({ key }) => key === language);
    changeLanguage(LANGUAGE_OPTIONS[(index + 1) % LANGUAGE_OPTIONS.length].key);
}

export default function NewcomerModal() {
    const { handleSetupProgression, setGame } = useGame();
    const { setUIElements } = useUI();

    function handlePlayProgression() {
        setUIElements((prev) => ({
            ...prev,
            newcomerModal: false,
        }));
        handleSetupProgression();
    }

    function handlePlayCustom() {
        setUIElements((prev) => ({
            ...prev,
            newcomerModal: false,
        }));
        setGame((prev) => ({
            ...prev,
            newcomer: false,
            progressMode: false,
        }));
    }

    // Keys of the buttons
    useEffect(() => {
        function handleKeyDown(e) {
            // A focused button keeps its own Space
            if (
                e.repeat ||
                e.ctrlKey ||
                e.metaKey ||
                (e.code === "Space" && e.target.tagName === "BUTTON")
            ) {
                return;
            }

            if (e.code === "Space") {
                e.preventDefault();
                e.stopImmediatePropagation();
                handlePlayProgression();
            } else if (!e.altKey && e.key.toLowerCase() === "m") {
                e.preventDefault();
                e.stopImmediatePropagation();
                handlePlayCustom();
            } else if (!e.altKey && e.key.toLowerCase() === "l") {
                e.preventDefault();
                e.stopImmediatePropagation();
                handleNextLanguage();
            }
        }

        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    });

    return (
        <div className="newcomer-modal-overlay">
            <div className="newcomer-modal-container">
                <div className="newcomer-language">
                    <OptionSwitch
                        value={language}
                        options={SHORT_LANGUAGE_OPTIONS}
                        handleSelect={changeLanguage}
                    />
                    <MenuKeyHint label="L" />
                </div>

                <div className="newcomer-header">
                    <span className="newcomer-subtitle">
                        {interfaceText.screens.welcome.title}
                    </span>
                    <h1 className="newcomer-title">
                        {DESCRIPTIONS[effectKeys.SIMPLE_GAME].title}
                    </h1>
                </div>

                <div className="newcomer-divider" />

                <p className="newcomer-introduction">
                    {interfaceText.screens.welcome.description}
                </p>

                <div className="newcomer-divider" />

                <div className="newcomer-modes-container">
                    <div className="newcomer-mode-card newcomer-recommended">
                        <span className="newcomer-mode-badge">
                            {interfaceText.screens.welcome.recommended}
                        </span>
                        <h2 className="newcomer-mode-title">
                            {interfaceText.screens.welcome.progression}
                        </h2>
                        <p className="newcomer-mode-description">
                            {interfaceText.screens.welcome.progressionDesc}
                        </p>
                        <button
                            className="btn-main newcomer-sharp-btn newcomer-primary-btn"
                            onClick={handlePlayProgression}
                        >
                            {interfaceText.screens.welcome.playProgression}
                            <MenuKeyHint label="Space" />
                        </button>
                    </div>

                    <div className="newcomer-mode-card">
                        <h2 className="newcomer-mode-title">
                            {interfaceText.screens.welcome.custom}
                        </h2>
                        <p className="newcomer-mode-description">
                            {interfaceText.screens.welcome.customDesc}
                        </p>
                        <button
                            className="btn-main newcomer-sharp-btn"
                            onClick={handlePlayCustom}
                        >
                            {interfaceText.common.playCustom}
                            <MenuKeyHint label="M" />
                        </button>
                    </div>
                </div>

                <div className="newcomer-footer">
                    <span className="newcomer-fun">
                        {interfaceText.screens.welcome.goodLuck}
                    </span>
                </div>
            </div>
        </div>
    );
}
