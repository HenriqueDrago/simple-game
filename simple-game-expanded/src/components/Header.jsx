import "./Header.css";
import Switch from "./Switch";
import KeyTags from "./KeyTags";
import {
    Keyboard,
    Pause,
    Play,
    Redo2,
    RotateCcw,
    Settings,
    Undo2,
} from "lucide-react";
import { effectKeys, turnStatus, whoStartsKeys } from "../utils/enums";
import { useGame } from "../contexts/GameContext";
import { useUI } from "../contexts/UIContext";
import { DESCRIPTIONS } from "../utils/descriptions";
import { gameSpeeds, INITIAL_GLOSSARY_SPECS } from "../utils/constants";

function Header() {
    const {
        game,
        handleStart,
        handleResetGame,
        handlePause,
        handleWhoStartsChange,
        handleProgressToggle,
        handleSpeed,
        handleUndo,
        handleRedo,
        plan,
        handlePlanStart,
        isStateView,
    } = useGame();
    const {
        setUIElements,
        handleSpawnTooltip,
        setGlossarySpecs,
        setPersistentUI,
    } = useUI();

    const battleState = game.status;
    const isSetup = battleState === turnStatus.SETUP;

    let announcement = null;
    if (battleState === turnStatus.VICTORY) {
        announcement = "P1 WINS!";
    } else if (battleState === turnStatus.DEFEAT) {
        announcement = "P2 WINS!";
    } else if (battleState === turnStatus.DRAW) {
        announcement = "DRAW!";
    } else if (!isSetup) {
        announcement = `ROUND ${game.roundCount}`;
    }

    return (
        <header className="hdr-scoreboard-bar">
            <div className="hdr-left">
                <span className="hdr-main-title">Simple Game</span>
                <KeyTags />
            </div>

            <div className="hdr-center">
                {isSetup ? (
                    <div className="hdr-settings-container">
                        <div
                            className={`hdr-setting-box ${
                                game.progressMode ? "disabled" : ""
                            }`}
                        >
                            <label htmlFor="who-starts-select">
                                Who goes first:
                            </label>
                            <select
                                id="who-starts-select"
                                className="hdr-select"
                                value={game.whoStarts}
                                onChange={(e) =>
                                    handleWhoStartsChange(e.target.value)
                                }
                            >
                                <option value={whoStartsKeys.PLAYER_ONE}>
                                    Player One
                                </option>
                                <option value={whoStartsKeys.PLAYER_TWO}>
                                    Player Two
                                </option>
                                <option value={whoStartsKeys.RANDOM}>
                                    Random
                                </option>
                            </select>
                        </div>

                        <div
                            className="hdr-setting-box"
                            onMouseDown={(e) => {
                                handleSpawnTooltip(
                                    e,
                                    effectKeys.PROGRESSION_MODE,
                                );
                            }}
                        >
                            <label>Progression Mode:</label>
                            <div className="hdr-switch-help-container">
                                <Switch
                                    checked={game.progressMode}
                                    handleToggle={handleProgressToggle}
                                    disabled={game.status !== turnStatus.SETUP}
                                />
                                <span
                                    className="hdr-hover-help"
                                    title={
                                        DESCRIPTIONS[
                                            effectKeys.PROGRESSION_MODE
                                        ].description
                                    }
                                >
                                    [?]
                                </span>
                            </div>
                            <button
                                className="hdr-btn-icon"
                                onClick={() => {
                                    setUIElements((prev) => {
                                        return {
                                            ...prev,
                                            resetModal: true,
                                        };
                                    });
                                }}
                                title={"Reset Progression Data"}
                            >
                                <RotateCcw size={16} strokeWidth={2.5} />
                            </button>
                        </div>
                    </div>
                ) : (
                    announcement && (
                        <div
                            className={`hdr-scoreboard-badge${isStateView ? " is-state-view" : ""}`}
                        >
                            <span>{announcement}</span>
                        </div>
                    )
                )}
            </div>

            <div className="hdr-right">
                {!isSetup && (
                    <button
                        className="hdr-btn hdr-icon-btn"
                        onClick={handlePause}
                    >
                        {game?.paused ? (
                            <Play size={18} />
                        ) : (
                            <Pause size={18} />
                        )}
                    </button>
                )}

                {!isSetup && (
                    <button
                        className="hdr-btn hdr-icon-btn"
                        onClick={() => {
                            handleUndo();
                        }}
                        disabled={!game?.undoPile || game.undoPile.length <= 0}
                    >
                        <Undo2 size={18} />
                    </button>
                )}

                {!isSetup && (
                    <button
                        className="hdr-btn hdr-icon-btn"
                        onClick={() => {
                            handleRedo();
                        }}
                        disabled={!game?.redoPile || game.redoPile.length <= 0}
                    >
                        <Redo2 size={18} />
                    </button>
                )}

                {!isSetup && (
                    <button
                        className="hdr-btn hdr-icon-btn hdr-speed-btn"
                        onClick={() => {
                            handleSpeed(1);
                        }}
                    >
                        {gameSpeeds?.[game?.speed]?.label ?? "SPD"}
                    </button>
                )}

                {isSetup ? (
                    <button className="hdr-btn" onClick={handleStart}>
                        Start
                    </button>
                ) : (
                    <button
                        className="hdr-btn"
                        onClick={() => {
                            setUIElements((prev) => ({
                                ...prev,

                                continueModal: false,
                            }));
                            handleResetGame();
                        }}
                    >
                        Reset
                    </button>
                )}

                <button
                    className="hdr-btn"
                    onClick={() => {
                        setGlossarySpecs(INITIAL_GLOSSARY_SPECS);
                        setUIElements((prev) => ({
                            ...prev,
                            glossary: true,
                        }));
                    }}
                >
                    Glossary
                </button>

                {!isSetup && (
                    <button
                        className="hdr-btn"
                        onClick={() => {
                            if (!plan) {
                                handlePlanStart();
                            }
                            setPersistentUI((prev) => ({
                                ...prev,
                                planner: !prev.planner,
                            }));
                        }}
                    >
                        Planner
                    </button>
                )}

                {!isSetup && (
                    <button
                        className="hdr-btn"
                        onClick={() => {
                            setPersistentUI((prev) => ({
                                ...prev,
                                history: !prev.history,
                            }));
                        }}
                    >
                        History
                    </button>
                )}

                {isSetup && (
                    <button
                        className="hdr-btn"
                        onClick={() => {
                            setUIElements((prev) => ({
                                ...prev,
                                insertCode: !prev.insertCode,
                            }));
                        }}
                    >
                        Code
                    </button>
                )}

                <button
                    className="hdr-btn hdr-icon-btn"
                    onClick={() => {
                        setUIElements((prev) => ({
                            ...prev,
                            shortcutsPanel: true,
                        }));
                    }}
                >
                    <Keyboard size={18} />
                </button>

                <button
                    className="hdr-btn hdr-icon-btn"
                    onClick={() => {
                        setUIElements((prev) => ({
                            ...prev,
                            settingsPanel: true,
                        }));
                    }}
                >
                    <Settings size={18} />
                </button>
            </div>
        </header>
    );
}

export default Header;
