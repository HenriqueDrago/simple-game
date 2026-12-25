import {
    ChevronLeft,
    ChevronRight,
    ChevronsLeft,
    ChevronsRight,
    Pause,
    Play,
} from "lucide-react";
import { useGame } from "../contexts/GameContext";
import { useUI } from "../contexts/UIContext";
import MenuKeyHint from "./MenuKeyHint";
import "./HistoryControls.css";
import { interfaceText } from "../utils/constants";

// Playback of the History steps
export default function HistoryControls() {
    const {
        isPlaying,
        handlePlayback,
        stopPlayback,
        handleStepBrowse,
        canPlayFromHere,
    } = useGame();
    const { setUIElements } = useUI();

    const browse = (direction) =>
        handleStepBrowse(direction, { plannerOpen: false, historyOpen: true });

    const steps = [
        {
            label: interfaceText.history.firstStep,
            Icon: ChevronsLeft,
            direction: -Infinity,
        },
        {
            label: interfaceText.history.previousStep,
            Icon: ChevronLeft,
            direction: -1,
        },
        {
            label: interfaceText.history.nextStep,
            Icon: ChevronRight,
            direction: 1,
        },
        {
            label: interfaceText.history.lastStep,
            Icon: ChevronsRight,
            direction: Infinity,
        },
    ].map(({ label, Icon, direction }) => (
        <button
            key={label}
            className="btn-secondary"
            aria-label={label}
            data-hover-name
            onClick={() => browse(direction)}
        >
            <Icon size={16} />
        </button>
    ));

    return (
        <div className="history-controls">
            {steps.slice(0, 2)}
            <button
                className="btn-secondary"
                aria-label={
                    isPlaying
                        ? interfaceText.history.stopPlayback
                        : interfaceText.history.playSteps
                }
                data-hover-name
                onClick={handlePlayback}
            >
                {isPlaying ? <Pause size={16} /> : <Play size={16} />}
                <MenuKeyHint label="L" />
            </button>
            {steps.slice(2)}
            <button
                className="btn-secondary history-play-from-here"
                disabled={!canPlayFromHere}
                onClick={() => {
                    stopPlayback();
                    setUIElements((prev) => ({
                        ...prev,
                        playFromHereModal: true,
                    }));
                }}
            >
                {interfaceText.history.playFromHere}
                <MenuKeyHint label="B" />
            </button>
        </div>
    );
}
