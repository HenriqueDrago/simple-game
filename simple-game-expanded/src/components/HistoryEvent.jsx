import FormattedText from "./FormattedText";
import "./HistoryEvent.css";
import {
    blasphemyKeys,
    deathmatchKeys,
    effectKeys,
    elementalKeys,
    entityKeys,
    eventKeys,
    runeKeys,
    turnStatus,
    roundPhases,
} from "../utils/enums";
import {
    actionsClass,
    coloredStars,
    DEATHMATCH_PENALTIES,
} from "../utils/constants";
import { interfaceText } from "../utils/language";
import { formatNumber, formatPenalty, formatText } from "../utils/general";
import { DESCRIPTIONS } from "../utils/dictionary";

const elementClassMap = {
    [elementalKeys.DULLED]: "history-element-dulled",
    [elementalKeys.NATURE]: "history-element-nature",
    [elementalKeys.FROST]: "history-element-frost",
    [elementalKeys.SCORCH]: "history-element-scorch",
    [elementalKeys.OCEAN]: "history-element-ocean",
    [elementalKeys.ASH]: "history-element-ash",
    [elementalKeys.WITHER]: "history-element-wither",
    [elementalKeys.ALBEDO]: "history-element-albedo",
    [elementalKeys.SHATTERED]: "history-element-shattered",
};

const runeClassMap = {
    [runeKeys.URD]: "history-rune-urd",
    [runeKeys.VERDANDI]: "history-rune-verdandi",
    [runeKeys.SKULD]: "history-rune-skuld",
};

const celestialStarClassMap = {
    [effectKeys.STARS_OF_APOCALYPSE]: "history-celestial-apocalypse",
    [effectKeys.STARS_OF_GENESIS]: "history-celestial-genesis",
};

const blasphemyClassMap = {
    [blasphemyKeys.YESTERDAY]: "history-blasphemy-yesterday",
    [blasphemyKeys.TODAY]: "history-blasphemy-today",
    [blasphemyKeys.TOMORROW]: "history-blasphemy-tomorrow",
};

const constellationClassMap = {
    [effectKeys.CONSTELLATION]: "history-constellation",
    [effectKeys.AZURE_CONSTELLATION]: "history-constellation-azure",
    [effectKeys.CRIMSON_CONSTELLATION]: "history-constellation-crimson",
};

// Renders a mapped name inside a span carrying its color class
function renderName(classMap, key, fallback) {
    return (
        <span className={classMap[key]}>
            {DESCRIPTIONS[key]?.title ?? fallback}
        </span>
    );
}

function getActionClass(action) {
    if (actionsClass.offensiveActions.includes(action)) {
        return "history-action-offensive";
    }
    if (actionsClass.defensiveActions.includes(action)) {
        return "history-action-defensive";
    }
    if (actionsClass.transformativeActions.includes(action)) {
        return "history-action-transformative";
    }
    return "";
}

