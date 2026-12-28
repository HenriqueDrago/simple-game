import { useGame } from "../contexts/GameContext";
import {
    FIXED_RESOURCES,
    FREE_RESOURCES,
    RANKED_RESOURCES,
    constants,
} from "../utils/constants";
import { effectKeys, entryTypes, turnStatus } from "../utils/enums";

import GradientBar from "./GradientBar";
import RankedCounter from "./RankedCounter";
import "./LeftPanel.css";
import { DESCRIPTIONS } from "../utils/dictionary";

const FIXED_BARS_CONFIG = {
    [effectKeys.LUNACY]: {
        label: DESCRIPTIONS[effectKeys.LUNACY].title,
        maxResource: constants.MAX_LUNACY,
        trackStyle: {
            backgroundImage: `linear-gradient(90deg, #9aa4b0 0%, #c2c9d2 35%, #e6eaf0 50%, #c2c9d2 65%, #9aa4b0 100%)`,
        },
    },
    [effectKeys.GRAVITATION]: {
        label: DESCRIPTIONS[effectKeys.GRAVITATION].title,
        maxResource: constants.MAX_GRAVITATION,
        trackStyle: {
            backgroundImage: `linear-gradient(90deg, #311b92 0%, #512da8 25%, #673ab7 50%, #512da8 75%, #311b92 100%)`,
        },
    },
    [effectKeys.RECOLLECTION]: {
        label: DESCRIPTIONS[effectKeys.RECOLLECTION].title,
        maxResource: constants.MAX_RECOLLECTION,
        trackStyle: {
            backgroundImage: `linear-gradient(90deg, #00838f 0%, #00f0ff 35%, #80deea 50%, #00f0ff 65%, #00838f 100%)`,
        },
    },
    [effectKeys.INTUITION]: {
        label: DESCRIPTIONS[effectKeys.INTUITION].title,
        maxResource: constants.MAX_INTUITION,
        trackStyle: {
            backgroundImage: `linear-gradient(90deg, #1b5e20 0%, #43a047 35%, #a5d6a7 50%, #43a047 65%, #1b5e20 100%)`,
        },
    },
    [effectKeys.BAD_OMEN]: {
        label: DESCRIPTIONS[effectKeys.BAD_OMEN].title,
        maxResource: constants.MAX_BAD_OMEN,
        trackStyle: {
            backgroundImage: `linear-gradient(90deg, #291508 0%, #78350f 35%, #b45309 50%, #78350f 65%, #291508 100%)`,
        },
    },
    [effectKeys.IRRADIATION]: {
        label: DESCRIPTIONS[effectKeys.IRRADIATION].title,
        maxResource: constants.MAX_IRRADIATION,
        trackStyle: {
            backgroundImage: `linear-gradient(90deg, #002171 0%, #0d47a1 35%, #29b6f6 50%, #0d47a1 65%, #002171 100%)`,
        },
    },
};

const RANKED_COUNTERS_CONFIG = {
    [effectKeys.PREMONITION]: {
        label: DESCRIPTIONS[effectKeys.PREMONITION].title,
        style: {
            color: "#c084fc",
            borderColor: "#9333ea",
        },
        rankStyle: { backgroundColor: "rgba(147, 51, 234, 0.3)" },
    },
    [effectKeys.STARGATE]: {
        label: DESCRIPTIONS[effectKeys.STARGATE].title,
        style: {
            color: "#ea80fc",
            borderColor: "#e040fb",
        },
        rankStyle: { backgroundColor: "rgba(224, 64, 251, 0.3)" },
    },
    [effectKeys.BURDEN_OF_STIGMA]: {
        label: DESCRIPTIONS[effectKeys.BURDEN_OF_STIGMA].title,
        style: {
            color: "#e0a96d",
            borderColor: "#b87333",
        },
        rankStyle: { backgroundColor: "rgba(184, 115, 51, 0.3)" },
    },
};

