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
} from "../utils/enums";
import {
    actionsClass,
    coloredStars,
    DEATHMATCH_PENALTIES,
} from "../utils/constants";
import { formatPenalty } from "../utils/general";
import { DESCRIPTIONS } from "../utils/descriptions";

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
                <span className="history-player-one">Player One</span>
            ) : (
                <span className="history-player-two">Player Two</span>
            )
        ) : null;
    const playerName = renderPlayer(event?.player);

    const actionName = (
        <span className={getActionClass(event?.action)}>
            {DESCRIPTIONS[event?.action]?.title ?? fallback}
        </span>
    );

    switch (eventKey) {
        case eventKeys.BATTLE_START:
            return <span>Battle Start</span>;

        case eventKeys.ROUND_START:
            return (
                <span>{`Round ${event?.roundCount ?? fallback} Start`}</span>
            );

        case eventKeys.PLAYER_TURN_START:
            return <span>{playerName ?? fallback}'s Turn Start</span>;

        case eventKeys.USE_ACTION:
            return (
                <span>
                    {playerName ?? fallback} used {actionName}
                </span>
            );

        case eventKeys.FAILED_ACTION:
            return (
                <span>
                    {playerName ?? fallback} failed to use {actionName}!
                </span>
            );

        case eventKeys.SET_ELEMENT: {
            return (
                <span>
                    {playerName ?? fallback} set element to{" "}
                    {renderName(elementClassMap, event?.element, fallback)}
                </span>
            );
        }

        case eventKeys.TOOK_DMG: {
            return (
                <span>
                    {playerName ?? fallback} took {event?.damage ?? fallback}{" "}
                    {DESCRIPTIONS[event?.dmgType]?.title ?? fallback}!
                </span>
            );
        }

        case eventKeys.TIME_DMG: {
            const thiefName = renderPlayer(event?.thief);
            const time = `${event?.amount ?? fallback} s`;
            if (!thiefName) {
                return (
                    <span>
                        {playerName ?? fallback} lost {time}
                    </span>
                );
            }
            return (
                <span>
                    {thiefName} stole {time} from {playerName ?? fallback}
                </span>
            );
        }

        case eventKeys.STARFALL_SUBPHASE: {
            const star = coloredStars.find(
                (entry) => entry.star === event?.starKey,
            );
            return (
                <span>
                    {playerName ?? fallback}'s {event?.normalStars ?? fallback}{" "}
                    Normal and {event?.augmentedStars ?? fallback} Augmented{" "}
                    <span
                        className="history-star"
                        style={{ "--history-star-color": star?.color }}
                    >
                        {DESCRIPTIONS[event?.starKey]?.title ?? fallback}
                    </span>{" "}
                    have fallen!
                </span>
            );
        }

        case eventKeys.STARFALL_START: {
            return <span>{playerName ?? fallback}'s Starfall Start</span>;
        }

        case eventKeys.SINGULARITY: {
            return <span>{playerName ?? fallback}'s Singularity Start</span>;
        }

        case eventKeys.PROSECUTION: {
            return <span>{playerName ?? fallback}'s Prosecution Start</span>;
        }

        case eventKeys.MOON_PHASE:
            return <span>{`Moon Phase`}</span>;

        case eventKeys.ANOINTMENT:
            return <span>Anointment</span>;

        case eventKeys.RECKONING:
            return <span>Reckoning</span>;

        case eventKeys.ADD_RUNE:
            return (
                <span>
                    {playerName ?? fallback} carved{" "}
                    {renderName(runeClassMap, event?.rune, fallback)}
                </span>
            );

        case eventKeys.DETONATE_RUNE:
            return (
                <span>
                    {playerName ?? fallback}'s{" "}
                    {renderName(runeClassMap, event?.rune, fallback)} detonated!
                </span>
            );

        case eventKeys.SET_EDICT:
            return (
                <span>
                    {playerName ?? fallback}{" "}
                    {event?.enabled ? "enabled" : "disabled"}{" "}
                    <span
                        className={
                            event?.enabled
                                ? "history-edict-enabled"
                                : "history-edict-disabled"
                        }
                    >
                        {DESCRIPTIONS[event?.edict]?.title ?? fallback}
                    </span>
                </span>
            );

        case eventKeys.USE_CELESTIAL_STARS:
            return (
                <span>
                    {playerName ?? fallback} used {event?.amount ?? fallback}{" "}
                    {renderName(
                        celestialStarClassMap,
                        event?.starKey,
                        fallback,
                    )}
                </span>
            );

        case eventKeys.EXPUNGE_BLASPHEMY:
            return (
                <span>
                    {playerName ?? fallback} expunged{" "}
                    {renderName(blasphemyClassMap, event?.blasphemy, fallback)}
                </span>
            );

        case eventKeys.ADD_BLASPHEMY:
            return (
                <span>
                    {playerName ?? fallback} inscribed{" "}
                    {renderName(blasphemyClassMap, event?.blasphemy, fallback)}
                </span>
            );

        case eventKeys.TIMEOUT:
        case eventKeys.FULL_TIMEOUT:
            return (
                <span>
                    {playerName ?? fallback} reached{" "}
                    <span className="history-timeout">
                        {DESCRIPTIONS[eventKey]?.title ?? fallback}
                    </span>
                </span>
            );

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
            return event?.status === turnStatus.DRAW ? (
                <span>Draw!</span>
            ) : (
                <span>{playerName ?? fallback} wins!</span>
            );

        case eventKeys.SET_CONSTELLATION:
            return (
                <span>
                    {playerName ?? fallback} set constellation to{" "}
                    {renderName(
                        constellationClassMap,
                        event?.constellation,
                        fallback,
                    )}
                </span>
            );

        case eventKeys.CHANGE_CONTROLLER:
            return (
                <span>
                    {playerName ?? fallback} is now controlled by{" "}
                    {DESCRIPTIONS[event?.controller]?.title ?? fallback}
                </span>
            );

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
