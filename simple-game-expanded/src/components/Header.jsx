import "./Header.css";
import Switch from "./Switch";
import MenuKeyHint from "./MenuKeyHint";
import KeyTags from "./KeyTags";
import {
    Keyboard,
    Pause,
    Play,
    Redo2,
    RotateCcw,
    Settings,
    ChevronsLeft,
    Download,
    Skull,
    Timer,
    Undo2,
    Upload,
} from "lucide-react";
import {
    deathmatchKeys,
    effectKeys,
    turnStatus,
    whoStartsKeys,
} from "../utils/enums";
import { useGame } from "../contexts/GameContext";
import { useUI } from "../contexts/UIContext";
import { gameSpeeds, INITIAL_GLOSSARY_SPECS } from "../utils/constants";
import {
    isDeathmatchOn,
    isMatchOver,
    isPenaltyActive,
    isPenaltyEnabled,
    isTurnTimerOn,
} from "../utils/entities";
import { formatClock } from "../utils/general";

function Header({ handleMatchImport }) {
    const {
        game,
        handleStart,
        handleResetGame,
        handleRetry,
        handlePause,
        handleWhoStartsChange,
        handleProgressToggle,
        handleTurnTimerToggle,
        handleDeathmatchToggle,
        handleSpeed,
        handleUndo,
        handleRedo,
        plan,
        gameSettings,
        handlePlanStart,
        isStateView,
        realGame,
        canExportMatch,
        handleMatchExport,
        timerLimits,
        turnTimeLeft,
    } = useGame();
    const { setUIElements, setGlossarySpecs, setPersistentUI, heldKeys } =
        useUI();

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

    const matchOver = isMatchOver(realGame);
    const turnSecondsLeft = Math.ceil((turnTimeLeft ?? 0) / 1000);
    const showTurnClock =
        !isSetup && isTurnTimerOn(realGame) && timerLimits.perTurn !== null;

    // Rounds until the first penalty
    const penaltyKeys = Object.values(deathmatchKeys).filter((key) =>
        isPenaltyEnabled(game, key),
    );
    const showDeathmatch =
        !isSetup && isDeathmatchOn(game) && penaltyKeys.length > 0;
    const isDeathmatchActive = penaltyKeys.some((key) =>
        isPenaltyActive(game, key),
    );
    const roundsLeft =
        Math.min(...penaltyKeys.map((key) => game.deathmatch[key].start)) -
        game.roundCount;

    const openDeathmatchPanel = () => {
        setUIElements((prev) => ({ ...prev, deathmatchPanel: true }));
    };

    return (
        <header className="hdr-scoreboard-bar">
            <div className="hdr-left">
                <span
                    className="hdr-main-title"
                    data-tooltip={effectKeys.SIMPLE_GAME}
                >
                    Simple Game
                </span>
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
                            <MenuKeyHint label="W" />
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
                            data-tooltip={effectKeys.PROGRESSION_MODE}
                        >
                            <MenuKeyHint label="M" />
                            <label>Progression Mode:</label>
                            <div className="hdr-switch-help-container">
                                <Switch
                                    label="Progression Mode"
                                    checked={game.progressMode}
                                    handleToggle={handleProgressToggle}
                                    disabled={game.status !== turnStatus.SETUP}
                                />
                            </div>
                            <button
                                className="btn-main hdr-btn-icon"
                                onClick={() => {
                                    setUIElements((prev) => {
                                        return {
                                            ...prev,
                                            resetModal: true,
                                        };
                                    });
                                }}
                                aria-label="Reset Progression Data"
                                data-hover-name
                            >
                                <RotateCcw size={16} strokeWidth={2.5} />
                            </button>
                        </div>

                        <button
                            aria-label="Turn Timer"
                            className={`btn-main hdr-btn hdr-icon-btn hdr-option-btn${
                                game.turnTimer?.enabled ? "" : " is-off"
                            }`}
                            disabled={game.progressMode}
                            onClick={() => {
                                setUIElements((prev) => ({
                                    ...prev,
                                    timerPanel: true,
                                }));
                            }}
                            onContextMenu={(e) => {
                                e.preventDefault();
                                handleTurnTimerToggle();
                            }}
                            data-tooltip={effectKeys.TURN_TIMER}
                        >
                            <Timer size={18} />
                            <MenuKeyHint label="T" />
                            {heldKeys.shift && !game.progressMode && (
                                <span className="hdr-shift-badge">
                                    <Settings size={10} strokeWidth={3} />
                                </span>
                            )}
                        </button>

                        <button
                            aria-label="Deathmatch"
                            className={`btn-main hdr-btn hdr-icon-btn hdr-option-btn${
                                game.deathmatch?.enabled ? "" : " is-off"
                            }`}
                            disabled={game.progressMode}
                            onClick={openDeathmatchPanel}
                            onContextMenu={(e) => {
                                e.preventDefault();
                                handleDeathmatchToggle();
                            }}
                            data-tooltip={effectKeys.DEATHMATCH}
                        >
                            <Skull size={18} />
                            <MenuKeyHint label="D" />
                            {heldKeys.shift && !game.progressMode && (
                                <span className="hdr-shift-badge">
                                    <Settings size={10} strokeWidth={3} />
                                </span>
                            )}
                        </button>
                    </div>
                ) : (
                    <div className="hdr-match-info">
                        {announcement && (
                            <div
                                className={`hdr-scoreboard-badge${isStateView ? " is-state-view" : ""}`}
                                data-tooltip={
                                    isMatchOver(game)
                                        ? undefined
                                        : effectKeys.ROUND
                                }
                            >
                                <span>{announcement}</span>
                            </div>
                        )}
                        {showTurnClock && (
                            <div
                                className={`hdr-turn-clock${
                                    turnTimeLeft === null
                                        ? " is-idle"
                                        : turnSecondsLeft <= 5
                                          ? " is-critical"
                                          : turnSecondsLeft <= 15
                                            ? " is-low"
                                            : turnSecondsLeft <= 30
                                              ? " is-warning"
                                              : ""
                                }`}
                                data-tooltip={effectKeys.TURN_TIMER}
                            >
                                <Timer size={16} />
                                <span>
                                    {formatClock(
                                        turnTimeLeft ?? timerLimits.perTurn,
                                    )}
                                </span>
                            </div>
                        )}
                        {showDeathmatch && (
                            <button
                                aria-label="Deathmatch Penalties"
                                className={`btn-main hdr-deathmatch${
                                    isDeathmatchActive ? " is-active" : ""
                                }`}
                                onClick={openDeathmatchPanel}
                                data-tooltip={effectKeys.DEATHMATCH}
                            >
                                <Skull size={16} />
                                <MenuKeyHint label="D" />
                                {!isDeathmatchActive && (
                                    <span>{roundsLeft}</span>
                                )}
                            </button>
                        )}
                    </div>
                )}
            </div>

            <div className="hdr-right">
                {!isSetup && (
                    <button
                        aria-label={game?.paused ? "Resume" : "Pause"}
                        data-hover-name
                        className="btn-main hdr-btn hdr-icon-btn"
                        onClick={handlePause}
                    >
                        <MenuKeyHint label="Space" />
                        {game?.paused ? (
                            <Play size={18} />
                        ) : (
                            <Pause size={18} />
                        )}
                    </button>
                )}

                {!isSetup && (
                    <button
                        aria-label="Undo"
                        data-hover-name
                        className="btn-main hdr-btn hdr-icon-btn"
                        onClick={() => {
                            handleUndo();
                        }}
                        disabled={
                            matchOver ||
                            !game?.undoPile ||
                            game.undoPile.length <= 0
                        }
                    >
                        <Undo2 size={18} />
                        <MenuKeyHint label="Z" />
                    </button>
                )}

                {!isSetup && (
                    <button
                        aria-label="Redo"
                        data-hover-name
                        className="btn-main hdr-btn hdr-icon-btn"
                        onClick={() => {
                            handleRedo();
                        }}
                        disabled={
                            matchOver ||
                            !game?.redoPile ||
                            game.redoPile.length <= 0
                        }
                    >
                        <Redo2 size={18} />
                        <MenuKeyHint label="X" />
                    </button>
                )}

                {!isSetup && (
                    <button
                        aria-label={`Game Speed: ${gameSpeeds?.[game?.speed]?.label ?? ""}`}
                        data-hover-name
                        className="btn-main hdr-btn hdr-icon-btn hdr-speed-btn"
                        onClick={(e) => {
                            handleSpeed(e.shiftKey ? -1 : 1);
                        }}
                    >
                        {gameSpeeds?.[game?.speed]?.label ?? "SPD"}
                        <MenuKeyHint label="F" />
                        {heldKeys.shift && (
                            <span className="hdr-shift-badge">
                                <ChevronsLeft size={10} strokeWidth={3} />
                            </span>
                        )}
                    </button>
                )}

                {isSetup ? (
                    <button className="btn-main hdr-btn" onClick={handleStart}>
                        Start
                        <MenuKeyHint label="Space" />
                    </button>
                ) : (
                    <button
                        className="btn-main hdr-btn"
                        onClick={(e) => {
                            setUIElements((prev) => ({
                                ...prev,

                                continueModal: false,
                            }));
                            if (e.shiftKey) {
                                handleRetry();
                            } else {
                                handleResetGame();
                            }
                        }}
                    >
                        <span className="hdr-reset-labels">
                            <span className={heldKeys.shift ? "is-hidden" : ""}>
                                Reset
                            </span>
                            <span className={heldKeys.shift ? "" : "is-hidden"}>
                                Retry
                            </span>
                        </span>
                        <MenuKeyHint
                            label={heldKeys.shift ? "Shift+R" : "Alt+R"}
                        />
                    </button>
                )}

                <button
                    className="btn-main hdr-btn"
                    onClick={() => {
                        setGlossarySpecs(INITIAL_GLOSSARY_SPECS);
                        setUIElements((prev) => ({
                            ...prev,
                            glossary: true,
                        }));
                    }}
                >
                    Glossary
                    <MenuKeyHint label="G" />
                </button>

                {!isSetup && (
                    <button
                        className="btn-main hdr-btn"
                        disabled={!gameSettings.planner}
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
                        <MenuKeyHint label="P" />
                    </button>
                )}

                {!isSetup && (
                    <button
                        className="btn-main hdr-btn"
                        onClick={() => {
                            setPersistentUI((prev) => ({
                                ...prev,
                                history: !prev.history,
                            }));
                        }}
                    >
                        History
                        <MenuKeyHint label="H" />
                    </button>
                )}

                {isSetup && (
                    <button
                        className="btn-main hdr-btn"
                        onClick={() => {
                            setUIElements((prev) => ({
                                ...prev,
                                insertCode: !prev.insertCode,
                            }));
                        }}
                    >
                        Code
                        <MenuKeyHint label="C" />
                    </button>
                )}

                {isSetup ? (
                    <button
                        aria-label="Import Match"
                        data-hover-name
                        className="btn-main hdr-btn hdr-icon-btn"
                        onClick={handleMatchImport}
                    >
                        <Upload size={18} />
                        <MenuKeyHint label="I" />
                    </button>
                ) : (
                    <button
                        aria-label="Export Match"
                        data-hover-name
                        className="btn-main hdr-btn hdr-icon-btn"
                        disabled={!canExportMatch}
                        onClick={handleMatchExport}
                    >
                        <Download size={18} />
                        <MenuKeyHint label="O" />
                    </button>
                )}

                <button
                    aria-label="Shortcuts"
                    className="btn-main hdr-btn hdr-icon-btn"
                    onClick={() => {
                        setUIElements((prev) => ({
                            ...prev,
                            shortcutsPanel: true,
                        }));
                    }}
                    data-tooltip={effectKeys.SHORTCUTS}
                >
                    <Keyboard size={18} />
                    <MenuKeyHint label="K" />
                </button>

                <button
                    aria-label="Settings"
                    data-hover-name
                    className="btn-main hdr-btn hdr-icon-btn"
                    onClick={() => {
                        setUIElements((prev) => ({
                            ...prev,
                            settingsPanel: true,
                        }));
                    }}
                >
                    <Settings size={18} />
                    <MenuKeyHint label="Q" />
                </button>
            </div>
        </header>
    );
}

export default Header;