const FREE_STACKS_CONFIG = {
    [effectKeys.MARTYR]: {
        label: DESCRIPTIONS[effectKeys.MARTYR].title,
        style: {
            color: "#f48fb1",
            borderColor: "#ad1457",
            backgroundColor: "rgba(173, 20, 87, 0.22)",
        },
    },
    [effectKeys.SACRILEGE]: {
        label: DESCRIPTIONS[effectKeys.SACRILEGE].title,
        style: {
            color: "#ff1744",
            borderColor: "#d50000",
            backgroundColor: "rgba(213, 0, 0, 0.2)",
        },
    },
    [effectKeys.SACRED_FLAMES]: {
        label: DESCRIPTIONS[effectKeys.SACRED_FLAMES].title,
        style: {
            color: "#ffd700",
            borderColor: "#ffab00",
            backgroundColor: "rgba(255, 171, 0, 0.2)",
        },
    },
    [effectKeys.PENITENCE]: {
        label: DESCRIPTIONS[effectKeys.PENITENCE].title,
        style: {
            color: "#f59e0b",
            borderColor: "#d97706",
            backgroundColor: "rgba(217, 119, 6, 0.2)",
        },
    },
    [effectKeys.PROPHECY_OF_DOOM]: {
        label: DESCRIPTIONS[effectKeys.PROPHECY_OF_DOOM].title,
        style: {
            color: "#fb923c",
            borderColor: "#c2410c",
            backgroundColor: "rgba(251, 146, 60, 0.18)",
        },
    },
    [effectKeys.SHADOWFLAME]: {
        label: DESCRIPTIONS[effectKeys.SHADOWFLAME].title,
        style: {
            color: "#d500f9",
            borderColor: "#d500f9",
            backgroundColor: "rgba(213, 0, 249, 0.2)",
        },
    },
    [effectKeys.LINGERING_EMBER]: {
        label: DESCRIPTIONS[effectKeys.LINGERING_EMBER].title,
        style: {
            color: "#f50057",
            borderColor: "#f50057",
            backgroundColor: "rgba(245, 0, 87, 0.2)",
        },
    },
    [effectKeys.CINDERS]: {
        label: DESCRIPTIONS[effectKeys.CINDERS].title,
        style: {
            color: "#e0e0e0",
            borderColor: "#9e9e9e",
            backgroundColor: "rgba(158, 158, 158, 0.2)",
        },
    },
    [effectKeys.RADIANCE]: {
        label: DESCRIPTIONS[effectKeys.RADIANCE].title,
        style: {
            color: "#ffea00",
            borderColor: "#ffea00",
            backgroundColor: "rgba(255, 234, 0, 0.2)",
        },
    },
    [effectKeys.HALO]: {
        label: DESCRIPTIONS[effectKeys.HALO].title,
        style: {
            color: "#fff59d",
            borderColor: "#fff59d",
            backgroundColor: "rgba(255, 245, 157, 0.2)",
        },
    },
    [effectKeys.STARDUST]: {
        label: DESCRIPTIONS[effectKeys.STARDUST].title,
        style: {
            color: "#ff8a65",
            borderColor: "#ff8a65",
            backgroundColor: "rgba(255, 138, 101, 0.2)",
        },
    },
    [effectKeys.MOONSHINE]: {
        label: DESCRIPTIONS[effectKeys.MOONSHINE].title,
        style: {
            color: "#e1f5fe",
            borderColor: "#e1f5fe",
            backgroundColor: "rgba(225, 245, 254, 0.2)",
        },
    },
    [effectKeys.THIN_ICE]: {
        label: DESCRIPTIONS[effectKeys.THIN_ICE].title,
        style: {
            color: "#9fd8ff",
            borderColor: "#9fd8ff",
            backgroundColor: "rgba(159, 216, 255, 0.2)",
        },
    },
    [effectKeys.MOONLIT_TEARS]: {
        label: DESCRIPTIONS[effectKeys.MOONLIT_TEARS].title,
        style: {
            color: "#e8e4f5",
            borderColor: "#e8e4f5",
            backgroundColor: "rgba(232, 228, 245, 0.2)",
        },
    },
    [effectKeys.INSPIRATION]: {
        label: DESCRIPTIONS[effectKeys.INSPIRATION].title,
        style: {
            color: "#fffcbf",
            borderColor: "#fffcbf",
            backgroundColor: "rgba(254, 253, 225, 0.2)",
        },
    },
    [effectKeys.DISSONANCE]: {
        label: DESCRIPTIONS[effectKeys.DISSONANCE].title,
        style: {
            color: "#ff3333",
            borderColor: "#ff3333",
            backgroundColor: "rgba(255, 51, 51, 0.2)",
        },
    },
    [effectKeys.PRECOGNITION]: {
        label: DESCRIPTIONS[effectKeys.PRECOGNITION].title,
        style: {
            color: "#00e5ff",
            borderColor: "#00b4d8",
            backgroundColor: "rgba(0, 229, 255, 0.18)",
        },
    },
    [effectKeys.MOTES_OF_RUIN]: {
        label: DESCRIPTIONS[effectKeys.MOTES_OF_RUIN].title,
        style: {
            color: "#ff4d4d",
            borderColor: "#ff4d4d",
            backgroundColor: "rgba(255, 77, 77, 0.2)",
        },
    },
    [effectKeys.MOTES_OF_CREATION]: {
        label: DESCRIPTIONS[effectKeys.MOTES_OF_CREATION].title,
        style: {
            color: "#80d8ff",
            borderColor: "#80d8ff",
            backgroundColor: "rgba(128, 216, 255, 0.18)",
        },
    },
};

