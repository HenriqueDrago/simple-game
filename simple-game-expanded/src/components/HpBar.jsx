import { useUI } from "../contexts/UIContext";
import { getEntityMaxHealth, isElementActive } from "../utils/entities";
import { effectKeys, elementalKeys } from "../utils/enums";
import "./HpBar.css";
import MitigationTracker from "./MitigationTracker";

function HpBar({ entity, simEntity }) {
    const { handleSpawnTooltip } = useUI();

    const baseMaxHp = getEntityMaxHealth(entity);
    const simMaxHp = simEntity ? getEntityMaxHealth(simEntity) : baseMaxHp;
    const isMaxHpSimulating = simEntity && simMaxHp !== baseMaxHp;

    const displayMaxHp = isMaxHpSimulating ? simMaxHp : baseMaxHp;
    const maxHealth = displayMaxHp;

    const baseHp = entity.currHp;
    const silverHp = entity.resources?.[effectKeys.SILVER_BLOOD] ?? 0;
    const baseBs = entity[effectKeys.BLOOD_SACRIFICE] ?? 0;
    const basePf = entity[effectKeys.PERMAFROST] ?? 0;
    const baseFb = entity[effectKeys.FRIGID_BLOOD] ?? 0;

    const simHp = simEntity ? simEntity.currHp : baseHp;
    const simSilver = simEntity
        ? (simEntity.resources?.[effectKeys.SILVER_BLOOD] ?? 0)
        : silverHp;
    const simBs = simEntity
        ? (simEntity[effectKeys.BLOOD_SACRIFICE] ?? 0)
        : baseBs;
    const simPf = simEntity ? (simEntity[effectKeys.PERMAFROST] ?? 0) : basePf;
    const simFb = simEntity
        ? (simEntity[effectKeys.FRIGID_BLOOD] ?? 0)
        : baseFb;

    const isHpSimulating =
        simEntity &&
        (simHp !== baseHp ||
            simSilver !== silverHp ||
            simBs !== baseBs ||
            simPf !== basePf ||
            simFb !== baseFb);

    const displayHp = isHpSimulating ? simHp : baseHp;
    const displaySilver = isHpSimulating ? simSilver : silverHp;
    const displayBs = isHpSimulating ? simBs : baseBs;
    const displayPf = isHpSimulating ? simPf : basePf;
    const displayFb = isHpSimulating ? simFb : baseFb;

    const displayHasSilver = displaySilver > 0;
    const displayHasBs = displayBs > 0;

    const silverTimes =
        maxHealth > 0 ? Math.floor(displaySilver / maxHealth) : 0;

    const hpPercentage =
        maxHealth > 0 ? Math.min(100, (baseHp / maxHealth) * 100) : 0;
    const hpLossRatio = baseHp > 0 ? Math.max(0, (baseHp - simHp) / baseHp) : 0;
    const hpGainLeft = hpPercentage;
    const hpGainWidth =
        maxHealth > 0
            ? Math.min(100, (Math.max(0, simHp - baseHp) / maxHealth) * 100)
            : 0;

    // Health -> Permafrost -> Frigid Blood -> Blood Sacrifice
    const clogSegment = (start, amount) => {
        const left =
            maxHealth > 0 ? Math.min(100, (start / maxHealth) * 100) : 0;
        const width =
            maxHealth > 0
                ? Math.min(Math.max(0, 100 - left), (amount / maxHealth) * 100)
                : 0;
        return { left, width };
    };
    const basePfSeg = clogSegment(baseHp, basePf);
    const simPfSeg = clogSegment(simHp, simPf);
    const baseFbSeg = clogSegment(baseHp + basePf, baseFb);
    const simFbSeg = clogSegment(simHp + simPf, simFb);

    const baseBsLeft =
        maxHealth > 0
            ? Math.min(100, ((baseHp + basePf + baseFb) / maxHealth) * 100)
            : 0;
    const baseBsPercentage =
        maxHealth > 0
            ? Math.min(
                  Math.max(0, 100 - baseBsLeft),
                  (baseBs / maxHealth) * 100,
              )
            : 0;

    const simBsLeft =
        maxHealth > 0
            ? Math.min(100, ((simHp + simPf + simFb) / maxHealth) * 100)
            : 0;
    const simBsPercentage =
        maxHealth > 0
            ? Math.min(Math.max(0, 100 - simBsLeft), (simBs / maxHealth) * 100)
            : 0;

    const baseClog = basePf + baseFb + baseBs;
    const simClog = simPf + simFb + simBs;
    const baseTotal = baseHp + baseClog;
    const simTotal = simHp + simClog;

    const lossWidth =
        isHpSimulating && maxHealth > 0 && baseClog > 0 && simTotal < baseTotal
            ? ((baseTotal - simTotal) / maxHealth) * 100
            : 0;
    const lossLeft =
        isHpSimulating && maxHealth > 0 ? (simTotal / maxHealth) * 100 : 0;

    const gainWidth =
        isHpSimulating &&
        maxHealth > 0 &&
        simClog > baseClog &&
        simTotal > baseTotal
            ? ((simTotal - baseTotal) / maxHealth) * 100
            : 0;
    const gainLeft =
        isHpSimulating && maxHealth > 0 ? (baseTotal / maxHealth) * 100 : 0;

    const silverPercentage =
        maxHealth > 0 ? Math.min(100, (silverHp / maxHealth) * 100) : 0;
    const silverLossRatio =
        silverHp > 0 ? Math.max(0, (silverHp - simSilver) / silverHp) : 0;
    const silverGainLeft = silverPercentage;
    const silverGainWidth =
        maxHealth > 0
            ? Math.min(
                  100,
                  (Math.max(0, simSilver - silverHp) / maxHealth) * 100,
              )
            : 0;

    const activeEntity = isMaxHpSimulating ? simEntity : entity;
    const isNatureActive = isElementActive(activeEntity, elementalKeys.NATURE);

    return (
        <div
            className="hp-bar-container"
            onMouseDown={(e) => handleSpawnTooltip(e, effectKeys.HEALTH)}
        >
            <div className="hp-text-wrapper">
                <div className="hp-label-group">
                    <span className="hp-label">
                        {`Health${silverTimes > 0 ? ` x${silverTimes}` : ""}`}
                    </span>
                    <MitigationTracker entity={entity} simEntity={simEntity} />
                </div>
                <div className="hp-values">
                    <span
                        className={`hp-value-display ${
                            isHpSimulating ? "is-preview" : ""
                        }`}
                    >
                        {displayHasSilver ? (
                            <span className="extra-silver-hp">
                                {displayHp + displaySilver}
                            </span>
                        ) : (
                            <span>{displayHp}</span>
                        )}
                        {displayPf > 0 && (
                            <span
                                className="permafrost-hp"
                                onMouseDown={(e) =>
                                    handleSpawnTooltip(e, effectKeys.PERMAFROST)
                                }
                            >
                                {` (+${displayPf})`}
                            </span>
                        )}
                        {displayFb > 0 && (
                            <span
                                className="frigid-blood-hp"
                                onMouseDown={(e) =>
                                    handleSpawnTooltip(
                                        e,
                                        effectKeys.FRIGID_BLOOD,
                                    )
                                }
                            >
                                {` (+${displayFb})`}
                            </span>
                        )}
                        {displayHasBs && (
                            <span
                                className="blood-sacrifice-hp"
                                onMouseDown={(e) =>
                                    handleSpawnTooltip(
                                        e,
                                        effectKeys.BLOOD_SACRIFICE,
                                    )
                                }
                            >
                                {` (+${displayBs})`}
                            </span>
                        )}
                    </span>
                    <span> / </span>
                    <span
                        className={`${
                            isNatureActive ? "label-nature" : ""
                        } ${isMaxHpSimulating ? "is-preview" : ""}`.trim()}
                    >
                        {displayMaxHp}
                    </span>
                </div>
            </div>
            <div className="hp-track">
                <div
                    className="hp-fill"
                    style={{
                        width: `${hpPercentage}%`,
                    }}
                >
                    {hpLossRatio > 0 && (
                        <div
                            className="preview-chunk hp-loss"
                            style={{
                                width: `${hpLossRatio * 100}%`,
                            }}
                        />
                    )}
                </div>

                {hpGainWidth > 0 && (
                    <div
                        className="preview-chunk hp-gain"
                        style={{
                            left: `${hpGainLeft}%`,
                            width: `${hpGainWidth}%`,
                        }}
                    />
                )}

                <div
                    className="pf-fill base-clog"
                    style={{
                        left: `${basePfSeg.left}%`,
                        width: `${basePfSeg.width}%`,
                    }}
                    onMouseDown={(e) =>
                        handleSpawnTooltip(e, effectKeys.PERMAFROST)
                    }
                />

                {isHpSimulating && simPfSeg.width > 0 && (
                    <div
                        className="pf-fill sim-clog"
                        style={{
                            left: `${simPfSeg.left}%`,
                            width: `${simPfSeg.width}%`,
                        }}
                    />
                )}

                <div
                    className="fb-fill base-clog"
                    style={{
                        left: `${baseFbSeg.left}%`,
                        width: `${baseFbSeg.width}%`,
                    }}
                    onMouseDown={(e) =>
                        handleSpawnTooltip(e, effectKeys.FRIGID_BLOOD)
                    }
                />

                {isHpSimulating && simFbSeg.width > 0 && (
                    <div
                        className="fb-fill sim-clog"
                        style={{
                            left: `${simFbSeg.left}%`,
                            width: `${simFbSeg.width}%`,
                        }}
                    />
                )}

                <div
                    className="bs-fill base-bs"
                    style={{
                        left: `${baseBsLeft}%`,
                        width: `${baseBsPercentage}%`,
                    }}
                    onMouseDown={(e) =>
                        handleSpawnTooltip(e, effectKeys.BLOOD_SACRIFICE)
                    }
                />

                {isHpSimulating && simBsPercentage > 0 && (
                    <div
                        className="bs-fill sim-bs"
                        style={{
                            left: `${simBsLeft}%`,
                            width: `${simBsPercentage}%`,
                        }}
                    />
                )}

                {lossWidth > 0 && (
                    <div
                        className="preview-chunk bs-loss"
                        style={{
                            left: `${lossLeft}%`,
                            width: `${lossWidth}%`,
                        }}
                    />
                )}

                {gainWidth > 0 && (
                    <div
                        className="preview-chunk bs-gain"
                        style={{
                            left: `${gainLeft}%`,
                            width: `${gainWidth}%`,
                        }}
                    />
                )}

                <div
                    className="overgrowth-hp-fill"
                    style={{
                        width: `${silverPercentage}%`,
                    }}
                    onMouseDown={(e) =>
                        handleSpawnTooltip(e, effectKeys.SILVER_BLOOD)
                    }
                >
                    {silverLossRatio > 0 && (
                        <div
                            className="preview-chunk silver-loss"
                            style={{
                                width: `${silverLossRatio * 100}%`,
                            }}
                        />
                    )}
                </div>

                {silverGainWidth > 0 && (
                    <div
                        className="preview-chunk silver-gain"
                        style={{
                            left: `${silverGainLeft}%`,
                            width: `${silverGainWidth}%`,
                        }}
                    />
                )}
            </div>
        </div>
    );
}

export default HpBar;
