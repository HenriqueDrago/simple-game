import { useEffect } from "react";
import { PiStarOfDavid } from "react-icons/pi";
import KeyHint from "./KeyHint";
import "./CelestialStars.css";
import {
    choirKeys,
    effectKeys,
    keyHintKeys,
    numberModeKeys,
} from "../utils/enums";
import {
    canUseCombatInteractions,
    extractEntity,
    getKeySim,
    getUsableCelestialStars,
    isChoirActive,
} from "../utils/entities";
import { useUI } from "../contexts/UIContext";
import { useGame } from "../contexts/GameContext";

export default function CelestialStars({ entityKey }) {
    const { game, handleCelestialStars, setGame } = useGame();
    const { handleSpawnTooltip, heldKeys, persistentUI } = useUI();

    // Clicks take batches with Alt or Ctrl, the keys only with Alt
    const isBatch = heldKeys.alt || heldKeys.ctrl;
    const getClickAmount = (e) => (e.altKey || e.ctrlKey || e.metaKey ? 10 : 1);
    const showKeys =
        !heldKeys.ctrl || persistentUI.interactionKeyHints === keyHintKeys.CTRL;

    // The hovered star previews what a click would use
    useEffect(() => {
        setGame((prev) => {
            const hovered = prev.simSpecs?.celestialStar;
            const amount = isBatch ? 10 : 1;

            return hovered?.entityKey === entityKey && hovered.amount !== amount
                ? {
                      ...prev,
                      simSpecs: {
                          ...prev.simSpecs,
                          celestialStar: { ...hovered, amount },
                      },
                  }
                : prev;
        });
    }, [isBatch, entityKey, setGame]);

    const entity = extractEntity(game, entityKey);
    const simEntity = extractEntity(game?.simGame, entityKey);

    if (!isChoirActive(entity, choirKeys.EIGHTH)) {
        return null;
    }

    const realApocStars = entity?.[effectKeys.STARS_OF_APOCALYPSE] ?? 0;
    const simApocStars =
        simEntity?.[effectKeys.STARS_OF_APOCALYPSE] ?? realApocStars;
    const displayApocStars = simEntity ? simApocStars : realApocStars;
    const isApocChanged = simEntity && realApocStars !== simApocStars;
    const isApocClickable =
        getUsableCelestialStars(entity, effectKeys.STARS_OF_APOCALYPSE) > 0 &&
        canUseCombatInteractions(game, entityKey);

    const realGenStars = entity?.[effectKeys.STARS_OF_GENESIS] ?? 0;
    const simGenStars =
        simEntity?.[effectKeys.STARS_OF_GENESIS] ?? realGenStars;
    const displayGenStars = simEntity ? simGenStars : realGenStars;
    const isGenChanged = simEntity && realGenStars !== simGenStars;
    const isGenClickable =
        getUsableCelestialStars(entity, effectKeys.STARS_OF_GENESIS) > 0 &&
        canUseCombatInteractions(game, entityKey);

    const keySim = getKeySim(game, entityKey);

    function handleHover(starKey) {
        setGame((prev) => ({
            ...prev,
            simSpecs: {
                ...prev.simSpecs,
                celestialStar: starKey
                    ? { entityKey, starKey, amount: isBatch ? 10 : 1 }
                    : null,
            },
        }));
    }

    return (
        <div className="celestial-star-container">
            <div
                className="apoc-stars-container"
                onMouseDown={(e) =>
                    handleSpawnTooltip(e, effectKeys.STARS_OF_APOCALYPSE)
                }
            >
                <div
                    className={`star-icon-btn ${keySim === effectKeys.STARS_OF_APOCALYPSE ? "key-simulated" : ""}`}
                    onClick={(e) => {
                        if (isApocClickable) {
                            handleCelestialStars(
                                entityKey,
                                getClickAmount(e),
                                effectKeys.STARS_OF_APOCALYPSE,
                            );
                        }
                    }}
                    onContextMenu={(e) => {
                        e.preventDefault();
                        e.stopPropagation();

                        if (isApocClickable) {
                            handleCelestialStars(
                                entityKey,
                                10,
                                effectKeys.STARS_OF_APOCALYPSE,
                            );
                        }
                    }}
                    onMouseEnter={() => {
                        if (isApocClickable) {
                            handleHover(effectKeys.STARS_OF_APOCALYPSE);
                        }
                    }}
                    onMouseLeave={() => handleHover(null)}
                    disabled={!isApocClickable}
                >
                    <PiStarOfDavid className="star-icon" />
                    {isApocClickable && isBatch && (
                        <span className="celestial-batch">×10</span>
                    )}
                    {isApocClickable && showKeys && (
                        <KeyHint
                            entityKey={entityKey}
                            mode={numberModeKeys.ACTIONS}
                            target={effectKeys.STARS_OF_APOCALYPSE}
                        />
                    )}
                </div>
                <span
                    className={`apoc-stars-number ${isApocChanged ? "is-preview" : ""}`}
                >
                    {displayApocStars}
                </span>
            </div>

            <div
                className="gen-stars-container"
                onMouseDown={(e) =>
                    handleSpawnTooltip(e, effectKeys.STARS_OF_GENESIS)
                }
            >
                <div
                    className={`star-icon-btn ${keySim === effectKeys.STARS_OF_GENESIS ? "key-simulated" : ""}`}
                    onClick={(e) => {
                        if (isGenClickable) {
                            handleCelestialStars(
                                entityKey,
                                getClickAmount(e),
                                effectKeys.STARS_OF_GENESIS,
                            );
                        }
                    }}
                    onContextMenu={(e) => {
                        e.preventDefault();
                        e.stopPropagation();

                        if (isGenClickable) {
                            handleCelestialStars(
                                entityKey,
                                10,
                                effectKeys.STARS_OF_GENESIS,
                            );
                        }
                    }}
                    onMouseEnter={() => {
                        if (isGenClickable) {
                            handleHover(effectKeys.STARS_OF_GENESIS);
                        }
                    }}
                    onMouseLeave={() => handleHover(null)}
                    disabled={!isGenClickable}
                >
                    <PiStarOfDavid className="star-icon" />
                    {isGenClickable && isBatch && (
                        <span className="celestial-batch">×10</span>
                    )}
                    {isGenClickable && showKeys && (
                        <KeyHint
                            entityKey={entityKey}
                            mode={numberModeKeys.ACTIONS}
                            target={effectKeys.STARS_OF_GENESIS}
                        />
                    )}
                </div>
                <span
                    className={`gen-stars-number ${isGenChanged ? "is-preview" : ""}`}
                >
                    {displayGenStars}
                </span>
            </div>
        </div>
    );
}
