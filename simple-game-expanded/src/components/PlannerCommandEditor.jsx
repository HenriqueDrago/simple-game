import "./PlannerCommandEditor.css";
import { useState } from "react";
import {
    CELESTIAL_KEYS,
    coloredStars,
    COMMAND_KIND_LABELS,
} from "../utils/constants";
import { interfaceText } from "../utils/language";
import {
    canUseAction,
    extractEntity,
    getActions,
    isEdictUnlocked,
} from "../utils/entities";
import {
    actionKeys,
    blasphemyKeys,
    commandKeys,
    edictKeys,
    effectKeys,
    elementalKeys,
} from "../utils/enums";
import { canApplyCommand } from "../utils/planner";
import { getKeyName } from "../utils/dictionary";
import { formatText } from "../utils/general";

const ELEMENTS = Object.values(elementalKeys).filter(
    (key) => key !== elementalKeys.SHATTERED,
);
const CONSTELLATIONS = [
    effectKeys.CONSTELLATION,
    effectKeys.AZURE_CONSTELLATION,
    effectKeys.CRIMSON_CONSTELLATION,
];
const STAR_COLORS = Object.values(coloredStars);

function getOptions(state, player) {
    const entity = extractEntity(state, player);
    const can = (type, field) =>
        canApplyCommand(state, player, { type, field });

    const codex = entity[effectKeys.CODEX_OF_BLASPHEMY] ?? [];
    return {
        [commandKeys.USE_ACTION]: [
            ...new Set([...getActions(state, player), actionKeys.ASCEND]),
        ].filter((key) => canUseAction(state, player, key)),
        [commandKeys.SET_ELEMENT]: can(commandKeys.SET_ELEMENT) ? ELEMENTS : [],
        [commandKeys.ASSIGN_STARS]: can(commandKeys.ASSIGN_STARS) ? [null] : [],
        [commandKeys.SET_CONSTELLATION]: can(commandKeys.SET_CONSTELLATION)
            ? CONSTELLATIONS
            : [],
        [commandKeys.TOGGLE_EDICT]: Object.values(edictKeys).filter(
            (edict) =>
                isEdictUnlocked(entity, edict) &&
                can(commandKeys.TOGGLE_EDICT, edict),
        ),
        [commandKeys.EXPUNGE_BLAS]: codex
            .map((blas, index) => (blas !== blasphemyKeys.NONE ? index : null))
            .filter((index) => index !== null),
        [commandKeys.USE_CELESTIAL_STARS]: CELESTIAL_KEYS.filter((key) =>
            can(commandKeys.USE_CELESTIAL_STARS, key),
        ),
    };
}

function getDefaultField(type, options, entity) {
    if (type === commandKeys.ASSIGN_STARS) {
        return Object.fromEntries(
            STAR_COLORS.map(({ star }) => [star, entity.stars[star] ?? 0]),
        );
    }
    return options[type]?.[0] ?? null;
}

