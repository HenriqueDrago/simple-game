import { useGame } from "../contexts/GameContext";
import { useUI } from "../contexts/UIContext";
import {
    canUseCombatInteractions,
    extractEntity,
    getKeySim,
    getOtherEntity,
    isAscendedChoirActive,
    isChoirActive,
} from "../utils/entities";
import {
    blasphemyKeys,
    choirKeys,
    effectKeys,
    numberModeKeys,
} from "../utils/enums";
import KeyHint from "./KeyHint";
import "./CodexOfBlasphemy.css";
import { blasphemySymbolMap } from "../utils/constants";

const blasphemyClassMap = {
    [blasphemyKeys.YESTERDAY]: "blas-yesterday",
    [blasphemyKeys.TODAY]: "blas-today",
    [blasphemyKeys.TOMORROW]: "blas-tomorrow",
};

export default function CodexOfBlasphemy({ entityKey }) {
    const { game, handleBlasphemy, setGame } = useGame();
    const { handleSpawnTooltip } = useUI();

    const keySim = getKeySim(game, entityKey);
    const otherEntity = getOtherEntity(entityKey);

    const entity = extractEntity(game, entityKey);
    const simEntity = extractEntity(game?.simGame, entityKey);

    if (!isChoirActive(entity, choirKeys.SEVENTH)) {
        return null;
    }

    const canInteract =
        canUseCombatInteractions(game, entityKey) &&
        isAscendedChoirActive(entity, choirKeys.SEVENTH);

    const realCodex = entity?.[effectKeys.CODEX_OF_BLASPHEMY] || [];
    const simCodex = simEntity
        ? simEntity?.[effectKeys.CODEX_OF_BLASPHEMY] || realCodex
        : realCodex;

    const realSlots = [
        realCodex[0] || blasphemyKeys.NONE,
        realCodex[1] || blasphemyKeys.NONE,
        realCodex[2] || blasphemyKeys.NONE,
    ].reverse();

    const simSlots = [
        simCodex[0] || blasphemyKeys.NONE,
        simCodex[1] || blasphemyKeys.NONE,
        simCodex[2] || blasphemyKeys.NONE,
    ].reverse();

    return (
        <div
            className="codex-blasphemy-container"
            onMouseDown={(e) =>
                handleSpawnTooltip(e, effectKeys.CODEX_OF_BLASPHEMY)
            }
        >
            {realSlots.map((realBlasphemy, index) => {
                const simBlas = simSlots[index];
                const isNewBlas =
                    realBlasphemy === blasphemyKeys.NONE &&
                    simBlas !== blasphemyKeys.NONE;
                const isBlasChanged = simEntity && realBlasphemy !== simBlas;
                const displayBlasphemy = simEntity ? simBlas : realBlasphemy;

                const ogIndex = realSlots.length - index - 1;

                return (
                    <div
                        key={index}
                        className={`blasphemy-slot ${keySim === ogIndex ? "key-simulated" : ""} ${
                            displayBlasphemy === blasphemyKeys.NONE
                                ? "empty"
                                : "active"
                        } ${blasphemyClassMap[displayBlasphemy] || ""} ${
                            isNewBlas
                                ? "is-new-preview"
                                : isBlasChanged
                                  ? "is-preview"
                                  : ""
                        }`}
                        onMouseDown={(e) =>
                            handleSpawnTooltip(
                                e,
                                displayBlasphemy !== blasphemyKeys.NONE
                                    ? displayBlasphemy
                                    : effectKeys.CODEX_OF_BLASPHEMY,
                            )
                        }
                        onClick={() => {
                            if (!canInteract) {
                                return;
                            }

                            handleBlasphemy(entityKey, otherEntity, ogIndex);
                        }}
                        onMouseEnter={() => {
                            if (!canInteract) {
                                return;
                            }

                            if (
                                !isBlasChanged &&
                                displayBlasphemy !== blasphemyKeys.NONE
                            ) {
                                setGame((prev) => {
                                    return {
                                        ...prev,
                                        simSpecs: {
                                            ...prev.simSpecs,
                                            blasphemy: displayBlasphemy,
                                        },
                                    };
                                });
                            }
                        }}
                        onMouseLeave={() => {
                            if (!canInteract) {
                                return;
                            }

                            if (
                                !isBlasChanged &&
                                displayBlasphemy !== blasphemyKeys.NONE
                            ) {
                                setGame((prev) => {
                                    return {
                                        ...prev,
                                        simSpecs: {
                                            ...prev.simSpecs,
                                            blasphemy: null,
                                        },
                                    };
                                });
                            }
                        }}
                        disabled={!canInteract}
                    >
                        {blasphemySymbolMap[displayBlasphemy]}
                        {realBlasphemy !== blasphemyKeys.NONE && (
                            <KeyHint
                                entityKey={entityKey}
                                mode={numberModeKeys.ACTIONS}
                                target={ogIndex}
                            />
                        )}
                    </div>
                );
            })}
        </div>
    );
}
