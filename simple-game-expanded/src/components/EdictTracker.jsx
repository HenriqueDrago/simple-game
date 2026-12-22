import { useGame } from "../contexts/GameContext";
import { useUI } from "../contexts/UIContext";
import { edictChoirMap } from "../utils/constants";
import {
    canUseCombatInteractions,
    extractEntity,
    isChoirActive,
    isEdictActive,
    isEdictUnlocked,
} from "../utils/entities";
import { edictKeys, effectKeys, numberModeKeys } from "../utils/enums";
import KeyHint from "./KeyHint";
import "./EdictTracker.css";

const edictArray = {
    [edictKeys.ANGELS]: "א",
    [edictKeys.ARCHANGELS]: "מ",
    [edictKeys.PRINCIPALITIES]: "צ",
    [edictKeys.POWERS]: "ש",
    [edictKeys.VIRTUES]: "ו",
    [edictKeys.DOMINIONS]: "ה",
    [edictKeys.THRONES]: "ג",
    [edictKeys.CHERUBIM]: "כ",
    [edictKeys.SERAPHIM]: "ע",
};

export default function EdictTracker({ entityKey }) {
    const { game, handleEdict } = useGame();
    const { handleSpawnTooltip } = useUI();

    const entity = extractEntity(game, entityKey);
    const simEntity = game?.simGame?.entities?.[entityKey];

    const realVirtues = entity?.virtuesUsedThisTurn ?? 0;
    const simVirtues = simEntity
        ? (simEntity?.virtuesUsedThisTurn ?? realVirtues)
        : realVirtues;

    const canInteract = canUseCombatInteractions(game, entityKey);

    return (
        <div className="edict-tracker-container">
            {Object.entries(edictArray).map(([key, letter]) => {
                const enabled = isEdictActive(entity, key);
                const unlocked = isEdictUnlocked(entity, key);
                // Boundary of Self locks reached edicts
                const shownUnlocked =
                    unlocked ||
                    (entity.states[effectKeys.BOUNDARY_OF_SELF] &&
                        isChoirActive(entity, edictChoirMap[key]));
                return (
                    <div
                        className={`individual-edict-container ${enabled ? "edict-enabled" : ""} ${shownUnlocked ? "edict-unlocked" : ""}`}
                        onClick={() => {
                            if (unlocked && canInteract) {
                                handleEdict(entityKey, key);
                            }
                        }}
                        onMouseDown={(e) => handleSpawnTooltip(e, key)}
                        disabled={!unlocked || !canInteract}
                        key={key}
                    >
                        {letter}
                        {unlocked && (
                            <KeyHint
                                entityKey={entityKey}
                                mode={numberModeKeys.EDICTS}
                                target={key}
                            />
                        )}
                        {key === edictKeys.VIRTUES && simVirtues > 0 && (
                            <span
                                className={`edict-use-count ${simVirtues !== realVirtues ? "is-simulating-count" : ""}`}
                            >
                                {simVirtues}
                            </span>
                        )}
                    </div>
                );
            })}
        </div>
    );
}