function buildHistory(event) {
    const eventKey = event?.event;

    const fallback = "UNDEFINED";

    const renderPlayer = (key) =>
        key ? (
            key === entityKeys.PLAYER_ONE ? (
                <span className="history-player-one">
                    {interfaceText.common.playerOne}
                </span>
            ) : (
                <span className="history-player-two">
                    {interfaceText.common.playerTwo}
                </span>
            )
        ) : null;
    const playerName = renderPlayer(event?.player);

    const actionName = (
        <span className={getActionClass(event?.action)}>
            {DESCRIPTIONS[event?.action]?.title ?? fallback}
        </span>
    );

    const { events } = interfaceText.history;
    const render = (text, values) => (
        <span>
            <FormattedText
                text={text}
                values={{ player: playerName ?? fallback, ...values }}
            />
        </span>
    );

    switch (eventKey) {
        case eventKeys.BATTLE_START:
            return render(events.battleStart);

        case eventKeys.ROUND_START:
            return render(events.roundStart, {
                round: event?.roundCount ?? fallback,
            });

        case eventKeys.PLAYER_TURN_START:
            return render(events.turnStart);

        case eventKeys.USE_ACTION:
            return render(events.usedAction, { action: actionName });

        case eventKeys.FAILED_ACTION:
            return render(events.failedAction, { action: actionName });

        case eventKeys.SET_ELEMENT:
            return render(events.setElement, {
                element: renderName(elementClassMap, event?.element, fallback),
            });

        case eventKeys.TOOK_DMG:
            return render(events.tookDamage, {
                amount: event?.damage ?? fallback,
                damageType: DESCRIPTIONS[event?.dmgType]?.title ?? fallback,
            });

        case eventKeys.TIME_DMG: {
            const thief = renderPlayer(event?.thief);
            const time = formatText(events.seconds, {
                amount: Number.isFinite(event?.amount)
                    ? formatNumber(event.amount)
                    : fallback,
            });
            return render(thief ? events.stoleTime : events.lostTime, {
                thief,
                time,
            });
        }

        case eventKeys.STARFALL_SUBPHASE: {
            const star = coloredStars.find(
                (entry) => entry.star === event?.starKey,
            );
            return render(events.starsFell, {
                normal: event?.normalStars ?? fallback,
                augmented: event?.augmentedStars ?? fallback,
                star: (
                    <span
                        className="history-star"
                        style={{ "--history-star-color": star?.color }}
                    >
                        {DESCRIPTIONS[event?.starKey]?.title ?? fallback}
                    </span>
                ),
            });
        }

        case eventKeys.STARFALL_START:
            return render(events.starfallStart);

        case eventKeys.SINGULARITY:
            return render(events.singularityStart);

        case eventKeys.PROSECUTION:
            return render(events.prosecutionStart);

        case eventKeys.MOON_PHASE:
            return render(DESCRIPTIONS[effectKeys.MOON_PHASE].title);

        case eventKeys.ANOINTMENT:
            return render(DESCRIPTIONS[roundPhases.ANOINTMENT].title);

        case eventKeys.RECKONING:
            return render(DESCRIPTIONS[roundPhases.RECKONING].title);

        case eventKeys.ADD_RUNE:
            return render(events.carvedRune, {
                rune: renderName(runeClassMap, event?.rune, fallback),
            });

        case eventKeys.DETONATE_RUNE:
            return render(events.detonatedRune, {
                rune: renderName(runeClassMap, event?.rune, fallback),
            });

        case eventKeys.SET_EDICT:
            return render(
                event?.enabled ? events.enabledEdict : events.disabledEdict,
                {
                    edict: (
                        <span
                            className={
                                event?.enabled
                                    ? "history-edict-enabled"
                                    : "history-edict-disabled"
                            }
                        >
                            {DESCRIPTIONS[event?.edict]?.title ?? fallback}
                        </span>
                    ),
                },
            );

        case eventKeys.USE_CELESTIAL_STARS:
            return render(events.usedStars, {
                amount: event?.amount ?? fallback,
                star: renderName(
                    celestialStarClassMap,
                    event?.starKey,
                    fallback,
                ),
            });

        case eventKeys.EXPUNGE_BLASPHEMY:
            return render(events.expunged, {
                blasphemy: renderName(
                    blasphemyClassMap,
                    event?.blasphemy,
                    fallback,
                ),
            });

        case eventKeys.ADD_BLASPHEMY:
            return render(events.inscribed, {
                blasphemy: renderName(
                    blasphemyClassMap,
                    event?.blasphemy,
                    fallback,
                ),
            });

        case eventKeys.TIMEOUT:
        case eventKeys.FULL_TIMEOUT:
            return render(events.reachedTimeout, {
                timeout: (
                    <span className="history-timeout">
                        {DESCRIPTIONS[eventKey]?.title ?? fallback}
                    </span>
                ),
            });

        case eventKeys.DEATHMATCH: {
            const changes = (event?.changes ?? []).map(({ key, value }) => {
                const penalty = DEATHMATCH_PENALTIES.find((p) => p.key === key);
                return key === deathmatchKeys.BANK_INCREMENT
                    ? penalty.label
                    : `${penalty.label} ${formatPenalty(penalty, value)}`;
            });
            return (
                <span>
                    <span className="history-deathmatch">
                        {DESCRIPTIONS[effectKeys.DEATHMATCH].title}
                    </span>
                    {changes.length > 0 && `: ${changes.join(", ")}`}
                </span>
            );
        }

        case eventKeys.GAME_OVER:
            return render(
                event?.status === turnStatus.DRAW ? events.draw : events.wins,
            );

        case eventKeys.SET_CONSTELLATION:
            return render(events.setConstellation, {
                constellation: renderName(
                    constellationClassMap,
                    event?.constellation,
                    fallback,
                ),
            });

        case eventKeys.CHANGE_CONTROLLER:
            return render(events.changedController, {
                controller: DESCRIPTIONS[event?.controller]?.title ?? fallback,
            });

        default:
            console.error(`error when building history`);
            console.error(event);
            break;
    }
    return null;
}

export default function HistoryEvent({ event }) {
    return buildHistory(event);
}