export default function PlannerCommandEditor({
    state,
    player,
    initial,
    submitLabel,
    onSubmit,
    onCancel,
}) {
    const entity = extractEntity(state, player);
    const options = getOptions(state, player);
    const kinds = Object.keys(COMMAND_KIND_LABELS).filter(
        (type) => options[type].length > 0,
    );

    const startType = kinds.includes(initial?.type)
        ? initial.type
        : (kinds[0] ?? null);
    const [type, setType] = useState(startType);
    const [field, setField] = useState(
        initial && initial.type === startType
            ? initial.field
            : getDefaultField(startType, options, entity),
    );
    const [amount, setAmount] = useState(
        initial?.amount && initial.amount !== Infinity ? initial.amount : 0,
    );

    if (!type) {
        return null;
    }

    const starPool =
        entity.stars[effectKeys.WHITE_STAR] +
        STAR_COLORS.reduce((sum, { star }) => sum + entity.stars[star], 0);
    const starsUsed =
        type === commandKeys.ASSIGN_STARS && field
            ? STAR_COLORS.reduce((sum, { star }) => sum + (field[star] ?? 0), 0)
            : 0;

    const isValid =
        type === commandKeys.ASSIGN_STARS
            ? starsUsed <= starPool
            : options[type].includes(field);

    function changeType(newType) {
        setType(newType);
        setField(getDefaultField(newType, options, entity));
        setAmount(0);
    }

    function submit() {
        const command = { type, field };
        if (type === commandKeys.USE_CELESTIAL_STARS && amount > 0) {
            command.amount = amount;
        }
        onSubmit(command);
    }

    function renderField() {
        switch (type) {
            case commandKeys.ASSIGN_STARS:
                return (
                    <div className="planner-editor-stars">
                        {STAR_COLORS.map(({ star, color }) => (
                            <label key={star} style={{ color }}>
                                <input
                                    type="number"
                                    min={0}
                                    max={starPool}
                                    value={field?.[star] ?? 0}
                                    onChange={(e) =>
                                        setField((prev) => ({
                                            ...prev,
                                            [star]: Math.max(
                                                0,
                                                Number(e.target.value) || 0,
                                            ),
                                        }))
                                    }
                                />
                            </label>
                        ))}
                        <span
                            className={
                                starsUsed > starPool
                                    ? "planner-editor-over"
                                    : ""
                            }
                        >
                            {starsUsed}/{starPool}
                        </span>
                    </div>
                );
            case commandKeys.USE_CELESTIAL_STARS:
                return (
                    <>
                        <select
                            value={field ?? ""}
                            onChange={(e) => setField(e.target.value)}
                        >
                            {options[type].map((key) => (
                                <option key={key} value={key}>
                                    {getKeyName(key)} ({entity[key]})
                                </option>
                            ))}
                        </select>
                        <input
                            type="number"
                            min={0}
                            value={amount}
                            onChange={(e) =>
                                setAmount(
                                    Math.max(0, Number(e.target.value) || 0),
                                )
                            }
                        />
                        <span className="planner-editor-hint">
                            {interfaceText.planner.zeroIsAll}
                        </span>
                    </>
                );
            case commandKeys.EXPUNGE_BLAS: {
                const codex = entity[effectKeys.CODEX_OF_BLASPHEMY] ?? [];
                return (
                    <select
                        value={field ?? ""}
                        onChange={(e) => setField(Number(e.target.value))}
                    >
                        {options[type].map((index) => (
                            <option key={index} value={index}>
                                {index + 1}. {getKeyName(codex[index])}
                            </option>
                        ))}
                    </select>
                );
            }
            case commandKeys.TOGGLE_EDICT:
                return (
                    <select
                        value={field ?? ""}
                        onChange={(e) => setField(e.target.value)}
                    >
                        {options[type].map((edict) => (
                            <option key={edict} value={edict}>
                                {formatText(
                                    entity.edicts[edict]
                                        ? interfaceText.planner.edictOn
                                        : interfaceText.planner.edictOff,
                                    { edict: getKeyName(edict) },
                                )}
                            </option>
                        ))}
                    </select>
                );
            default:
                return (
                    <select
                        value={field ?? ""}
                        onChange={(e) => setField(e.target.value)}
                    >
                        {options[type].map((key) => (
                            <option key={key} value={key}>
                                {getKeyName(key)}
                            </option>
                        ))}
                    </select>
                );
        }
    }

    return (
        <div className="planner-editor">
            <div className="planner-editor-row">
                <select
                    value={type}
                    onChange={(e) => changeType(e.target.value)}
                >
                    {kinds.map((kind) => (
                        <option key={kind} value={kind}>
                            {COMMAND_KIND_LABELS[kind]}
                        </option>
                    ))}
                </select>
                {renderField()}
            </div>
            <div className="planner-editor-row">
                <button
                    className="btn-main"
                    disabled={!isValid}
                    onClick={submit}
                >
                    {submitLabel}
                </button>
                {onCancel && (
                    <button className="btn-main" onClick={onCancel}>
                        {interfaceText.common.cancel}
                    </button>
                )}
            </div>
        </div>
    );
}
