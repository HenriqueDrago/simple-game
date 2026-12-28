import "./Header.css";
import Switch from "./Switch";
import MenuKeyHint from "./MenuKeyHint";
import KeyTags from "./KeyTags";
import {
    BookOpen,
    Code,
    History,
    Keyboard,
    ListChecks,
    Pause,
    Play,
    Redo2,
    RefreshCw,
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
import { interfaceText } from "../utils/language";
import {
    isDeathmatchOn,
    isMatchOver,
    isPenaltyActive,
    isPenaltyEnabled,
    isTurnTimerOn,
} from "../utils/entities";
import { formatClock, formatNumber, formatText } from "../utils/general";
import { DESCRIPTIONS } from "../utils/dictionary";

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
    const {
        setUIElements,
        setGlossarySpecs,
        persistentUI,
        setPersistentUI,
        heldKeys,
    } = useUI();

    const battleState = game.status;
    const isSetup = battleState === turnStatus.SETUP;

    const speed = gameSpeeds[game.speed];
    const speedLabel = speed?.label ?? `${formatNumber(speed?.value ?? 1)}x`;

    let announcement = null;
    if (battleState === turnStatus.VICTORY) {
        announcement = interfaceText.header.playerOneWins;
    } else if (battleState === turnStatus.DEFEAT) {
        announcement = interfaceText.header.playerTwoWins;
    } else if (battleState === turnStatus.DRAW) {
        announcement = interfaceText.header.draw;
    } else if (!isSetup) {
        announcement = formatText(interfaceText.header.round, {
            round: game.roundCount,
        });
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

    const openGlossary = () => {
        setGlossarySpecs(INITIAL_GLOSSARY_SPECS);
        setUIElements((prev) => ({ ...prev, glossary: true }));
    };

    const isPlannerOpen = gameSettings.planner && persistentUI.planner;

    return (
        <header className="hdr-scoreboard-bar">
            <div className="hdr-left">
                <div className="hdr-title-box">
                    <span
                        className="hdr-main-title"
                        data-tooltip={effectKeys.SIMPLE_GAME}
                    >
                        {DESCRIPTIONS[effectKeys.SIMPLE_GAME].title}
                    </span>
                    <KeyTags />
                </div>

                {isSetup ? (
                    <button className="btn-main hdr-btn" onClick={handleStart}>
                        {interfaceText.header.start}
                        <MenuKeyHint label="Space" />
                    </button>
                ) : (
                    <div className="hdr-group">
                        <button
                            aria-label={
                                game?.paused
                                    ? interfaceText.header.resume
                                    : interfaceText.header.pause
                            }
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

                        <button
                            aria-label={interfaceText.header.undo}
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

                        <button
                            aria-label={interfaceText.header.redo}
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

                        <button
                            aria-label={formatText(
                                interfaceText.header.gameSpeed,
                                {
                                    speed: speedLabel,
                                },
                            )}
                            data-hover-name
                            className="btn-main hdr-btn hdr-icon-btn hdr-speed-btn"
                            onClick={(e) => {
                                handleSpeed(e.shiftKey ? -1 : 1);
                            }}
                        >
                            {speedLabel}
                            <MenuKeyHint label="F" />
                            {heldKeys.shift && (
                                <span className="hdr-shift-badge">
                                    <ChevronsLeft size={10} strokeWidth={3} />
                                </span>
                            )}
                        </button>

                        <button
                            aria-label={
                                heldKeys.shift
                                    ? interfaceText.common.retry
                                    : interfaceText.common.reset
                            }
                            data-hover-name
                            className="btn-main hdr-btn hdr-icon-btn hdr-reset-btn"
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
                            {heldKeys.shift ? (
                                <RefreshCw size={18} />
                            ) : (
                                <RotateCcw size={18} />
                            )}
                            <MenuKeyHint
                                label={heldKeys.shift ? "Shift+R" : "Alt+R"}
                            />
                        </button>
                    </div>
                )}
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
                                {interfaceText.header.whoStarts}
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
                                    {interfaceText.common.playerOne}
                                </option>
                                <option value={whoStartsKeys.PLAYER_TWO}>
                                    {interfaceText.common.playerTwo}
                                </option>
                                <option value={whoStartsKeys.RANDOM}>
                                    {interfaceText.header.random}
                                </option>
                            </select>
                        </div>

                        <div
                            className="hdr-setting-box"
                            data-tooltip={effectKeys.PROGRESSION_MODE}
                        >
                            <MenuKeyHint label="M" />
                            <label>
                                {interfaceText.header.progressionMode}
                            </label>
                            <div className="hdr-switch-help-container">
                                <Switch
                                    label={
                                        DESCRIPTIONS[
                                            effectKeys.PROGRESSION_MODE
                                        ].title
                                    }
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
                                aria-label={
                                    interfaceText.header.resetProgression
                                }
                                data-hover-name
                            >
                                <RotateCcw size={16} strokeWidth={2.5} />
                            </button>
                        </div>

                        <button
                            aria-label={
                                DESCRIPTIONS[effectKeys.TURN_TIMER].title
                            }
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
                            aria-label={
                                DESCRIPTIONS[effectKeys.DEATHMATCH].title
                            }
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
                                aria-label={
                                    interfaceText.header.deathmatchPenalties
                                }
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
                <div className="hdr-group">
                    {isSetup ? (
                        <button
                            aria-label={interfaceText.codes.title}
                            data-hover-name
                            className="btn-main hdr-btn hdr-icon-btn"
                            onClick={() => {
                                setUIElements((prev) => ({
                                    ...prev,
                                    insertCode: !prev.insertCode,
                                }));
                            }}
                        >
                            <Code size={18} />
                            <MenuKeyHint label="C" />
                        </button>
                    ) : (
                        <>
                            <button
                                aria-label={interfaceText.planner.title}
                                aria-pressed={isPlannerOpen}
                                data-hover-name
                                className={`btn-main hdr-btn hdr-icon-btn${isPlannerOpen ? " is-open" : ""}`}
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
                                <ListChecks size={18} />
                                <MenuKeyHint label="P" />
                            </button>
                            <button
                                aria-label={interfaceText.history.title}
                                aria-pressed={persistentUI.history}
                                data-hover-name
                                className={`btn-main hdr-btn hdr-icon-btn${persistentUI.history ? " is-open" : ""}`}
                                onClick={() => {
                                    setPersistentUI((prev) => ({
                                        ...prev,
                                        history: !prev.history,
                                    }));
                                }}
                            >
                                <History size={18} />
                                <MenuKeyHint label="H" />
                            </button>
                        </>
                    )}
                    <button
                        aria-label={interfaceText.glossary.title}
                        data-hover-name
                        className="btn-main hdr-btn hdr-icon-btn"
                        onClick={openGlossary}
                    >
                        <BookOpen size={18} />
                        <MenuKeyHint label="G" />
                    </button>
                </div>

                <div className="hdr-group">
                    {isSetup ? (
                        <button
                            aria-label={interfaceText.common.importMatch}
                            data-hover-name
                            className="btn-main hdr-btn hdr-icon-btn"
                            onClick={handleMatchImport}
                        >
                            <Upload size={18} />
                            <MenuKeyHint label="I" />
                        </button>
                    ) : (
                        <button
                            aria-label={interfaceText.common.exportMatch}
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
                        aria-label={DESCRIPTIONS[effectKeys.SHORTCUTS].title}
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
                        aria-label={interfaceText.settings.title}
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
            </div>
        </header>
    );
}

export default Header;