export default function LeftPanel({ entityKey }) {
    const { game } = useGame();

    const entity = game.entities[entityKey];
    const simEntity = game?.simGame?.entities?.[entityKey];

    const activeBars = FIXED_RESOURCES.filter((key) => {
        if (!FIXED_BARS_CONFIG[key]) return false;
        const curr = entity?.[key] ?? 0;
        const sim = simEntity ? (simEntity?.[key] ?? 0) : curr;
        return curr > 0 || sim > 0;
    });

    const activeCounters = RANKED_RESOURCES.filter((key) => {
        if (!RANKED_COUNTERS_CONFIG[key]) return false;
        const curr = entity?.[key] ?? 0;
        const sim = simEntity ? (simEntity?.[key] ?? 0) : curr;
        return curr > 0 || sim > 0;
    });

    const activeStacks = FREE_RESOURCES.filter((key) => {
        if (!FREE_STACKS_CONFIG[key]) return false;
        const curr = entity?.resources?.[key] ?? 0;
        const sim = simEntity ? (simEntity?.resources?.[key] ?? 0) : curr;
        return curr > 0 || sim > 0;
    });

    const showLeftPanel =
        game.status !== turnStatus.SETUP &&
        activeBars.length + activeCounters.length + activeStacks.length > 0;

    if (!showLeftPanel) return null;

    return (
        <div className="player-panel-left-wrapper">
            <div className="player-panel-left">
                <div
                    className={`resource-category-section ${
                        activeBars.length === 0 ? "is-empty" : ""
                    }`}
                >
                    <span
                        className="resource-section-label"
                        data-tooltip={entryTypes.FIXED_RESOURCE}
                    >
                        {DESCRIPTIONS[entryTypes.FIXED_RESOURCE].title}
                    </span>
                    {activeBars.map((key) => {
                        const config = FIXED_BARS_CONFIG[key];
                        return (
                            <GradientBar
                                key={key}
                                resourceKey={key}
                                entityKey={entityKey}
                                label={config.label}
                                maxResource={config.maxResource}
                                trackStyle={config.trackStyle}
                                showPercent={true}
                                tooltip={key}
                            />
                        );
                    })}
                </div>

                <div
                    className={`resource-category-section ${
                        activeCounters.length === 0 ? "is-empty" : ""
                    }`}
                >
                    <span
                        className="resource-section-label"
                        data-tooltip={entryTypes.RANKED_RESOURCE}
                    >
                        {DESCRIPTIONS[entryTypes.RANKED_RESOURCE].title}
                    </span>
                    {activeCounters.map((key) => {
                        const config = RANKED_COUNTERS_CONFIG[key];
                        return (
                            <RankedCounter
                                key={key}
                                resourceKey={key}
                                entityKey={entityKey}
                                label={config.label}
                                roman={true}
                                style={config.style}
                                rankStyle={config.rankStyle}
                                tooltip={key}
                            />
                        );
                    })}
                </div>

                <div
                    className={`resource-category-section ${
                        activeStacks.length === 0 ? "is-empty" : ""
                    }`}
                >
                    <span
                        className="resource-section-label"
                        data-tooltip={entryTypes.FREE_RESOURCE}
                    >
                        {DESCRIPTIONS[entryTypes.FREE_RESOURCE].title}
                    </span>
                    {activeStacks.map((key) => {
                        const counter = FREE_STACKS_CONFIG[key];
                        const curr = entity?.resources?.[key] ?? 0;
                        const sim = simEntity
                            ? (simEntity?.resources?.[key] ?? 0)
                            : curr;

                        const isNewResource = curr <= 0 && sim > 0;
                        const isNumberChanged = simEntity && sim !== curr;
                        const displayAmount = simEntity ? sim : curr;
                        const willDissapear = curr > 0 && sim <= 0;

                        return (
                            <div
                                key={key}
                                className={`counter-item ${
                                    isNewResource || willDissapear
                                        ? "is-new-preview"
                                        : ""
                                }`}
                                style={counter.style}
                                data-tooltip={key}
                            >
                                {counter.label}
                                <span
                                    className={`counter-amount ${
                                        isNumberChanged &&
                                        !isNewResource &&
                                        !willDissapear
                                            ? "is-preview"
                                            : ""
                                    }`}
                                >
                                    {displayAmount}
                                </span>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}
