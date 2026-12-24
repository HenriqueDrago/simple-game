/*
 * DESCRIPTION WRITING GUIDELINES
 *
 * 1. Never address the reader directly. Describe what happens to "self", "the user",
 *    "the opponent", "the target", or "all entities" instead of "you"/"your".
 *      Bad:  "You gain 1 MANA."
 *      Good: "Gains 1 MANA."
 *
 * 2. Write effects as verbs in the third-person singular present tense (the "-s" form),
 *    with the subject implied.
 *      Bad:  "Gain HARMONY.", "Lose all HALO."
 *      Good: "Gains HARMONY.", "Loses all HALO.", "Restores RESOURCES.", "Deals PIERCING DAMAGE."
 *
 * 3. Omit the conversion rate when it is 1:1 between integers.
 *      Bad:  "Gains 1 MOONSHINE for every 1 HEALTH lost."
 *      Good: "Gains MOONSHINE equal to the HEALTH lost."
 *
 * 4. Always specify the conversion rate when converting between floats and integers.
 *      Floats:   percentages (DAMAGE MODIFIERS, SPIRITUAL ORDINANCES, JOINT RESOURCES, FIXED RESOURCES).
 *      Integers: all other RESOURCES, and ATTRIBUTES.
 *      Bad:  "Raises DYNAMO for every CHARGE BARRIER lost."
 *      Good: "Raises DYNAMO by 5% for every CHARGE BARRIER lost.", "Gains PRECOGNITION for every 10% excess."
 *    Always write rates with "for every", never "per".
 *      Bad:  "Raises LUNACY by 2.5% per MOONSHINE spent."
 *      Good: "Raises LUNACY by 2.5% for every MOONSHINE spent."
 *    Omit the integer side of the rate when it is 1.
 *      Bad:  "Gains 1 PRECOGNITION for every 10% excess."
 *      Good: "Gains PRECOGNITION for every 10% excess.", "Gains 2 PRECOGNITION for every 10% excess."
 *
 * 5. When referencing another entry, write its name exactly as defined in that entry's
 *    `name` field, including case. The keyword dictionary matches names verbatim to
 *    highlight terms and link tooltips, so any variation breaks the integration.
 *      Bad:  "Gains Radiance.", "Enters weapons deployed.", "Raises the DIVINE SPARKS."
 *      Good: "Gains RADIANCE.", "Enters WEAPONS DEPLOYED.", "Raises DIVINE SPARK."
 *
 * 6. Use the verb pair that matches the kind of value being changed (increase / decrease):
 *      Resource categories (RESOURCES, LIMITED RESOURCES, etc.)   restores / consumes
 *      LIMITED RESOURCES                                          replenishes / loses
 *      LIMITED RESOURCES caps (MAX HEALTH, MAX MANA, etc.)        raises / lowers
 *      OVERFLOWN RESOURCES, FREE RESOURCES, MITIGATION RESOURCES  gains / loses
 *      STARS                                                      gains / loses
 *      Fixed resources                                            raises / lowers
 *      Ranked resources                                           raises / lowers, followed by "rank"
 *      Dual resources                                             see rule 16
 *      DAMAGE MODIFIERS, SPIRITUAL ORDINANCES                     raises / lowers
 *      ATTRIBUTES                                                 raises / lowers
 *      Good: "Restores RESOURCES.", "Replenishes ENLIGHTENMENT.", "Gains MOONSHINE.",
 *            "Raises DYNAMO by 10%.", "Raises STARGATE rank by I.", "Lowers WEAKNESS by 10%.",
 *            "Raises STRENGTH by 1."
 *    Exceptions:
 *      - Use "sets" when a value becomes another regardless of its current value.
 *          "Sets MAX HEALTH to 0."
 *      - Use "converts" when a resource is turned into another resource within the same sentence.
 *          "Converts all RED STARS into WHITE STARS."
 *      - Use "spends" when a value is used up to trigger an effect and "converts" does not apply.
 *          "Spends MOONSHINE to increase the base damage dealt."
 *      - Use "halves" when a value is reduced to half of its current amount.
 *          "Halves total HEALTH."
 *      - In SHADOW SORCERER entries, use "burns" for removing resources, unless the resource cannot
 *        be burned, or it is part of a list that includes a resource that cannot be burned; in
 *        those cases, use "extinguishes".
 *          "Burns RESOURCES on all entities.", "Extinguishes all SHADOWFLAME on self."
 *      - When several ranked resources share one operation, list them and write "ranks" once
 *        at the end instead of repeating "rank" after each.
 *          "Sets STARGATE, CONSTELLATION, AZURE CONSTELLATION, and CRIMSON CONSTELLATION ranks to 0."
 *      - Use "grants" where "gains" would apply, but the receiver is an entity other than self.
 *          "Grants DISSONANCE to the opponent."
 *      - Likewise, use "depletes" where "loses" would apply, but the loss is inflicted by an
 *        effect on a named entity rather than simply happening to self.
 *          "Spends PROPHECY OF DOOM to deplete the entity's PRECOGNITION, then MANA."
 *      - Use "reduces" / "increases" when the verbs above do not fit grammatically, such as in
 *        DAMAGE TYPES and TRIBULATION TYPES entries, where the damage itself is the subject.
 *          "Reduces the target's HEALTH.", "Reduces the target's MAX ENLIGHTENMENT."
 *
 * 7. When an effect replenishes a LIMITED RESOURCE but cannot make it overflow, write
 *    "missing" before the resource name.
 *      Bad:  "Replenishes ENLIGHTENMENT." (when capped at MAX ENLIGHTENMENT)
 *      Good: "Replenishes missing ENLIGHTENMENT."
 *
 * 8. When damage or tribulation is mentioned explicitly, use "deals" / "takes" for damage and
 *    "inflicts" / "receives" for tribulation.
 *      Bad:  "Inflicts PHYSICAL DAMAGE.", "Takes SPIRITUAL TRIBULATION."
 *      Good: "Deals PHYSICAL DAMAGE.", "Takes TRUE DAMAGE.", "Inflicts PHYSICAL TRIBULATION.",
 *            "Receives SPIRITUAL TRIBULATION."
 *
 * 9. Use "enters" / "exits" for STATES. Use "grants" when an entity other than self enters a state.
 *      Bad:  "Removes this state.", "Gains GUARDING.", "The opponent enters ANOINTED PROXY."
 *      Good: "Enters GUARDING.", "At TURN START, exits this state.",
 *            "Grants ANOINTED PROXY to the opponent."
 *
 * 10. Refer to entities as follows:
 *      - Always specify which entity is affected, unless the verb already makes it explicit
 *        ("gains", "spends", "sets", "enters", "exits", "deals", "takes", "inflicts", "receives").
 *        "Sets" only names the entity when it is someone other than self. In ACTIONS, "replenishes"
 *        also counts as explicit.
 *      - In STATES, ELEMENTAL CRYSTALS elements, EDICTS, RUNES, and BLASPHEMIES entries, assume
 *        self; only specify the entity when it is someone else.
 *          "Raises DAMAGE REDUCTION by 50%." (GUARDING), "Raises DEFENSE by MOONLIGHT." (FROST)
 *      - For DAMAGE MODIFIERS, SPIRITUAL ORDINANCES, and ATTRIBUTES being changed, assume self
 *        unless stated otherwise. ATTRIBUTES used as a scaling source still name their owner.
 *          "Raises WEAKNESS and FRAGILITY equal to the entity's BAD OMEN."
 *          "Raises DEFENSE by the user's STRENGTH."
 *      - When a rate counts an amount the entity holds ("for every"), write "X on self" (or
 *        "X on the battlefield" for JOINT RESOURCES that belong to the battlefield) instead of the possessive form.
 *          Bad:  "Raises STRENGTH for every 5% of the entity's DIVINE SPARK."
 *          Good: "Raises STRENGTH for every 5% DIVINE SPARK on self."
 *                "Gains INSPIRATION for every 10% PROVIDENCE on the battlefield."
 *      - FIXED RESOURCES, JOINT RESOURCES, LIMITED RESOURCES, and CONDITION avoid "on self"; name their owner
 *        with the possessive form instead ("the user's", "the entity's", "the target's", etc.),
 *        unless the entry already assumes self. The exception is an amount counted by a rate ("for every").
 *          "Raises the user's DYNAMO and OVERHEAT by 10%." (LASER)
 *          "Raises STRENGTH for every 5% DIVINE SPARK on self."
 *        LIMITED RESOURCES also use "on self" when an entry says "loses all".
 *          "Loses all PERMAFROST on self."
 *      - With "converts" (X into Y), specify X's entity when the other rules require it, but only
 *        specify Y's entity when it ends up with a different entity than X.
 *          "At TURN START, converts all CONJECTURE on self into PRECOGNITION."
 *        STARS converted into other STARS always stay with the same entity, so neither side is
 *        specified, unless it is an ACTION.
 *          "At RED STARFALL, converts all RED STARS into WHITE STARS."
 *          "Converts all GRAY STARS on self into WHITE STARS." (CHART)
 *      - With "halves", use "the user's" (in ACTIONS) or "the entity's" (elsewhere) instead of
 *        "on self".
 *          "Halves the user's total HEALTH."
 *      - Self: use "self" for values that are changed by the effect, such as resources being
 *        restored, consumed, or transformed.
 *          "Consumes all RESOURCES on self.", "Loses all HALO on self.", "Restores RESOURCES on self."
 *      - User / entity: use "the user's" (in ACTIONS) or "the entity's" (elsewhere) for values
 *        that an effect scales on or converts from, but that are not changed by it.
 *          "Deals PHYSICAL DAMAGE equal to the user's STRENGTH."
 *          "Raises REVELATION by the entity's INSPIRATION."
 *      - Opponent: in OFFENSIVE ACTIONS and in DAMAGE TYPES / TRIBULATION TYPES entries, use
 *        "target", since they carry offensive intent (even when they can affect self).
 *        Everywhere else, including class AI entries, use "opponent".
 *          "Reduces the target's HEALTH." (DAMAGE TYPES)
 *          "Raises the opponent's BAD OMEN by 30%." (elsewhere)
 *      - Multiple entities: use "all entities", with "to" after "restores" and "on" otherwise.
 *          "Restores RESOURCES to all entities.", "Burns RESOURCES on all entities."
 *      - Battlefield: use "the battlefield" for JOINT RESOURCES that belong to the battlefield
 *        (PROVIDENCE and DEFILEMENT) rather than to any entity.
 *          "Consecrates 2.5% of the battlefield's DEFILEMENT."
 *      - Master: use "the master" for the owner of STARS.
 *          "Consumes the master's RESOURCES equal to normal ORANGE STARS converted."
 *      - Player: use "player" for general definitions outside of a MATCH or of any specific class.
 *          "During SETUP, players have 10 points to distribute freely."
 *      - Player One / Player Two: use only when referring to that specific player.
 *      - Prefer the possessive form ("the opponent's X") over a prepositional one ("X on the
 *        opponent"), except with "self", which always uses "on self", even after "restores".
 *          Bad:  "PROVIDENCE on the battlefield", "BAD OMEN on the opponent", "RESOURCES to self"
 *          Good: "the battlefield's PROVIDENCE", "the opponent's BAD OMEN", "HALO on self",
 *                "Restores RESOURCES on self."
 *      - "their" / "its" may replace a repeated entity term, as long as the meaning stays clear.
 *          "When reducing the target's ENLIGHTENMENT below 0, tarnishes their EMPYREAN VIRTUE instead."
 *      - When one effect changes values on both self and another entity, also name self with
 *        "on self", even in entries that assume self, and even for FIXED RESOURCES and JOINT RESOURCES.
 *          Bad:  "Absolves a tenth of TARNISHED SIN, then tarnishes the opponent's EMPYREAN VIRTUE …"
 *          Good: "Absolves a tenth of TARNISHED SIN on self, then tarnishes the opponent's EMPYREAN VIRTUE …"
 *
 * 11. When referring to amounts of a LIMITED RESOURCE:
 *      - Use "missing" for the gap between its max and its current amount.
 *          "Replenishes missing MANA by 30% of the user's MAX MANA."
 *      - Use "current" for the filled amount, explicitly excluding its OVERFLOWN RESOURCES.
 *          "Converts current MANA equal to 30% of the user's MAX MANA into PAST MEMORIES." (RUNE OF URD)
 *      - Use "total" to include its OVERFLOWN RESOURCES, only where leaving it out would be
 *        ambiguous, such as effects that halve or compare it.
 *          "Halves the user's total HEALTH." (SACRIFICE, LUNAR SHED)
 *          "Halves the entity's total ENLIGHTENMENT." (EDICT OF ANGELS)
 *
 * 12. Use these verbs when something becomes available:
 *      - "enables" when an entry passively causes a unique UI segment to be displayed.
 *          "Enables RUNIC ARRAY." (VISIONARY), "Enables the CODEX OF BLASPHEMY."
 *      - "enables" / "disables" when effects are turned on or off.
 *          "Enables the effects of FROST, NATURE, …" (SHATTERED), "Disables LUNACY's FRAGILITY."
 *      - "unlocks" when an option becomes selectable.
 *          "Unlocks EDICT OF ANGELS."
 *      - "adds" for BATTLE PHASES, stating where in the current ROUND cycle they are added. Name
 *        the entity whose phase is referenced, even in entries that otherwise assume self.
 *          "Adds MOON PHASE to the current ROUND cycle before ROUND END."
 *          "Adds SINGULARITY to the current ROUND cycle after the entity's STARFALL."
 *
 * 13. When mixing percentages and integers:
 *      - When changing an integer by a percentage, state what the percentage is taken from, since
 *        an integer can only change by an integer amount. It can be the value itself.
 *          Bad:  "Lowers STRENGTH by 30%."
 *          Good: "Lowers STRENGTH by 30% of itself.", "Replenishes HEALTH by 15% of MAX HEALTH."
 *      - When turning an integer into a percentage, state what it is compared against, unless it
 *        is the missing amount of a LIMITED RESOURCE (compared against its max implicitly).
 *          "Raises DAMAGE REDUCTION by the percentage of MAX HEALTH filled by BLOOD SACRIFICE."
 *          "Raises DAMAGE REDUCTION by the missing HEALTH percentage."
 *      - For values displayed as percentages (FIXED RESOURCES, JOINT RESOURCES, DAMAGE MODIFIERS,
 *        SPIRITUAL ORDINANCES), use percentages for direct additions and subtractions, and
 *        fractions for scaling.
 *          "Raises DYNAMO by 10%." (10% + 10% = 20%)
 *          "Raises MALEDICTION by half the missing ENLIGHTENMENT percentage." (66% / 2 = 33%)
 *
 * 14. Only write a word in full caps when it is the name of an entry. Other important
 *     words (UI elements, buttons, keys, modes, outcomes, etc.) only capitalize their first letter.
 *     Acronyms (AI, UI) and single-letter keys (P, F, Z) keep their usual form.
 *      Bad:  "Pressing SPACE starts a MATCH.", "Opens the GLOSSARY.", "Ends in VICTORY."
 *      Good: "Pressing Space starts a MATCH.", "Opens the Glossary.", "Ends in Victory."
 *
 * 15. Never describe rounding in words. Wrap the rounded words in a marker instead: ⌊floor⌋ or
 *     ⌈ceil⌉. The only exceptions are the ROUNDED DOWN and ROUNDED UP entries.
 *      Bad:  "Gains PENITENCE equal to half the user's REVELATION, rounded down."
 *      Good: "Gains PENITENCE equal to ⌊half⌋ the user's REVELATION."
 *      - Only mark rounding that can change a result. Values that always come out whole and
 *        splits covered by "alternating" get no marker.
 *          "Gains HALO equal to twice the user's DEFENSE."
 *      - Never mark "for every", since it always counts full steps. The rest of the entry says
 *        what happens to the leftover.
 *          "Spends all LUNACY. Deals LUNIC DAMAGE for every 5% LUNACY spent." (leftover lost)
 *          "Converts STARDUST into WHITE STARS for every 3 STARDUST on self." (leftover kept)
 *      - The marker follows the result the player sees, not the function used in the code.
 *          "⌊Halves⌋ the user's total HEALTH." (19 becomes 9, even if the loss is a ceil)
 *      - The wording decides which words are marked:
 *          1. "halves", "lowers", "increases", "decreases": mark the verb.
 *               "⌊Lowers⌋ STRENGTH by 30% of itself."
 *          2. Any other verb ("gains", "deals", "extinguishes"): mark the amount.
 *               "Gains LINGERING EMBER equal to ⌈half⌉ the amount extinguished."
 *        When the rounded part is a total split between values, mark the amount (ATTAIN).
 *      - Mark as few words as possible, and leave entry names outside.
 *          Bad:  "⌊Halves the user's total HEALTH⌋."
 *      - Use one marker for each rounding, and never nest them.
 *     Examples in the other rules leave the markers out.
 *
 * 16. JOINT RESOURCES come in groups that share one fixed range, so raising one lowers the others by
 *     the same amount. Instead of "raises" / "lowers", each group uses its own verbs, whose object is
 *     the side being lost:
 *      - "consecrates" converts DEFILEMENT into PROVIDENCE, "defiles" converts PROVIDENCE into DEFILEMENT.
 *      - "tarnishes" converts EMPYREAN VIRTUE into TARNISHED SIN, "absolves" converts TARNISHED SIN
 *        into EMPYREAN VIRTUE.
 *      - "taints" converts TARNISHED SIN and EMPYREAN VIRTUE into TAINTED SOUL.
 *     Unlike the standard sentence order ("Raises X by Y%"), the amount comes first ("Consecrates Y%
 *     of X"). When the amount is not a direct percentage, write it after the resource with "equal to".
 *      Bad:  "Raises the battlefield's PROVIDENCE by 2.5%.", "Consecrates the battlefield's DEFILEMENT by 2.5%.",
 *            "Raises the entity's TARNISHED SIN by 0.25%."
 *      Good: "Consecrates 2.5% of the battlefield's DEFILEMENT.", "Defiles 10% of the battlefield's PROVIDENCE.",
 *            "Tarnishes 0.25% of the entity's EMPYREAN VIRTUE.",
 *            "Absolves TARNISHED SIN equal to a tenth of the battlefield's PROVIDENCE."
 *
 * 17. When one effect converts several resources at once, split in proportion to their current
 *     values, name the resources and the split first, then the total amount and what it becomes,
 *     so the amount does not read as applying to each resource.
 *      Bad:  "Taints 2.5% of TARNISHED SIN and EMPYREAN VIRTUE.",
 *            "Taints 2.5% of TARNISHED SIN and EMPYREAN VIRTUE into TAINTED SOUL for every ENLIGHTENMENT lost, in proportion to their current values.",
 *            "Taints 1.25% of TARNISHED SIN and 1.25% of EMPYREAN VIRTUE."
 *      Good: "Taints TARNISHED SIN and EMPYREAN VIRTUE in proportion to their current values, converting a total of 2.5% into TAINTED SOUL."
 *
 * 18. RANKED RESOURCES use Roman numerals wherever an integer would be written for their rank.
 *     A rank of 0 stays "0", since Roman numerals have no zero. For every other rule, ranks are
 *     treated as integers.
 *      Bad:  "Raises STARGATE rank by 1.", "Raises BURDEN OF STIGMA rank by 3."
 *      Good: "Raises STARGATE rank by I.", "Raises BURDEN OF STIGMA rank by III.",
 *            "Sets STARGATE rank to 0."
 *
 * 19. Never put a clause or condition in parentheses; fold it into the sentence instead.
 *     Parentheses only hold a short gloss of a single term or a list of values.
 *      Bad:  "With a minimum of 10 seconds (or the time per TURN, if lower)."
 *      Good: "With a minimum of 10 seconds or the time per TURN, whichever is lower.",
 *            "HUMAN (manual) control", "game speed settings (1x/1.5x/2x/4x)"
 *
 * 20. Wrap "missing", "current", "total", "base", and "final" in braces when they have the meaning
 *     of their entries. The word inside must be the name of an entry. Leave their ordinary uses plain.
 *      Good: "Replenishes {missing} MANA.", "⌊Halves⌋ the user's {total} HEALTH.",
 *            "Increases {base} damage dealt."
 *      Good: "Gains CINDERS equal to the total amount burned.", "Added to the current ROUND cycle."
 *     Examples in the other rules leave the braces out.
 *
 * 21. When the order of the effects changes the outcome, write them in the order they happen.
 *      Bad:  "Halves the user's total HEALTH. Enters CEREMONIAL." (the HEALTH lost would not
 *            become BLOOD SACRIFICE)
 *      Good: "Enters CEREMONIAL. Then, halves the user's total HEALTH."
 *      - This includes when a value is measured: a value changed by an earlier effect is read as
 *        already changed.
 *      - Use "then" or "before" when the order could be missed.
 *      - Effects whose order does not change the outcome may go in any order.
 *
 * 22. Write "Capped at" before a value and "Capped by" before another entry.
 *      Good: "Capped at 100%.", "Capped by MAX HEALTH."
 *
 * 23. With phases, use "at" when an effect triggers, and "during" for what a player can or cannot do.
 *      Good: "At MOON PHASE, raises MOONLIGHT by 1.", "Cannot assign STARS during this phase."
 */

import {
    actionKeys,
    aiKeys,
    dmgTypes,
    edictKeys,
    effectKeys,
    elementalKeys,
    entryTypes,
    eyeKeys,
    choirKeys,
    moonKeys,
    roundPhases,
    runeKeys,
    tribulationTypes,
    turnStatus,
    blasphemyKeys,
} from "./enums";

export const GENERAL_DESCRIPTIONS = {
    [effectKeys.SIMPLE_GAME]: {
        name: "SIMPLE GAME",
        title: "Simple Game",
        type: entryTypes.MECHANIC,
        description:
            "A highly complex turn-based combat game. In every ROUND of a MATCH, both players are granted a TURN on which they may choose at least one of a series of ACTIONS to execute. A MATCH ends when either player's HEALTH or MAX HEALTH reaches 0, granting victory to the surviving player, or ending in a draw. During SETUP, players may select whose TURN comes first on every ROUND, distribute BASE ATTRIBUTES points, and select each player's CONTROLLER. Pressing Start ends SETUP and begins a MATCH.",
    },

    [effectKeys.PROGRESSION_MODE]: {
        name: "PROGRESSION MODE",
        title: "Progression Mode",
        type: entryTypes.MECHANIC,
        description:
            "In this mode, the player faces a series of battles against SIMPLE GAME's autonomous AIs. While enabled, Player One is forced into HUMAN (manual) control, while Player Two is blocked from utilizing a non-AI CONTROLLER. Furthermore, Player Two always starts and always has its ATTRIBUTES distribution mode set to Challenge. Additionally, most base ACTIONS are locked until defeating the corresponding enemy, save for ATTACK, GUARD, HEAL, and SPECIAL ATTACK. Lastly, a new enemy AI, its Glossary entry, and related tooltips can only be unlocked upon defeating the preceding enemy.",
    },

    [effectKeys.TURN_TIMER]: {
        name: "TURN TIMER",
        title: "Turn Timer",
        type: entryTypes.MECHANIC,
        description:
            "An optional MATCH setting, chosen during SETUP and unavailable in PROGRESSION MODE, that times HUMAN players. Each TURN lasts up to the time per TURN, and every second spent is also taken from the player's time bank, which gains the bank increment at TURN START. Running out of time per TURN causes a TIMEOUT, while running out of time bank causes a FULL TIMEOUT. EXTRA TURNS share the time left from the TURN they follow and grant no bank increment, but always have at least the minimum time per EXTRA TURN or the time per TURN, whichever is lower. The time per TURN is never lowered below its own minimum.",
    },

    [effectKeys.TIMEOUT]: {
        name: "TIMEOUT",
        title: "Timeout",
        type: entryTypes.MECHANIC,
        description:
            "Happens when a player under the TURN TIMER spends all their time per TURN. Their ACTION PHASE, or EXTRA TURN, ends with no ACTION.",
    },

    [effectKeys.FULL_TIMEOUT]: {
        name: "FULL TIMEOUT",
        title: "Full Timeout",
        type: entryTypes.MECHANIC,
        description:
            "Happens as soon as a player under the TURN TIMER has no time bank left. That player loses the MATCH. If it happens to both players at once, ends in a draw.",
    },

    [effectKeys.CHRONOMANCER]: {
        name: "CHRONOMANCER",
        title: "Chronomancer",
        type: entryTypes.MECHANIC,
        description:
            "An optional setting of the TURN TIMER. When a player takes damage or tribulation, also loses time equal to the amount taken, before MITIGATION RESOURCES, times the multiplier of its type in DAMAGE TYPES or TRIBULATION TYPES. The time is lost from the time bank, from the time per TURN, or from both. Changes to the time per TURN only apply to the player's current TURN or, outside of it, to their next one, which keeps at least the minimum time per TURN. With time steal, the player who dealt the damage or tribulation gains the time lost. Effects with no dealer never give time. AIs also have a time bank and time per TURN, but do not spend them during their TURNS. An AI with no time left in its TURN cannot act.",
    },

    [effectKeys.TIME_IMMEMORIAL]: {
        name: "TIME IMMEMORIAL",
        title: "Time Immemorial",
        type: entryTypes.STATE,
        description:
            "Entered at the beginning of the MATCH by both players when enabled in CHRONOMANCER, which requires the time to be lost from the time bank. The user cannot die, and only loses the MATCH through a FULL TIMEOUT. Cannot be exited. When the user's CONDITION is reset or deleted, re-enter TIME IMMEMORIAL.",
    },

    [effectKeys.DEATHMATCH]: {
        name: "DEATHMATCH",
        title: "Deathmatch",
        type: entryTypes.MECHANIC,
        description:
            "An optional MATCH setting, chosen during SETUP and unavailable in PROGRESSION MODE, that applies penalties to all players. Each enabled penalty applies at every ROUND START from its starting ROUND, and its value begins at its starting amount and increases by its step every time its gap in ROUNDS passes, up to its maximum. The penalties deal LUNIC DAMAGE equal to a ⌊percentage⌋ of MAX HEALTH, then deal TRUE DAMAGE, raise FRAGILITY, and lower DAMAGE REDUCTION. While on ASCENDANCE OF SPIRIT, the LUNIC DAMAGE is based on MAX ENLIGHTENMENT, DISGRACE is raised instead of FRAGILITY, and GRACE is lowered instead of DAMAGE REDUCTION. While the TURN TIMER is enabled, penalties also lower the time per TURN, take time from the time bank, and disable the bank increment.",
    },

    [effectKeys.SHORTCUTS]: {
        name: "SHORTCUTS",
        title: "Shortcuts",
        type: entryTypes.MECHANIC,
        description:
            "SIMPLE GAME comes equipped with a few shortcuts for an improved game experience. The full list is found in the Shortcuts panel, opened by the keyboard button at the top right of the screen or by pressing K.",
    },

    [turnStatus.SETUP]: {
        name: "SETUP",
        title: "Setup",
        type: entryTypes.BATTLE_PHASE,
        description:
            "A pre-MATCH phase where players can distribute their BASE ATTRIBUTES and adjust settings.",
    },

    [effectKeys.CONTROLLER]: {
        name: "CONTROLLER",
        title: "Controller",
        type: entryTypes.MECHANIC,
        description:
            "Determines how each player's ACTIONS and other combat interactions are decided. Includes HUMAN, WARLOCK, BLOODKNIGHT, PALADIN, SHADOW SORCERER, CYBORG, MAESTRO, AUGUR, VOYAGER, LUNATIC, and SERAPH. Selecting HUMAN allows a player to be manually controlled. Selecting any other option leaves control in the hands of an AI. During a MATCH, it can be changed while paused, except in PROGRESSION MODE. Settings can prevent changing it during a MATCH, or allow changing it without pausing while the player is controlled by HUMAN.",
    },

    [aiKeys.HUMAN]: {
        name: "HUMAN",
        title: "Human",
        type: entryTypes.CONTROLLER,
        description:
            "Allows a player to manually control their ACTIONS and other combat interactions.",
    },

    [effectKeys.MATCH]: {
        name: "MATCH",
        title: "Match",
        type: entryTypes.MECHANIC,
        description:
            "A complete SIMPLE GAME battle. A MATCH can end in Victory, Draw, or Defeat for any player.",
    },

    [effectKeys.ROUND]: {
        name: "ROUND",
        title: "Round",
        type: entryTypes.BATTLE_PHASE,
        description:
            "A full MATCH cycle. A basic ROUND consists of: ROUND START, Player One TURN, Player Two TURN, and ROUND END when Player One starts, or ROUND START, Player Two TURN, Player One TURN, and ROUND END when Player Two starts, but can be extended via additional BATTLE PHASES.",
    },

    [roundPhases.ROUND_START]: {
        name: "ROUND START",
        title: "Round Start",
        type: entryTypes.BATTLE_PHASE,
        description: "A transitional phase at the start of a ROUND.",
    },

    [roundPhases.ROUND_END]: {
        name: "ROUND END",
        title: "Round End",
        type: entryTypes.BATTLE_PHASE,
        description: "A transitional phase at the end of a ROUND.",
    },

    [effectKeys.TURN]: {
        name: "TURN",
        title: "Turn",
        type: entryTypes.BATTLE_PHASE,
        description:
            "A player's active cycle. It can be subdivided into three phases: TURN START, ACTION PHASE, and TURN END. Every player has a single TURN per ROUND.",
    },

    [effectKeys.TURN_START]: {
        name: "TURN START",
        title: "Turn Start",
        type: entryTypes.BATTLE_PHASE,
        description:
            "A TURN subphase where certain effects are applied. In this subphase, combat effects are applied in the following order: HALLOWED ECHOES, IRRADIATION, FUNERARY URN, HARMONY, CHARGE BARRIER, STARDUST, MYCELIUM, FAULTY FIRMAMENT, FRACTURED DOME, THIN ICE, CONJECTURE, SHADOWFLAME, LINGERING EMBER, ARMORED DEPLOYMENT, REFRACTED DIVINITY, SELENIAN, HALO, SANCTUARY, INSIGHT, MOTES OF CREATION, HEAVENLY CHOIRS, BURDEN OF STIGMA, and finally, GUARDING, RADIANT, DARK EMBRACE, DIMMING DARKNESS, PRISMATIC, EVENT HORIZON, IMMACULATE, CEREMONIAL, MOON DEW, and GIBBOUS clearance.",
    },

    [effectKeys.ACTIVE_PHASE]: {
        name: "ACTION PHASE",
        title: "Action Phase",
        type: entryTypes.BATTLE_PHASE,
        description:
            "A TURN subphase where a player may use combat interactions. This subphase ends upon utilizing any of the available ACTIONS, unless it is a FREE ACTION.",
    },

    [effectKeys.TURN_END]: {
        name: "TURN END",
        title: "Turn End",
        type: entryTypes.BATTLE_PHASE,
        description:
            "A TURN subphase where certain effects are applied. In this subphase, combat effects are applied in the following order: SACRED FLAMES, INSPIRATION, MARTYR, SACRILEGE, PENITENCE, MOTES OF RUIN, BAD OMEN, PERMAFROST, FRIGID BLOOD, SHATTERED, MANA OVERFLOW, DISSONANCE, RADIANCE, MOONSHINE, GRAVITATION, ACCRETION, STARGATE, CONSTELLATION, AZURE CONSTELLATION, and CRIMSON CONSTELLATION.",
    },

    [entryTypes.ACTION]: {
        name: "ACTIONS",
        title: "Actions",
        type: entryTypes.CATEGORY,
        description:
            "Abilities a player may choose to use during the ACTION PHASE of their TURN. Can be subdivided into OFFENSIVE ACTIONS, DEFENSIVE ACTIONS, and TRANSFORMATIVE ACTIONS. Most ACTIONS automatically advance the TURN phase to TURN END, unless it is a FREE ACTION. A player's base ACTIONS include: ATTACK, GUARD, HEAL, SPECIAL ATTACK, SACRIFICE, AEGIS, SHADOW PACT, DEPLOY, ATTUNE, CARVE, CHART, and REFRACT.",
    },

    [entryTypes.OFFENSIVE_ACTION]: {
        name: "OFFENSIVE ACTIONS",
        title: "Offensive Actions",
        type: entryTypes.CATEGORY,
        description:
            "A subset of ACTIONS. Includes ATTACK, SPECIAL ATTACK, SACRIFICE, BLACK MAYHEM, LASER, MELTDOWN, LUNAR STRIKE, LUNAR SMITE, LUNAR SHED, CHALK, and CHASTEN.",
    },

    [entryTypes.DEFENSIVE_ACTION]: {
        name: "DEFENSIVE ACTIONS",
        title: "Defensive Actions",
        type: entryTypes.CATEGORY,
        description:
            "A subset of ACTIONS. Includes GUARD, HEAL, AEGIS, SHADOW MANTLE, RITUAL OF ASH, LUNAR GROWTH, LUNAR TIDE, LUNAR SHROUD, and SUPPLICATE.",
    },

    [entryTypes.TRANSFORMATIVE_ACTION]: {
        name: "TRANSFORMATIVE ACTIONS",
        title: "Transformative Actions",
        type: entryTypes.CATEGORY,
        description:
            "A subset of ACTIONS. Includes DEPLOY, ATTUNE, DA CAPO, THE SOUND OF SILENCE, BABEL, SHADOW PACT, DARK PROMISE, CARVE, CURSE, CHART, REFRACT, MIRROR, SHATTER, ASCEND, TRANSCEND, ATTAIN, JUDGEMENT, DISCERN, and ATONE.",
    },

    [effectKeys.HEALTH]: {
        name: "HEALTH",
        title: "Health",
        type: entryTypes.LIMITED_RESOURCE,
        description:
            "Capped by MAX HEALTH. Starts at max capacity. Cannot replenish HEALTH above the limit. When HEALTH reaches 0, loses the MATCH.",
    },

    [effectKeys.MAX_HEALTH]: {
        name: "MAX HEALTH",
        title: "Max Health",
        type: entryTypes.MECHANIC,
        description:
            "Starts at 20. Limits how much HEALTH a player can hold. If MAX HEALTH is 0 or lower, loses the MATCH.",
    },

    [effectKeys.MANA]: {
        name: "MANA",
        title: "Mana",
        type: entryTypes.LIMITED_RESOURCE,
        description:
            "Capped by MAX MANA. Starts at max capacity. When replenishing MANA above the limit, gains MANA OVERFLOW instead.",
    },

    [effectKeys.MAX_MANA]: {
        name: "MAX MANA",
        title: "Max Mana",
        type: entryTypes.MECHANIC,
        description: "Starts at 10. Limits how much MANA a player can hold.",
    },

    [effectKeys.MANA_OVERFLOW]: {
        name: "MANA OVERFLOW",
        title: "Mana Overflow",
        type: entryTypes.OVERFLOWN_RESOURCE,
        description:
            "When losing MANA, loses MANA OVERFLOW on self first. At TURN END, loses all MANA OVERFLOW on self and takes TRUE DAMAGE equal to the amount lost.",
    },

    [entryTypes.ATTRIBUTES]: {
        name: "ATTRIBUTES",
        title: "Attributes",
        type: entryTypes.CATEGORY,
        description:
            "Can be subdivided into BASE ATTRIBUTES and SPECIAL ATTRIBUTES. When raising or lowering ATTRIBUTES via combat effects, raises or lowers only BASE ATTRIBUTES.",
    },

    [entryTypes.BASE_ATTRIBUTES]: {
        name: "BASE ATTRIBUTES",
        title: "Base Attributes",
        type: entryTypes.CATEGORY,
        description:
            "A subset of ATTRIBUTES. Includes STRENGTH and DEFENSE. During SETUP, players have 10 points to distribute freely between their BASE ATTRIBUTES. When raising or lowering BASE ATTRIBUTES via combat effects, alternates between each attribute, starting with STRENGTH.",
    },

    [effectKeys.STR]: {
        name: "STRENGTH",
        title: "Strength",
        type: entryTypes.BASE_ATTRIBUTES,
        description:
            "The main offensive BASE ATTRIBUTES. Increases the damage dealt by certain ACTIONS.",
    },

    [effectKeys.DEF]: {
        name: "DEFENSE",
        title: "Defense",
        type: entryTypes.BASE_ATTRIBUTES,
        description:
            "The main defensive BASE ATTRIBUTES. Decreases the PHYSICAL DAMAGE taken.",
    },

    [entryTypes.SPECIAL_ATTRIBUTES]: {
        name: "SPECIAL ATTRIBUTES",
        title: "Special Attributes",
        type: entryTypes.CATEGORY,
        description:
            "A subset of ATTRIBUTES. Includes ENERGY LEVEL, MOONLIGHT, REVELATION, and FORTITUDE.",
    },

    [entryTypes.DAMAGE_TYPE]: {
        name: "DAMAGE TYPES",
        title: "Damage Types",
        type: entryTypes.CATEGORY,
        description:
            "A property that defines how the resulting damage will be calculated. Includes PHYSICAL DAMAGE, PIERCING DAMAGE, TRUE DAMAGE, and LUNIC DAMAGE. All damage taken has a minimum of 1, regardless of DAMAGE TYPES, DEFENSE, or DAMAGE MODIFIERS.",
    },

    [dmgTypes.PHYSICAL]: {
        name: "PHYSICAL DAMAGE",
        title: "Physical Damage",
        type: entryTypes.DAMAGE_TYPE,
        description:
            "Reduces the target's HEALTH. Can be blocked by DEFENSE, affected by DAMAGE MODIFIERS, or mitigated by MITIGATION RESOURCES.",
    },

    [dmgTypes.PIERCING]: {
        name: "PIERCING DAMAGE",
        title: "Piercing Damage",
        type: entryTypes.DAMAGE_TYPE,
        description:
            "Reduces the target's HEALTH. Ignores DEFENSE, but can be affected by DAMAGE MODIFIERS and mitigated by MITIGATION RESOURCES.",
    },

    [dmgTypes.TRUE]: {
        name: "TRUE DAMAGE",
        title: "True Damage",
        type: entryTypes.DAMAGE_TYPE,
        description:
            "Reduces the target's HEALTH. Cannot be blocked by DEFENSE, affected by DAMAGE MODIFIERS, or mitigated by MITIGATION RESOURCES.",
    },

    [entryTypes.DAMAGE_MODIFIERS]: {
        name: "DAMAGE MODIFIERS",
        title: "Damage Modifiers",
        type: entryTypes.CATEGORY,
        description:
            "A set of special values that affect the PHYSICAL DAMAGE and PIERCING DAMAGE dealt or taken by a player. Includes DAMAGE REDUCTION, DAMAGE BONUS, WEAKNESS, and FRAGILITY. All different source types of DAMAGE MODIFIERS stack multiplicatively.",
    },

    [effectKeys.WEAKNESS]: {
        name: "WEAKNESS",
        title: "Weakness",
        type: entryTypes.DAMAGE_MODIFIERS,
        description:
            "Defaults to 0%. ⌊Decreases⌋ PHYSICAL DAMAGE and PIERCING DAMAGE dealt by the percentage.",
    },

    [effectKeys.DAMAGE_REDUCTION]: {
        name: "DAMAGE REDUCTION",
        title: "Damage Reduction",
        type: entryTypes.DAMAGE_MODIFIERS,
        description:
            "Defaults to 0%. ⌊Decreases⌋ PHYSICAL DAMAGE and PIERCING DAMAGE taken by the percentage.",
    },

    [effectKeys.FRAGILITY]: {
        name: "FRAGILITY",
        title: "Fragility",
        type: entryTypes.DAMAGE_MODIFIERS,
        description:
            "Defaults to 0%. ⌊Increases⌋ PHYSICAL DAMAGE and PIERCING DAMAGE taken by the percentage.",
    },

    [effectKeys.DAMAGE_BONUS]: {
        name: "DAMAGE BONUS",
        title: "Damage Bonus",
        type: entryTypes.DAMAGE_MODIFIERS,
        description:
            "Defaults to 0%. ⌊Increases⌋ PHYSICAL DAMAGE and PIERCING DAMAGE dealt by the percentage.",
    },

    [entryTypes.STATE]: {
        name: "STATES",
        title: "States",
        type: entryTypes.CATEGORY,
        description:
            "A persistent effect that applies only to a singular entity. Includes GUARDING, TUTORIAL, CEREMONIAL, RADIANT, UMBRAL CORE, BLEAK DECEPTION, DARK EMBRACE, DIMMING DARKNESS, ARMORED DEPLOYMENT, WEAPONS DEPLOYED, THERMAL OVERLOAD, RESONANT, VISIONARY, STARGAZER, EVENT HORIZON, SELENIAN, PRISMATIC, MOON DEW, GIBBOUS, ABANDONED BY GRACE, ANOINTED PROXY, ASCENDANCE OF SPIRIT, BOUNDARY OF SELF, CUTOFF WINGS, and IMMACULATE. When exiting all STATES, resolves their exit effects in the following order: VISIONARY, STARGAZER, RESONANT, SELENIAN, UMBRAL CORE, ASCENDANCE OF SPIRIT, and WEAPONS DEPLOYED.",
    },

    [effectKeys.CONDITION]: {
        name: "CONDITION",
        title: "Condition",
        type: entryTypes.MECHANIC,
        description:
            "The set of all ATTRIBUTES, RESOURCES, STATES, and other special mechanics of a player in a MATCH. When a player's CONDITION is reset, returns all of them to their starting values, with BASE ATTRIBUTES returning to the points distributed during SETUP. When a player's CONDITION is deleted, sets their BASE ATTRIBUTES, MAX HEALTH, and MAX MANA to 0 and removes all of their RESOURCES, STATES, and other special mechanics, without triggering any effects. That player can no longer act and loses the MATCH, unless they cannot die. If the CONDITION of both players is deleted, the MATCH ends in a draw.",
    },

    [entryTypes.BATTLE_PHASE]: {
        name: "BATTLE PHASES",
        title: "Battle Phases",
        type: entryTypes.CATEGORY,
        description:
            "A subsection of a MATCH. Includes SETUP, ROUND, ROUND START, ROUND END, TURN, TURN START, ACTION PHASE, TURN END, STARFALL, RED STARFALL, ORANGE STARFALL, YELLOW STARFALL, GREEN STARFALL, BLUE STARFALL, INDIGO STARFALL, VIOLET STARFALL, SINGULARITY, MOON PHASE, ANOINTMENT, PROSECUTION, and RECKONING.",
    },

    [entryTypes.RESOURCE]: {
        name: "RESOURCES",
        title: "Resources",
        type: entryTypes.CATEGORY,
        description:
            "Can be subdivided into FREE RESOURCES, LIMITED RESOURCES, OVERFLOWN RESOURCES, MITIGATION RESOURCES, RANKED RESOURCES, FIXED RESOURCES, and JOINT RESOURCES. Abilities that restore RESOURCES restore LIMITED RESOURCES, FREE RESOURCES, and MITIGATION RESOURCES in this order. Abilities that consume RESOURCES follow the reverse order. Abilities that extinguish or burn RESOURCES follow the same rules as consumption.",
    },

    [entryTypes.FREE_RESOURCE]: {
        name: "FREE RESOURCES",
        title: "Free Resources",
        type: entryTypes.CATEGORY,
        description:
            "A subset of RESOURCES that have no upper cap. Includes SACRED FLAMES, MOTES OF CREATION, MOTES OF RUIN, INSPIRATION, PENITENCE, MARTYR, SACRILEGE, RADIANCE, THIN ICE, MOONSHINE, MOONLIT TEARS, STARDUST, PROPHECY OF DOOM, PRECOGNITION, DISSONANCE, CINDERS, and SHADOWFLAME. When restoring FREE RESOURCES, restores them in this order. When consuming FREE RESOURCES, consumes them in reverse order.",
    },

    [entryTypes.LIMITED_RESOURCE]: {
        name: "LIMITED RESOURCES",
        title: "Limited Resources",
        type: entryTypes.CATEGORY,
        description:
            "A subset of RESOURCES that have a variable upper cap. Includes HEALTH, PERMAFROST, FRIGID BLOOD, BLOOD SACRIFICE, UNRELENTING SHADOWS, PAST MEMORIES, MANA, and ENLIGHTENMENT. When LIMITED RESOURCES are restored, they are restored in this order. When LIMITED RESOURCES are consumed, they are consumed in reverse order. When consuming LIMITED RESOURCES, consumes their corresponding OVERFLOWN RESOURCES first. When restoring LIMITED RESOURCES above the limit, if they have an overflow rule, follows that rule; otherwise, continues to the following RESOURCES on the list. When LIMITED RESOURCES are capped at 0, does not restore them; instead, continues to the following RESOURCES on the list.",
    },

    [entryTypes.OVERFLOWN_RESOURCE]: {
        name: "OVERFLOWN RESOURCES",
        title: "Overflown Resources",
        type: entryTypes.CATEGORY,
        description:
            "A subset of RESOURCES that can be gained when restoring LIMITED RESOURCES above their cap. Includes INSIGHT, SILVER BLOOD, and MANA OVERFLOW. When consuming LIMITED RESOURCES, consumes the corresponding OVERFLOWN RESOURCES first.",
    },

    [entryTypes.FIXED_RESOURCE]: {
        name: "FIXED RESOURCES",
        title: "Fixed Resources",
        type: entryTypes.CATEGORY,
        description:
            "A subset of RESOURCES that vary within a fixed range and are displayed as percentages. Includes DIVINE SPARK, FLAME OF DIVINITY, OVERHEAT, DYNAMO, SONORITY, BAD OMEN, RECOLLECTION, GRAVITATION, ACCRETION, IRRADIATION, LUNACY, and HALLOWED ECHOES.",
    },

    [entryTypes.MITIGATION_RESOURCE]: {
        name: "MITIGATION RESOURCES",
        title: "Mitigation Resources",
        type: entryTypes.CATEGORY,
        description:
            "A subset of RESOURCES that mitigate damage or tribulation received. Includes SANCTUARY, FAULTY FIRMAMENT, FRACTURED DOME, HALO, REFRACTED DIVINITY, CONJECTURE, CHARGE BARRIER, FUNERARY URN, LINGERING EMBER, HARMONY, and MYCELIUM. When consuming this type of resource, consumes them in this order.",
    },

    [entryTypes.RANKED_RESOURCE]: {
        name: "RANKED RESOURCES",
        title: "Ranked Resources",
        type: entryTypes.CATEGORY,
        description:
            "A subset of RESOURCES that are rank-based and displayed as Roman numerals. Includes STARGATE, CONSTELLATION, AZURE CONSTELLATION, CRIMSON CONSTELLATION, and BURDEN OF STIGMA.",
    },

    [entryTypes.JOINT_RESOURCE]: {
        name: "JOINT RESOURCES",
        title: "Joint Resources",
        type: entryTypes.CATEGORY,
        description:
            "A subset of RESOURCES that vary within a fixed range shared with other JOINT RESOURCES, and are displayed as percentages. Includes PROVIDENCE paired with DEFILEMENT, and TARNISHED SIN grouped with EMPYREAN VIRTUE and TAINTED SOUL.",
    },

    [entryTypes.MECHANIC]: {
        name: "MECHANIC",
        title: "Mechanic",
        type: entryTypes.CATEGORY,
        description: "A core gameplay system.",
    },

    [entryTypes.CATEGORY]: {
        name: "CATEGORY",
        title: "Category",
        type: entryTypes.CATEGORY,
        description: "A classification grouping for game mechanics.",
    },

    [effectKeys.EXTRA_TURN]: {
        name: "EXTRA TURN",
        title: "Extra Turn",
        type: entryTypes.MECHANIC,
        description:
            "Allows the player to utilize ACTIONS and other combat interactions. Does not trigger TURN START and TURN END effects. Ends when using any ACTIONS that are not a FREE ACTION.",
    },

    [effectKeys.FREE_ACTION]: {
        name: "FREE ACTION",
        title: "Free Action",
        type: entryTypes.MECHANIC,
        description:
            "A special category of ACTIONS that don't end a player's ACTION PHASE. Includes LASER, ATTUNE, CURSE, SHATTER, ASCEND, TRANSCEND, and ATTAIN.",
    },

    [effectKeys.ROUNDED_DOWN]: {
        name: "ROUNDED DOWN",
        title: "Rounded Down",
        type: entryTypes.MECHANIC,
        description:
            "⌊Words with this marking⌋ show where a result is rounded down to an integer. When marking a verb, the value it changes is rounded. When marking an amount, the amount itself is rounded.",
    },

    [effectKeys.ROUNDED_UP]: {
        name: "ROUNDED UP",
        title: "Rounded Up",
        type: entryTypes.MECHANIC,
        description:
            "⌈Words with this marking⌉ show where a result is rounded up to an integer. The amount marked is the one rounded.",
    },

    [effectKeys.MISSING]: {
        name: "MISSING",
        title: "Missing",
        type: entryTypes.MECHANIC,
        description:
            "The amount needed to fill one of the LIMITED RESOURCES up to its max. Any RESOURCES clogging its bar count as filled.",
    },

    [effectKeys.CURRENT]: {
        name: "CURRENT",
        title: "Current",
        type: entryTypes.MECHANIC,
        description:
            "The amount of one of the LIMITED RESOURCES held in its bar, excluding its OVERFLOWN RESOURCES.",
    },

    [effectKeys.TOTAL]: {
        name: "TOTAL",
        title: "Total",
        type: entryTypes.MECHANIC,
        description:
            "The amount of one of the LIMITED RESOURCES held, including its OVERFLOWN RESOURCES and some other special resources.",
    },

    [effectKeys.BASE]: {
        name: "BASE",
        title: "Base",
        type: entryTypes.MECHANIC,
        description:
            "Damage or tribulation before any modifiers. Increases to it are also affected by them.",
    },

    [effectKeys.FINAL]: {
        name: "FINAL",
        title: "Final",
        type: entryTypes.MECHANIC,
        description:
            "Damage after the modifiers of the entity dealing it. Changes to it are not affected by them, but the target's DEFENSE, DAMAGE MODIFIERS, and MITIGATION RESOURCES still apply.",
    },
};

export const WARLOCK_DESCRIPTIONS = {
    [aiKeys.WARLOCK]: {
        name: "WARLOCK",
        title: "Warlock",
        type: entryTypes.CONTROLLER,
        description:
            "The first challenge. Focuses on the use of SPECIAL ATTACK and on replenishing MANA for maximizing its damage, utilizing HEAL or GUARD when at low HEALTH. In PROGRESSION MODE, defeating this enemy unlocks the BLOODKNIGHT enemy, alongside the corresponding Glossary entries and tooltips.",
    },

    [actionKeys.ATTACK]: {
        name: "ATTACK",
        title: "Attack",
        type: entryTypes.OFFENSIVE_ACTION,
        description: "Deals PHYSICAL DAMAGE equal to the user's STRENGTH.",
    },

    [actionKeys.GUARD]: {
        name: "GUARD",
        title: "Guard",
        type: entryTypes.DEFENSIVE_ACTION,
        description:
            "Replenishes {missing} MANA by 30% of the user's MAX MANA. Enters GUARDING.",
    },

    [effectKeys.GUARDING_STATE]: {
        name: "GUARDING",
        title: "Guarding",
        type: entryTypes.STATE,
        description:
            "Raises DAMAGE REDUCTION by 50%. At TURN START, exits this state.",
    },

    [actionKeys.HEAL]: {
        name: "HEAL",
        title: "Heal",
        type: entryTypes.DEFENSIVE_ACTION,
        description: "Spends MANA to replenish {missing} HEALTH.",
    },

    [actionKeys.SPECIAL_ATTACK]: {
        name: "SPECIAL ATTACK",
        title: "Special Attack",
        type: entryTypes.OFFENSIVE_ACTION,
        description:
            "Spends MANA equal to 60% of the user's MAX MANA. Deals PIERCING DAMAGE equal to the user's STRENGTH. If the user's {total} MANA is higher than the target's, increases {final} damage dealt and replenishes the target's MANA by the difference. If the user's {total} MANA is lower than the target's, decreases {final} damage dealt and replenishes MANA by the difference. Cannot use this ability if the user doesn't have enough {total} MANA to be spent, or if their MAX MANA is 0.",
    },
};

export const BLOODKNIGHT_DESCRIPTIONS = {
    [aiKeys.BLOODKNIGHT]: {
        name: "BLOODKNIGHT",
        title: "Bloodknight",
        type: entryTypes.CONTROLLER,
        description:
            "The second challenge. Uses SACRIFICE to increase its own STRENGTH, utilizing ATTACK and SPECIAL ATTACK to pressure the opponent or DEFENSIVE ACTIONS when at low HEALTH. In PROGRESSION MODE, defeating this enemy unlocks the SACRIFICE action and the PALADIN enemy, alongside the corresponding Glossary entries and tooltips. In PROGRESSION MODE, if this enemy hasn't been defeated yet, enters TUTORIAL at the beginning of the MATCH.",
    },

    [effectKeys.TUTORIAL]: {
        name: "TUTORIAL",
        title: "Tutorial",
        type: entryTypes.STATE,
        description: "This is a tutorial enemy. Sets DAMAGE REDUCTION to 0%.",
    },

    [actionKeys.SACRIFICE]: {
        name: "SACRIFICE",
        title: "Sacrifice",
        type: entryTypes.OFFENSIVE_ACTION,
        description:
            "Enters CEREMONIAL. Then, ⌊halves⌋ the user's {total} HEALTH.",
    },

    [effectKeys.CEREMONIAL]: {
        name: "CEREMONIAL",
        title: "Ceremonial",
        type: entryTypes.STATE,
        description:
            "When losing HEALTH, converts the HEALTH lost into BLOOD SACRIFICE. At TURN START, exits this state.",
    },

    [effectKeys.BLOOD_SACRIFICE]: {
        name: "BLOOD SACRIFICE",
        title: "Blood Sacrifice",
        type: entryTypes.LIMITED_RESOURCE,
        description:
            "Capped by MAX HEALTH. Cannot be replenished. Clogs the HEALTH bar, preventing further healing. Raises ATTRIBUTES by the entity's BLOOD SACRIFICE. Raises DAMAGE REDUCTION by the percentage of the entity's MAX HEALTH filled by BLOOD SACRIFICE. When using HEAL, converts all the entity's BLOOD SACRIFICE back into HEALTH.",
    },
};

export const PALADIN_DESCRIPTIONS = {
    [aiKeys.PALADIN]: {
        name: "PALADIN",
        title: "Paladin",
        type: entryTypes.CONTROLLER,
        description:
            "The third challenge. Focuses on the use of AEGIS to build up DIVINE SPARK, utilizing ATTACK to deal damage and dispose of harmful RADIANCE when suitable; after building enough DIVINE SPARK, shifts focus to SPECIAL ATTACK, utilizing AEGIS to restore RESOURCES via DIVINE SPARK overflow rules. In PROGRESSION MODE, defeating this enemy unlocks the AEGIS action and the SHADOW SORCERER enemy, alongside the corresponding Glossary entries and tooltips.",
    },

    [actionKeys.AEGIS]: {
        name: "AEGIS",
        title: "Aegis",
        type: entryTypes.DEFENSIVE_ACTION,
        description:
            "Gains HALO equal to twice the user's DEFENSE. Enters RADIANT. Cannot be used at 0 DEFENSE.",
    },

    [effectKeys.RADIANT]: {
        name: "RADIANT",
        title: "Radiant",
        type: entryTypes.STATE,
        description:
            "While on this state, sets DEFENSE to 0. At TURN START, exits this state.",
    },

    [effectKeys.HALO]: {
        name: "HALO",
        title: "Halo",
        type: entryTypes.MITIGATION_RESOURCE,
        description:
            "When taking PHYSICAL DAMAGE or PIERCING DAMAGE, spends HALO to reduce the damage taken, then gains RADIANCE equal to the amount spent. At TURN START, loses all HALO on self, then raises the entity's DIVINE SPARK by 1% for every HALO lost this way.",
    },

    [effectKeys.RADIANCE]: {
        name: "RADIANCE",
        title: "Radiance",
        type: entryTypes.FREE_RESOURCE,
        description:
            "When using ATTACK, spends all RADIANCE to increase the {final} damage dealt. At TURN END, loses all RADIANCE on self and takes TRUE DAMAGE equal to the amount lost.",
    },

    [effectKeys.DIVINE_SPARK]: {
        name: "DIVINE SPARK",
        title: "Divine Spark",
        type: entryTypes.FIXED_RESOURCE,
        description:
            "Capped at 100%. Raises STRENGTH for every 5% DIVINE SPARK on self. Unlocks ASCEND. When raising DIVINE SPARK above 100%, restores RESOURCES on self for every 2% excess.",
    },
};

export const SHADOW_SORCERER_DESCRIPTIONS = {
    [aiKeys.SHADOW_SORCERER]: {
        name: "SHADOW SORCERER",
        title: "Shadow Sorcerer",
        type: entryTypes.CONTROLLER,
        description:
            "The fourth challenge. Focuses on managing SHADOWFLAME, using SHADOW MANTLE to restore RESOURCES when at low amounts, and RITUAL OF ASH to convert SHADOWFLAME when at risk of losing control; uses BLACK MAYHEM to build CINDERS and pressure the opponent, eventually finishing with either BLACK MAYHEM burning or a DARK PROMISE restoration bomb. In PROGRESSION MODE, defeating this enemy unlocks the SHADOW PACT action, alongside the CYBORG enemy and the corresponding Glossary entries and tooltips.",
    },

    [actionKeys.SHADOW_PACT]: {
        name: "SHADOW PACT",
        title: "Shadow Pact",
        type: entryTypes.TRANSFORMATIVE_ACTION,
        description:
            "Exits all STATES. Enters UMBRAL CORE. Gains SHADOWFLAME equal to the user's STRENGTH. Gains LINGERING EMBER equal to the user's DEFENSE. Sets MAX UNRELENTING SHADOWS to 15.",
    },

    [effectKeys.UMBRAL_CORE]: {
        name: "UMBRAL CORE",
        title: "Umbral Core",
        type: entryTypes.STATE,
        description:
            "Replaces all ACTIONS with BLACK MAYHEM, SHADOW MANTLE, RITUAL OF ASH, and DARK PROMISE. Upon exiting this state, consumes all UNRELENTING SHADOWS on self, extinguishes all SHADOWFLAME, LINGERING EMBER, and CINDERS, sets MAX UNRELENTING SHADOWS to 0, then restores RESOURCES on self equal to the UNRELENTING SHADOWS consumed plus the SHADOWFLAME and ⌊half⌋ of the LINGERING EMBER extinguished. When losing all SHADOWFLAME and LINGERING EMBER due to external effects, exits UMBRAL CORE and enters BLEAK DECEPTION.",
    },

    [effectKeys.BLEAK_DECEPTION]: {
        name: "BLEAK DECEPTION",
        title: "Bleak Deception",
        type: entryTypes.STATE,
        description: "Cannot use SHADOW PACT. Cannot exit this state.",
    },

    [effectKeys.SHADOWFLAME]: {
        name: "SHADOWFLAME",
        title: "Shadowflame",
        type: entryTypes.FREE_RESOURCE,
        description:
            "Cannot be burned. At TURN START, burns RESOURCES on self equal to the entity's SHADOWFLAME. Then, gains SHADOWFLAME equal to the amount burned.",
    },

    [effectKeys.LINGERING_EMBER]: {
        name: "LINGERING EMBER",
        title: "Lingering Ember",
        type: entryTypes.MITIGATION_RESOURCE,
        description:
            "Cannot be burned. When taking PHYSICAL DAMAGE or PIERCING DAMAGE, extinguishes LINGERING EMBER on self to reduce the damage taken. At TURN START, extinguishes ⌈half⌉ the LINGERING EMBER on self. Then, gains SHADOWFLAME equal to the amount extinguished.",
    },

    [effectKeys.UNRELENTING_SHADOWS]: {
        name: "UNRELENTING SHADOWS",
        title: "Unrelenting Shadows",
        type: entryTypes.LIMITED_RESOURCE,
        description: "Capped by MAX UNRELENTING SHADOWS. Starts at 0.",
    },

    [effectKeys.MAX_UNRELENTING_SHADOWS]: {
        name: "MAX UNRELENTING SHADOWS",
        title: "Max Unrelenting Shadows",
        type: entryTypes.MECHANIC,
        description:
            "Starts at 0. Limits how much UNRELENTING SHADOWS a player can hold.",
    },

    [actionKeys.BLACK_MAYHEM]: {
        name: "BLACK MAYHEM",
        title: "Black Mayhem",
        type: entryTypes.OFFENSIVE_ACTION,
        description:
            "Burns RESOURCES on all entities equal to the user's SHADOWFLAME. Gains CINDERS equal to the total amount burned. When burning CINDERS, does not gain CINDERS.",
    },

    [effectKeys.CINDERS]: {
        name: "CINDERS",
        title: "Cinders",
        type: entryTypes.FREE_RESOURCE,
        description: "No effect.",
    },

    [actionKeys.SHADOW_MANTLE]: {
        name: "SHADOW MANTLE",
        title: "Shadow Mantle",
        type: entryTypes.DEFENSIVE_ACTION,
        description:
            "Restores RESOURCES on self equal to the user's SHADOWFLAME. Enters DARK EMBRACE.",
    },

    [effectKeys.DARK_EMBRACE]: {
        name: "DARK EMBRACE",
        title: "Dark Embrace",
        type: entryTypes.STATE,
        description:
            "At TURN START, disables SHADOWFLAME effects, then exits this state.",
    },

    [actionKeys.RITUAL_OF_ASH]: {
        name: "RITUAL OF ASH",
        title: "Ritual of Ash",
        type: entryTypes.DEFENSIVE_ACTION,
        description:
            "Extinguishes all SHADOWFLAME on self. Gains LINGERING EMBER equal to ⌈half⌉ the amount extinguished.",
    },

    [actionKeys.DARK_PROMISE]: {
        name: "DARK PROMISE",
        title: "Dark Promise",
        type: entryTypes.TRANSFORMATIVE_ACTION,
        description:
            "Exits UMBRAL CORE. Then, enters DIMMING DARKNESS. Then, consumes all RESOURCES on all entities and restores RESOURCES on each entity equal to the amount consumed on it.",
    },

    [effectKeys.DIMMING_DARKNESS]: {
        name: "DIMMING DARKNESS",
        title: "Dimming Darkness",
        type: entryTypes.STATE,
        description:
            "At TURN END, disables MANA OVERFLOW effects. At TURN START, exits this state.",
    },
};

export const CYBORG_DESCRIPTIONS = {
    [aiKeys.CYBORG]: {
        name: "CYBORG",
        title: "Cyborg",
        type: entryTypes.CONTROLLER,
        description:
            "The fifth challenge. Focuses on the use of LASER, ending turns with DEFENSIVE ACTIONS for maximizing DYNAMO generation; avoids THERMAL OVERLOAD unless its opponent can be killed via MELTDOWN. In PROGRESSION MODE, defeating this enemy unlocks the DEPLOY action and the MAESTRO enemy, alongside the corresponding Glossary entries and tooltips.",
    },

    [actionKeys.DEPLOY]: {
        name: "DEPLOY",
        title: "Deploy",
        type: entryTypes.TRANSFORMATIVE_ACTION,
        description: "Enters ARMORED DEPLOYMENT.",
    },

    [effectKeys.ARMORED_DEPLOYMENT]: {
        name: "ARMORED DEPLOYMENT",
        title: "Armored Deployment",
        type: entryTypes.STATE,
        description:
            "Raises DAMAGE REDUCTION by 50%. At TURN START, exits this state and enters WEAPONS DEPLOYED.",
    },

    [effectKeys.WEAPONS_DEPLOYED]: {
        name: "WEAPONS DEPLOYED",
        title: "Weapons Deployed",
        type: entryTypes.STATE,
        description:
            "Enables ENERGY LEVEL, OVERHEAT, and DYNAMO. Replaces DEPLOY with LASER. Upon exiting this state, sets ENERGY LEVEL to 1, OVERHEAT and DYNAMO to 0%, and CHARGE BARRIER to 0.",
    },

    [actionKeys.LASER]: {
        name: "LASER",
        title: "Laser",
        type: entryTypes.OFFENSIVE_ACTION,
        description:
            "Deals PIERCING DAMAGE equal to the user's ENERGY LEVEL. Raises the user's DYNAMO and OVERHEAT by 10%. Raises OVERHEAT by an additional 10% for every previous LASER used this TURN. This is a FREE ACTION.",
    },

    [effectKeys.ENERGY_LEVEL]: {
        name: "ENERGY LEVEL",
        title: "Energy Level",
        type: entryTypes.SPECIAL_ATTRIBUTES,
        description: "Starts at 1. Scales certain ACTIONS and effects.",
    },

    [effectKeys.DYNAMO]: {
        name: "DYNAMO",
        title: "Dynamo",
        type: entryTypes.FIXED_RESOURCE,
        description:
            "Capped at 100%. Can be raised above the cap. At 100% or more DYNAMO, spends DYNAMO to raise ENERGY LEVEL by 1 for every 100% DYNAMO spent.",
    },

    [effectKeys.CHARGE_BARRIER]: {
        name: "CHARGE BARRIER",
        title: "Charge Barrier",
        type: entryTypes.MITIGATION_RESOURCE,
        description:
            "When taking PHYSICAL DAMAGE or PIERCING DAMAGE, spends CHARGE BARRIER to reduce the damage taken. At TURN START, loses all CHARGE BARRIER on self, then raises the entity's DYNAMO by 5% for every CHARGE BARRIER lost.",
    },

    [effectKeys.OVERHEAT]: {
        name: "OVERHEAT",
        title: "Overheat",
        type: entryTypes.FIXED_RESOURCE,
        description:
            "Capped at 100%. Can be raised above the cap. ⌊Lowers⌋ STRENGTH by a percentage of itself equivalent to the entity's OVERHEAT. Raises FRAGILITY by the entity's OVERHEAT. When using DEFENSIVE ACTIONS, lowers the entity's OVERHEAT by 10% for every ENERGY LEVEL on self, then raises the entity's DYNAMO by the amount lowered. Then, lowers the entity's OVERHEAT by an additional 5% for every STRENGTH on self, and gains CHARGE BARRIER for every 5% OVERHEAT lowered this way. At 100% or more OVERHEAT, enters THERMAL OVERLOAD.",
    },

    [effectKeys.THERMAL_OVERLOAD]: {
        name: "THERMAL OVERLOAD",
        title: "Thermal Overload",
        type: entryTypes.STATE,
        description: "Replaces all ACTIONS with MELTDOWN.",
    },

    [actionKeys.MELTDOWN]: {
        name: "MELTDOWN",
        title: "Meltdown",
        type: entryTypes.OFFENSIVE_ACTION,
        description:
            "Spends all OVERHEAT, DYNAMO, and CHARGE BARRIER. All entities take TRUE DAMAGE equal to the user's ENERGY LEVEL. Increases {base} damage dealt for every 10% OVERHEAT spent above 100%. Then, ⌊increases⌋ damage dealt by the DYNAMO spent, and by 5% for every CHARGE BARRIER spent. Then, exits WEAPONS DEPLOYED and THERMAL OVERLOAD.",
    },
};

export const MAESTRO_DESCRIPTIONS = {
    [aiKeys.MAESTRO]: {
        name: "MAESTRO",
        title: "Maestro",
        type: entryTypes.CONTROLLER,
        description:
            "The sixth challenge. Focuses on the use of LASER to shift SONORITY to its extremes; changing focus to BABEL and THE SOUND OF SILENCE when enough SONORITY has been built. In PROGRESSION MODE, defeating this enemy unlocks the ATTUNE action and the AUGUR enemy, alongside the corresponding Glossary entries and tooltips.",
    },

    [actionKeys.ATTUNE]: {
        name: "ATTUNE",
        title: "Attune",
        type: entryTypes.TRANSFORMATIVE_ACTION,
        description: "Enters RESONANT. This is a FREE ACTION.",
    },

    [effectKeys.RESONANT]: {
        name: "RESONANT",
        title: "Resonant",
        type: entryTypes.STATE,
        description:
            "Enables SONORITY. When SONORITY is at 0%, replaces ATTUNE with DA CAPO. When SONORITY is lower than 0%, replaces ATTUNE with THE SOUND OF SILENCE. When SONORITY is higher than 0%, replaces ATTUNE with BABEL. Upon exiting this state, sets SONORITY back to 0%.",
    },

    [effectKeys.SONORITY]: {
        name: "SONORITY",
        title: "Sonority",
        type: entryTypes.FIXED_RESOURCE,
        description:
            "Ranges from -75% to +75%. When using DEFENSIVE ACTIONS, raises the entity's SONORITY by 15%. When using OFFENSIVE ACTIONS, lowers the entity's SONORITY by 15%. Raises WEAKNESS and DAMAGE REDUCTION equal to the entity's SONORITY lower than 0%. Raises DAMAGE BONUS and FRAGILITY equal to the entity's SONORITY higher than 0%.",
    },

    [actionKeys.DA_CAPO]: {
        name: "DA CAPO",
        title: "Da Capo",
        type: entryTypes.TRANSFORMATIVE_ACTION,
        description: "Resets the user's CONDITION.",
    },

    [actionKeys.SOUND_OF_SILENCE]: {
        name: "THE SOUND OF SILENCE",
        title: "The Sound of Silence",
        type: entryTypes.TRANSFORMATIVE_ACTION,
        description:
            "Inverts the user's SONORITY. Gains HARMONY for every 10% shift on SONORITY.",
    },

    [effectKeys.HARMONY]: {
        name: "HARMONY",
        title: "Harmony",
        type: entryTypes.MITIGATION_RESOURCE,
        description:
            "When taking PHYSICAL DAMAGE or PIERCING DAMAGE, spends HARMONY to reduce the damage taken. Then, before taking the remaining damage, restores RESOURCES to all entities equal to the amount spent. At TURN START, loses all HARMONY on self, then restores RESOURCES on self equal to the amount lost.",
    },

    [actionKeys.BABEL]: {
        name: "BABEL",
        title: "Babel",
        type: entryTypes.TRANSFORMATIVE_ACTION,
        description:
            "Inverts the user's SONORITY. Consumes RESOURCES on self for every 10% shift on SONORITY. Then, grants DISSONANCE to the opponent equal to the amount consumed.",
    },

    [effectKeys.DISSONANCE]: {
        name: "DISSONANCE",
        title: "Dissonance",
        type: entryTypes.FREE_RESOURCE,
        description:
            "At TURN END, loses all DISSONANCE on self and takes TRUE DAMAGE equal to the amount lost.",
    },
};

export const AUGUR_DESCRIPTIONS = {
    [aiKeys.AUGUR]: {
        name: "AUGUR",
        title: "Augur",
        type: entryTypes.CONTROLLER,
        description:
            "The seventh challenge. Cycles through the use of GUARD to buff itself or SPECIAL ATTACK to deal direct PIERCING DAMAGE, while utilizing HEAL to maintain survivability; eventually detonating RUNES via CURSE to clear debuffs and trigger special effects. In PROGRESSION MODE, defeating this enemy unlocks the CARVE action and the VOYAGER enemy, alongside the corresponding Glossary entries and tooltips.",
    },

    [actionKeys.CARVE]: {
        name: "CARVE",
        title: "Carve",
        type: entryTypes.TRANSFORMATIVE_ACTION,
        description: "Enters VISIONARY.",
    },

    [effectKeys.VISIONARY]: {
        name: "VISIONARY",
        title: "Visionary",
        type: entryTypes.STATE,
        description:
            "Enables RUNIC ARRAY. When using GUARD, HEAL, or SPECIAL ATTACK, adds RUNE OF URD, RUNE OF VERDANDI, or RUNE OF SKULD to the RUNIC ARRAY, respectively. When using GUARD, gains PRECOGNITION equal to 30% of the user's MAX MANA instead of replenishing {missing} MANA. Upon exiting this state, detonates all RUNES, starting from the oldest, then converts all PAST MEMORIES into MANA.",
    },

    [effectKeys.RUNIC_ARRAY]: {
        name: "RUNIC ARRAY",
        title: "Runic Array",
        type: entryTypes.MECHANIC,
        description:
            "Can hold up to 3 RUNES. When acquiring more than 3 RUNES, detonates the oldest one to make space.",
    },

    [entryTypes.RUNES]: {
        name: "RUNES",
        title: "Runes",
        type: entryTypes.CATEGORY,
        description:
            "Includes RUNE OF URD, RUNE OF VERDANDI, and RUNE OF SKULD.",
    },

    [runeKeys.URD]: {
        name: "RUNE OF URD",
        title: "Rune of Urd",
        type: entryTypes.RUNES,
        description:
            "Gained from GUARD. Upon acquisition: Raises RECOLLECTION by 50%. While on RUNIC ARRAY: ⌊Lowers⌋ DEFENSE by 30% of itself. Upon detonation: Converts {current} MANA equal to 30% of the user's MAX MANA into PAST MEMORIES.",
    },

    [effectKeys.RECOLLECTION]: {
        name: "RECOLLECTION",
        title: "Recollection",
        type: entryTypes.FIXED_RESOURCE,
        description:
            "Capped at 100%. Raises DAMAGE BONUS equal to the entity's RECOLLECTION. When raising RECOLLECTION above 100%, gains PRECOGNITION for every 10% excess. When using OFFENSIVE ACTIONS, sets RECOLLECTION to 0%.",
    },

    [effectKeys.PRECOGNITION]: {
        name: "PRECOGNITION",
        title: "Precognition",
        type: entryTypes.FREE_RESOURCE,
        description:
            "When MANA falls below MAX MANA, spends PRECOGNITION to replenish the entity's {missing} MANA. When using SPECIAL ATTACK or HEAL, PRECOGNITION counts as MANA and is spent first.",
    },

    [effectKeys.PAST_MEMORIES]: {
        name: "PAST MEMORIES",
        title: "Past Memories",
        type: entryTypes.LIMITED_RESOURCE,
        description:
            "Capped by MAX MANA. Cannot be replenished. Clogs the MANA bar, preventing further MANA replenishment. Counts as MANA. When consuming MANA, consumes PAST MEMORIES last. Raises STRENGTH by the entity's PAST MEMORIES.",
    },

    [runeKeys.VERDANDI]: {
        name: "RUNE OF VERDANDI",
        title: "Rune of Verdandi",
        type: entryTypes.RUNES,
        description:
            "Gained from HEAL. Upon acquisition: Gains CONJECTURE equal to STRENGTH. While on RUNIC ARRAY: ⌊Lowers⌋ STRENGTH by 30% of itself. Upon detonation: Replenishes HEALTH by ⌊15%⌋ of MAX HEALTH.",
    },

    [effectKeys.CONJECTURE]: {
        name: "CONJECTURE",
        title: "Conjecture",
        type: entryTypes.MITIGATION_RESOURCE,
        description:
            "When taking PHYSICAL DAMAGE or PIERCING DAMAGE, spends CONJECTURE to reduce the damage taken. At TURN START, converts all CONJECTURE on self into PRECOGNITION.",
    },

    [runeKeys.SKULD]: {
        name: "RUNE OF SKULD",
        title: "Rune of Skuld",
        type: entryTypes.RUNES,
        description:
            "Gained from SPECIAL ATTACK. Upon acquisition: Replenishes all {missing} MANA. While on RUNIC ARRAY: Raises WEAKNESS and DAMAGE REDUCTION by 30%. Upon detonation: Raises the opponent's BAD OMEN by 30%.",
    },

    [effectKeys.BAD_OMEN]: {
        name: "BAD OMEN",
        title: "Bad Omen",
        type: entryTypes.FIXED_RESOURCE,
        description:
            "Capped at 100%. Raises WEAKNESS and FRAGILITY equal to the entity's BAD OMEN. When raising BAD OMEN above 100%, gains PROPHECY OF DOOM for every 5% excess. At TURN END, sets BAD OMEN to 0% and gains PROPHECY OF DOOM for every 5% lowered this way.",
    },

    [effectKeys.PROPHECY_OF_DOOM]: {
        name: "PROPHECY OF DOOM",
        title: "Prophecy of Doom",
        type: entryTypes.FREE_RESOURCE,
        description:
            "Raises WEAKNESS and FRAGILITY by 2.5% for every PROPHECY OF DOOM on self. When the entity has PRECOGNITION or MANA, spends PROPHECY OF DOOM to deplete their PRECOGNITION, then MANA.",
    },

    [actionKeys.CURSE]: {
        name: "CURSE",
        title: "Curse",
        type: entryTypes.TRANSFORMATIVE_ACTION,
        description:
            "Detonates all RUNES, starting from the oldest. Takes TRUE DAMAGE equal to ⌊30%⌋ of the user's MAX HEALTH when detonating an empty socket. This is a FREE ACTION. Cannot be used when RUNIC ARRAY is empty.",
    },
};

export const VOYAGER_DESCRIPTIONS = {
    [aiKeys.VOYAGER]: {
        name: "VOYAGER",
        title: "Voyager",
        type: entryTypes.CONTROLLER,
        description:
            "The eighth challenge. Focuses on the use of CHART, alongside ORANGE STARS, INDIGO STARS, and VIOLET STARS for maximizing STARS generation and the use of GREEN STARS and BLUE STARS for defensive utility; upon acquiring enough STARS, attempts to kill the opponent using RED STARS, ORANGE STARS, YELLOW STARS, or VIOLET STARS alongside DEFENSIVE ACTIONS to mitigate the STARS effects or OFFENSIVE ACTIONS to maximize damage dealt. In PROGRESSION MODE, defeating this enemy unlocks the CHART action and the LUNATIC enemy, alongside the corresponding Glossary entries and tooltips.",
    },

    [actionKeys.CHART]: {
        name: "CHART",
        title: "Chart",
        type: entryTypes.TRANSFORMATIVE_ACTION,
        description:
            "Enters STARGAZER. Gains 3 WHITE STARS. Converts all GRAY STARS on self into WHITE STARS.",
    },

    [effectKeys.STARGAZER]: {
        name: "STARGAZER",
        title: "Stargazer",
        type: entryTypes.STATE,
        description:
            "While active, adds STARFALL to the current ROUND cycle after the entity's TURN. Enables a side-menu for assigning STARS. Upon exiting this state, loses all STARS and sets STARGATE, CONSTELLATION, AZURE CONSTELLATION, and CRIMSON CONSTELLATION ranks to 0.",
    },

    [entryTypes.STAR]: {
        name: "STARS",
        title: "Stars",
        type: entryTypes.CATEGORY,
        description:
            "Includes WHITE STARS, GRAY STARS, RED STARS, ORANGE STARS, YELLOW STARS, GREEN STARS, BLUE STARS, INDIGO STARS, and VIOLET STARS. The latter seven are labeled colored STARS and have two forms: normal and augmented. Clicking on the star panel adds or subtracts STARS, converting WHITE STARS into colored STARS and back. Right-clicking adds or subtracts in batches of 10.",
    },

    [effectKeys.STARFALL]: {
        name: "STARFALL",
        title: "Starfall",
        type: entryTypes.BATTLE_PHASE,
        description:
            "A special phase where colored STARS act. Divided into seven ordered subphases: RED STARFALL, ORANGE STARFALL, YELLOW STARFALL, GREEN STARFALL, BLUE STARFALL, INDIGO STARFALL, and VIOLET STARFALL. This phase is skipped if the corresponding entity hasn't assigned any STARS.",
    },

    [effectKeys.RED_STARFALL]: {
        name: "RED STARFALL",
        title: "Red Starfall",
        type: entryTypes.BATTLE_PHASE,
        description: "The first subphase of STARFALL, when RED STARS act.",
    },

    [effectKeys.ORANGE_STARFALL]: {
        name: "ORANGE STARFALL",
        title: "Orange Starfall",
        type: entryTypes.BATTLE_PHASE,
        description: "The second subphase of STARFALL, when ORANGE STARS act.",
    },

    [effectKeys.YELLOW_STARFALL]: {
        name: "YELLOW STARFALL",
        title: "Yellow Starfall",
        type: entryTypes.BATTLE_PHASE,
        description: "The third subphase of STARFALL, when YELLOW STARS act.",
    },

    [effectKeys.GREEN_STARFALL]: {
        name: "GREEN STARFALL",
        title: "Green Starfall",
        type: entryTypes.BATTLE_PHASE,
        description: "The fourth subphase of STARFALL, when GREEN STARS act.",
    },

    [effectKeys.BLUE_STARFALL]: {
        name: "BLUE STARFALL",
        title: "Blue Starfall",
        type: entryTypes.BATTLE_PHASE,
        description: "The fifth subphase of STARFALL, when BLUE STARS act.",
    },

    [effectKeys.INDIGO_STARFALL]: {
        name: "INDIGO STARFALL",
        title: "Indigo Starfall",
        type: entryTypes.BATTLE_PHASE,
        description: "The sixth subphase of STARFALL, when INDIGO STARS act.",
    },

    [effectKeys.VIOLET_STARFALL]: {
        name: "VIOLET STARFALL",
        title: "Violet Starfall",
        type: entryTypes.BATTLE_PHASE,
        description:
            "The seventh and final subphase of STARFALL, when VIOLET STARS act.",
    },

    [effectKeys.WHITE_STAR]: {
        name: "WHITE STARS",
        title: "White Stars",
        type: entryTypes.STAR,
        description:
            "Can be assigned a color to become RED STARS, ORANGE STARS, YELLOW STARS, GREEN STARS, BLUE STARS, INDIGO STARS, or VIOLET STARS.",
    },

    [effectKeys.RED_STAR]: {
        name: "RED STARS",
        title: "Red Stars",
        type: entryTypes.STAR,
        description:
            "At RED STARFALL, converts all RED STARS into WHITE STARS. All entities take PHYSICAL DAMAGE equal to normal RED STARS converted. All entities take PIERCING DAMAGE equal to augmented RED STARS converted. These are considered two separate instances of damage, dealt by the STARS rather than by the master, so the master's effects on damage dealt do not apply.",
    },

    [effectKeys.ORANGE_STAR]: {
        name: "ORANGE STARS",
        title: "Orange Stars",
        type: entryTypes.STAR,
        description:
            "At ORANGE STARFALL, converts all ORANGE STARS into WHITE STARS. Consumes the master's RESOURCES equal to normal ORANGE STARS converted. Consumes RESOURCES on all entities equal to augmented ORANGE STARS converted. Gains GRAY STARS equal to the total amount of RESOURCES consumed.",
    },

    [effectKeys.GRAY_STAR]: {
        name: "GRAY STARS",
        title: "Gray Stars",
        type: entryTypes.STAR,
        description: "Cannot be assigned a color.",
    },

    [effectKeys.YELLOW_STAR]: {
        name: "YELLOW STARS",
        title: "Yellow Stars",
        type: entryTypes.STAR,
        description:
            "At YELLOW STARFALL, converts all YELLOW STARS into WHITE STARS. Raises the master's GRAVITATION by 2.5% for every normal YELLOW STARS converted. Raises the master's CONSTELLATION rank by the amount of augmented YELLOW STARS converted.",
    },

    [effectKeys.GRAVITATION]: {
        name: "GRAVITATION",
        title: "Gravitation",
        type: entryTypes.FIXED_RESOURCE,
        description:
            "Capped at 100%. Raises DAMAGE BONUS equal to the entity's GRAVITATION. When raising GRAVITATION above 100%, raises the entity's ACCRETION instead. At 100% GRAVITATION, spends all GRAVITATION to enter EVENT HORIZON. At TURN END, sets GRAVITATION to 0%.",
    },

    [effectKeys.EVENT_HORIZON]: {
        name: "EVENT HORIZON",
        title: "Event Horizon",
        type: entryTypes.STATE,
        description:
            "Adds SINGULARITY to the current ROUND cycle after the entity's STARFALL. At TURN START, exits this state.",
    },

    [effectKeys.SINGULARITY]: {
        name: "SINGULARITY",
        title: "Singularity",
        type: entryTypes.BATTLE_PHASE,
        description:
            "Counts as an EXTRA TURN. Added to ROUND after the corresponding entity's STARFALL. Cannot assign STARS during this phase.",
    },

    [effectKeys.ACCRETION]: {
        name: "ACCRETION",
        title: "Accretion",
        type: entryTypes.FIXED_RESOURCE,
        description:
            "Capped at 100%. Raises DAMAGE BONUS equal to the entity's ACCRETION. When raising ACCRETION above 100%, raises STARGATE rank on self for every 2.5% excess. At TURN END, sets ACCRETION to 0%.",
    },

    [effectKeys.STARGATE]: {
        name: "STARGATE",
        title: "Stargate",
        type: entryTypes.RANKED_RESOURCE,
        description:
            "When dealing PHYSICAL DAMAGE, ignores a portion of the target's DEFENSE equal to the entity's STARGATE rank. At TURN END, sets STARGATE rank to 0.",
    },

    [effectKeys.CONSTELLATION]: {
        name: "CONSTELLATION",
        title: "Constellation",
        type: entryTypes.RANKED_RESOURCE,
        description:
            "Raises ATTRIBUTES equal to the entity's CONSTELLATION rank. During ACTION PHASE, can be interacted with to become AZURE CONSTELLATION or CRIMSON CONSTELLATION. At TURN END, sets CONSTELLATION rank to 0.",
    },

    [effectKeys.AZURE_CONSTELLATION]: {
        name: "AZURE CONSTELLATION",
        title: "Azure Constellation",
        type: entryTypes.RANKED_RESOURCE,
        description:
            "Raises DEFENSE equal to the entity's AZURE CONSTELLATION rank. When raising CONSTELLATION rank, raises AZURE CONSTELLATION rank on self instead. During ACTION PHASE, can be interacted with to become CONSTELLATION or CRIMSON CONSTELLATION. At TURN END, sets AZURE CONSTELLATION rank to 0.",
    },

    [effectKeys.CRIMSON_CONSTELLATION]: {
        name: "CRIMSON CONSTELLATION",
        title: "Crimson Constellation",
        type: entryTypes.RANKED_RESOURCE,
        description:
            "Raises STRENGTH equal to the entity's CRIMSON CONSTELLATION rank. When raising CONSTELLATION rank, raises CRIMSON CONSTELLATION rank on self instead. During ACTION PHASE, can be interacted with to become AZURE CONSTELLATION or CONSTELLATION. At TURN END, sets CRIMSON CONSTELLATION rank to 0.",
    },

    [effectKeys.GREEN_STAR]: {
        name: "GREEN STARS",
        title: "Green Stars",
        type: entryTypes.STAR,
        description:
            "At GREEN STARFALL, converts all GREEN STARS into WHITE STARS. Spends WHITE STARS to restore the master's RESOURCES equal to normal GREEN STARS converted. Converts WHITE STARS into GRAY STARS and restores the master's RESOURCES equal to augmented GREEN STARS converted.",
    },

    [effectKeys.BLUE_STAR]: {
        name: "BLUE STARS",
        title: "Blue Stars",
        type: entryTypes.STAR,
        description:
            "At BLUE STARFALL, converts all BLUE STARS into WHITE STARS. Gains FRACTURED DOME equal to normal BLUE STARS converted. Gains FAULTY FIRMAMENT equal to augmented BLUE STARS converted.",
    },

    [effectKeys.FRACTURED_DOME]: {
        name: "FRACTURED DOME",
        title: "Fractured Dome",
        type: entryTypes.MITIGATION_RESOURCE,
        description:
            "When taking PHYSICAL DAMAGE or PIERCING DAMAGE, spends FRACTURED DOME to reduce the damage taken. At TURN START, loses all FRACTURED DOME on self and takes TRUE DAMAGE equal to the amount lost.",
    },

    [effectKeys.FAULTY_FIRMAMENT]: {
        name: "FAULTY FIRMAMENT",
        title: "Faulty Firmament",
        type: entryTypes.MITIGATION_RESOURCE,
        description:
            "When taking PHYSICAL DAMAGE or PIERCING DAMAGE, spends FAULTY FIRMAMENT to reduce the damage taken. At TURN START, loses all FAULTY FIRMAMENT on self and raises the entity's IRRADIATION by 10% for every FAULTY FIRMAMENT lost.",
    },

    [effectKeys.IRRADIATION]: {
        name: "IRRADIATION",
        title: "Irradiation",
        type: entryTypes.FIXED_RESOURCE,
        description:
            "Capped at 100%. ⌊Lowers⌋ STRENGTH and DEFENSE by a percentage of themselves equivalent to the entity's IRRADIATION. Raises WEAKNESS and FRAGILITY by the entity's IRRADIATION. When raising IRRADIATION above 100%, takes TRUE DAMAGE for every 10% excess. At TURN START, sets IRRADIATION to 0%.",
    },

    [effectKeys.INDIGO_STAR]: {
        name: "INDIGO STARS",
        title: "Indigo Stars",
        type: entryTypes.STAR,
        description:
            "At INDIGO STARFALL, converts all INDIGO STARS into WHITE STARS. Gains STARDUST equal to normal INDIGO STARS converted. Gains GRAY STARS equal to augmented INDIGO STARS converted.",
    },

    [effectKeys.STARDUST]: {
        name: "STARDUST",
        title: "Stardust",
        type: entryTypes.FREE_RESOURCE,
        description:
            "At TURN START, converts STARDUST into WHITE STARS for every 3 STARDUST on self.",
    },

    [effectKeys.VIOLET_STAR]: {
        name: "VIOLET STARS",
        title: "Violet Stars",
        type: entryTypes.STAR,
        description:
            "When other colored STARS are converted, converts equivalent VIOLET STARS into WHITE STARS and augments those STARS' effects. Cannot augment VIOLET STARS. At VIOLET STARFALL, converts all VIOLET STARS into WHITE STARS. Converts GRAY STARS into WHITE STARS equal to VIOLET STARS converted at this phase.",
    },
};

export const LUNATIC_DESCRIPTIONS = {
    [aiKeys.LUNATIC]: {
        name: "LUNATIC",
        title: "Lunatic",
        type: entryTypes.CONTROLLER,
        description:
            "The ninth challenge. Focuses on the use of MIRROR, LUNAR SHROUD, and LUNAR SHED to build LUNACY and MOONLIGHT according to the current ATTRIBUTES, MOONLIGHT, and MIRRORED MOON phase; utilizing LUNAR TIDE or LUNAR GROWTH when in danger, and LUNAR STRIKE when it can finish the opponent; eventually using SHATTER to finish the fight with CHALK once enough MOONLIGHT and LUNACY have been accumulated. In PROGRESSION MODE, defeating this enemy unlocks the REFRACT action and the SERAPH enemy, alongside the corresponding Glossary entries and tooltips.",
    },

    [actionKeys.REFRACT]: {
        name: "REFRACT",
        title: "Refract",
        type: entryTypes.TRANSFORMATIVE_ACTION,
        description: "Enters SELENIAN.",
    },

    [effectKeys.SELENIAN]: {
        name: "SELENIAN",
        title: "Selenian",
        type: entryTypes.STATE,
        description:
            "Enables the ELEMENTAL CRYSTALS and MIRRORED MOON. Adds MOON PHASE to the current ROUND cycle before ROUND END. At TURN START, converts all BLOOD SACRIFICE on self back into HEALTH, then raises LUNACY by 2.5% for every BLOOD SACRIFICE converted. Replaces REFRACT with MIRROR. Upon exiting this state, takes LUNIC DAMAGE equal to MOONLIGHT, then sets MOONLIGHT to 0 and LUNACY to 0%, also sets MIRRORED MOON to HIDDEN, ELEMENTAL CRYSTALS to DULLED, and disables them. When MAX HEALTH falls below {current} HEALTH, converts excess HEALTH into SILVER BLOOD. This conversion does not trigger effects that trigger when losing HEALTH or gaining SILVER BLOOD. When base MAX HEALTH is lowered below 0, lowers MOONLIGHT instead.",
    },

    [actionKeys.MIRROR]: {
        name: "MIRROR",
        title: "Mirror",
        type: entryTypes.TRANSFORMATIVE_ACTION,
        description: "Raises MOONLIGHT by 3.",
    },

    [effectKeys.MOONLIGHT]: {
        name: "MOONLIGHT",
        title: "Moonlight",
        type: entryTypes.SPECIAL_ATTRIBUTES,
        description: "Scales certain ACTIONS and effects.",
    },

    [effectKeys.MIRRORED_MOON]: {
        name: "MIRRORED MOON",
        title: "Mirrored Moon",
        type: entryTypes.MECHANIC,
        description:
            "Has five states: HIDDEN, WAXING, BLOODSTAINED, WANING, and CORONAL. Starts at HIDDEN.",
    },

    [moonKeys.HIDDEN]: {
        name: "HIDDEN",
        title: "Hidden",
        type: entryTypes.MECHANIC,
        description:
            "At MOON PHASE, raises MOONLIGHT by 5, then becomes WAXING.",
    },

    [moonKeys.WAXING]: {
        name: "WAXING",
        title: "Waxing",
        type: entryTypes.MECHANIC,
        description:
            "When using OFFENSIVE ACTIONS, becomes BLOODSTAINED. At MOON PHASE, becomes WANING.",
    },

    [moonKeys.WANING]: {
        name: "WANING",
        title: "Waning",
        type: entryTypes.MECHANIC,
        description:
            "When using DEFENSIVE ACTIONS, becomes CORONAL. At MOON PHASE, becomes WAXING.",
    },

    [moonKeys.BLOODSTAINED]: {
        name: "BLOODSTAINED",
        title: "Bloodstained",
        type: entryTypes.MECHANIC,
        description:
            "At MOON PHASE, raises MOONLIGHT by 1, then becomes WANING.",
    },

    [moonKeys.CORONAL]: {
        name: "CORONAL",
        title: "Coronal",
        type: entryTypes.MECHANIC,
        description:
            "At MOON PHASE, raises MOONLIGHT by 1, then becomes WAXING.",
    },

    [effectKeys.MOON_PHASE]: {
        name: "MOON PHASE",
        title: "Moon Phase",
        type: entryTypes.BATTLE_PHASE,
        description:
            "A special phase where the MIRRORED MOON changes. Added to ROUND before ROUND END.",
    },

    [effectKeys.ELEMENTAL_CRYSTALS]: {
        name: "ELEMENTAL CRYSTALS",
        title: "Elemental Crystals",
        type: entryTypes.MECHANIC,
        description:
            "Has three main crystals: FROST, NATURE, and SCORCH. A player may click on the crystals during the ACTION PHASE of their TURN to activate a crystal. When no crystals are active, the current element is set to DULLED. When a single crystal is active, the current element is set to that crystal's element, that is: FROST, NATURE, or SCORCH. When two crystals are active, sets the current element to one of the combination elements, which includes: ASH, the combination of NATURE and SCORCH, WITHER, the combination of FROST and NATURE, and OCEAN, the combination of FROST and SCORCH. When selecting all crystals, sets the current element to ALBEDO. Combination elements do not inherit the effects of their components.",
    },

    [elementalKeys.DULLED]: {
        name: "DULLED",
        title: "Dulled",
        type: entryTypes.MECHANIC,
        description: "No effect.",
    },

    [elementalKeys.FROST]: {
        name: "FROST",
        title: "Frost",
        type: entryTypes.MECHANIC,
        description:
            "While active, when losing HEALTH from taking damage, converts the HEALTH lost into PERMAFROST, or into FRIGID BLOOD while on CEREMONIAL. Replaces AEGIS with LUNAR SHROUD.",
    },

    [effectKeys.PERMAFROST]: {
        name: "PERMAFROST",
        title: "Permafrost",
        type: entryTypes.LIMITED_RESOURCE,
        description:
            "Capped by MAX HEALTH. Clogs the HEALTH bar, preventing further healing. Cannot die. Cannot be consumed. When replenishing HEALTH, gaining SILVER BLOOD, or restoring RESOURCES, gains THIN ICE equal to the full amount instead. At TURN END, loses all PERMAFROST on self.",
    },

    [effectKeys.FRIGID_BLOOD]: {
        name: "FRIGID BLOOD",
        title: "Frigid Blood",
        type: entryTypes.LIMITED_RESOURCE,
        description:
            "Capped by MAX HEALTH. Clogs the HEALTH bar, preventing further healing. Cannot die. Cannot be consumed. Raises DAMAGE REDUCTION by the percentage of the entity's MAX HEALTH filled by FRIGID BLOOD. When replenishing HEALTH, gaining SILVER BLOOD, or restoring RESOURCES, gains THIN ICE equal to the full amount instead. At TURN START, while on SELENIAN, converts all BLOOD SACRIFICE on self into FRIGID BLOOD instead of HEALTH. At TURN END, loses all FRIGID BLOOD on self.",
    },

    [effectKeys.THIN_ICE]: {
        name: "THIN ICE",
        title: "Thin Ice",
        type: entryTypes.FREE_RESOURCE,
        description:
            "At TURN START, loses all THIN ICE on self and takes TRUE DAMAGE equal to the amount lost.",
    },

    [actionKeys.LUNAR_SHROUD]: {
        name: "LUNAR SHROUD",
        title: "Lunar Shroud",
        type: entryTypes.DEFENSIVE_ACTION,
        description:
            "Gains REFRACTED DIVINITY equal to twice the user's MOONLIGHT. Enters PRISMATIC.",
    },

    [effectKeys.PRISMATIC]: {
        name: "PRISMATIC",
        title: "Prismatic",
        type: entryTypes.STATE,
        description:
            "Converts all PHYSICAL DAMAGE taken into PIERCING DAMAGE. At TURN START, exits this state.",
    },

    [effectKeys.REFRACTED_DIVINITY]: {
        name: "REFRACTED DIVINITY",
        title: "Refracted Divinity",
        type: entryTypes.MITIGATION_RESOURCE,
        description:
            "When taking PHYSICAL DAMAGE or PIERCING DAMAGE, spends REFRACTED DIVINITY to reduce the damage taken, then gains MOONSHINE equal to the amount spent. At TURN START, loses all remaining REFRACTED DIVINITY on self, then raises the entity's LUNACY by 1.25% for every REFRACTED DIVINITY lost this way.",
    },

    [effectKeys.MOONSHINE]: {
        name: "MOONSHINE",
        title: "Moonshine",
        type: entryTypes.FREE_RESOURCE,
        description:
            "When using MIRROR, spends all MOONSHINE to raise the entity's LUNACY by 2.5% for every MOONSHINE spent. At TURN END, loses all MOONSHINE on self and takes TRUE DAMAGE equal to the amount lost.",
    },

    [effectKeys.LUNACY]: {
        name: "LUNACY",
        title: "Lunacy",
        type: entryTypes.FIXED_RESOURCE,
        description:
            "Capped at 100%. Raises DAMAGE BONUS and FRAGILITY equal to the entity's LUNACY. At 100% LUNACY, sets ELEMENTAL CRYSTALS to SHATTERED. When raising LUNACY above 100%, gains MOONLIT TEARS for every 2.5% excess.",
    },

    [elementalKeys.NATURE]: {
        name: "NATURE",
        title: "Nature",
        type: entryTypes.MECHANIC,
        description:
            "While active, raises MAX HEALTH by MOONLIGHT. Additionally, replaces GUARD with LUNAR GROWTH.",
    },

    [effectKeys.SILVER_BLOOD]: {
        name: "SILVER BLOOD",
        title: "Silver Blood",
        type: entryTypes.OVERFLOWN_RESOURCE,
        description:
            "When losing HEALTH, loses SILVER BLOOD on self first. When losing SILVER BLOOD, raises LUNACY by 2.5% for every SILVER BLOOD lost. When MAX HEALTH rises past {current} HEALTH, spends SILVER BLOOD to replenish {missing} HEALTH. This does not trigger effects that trigger when losing SILVER BLOOD or gaining HEALTH.",
    },

    [effectKeys.MOONLIT_TEARS]: {
        name: "MOONLIT TEARS",
        title: "Moonlit Tears",
        type: entryTypes.FREE_RESOURCE,
        description:
            "At MOON PHASE, converts MOONLIT TEARS into MOONLIGHT for every 5 MOONLIT TEARS on self.",
    },

    [actionKeys.LUNAR_GROWTH]: {
        name: "LUNAR GROWTH",
        title: "Lunar Growth",
        type: entryTypes.DEFENSIVE_ACTION,
        description:
            "Restores RESOURCES on self equal to twice the user's MOONLIGHT. Enters MOON DEW.",
    },

    [effectKeys.MOON_DEW]: {
        name: "MOON DEW",
        title: "Moon Dew",
        type: entryTypes.STATE,
        description:
            "Disables LUNACY's FRAGILITY. At TURN START, exits this state.",
    },

    [elementalKeys.SCORCH]: {
        name: "SCORCH",
        title: "Scorch",
        type: entryTypes.MECHANIC,
        description:
            "While active, raises ATTRIBUTES by MOONLIGHT. Additionally, replaces SPECIAL ATTACK with LUNAR STRIKE.",
    },

    [actionKeys.LUNAR_STRIKE]: {
        name: "LUNAR STRIKE",
        title: "Lunar Strike",
        type: entryTypes.OFFENSIVE_ACTION,
        description:
            "Deals TRUE DAMAGE equal to ⌊half the average⌋ of the user's STRENGTH and DEFENSE.",
    },

    [elementalKeys.OCEAN]: {
        name: "OCEAN",
        title: "Ocean",
        type: entryTypes.MECHANIC,
        description:
            "Combination of FROST and SCORCH. While active, when replenishing HEALTH above the limit, gains SILVER BLOOD instead. Replaces HEAL with LUNAR TIDE.",
    },

    [actionKeys.LUNAR_TIDE]: {
        name: "LUNAR TIDE",
        title: "Lunar Tide",
        type: entryTypes.DEFENSIVE_ACTION,
        description:
            "Consumes RESOURCES on self equal to twice the user's MOONLIGHT. Then, restores RESOURCES on self equal to the amount consumed.",
    },

    [elementalKeys.WITHER]: {
        name: "WITHER",
        title: "Wither",
        type: entryTypes.MECHANIC,
        description:
            "Combination of FROST and NATURE. While active, when losing HEALTH or SILVER BLOOD, gains MOONLIT TEARS equal to the HEALTH or SILVER BLOOD lost. Replaces SACRIFICE with LUNAR SHED.",
    },

    [actionKeys.LUNAR_SHED]: {
        name: "LUNAR SHED",
        title: "Lunar Shed",
        type: entryTypes.OFFENSIVE_ACTION,
        description:
            "Enters GIBBOUS. ⌊Halves⌋ the user's {total} HEALTH. Gains MYCELIUM equal to the amount lost.",
    },

    [effectKeys.GIBBOUS]: {
        name: "GIBBOUS",
        title: "Gibbous",
        type: entryTypes.STATE,
        description:
            "Raises DAMAGE REDUCTION by the {missing} HEALTH percentage. At TURN START, exits this state.",
    },

    [effectKeys.MYCELIUM]: {
        name: "MYCELIUM",
        title: "Mycelium",
        type: entryTypes.MITIGATION_RESOURCE,
        description:
            "When taking PHYSICAL DAMAGE or PIERCING DAMAGE, spends MYCELIUM to reduce the damage taken. At TURN START, loses all MYCELIUM on self, then restores RESOURCES on self equal to the amount lost.",
    },

    [elementalKeys.ASH]: {
        name: "ASH",
        title: "Ash",
        type: entryTypes.MECHANIC,
        description:
            "Combination of NATURE and SCORCH. While active, when dealing PHYSICAL DAMAGE or PIERCING DAMAGE, gains FUNERARY URN equal to the damage dealt. Replaces ATTACK with LUNAR SMITE.",
    },

    [effectKeys.FUNERARY_URN]: {
        name: "FUNERARY URN",
        title: "Funerary Urn",
        type: entryTypes.MITIGATION_RESOURCE,
        description:
            "When taking PHYSICAL DAMAGE or PIERCING DAMAGE, spends FUNERARY URN to reduce the damage taken. At TURN START, loses all FUNERARY URN on self.",
    },

    [actionKeys.LUNAR_SMITE]: {
        name: "LUNAR SMITE",
        title: "Lunar Smite",
        type: entryTypes.OFFENSIVE_ACTION,
        description:
            "Deals PHYSICAL DAMAGE equal to the user's STRENGTH, ignoring a portion of the target's DEFENSE equal to the user's MOONLIGHT.",
    },

    [elementalKeys.ALBEDO]: {
        name: "ALBEDO",
        title: "Albedo",
        type: entryTypes.MECHANIC,
        description:
            "Combination of NATURE, FROST, and SCORCH. While active, at MOON PHASE, raises MOONLIGHT by 1. Replaces MIRROR with SHATTER.",
    },

    [actionKeys.SHATTER]: {
        name: "SHATTER",
        title: "Shatter",
        type: entryTypes.TRANSFORMATIVE_ACTION,
        description:
            "Sets ELEMENTAL CRYSTALS to SHATTERED. This is a FREE ACTION.",
    },

    [elementalKeys.SHATTERED]: {
        name: "SHATTERED",
        title: "Shattered",
        type: entryTypes.MECHANIC,
        description:
            "Cannot change elements. At TURN END, takes LUNIC DAMAGE equal to MOONLIGHT. Enables the effects of FROST, NATURE, SCORCH, OCEAN, WITHER, ASH, and ALBEDO. Replaces SHATTER with CHALK.",
    },

    [actionKeys.CHALK]: {
        name: "CHALK",
        title: "Chalk",
        type: entryTypes.OFFENSIVE_ACTION,
        description:
            "Spends all LUNACY. Deals LUNIC DAMAGE for every 5% LUNACY spent. Cannot be used at less than 5% LUNACY.",
    },

    [dmgTypes.LUNIC]: {
        name: "LUNIC DAMAGE",
        title: "Lunic Damage",
        type: entryTypes.DAMAGE_TYPE,
        description:
            "Reduces the target's MAX HEALTH. Ignores DEFENSE, DAMAGE MODIFIERS, and MITIGATION RESOURCES.",
    },
};

export const SERAPH_DESCRIPTIONS = {
    [aiKeys.SERAPH]: {
        name: "SERAPH",
        title: "Seraph",
        type: entryTypes.CONTROLLER,
        description:
            "The tenth and final challenge. Focuses on building up DIVINE SPARK via AEGIS, choosing to ASCEND when suitable; after ascension, optimizes EDICTS and ACTIONS to maximize its offense, defense, and scaling, choosing to use ATONE when cornered. In PROGRESSION MODE, defeating this enemy unlocks the ASCEND action.",
    },

    [actionKeys.ASCEND]: {
        name: "ASCEND",
        title: "Ascend",
        type: entryTypes.TRANSFORMATIVE_ACTION,
        description:
            "Exits all STATES. Consumes all RESOURCES on self. Sets MAX ENLIGHTENMENT to the sum of the user's MAX MANA and MAX HEALTH. Then, sets MAX MANA and MAX HEALTH to 0. Replenishes ENLIGHTENMENT equal to the LIMITED RESOURCES consumed. Taints the user's TARNISHED SIN and EMPYREAN VIRTUE in proportion to their current values, converting a total of 2.5% into TAINTED SOUL for every RESOURCES consumed other than LIMITED RESOURCES and RADIANCE. Then, tarnishes half of the user's EMPYREAN VIRTUE. Converts all DIVINE SPARK on self into FLAME OF DIVINITY. Raises FLAME OF DIVINITY by an additional 2.5% for every RADIANCE consumed. Raises REVELATION by the user's STRENGTH. Raises FORTITUDE by the user's DEFENSE. Then, sets all BASE ATTRIBUTES to 0. Enters BOUNDARY OF SELF and initiates the HEAVENLY CHOIRS. This is a FREE ACTION. Cannot be used while on STATES that replace all ACTIONS.",
    },

    [effectKeys.FLAME_OF_DIVINITY]: {
        name: "FLAME OF DIVINITY",
        title: "Flame of Divinity",
        type: entryTypes.FIXED_RESOURCE,
        description:
            "Capped at 100%. When raising FLAME OF DIVINITY above 100%, if TARNISHED SIN is higher than EMPYREAN VIRTUE, absolves TARNISHED SIN equal to the excess until it is no longer higher than EMPYREAN VIRTUE; otherwise, tarnishes EMPYREAN VIRTUE equal to the excess until it is no longer higher than TARNISHED SIN.",
    },

    [effectKeys.BOUNDARY_OF_SELF]: {
        name: "BOUNDARY OF SELF",
        title: "Boundary of Self",
        type: entryTypes.STATE,
        description:
            "Cannot die. Previews the effects of ASCENDANCE OF SPIRIT. Replaces all ACTIONS with TRANSCEND and ATTAIN.",
    },

    [actionKeys.TRANSCEND]: {
        name: "TRANSCEND",
        title: "Transcend",
        type: entryTypes.TRANSFORMATIVE_ACTION,
        description:
            "Spends 12.5% FLAME OF DIVINITY to advance the HEAVENLY CHOIRS. When less than 12.5% FLAME OF DIVINITY is available, also taints TARNISHED SIN and EMPYREAN VIRTUE on self in proportion to their current values, converting a total equal to the missing amount into TAINTED SOUL. Cannot be used on HEAVENLY CHOIR: THE NINTH. This is a FREE ACTION.",
    },

    [actionKeys.ATTAIN]: {
        name: "ATTAIN",
        title: "Attain",
        type: entryTypes.TRANSFORMATIVE_ACTION,
        description:
            "Exits BOUNDARY OF SELF and enters ASCENDANCE OF SPIRIT. Spends all FLAME OF DIVINITY on self. Raises REVELATION and FORTITUDE by a total of a ⌊percentage⌋ of their sum equivalent to the FLAME OF DIVINITY spent, raising the lower one until it is no longer lower than the other, then alternating, starting with REVELATION. Then, if TARNISHED SIN is higher than EMPYREAN VIRTUE, absolves TARNISHED SIN equal to the FLAME OF DIVINITY spent until it is no longer higher than EMPYREAN VIRTUE; otherwise, tarnishes EMPYREAN VIRTUE equal to the FLAME OF DIVINITY spent until it is no longer higher than TARNISHED SIN. This is a FREE ACTION.",
    },

    [effectKeys.REVELATION]: {
        name: "REVELATION",
        title: "Revelation",
        type: entryTypes.SPECIAL_ATTRIBUTES,
        description: "Scales certain ACTIONS and effects.",
    },

    [effectKeys.FORTITUDE]: {
        name: "FORTITUDE",
        title: "Fortitude",
        type: entryTypes.SPECIAL_ATTRIBUTES,
        description: "Reduces PHYSICAL TRIBULATION received.",
    },

    [effectKeys.PROVIDENCE]: {
        name: "PROVIDENCE",
        title: "Providence",
        type: entryTypes.JOINT_RESOURCE,
        description:
            "Starts at 100%. Belongs to the battlefield rather than to a player. Capped at 100%. Suppressed by the battlefield's DEFILEMENT. When defiled, becomes DEFILEMENT.",
    },

    [effectKeys.DEFILEMENT]: {
        name: "DEFILEMENT",
        title: "Defilement",
        type: entryTypes.JOINT_RESOURCE,
        description:
            "Starts at 0%. Belongs to the battlefield rather than to a player. Capped at 100%. Suppressed by the battlefield's PROVIDENCE. When consecrated, becomes PROVIDENCE.",
    },

    [effectKeys.ENLIGHTENMENT]: {
        name: "ENLIGHTENMENT",
        title: "Enlightenment",
        type: entryTypes.LIMITED_RESOURCE,
        description:
            "Capped by MAX ENLIGHTENMENT. When replenishing ENLIGHTENMENT above the limit, gains INSIGHT instead. At TURN START, when ENLIGHTENMENT is 0, replenishes {missing} ENLIGHTENMENT, then taints TARNISHED SIN and EMPYREAN VIRTUE in proportion to their current values, converting a total of 0.75% into TAINTED SOUL for every ENLIGHTENMENT replenished. Cannot replenish more than the remaining TARNISHED SIN and EMPYREAN VIRTUE can be tainted for.",
    },

    [effectKeys.MAX_ENLIGHTENMENT]: {
        name: "MAX ENLIGHTENMENT",
        title: "Max Enlightenment",
        type: entryTypes.MECHANIC,
        description:
            "Starts at 0. When losing MAX ENLIGHTENMENT, taints TARNISHED SIN and EMPYREAN VIRTUE in proportion to their current values, converting a total of 2.5% into TAINTED SOUL for every MAX ENLIGHTENMENT lost.",
    },

    [effectKeys.INSIGHT]: {
        name: "INSIGHT",
        title: "Insight",
        type: entryTypes.OVERFLOWN_RESOURCE,
        description:
            "When losing ENLIGHTENMENT, loses INSIGHT on self first. When MAX ENLIGHTENMENT rises past {current} ENLIGHTENMENT, spends INSIGHT to replenish {missing} ENLIGHTENMENT. At TURN START, loses all INSIGHT on self, then tarnishes 0.25% of EMPYREAN VIRTUE on self for every INSIGHT lost, and consecrates 2.5% of the battlefield's DEFILEMENT for every INSIGHT lost.",
    },

    [effectKeys.TARNISHED_SIN]: {
        name: "TARNISHED SIN",
        title: "Tarnished Sin",
        type: entryTypes.JOINT_RESOURCE,
        description:
            "Starts equal to the battlefield's DEFILEMENT. When the entity's CONDITION is reset, sets to the battlefield's DEFILEMENT. Capped at 100%. Suppressed by the entity's EMPYREAN VIRTUE and TAINTED SOUL. When absolved, becomes EMPYREAN VIRTUE. When tainted, becomes TAINTED SOUL.",
    },

    [effectKeys.EMPYREAN_VIRTUE]: {
        name: "EMPYREAN VIRTUE",
        title: "Empyrean Virtue",
        type: entryTypes.JOINT_RESOURCE,
        description:
            "Starts equal to the battlefield's PROVIDENCE. When the entity's CONDITION is reset, sets to the battlefield's PROVIDENCE. Capped at 100%. Suppressed by the entity's TARNISHED SIN and TAINTED SOUL. When tarnished, becomes TARNISHED SIN. When tainted, becomes TAINTED SOUL. At 0%, enters ABANDONED BY GRACE.",
    },

    [effectKeys.TAINTED_SOUL]: {
        name: "TAINTED SOUL",
        title: "Tainted Soul",
        type: entryTypes.JOINT_RESOURCE,
        description:
            "Starts at 0%. Capped at 100%. Cannot be lowered. Suppresses the entity's TARNISHED SIN and EMPYREAN VIRTUE. When tainting, converts TARNISHED SIN and EMPYREAN VIRTUE in proportion to their current values.",
    },

    [effectKeys.ABANDONED_BY_GRACE]: {
        name: "ABANDONED BY GRACE",
        title: "Abandoned by Grace",
        type: entryTypes.STATE,
        description:
            "Cannot act. TARNISHED SIN on self cannot be absolved. If there's no entity on ANOINTED PROXY on the battlefield, awakens the EYE OF HEAVENS and adds ANOINTMENT to the current ROUND cycle right after the current phase.",
    },

    [roundPhases.ANOINTMENT]: {
        name: "ANOINTMENT",
        title: "Anointment",
        type: entryTypes.BATTLE_PHASE,
        description:
            "If the EYE OF HEAVENS is CLOSED, sets it to OPEN. If both entities are on ABANDONED BY GRACE or have a deleted CONDITION, deletes the CONDITION of both entities and ends the MATCH in a draw. Otherwise, grants ANOINTED PROXY to the entity not on ABANDONED BY GRACE.",
    },

    [effectKeys.ANOINTED_PROXY]: {
        name: "ANOINTED PROXY",
        title: "Anointed Proxy",
        type: entryTypes.STATE,
        description:
            "Cannot die. Adds PROSECUTION to the current ROUND cycle right after the current phase. Replaces all ACTIONS with JUDGEMENT.",
    },

    [effectKeys.PROSECUTION]: {
        name: "PROSECUTION",
        title: "Prosecution",
        type: entryTypes.BATTLE_PHASE,
        description: "Counts as an EXTRA TURN.",
    },

    [actionKeys.JUDGEMENT]: {
        name: "JUDGEMENT",
        title: "Judgement",
        type: entryTypes.TRANSFORMATIVE_ACTION,
        description:
            "Deletes the opponent's CONDITION. Then, exits ANOINTED PROXY.",
    },

    [effectKeys.ASCENDANCE_OF_SPIRIT]: {
        name: "ASCENDANCE OF SPIRIT",
        title: "Ascendance of Spirit",
        type: entryTypes.STATE,
        description:
            "Cannot die. Replaces HEALTH and MANA with ENLIGHTENMENT. Replaces DAMAGE MODIFIERS with SPIRITUAL ORDINANCES. Converts PHYSICAL DAMAGE, PIERCING DAMAGE, TRUE DAMAGE, and LUNIC DAMAGE taken into PHYSICAL TRIBULATION, MENTAL TRIBULATION, SPIRITUAL TRIBULATION, and CELESTIAL TRIBULATION, respectively. Effects that ignore DEFENSE ignore FORTITUDE instead. Replaces all ACTIONS with CHASTEN, SUPPLICATE, DISCERN, and ATONE. Enables a side-menu for enabling or disabling EDICTS. Effects that replenish HEALTH or MANA directly will instead taint TARNISHED SIN and EMPYREAN VIRTUE in proportion to their current values, converting a total of 1.25% into TAINTED SOUL for every HEALTH or MANA replenished. When TARNISHED SIN is higher than EMPYREAN VIRTUE, raises MALEDICTION and DISGRACE by half the difference. When EMPYREAN VIRTUE is higher than TARNISHED SIN, raises BENEDICTION and GRACE by half the difference. Raises BENEDICTION and DISGRACE by the entity's TAINTED SOUL. Upon exiting this state, exits the HEAVENLY CHOIRS and IMMACULATE, sets REVELATION and FORTITUDE to 0, and consumes all RESOURCES, then sets MAX HEALTH to MAX ENLIGHTENMENT and MAX ENLIGHTENMENT to 0, restores RESOURCES equal to the ENLIGHTENMENT consumed, gains SACRED FLAMES equal to the other RESOURCES consumed, raises STRENGTH by the REVELATION lowered this way and DEFENSE by the FORTITUDE lowered this way, then, finally, enters CUTOFF WINGS.",
    },

    [effectKeys.CUTOFF_WINGS]: {
        name: "CUTOFF WINGS",
        title: "Cutoff Wings",
        type: entryTypes.STATE,
        description: "Cannot use AEGIS. Cannot exit this state.",
    },

    [entryTypes.TRIBULATION_TYPE]: {
        name: "TRIBULATION TYPES",
        title: "Tribulation Types",
        type: entryTypes.CATEGORY,
        description:
            "Includes PHYSICAL TRIBULATION, MENTAL TRIBULATION, SPIRITUAL TRIBULATION, and CELESTIAL TRIBULATION. All tribulation received has a minimum of 1. When tribulation would bring a target's ENLIGHTENMENT below 0 and it cannot be replenished, tarnishes 0.5% of their EMPYREAN VIRTUE for every point of excess tribulation instead. When tribulation would bring a target's MAX ENLIGHTENMENT below 0, taints their TARNISHED SIN and EMPYREAN VIRTUE in proportion to their current values instead, converting a total of 2.5% into TAINTED SOUL for every point of excess tribulation.",
    },

    [tribulationTypes.PHYSICAL]: {
        name: "PHYSICAL TRIBULATION",
        title: "Physical Tribulation",
        type: entryTypes.TRIBULATION_TYPE,
        description:
            "Converted from PHYSICAL DAMAGE. Reduces the target's ENLIGHTENMENT. Can be blocked by FORTITUDE, affected by SPIRITUAL ORDINANCES, and mitigated by certain MITIGATION RESOURCES.",
    },

    [tribulationTypes.MENTAL]: {
        name: "MENTAL TRIBULATION",
        title: "Mental Tribulation",
        type: entryTypes.TRIBULATION_TYPE,
        description:
            "Converted from PIERCING DAMAGE. Reduces the target's ENLIGHTENMENT. Ignores FORTITUDE, but can be affected by SPIRITUAL ORDINANCES and mitigated by certain MITIGATION RESOURCES.",
    },

    [tribulationTypes.SPIRITUAL]: {
        name: "SPIRITUAL TRIBULATION",
        title: "Spiritual Tribulation",
        type: entryTypes.TRIBULATION_TYPE,
        description:
            "Converted from TRUE DAMAGE. Reduces the target's ENLIGHTENMENT. Cannot be blocked by FORTITUDE, affected by SPIRITUAL ORDINANCES, or mitigated by MITIGATION RESOURCES.",
    },

    [tribulationTypes.CELESTIAL]: {
        name: "CELESTIAL TRIBULATION",
        title: "Celestial Tribulation",
        type: entryTypes.TRIBULATION_TYPE,
        description:
            "Converted from LUNIC DAMAGE. Reduces the target's MAX ENLIGHTENMENT. Cannot be blocked by FORTITUDE, affected by SPIRITUAL ORDINANCES, or mitigated by MITIGATION RESOURCES.",
    },

    [entryTypes.SPIRITUAL_ORDINANCE]: {
        name: "SPIRITUAL ORDINANCES",
        title: "Spiritual Ordinances",
        type: entryTypes.CATEGORY,
        description:
            "Includes MALEDICTION, BENEDICTION, GRACE, and DISGRACE. All different source types of SPIRITUAL ORDINANCES stack multiplicatively.",
    },

    [effectKeys.MALEDICTION]: {
        name: "MALEDICTION",
        title: "Malediction",
        type: entryTypes.SPIRITUAL_ORDINANCE,
        description:
            "Defaults to 0%. ⌊Increases⌋ PHYSICAL TRIBULATION and MENTAL TRIBULATION inflicted by the percentage. While on ASCENDANCE OF SPIRIT, effects that raise DAMAGE BONUS raise MALEDICTION instead.",
    },

    [effectKeys.BENEDICTION]: {
        name: "BENEDICTION",
        title: "Benediction",
        type: entryTypes.SPIRITUAL_ORDINANCE,
        description:
            "Defaults to 0%. ⌊Decreases⌋ PHYSICAL TRIBULATION and MENTAL TRIBULATION inflicted by the percentage. While on ASCENDANCE OF SPIRIT, effects that raise WEAKNESS raise BENEDICTION instead.",
    },

    [effectKeys.GRACE]: {
        name: "GRACE",
        title: "Grace",
        type: entryTypes.SPIRITUAL_ORDINANCE,
        description:
            "Defaults to 0%. ⌊Decreases⌋ PHYSICAL TRIBULATION and MENTAL TRIBULATION received by the percentage. While on ASCENDANCE OF SPIRIT, effects that raise DAMAGE REDUCTION raise GRACE instead.",
    },

    [effectKeys.DISGRACE]: {
        name: "DISGRACE",
        title: "Disgrace",
        type: entryTypes.SPIRITUAL_ORDINANCE,
        description:
            "Defaults to 0%. ⌊Increases⌋ PHYSICAL TRIBULATION and MENTAL TRIBULATION received by the percentage. While on ASCENDANCE OF SPIRIT, effects that raise FRAGILITY raise DISGRACE instead.",
    },

    [entryTypes.HEAVENLY_CHOIR]: {
        name: "HEAVENLY CHOIRS",
        title: "Heavenly Choirs",
        type: entryTypes.CATEGORY,
        description:
            "Includes HEAVENLY CHOIR: THE FIRST, HEAVENLY CHOIR: THE SECOND, HEAVENLY CHOIR: THE THIRD, HEAVENLY CHOIR: THE FOURTH, HEAVENLY CHOIR: THE FIFTH, HEAVENLY CHOIR: THE SIXTH, HEAVENLY CHOIR: THE SEVENTH, HEAVENLY CHOIR: THE EIGHTH, and HEAVENLY CHOIR: THE NINTH. Each of the HEAVENLY CHOIRS inherits the effects of all previous HEAVENLY CHOIRS. Upon initiating the HEAVENLY CHOIRS, enters HEAVENLY CHOIR: THE FIRST. Upon exiting the HEAVENLY CHOIRS, disables all EDICTS. Effects that trigger upon exiting the HEAVENLY CHOIRS are resolved in HEAVENLY CHOIRS order.",
    },

    [actionKeys.CHASTEN]: {
        name: "CHASTEN",
        title: "Chasten",
        type: entryTypes.OFFENSIVE_ACTION,
        description:
            "Inflicts PHYSICAL TRIBULATION equal to the user's REVELATION. Then, gains PENITENCE equal to ⌊half⌋ the user's REVELATION.",
    },

    [effectKeys.PENITENCE]: {
        name: "PENITENCE",
        title: "Penitence",
        type: entryTypes.FREE_RESOURCE,
        description:
            "Lowers REVELATION by the entity's PENITENCE. At TURN END, loses all PENITENCE on self and tarnishes 0.25% of the entity's EMPYREAN VIRTUE for every PENITENCE lost.",
    },

    [actionKeys.SUPPLICATE]: {
        name: "SUPPLICATE",
        title: "Supplicate",
        type: entryTypes.DEFENSIVE_ACTION,
        description:
            "Restores RESOURCES on self equal to the user's FORTITUDE. Then, enters IMMACULATE.",
    },

    [effectKeys.IMMACULATE]: {
        name: "IMMACULATE",
        title: "Immaculate",
        type: entryTypes.STATE,
        description:
            "⌊Lowers⌋ FORTITUDE by a percentage of itself equivalent to the battlefield's DEFILEMENT. At TURN START, exits this state.",
    },

    [actionKeys.DISCERN]: {
        name: "DISCERN",
        title: "Discern",
        type: entryTypes.TRANSFORMATIVE_ACTION,
        description:
            "Gains INSPIRATION for every 10% PROVIDENCE on the battlefield.",
    },

    [effectKeys.INSPIRATION]: {
        name: "INSPIRATION",
        title: "Inspiration",
        type: entryTypes.FREE_RESOURCE,
        description:
            "Raises REVELATION and FORTITUDE, alternating, starting with REVELATION, for every INSPIRATION on self. At TURN END, loses all INSPIRATION on self, then consecrates 2.5% of the battlefield's DEFILEMENT for every INSPIRATION lost.",
    },

    [actionKeys.ATONE]: {
        name: "ATONE",
        title: "Atone",
        type: entryTypes.TRANSFORMATIVE_ACTION,
        description:
            "Exits ASCENDANCE OF SPIRIT. Absolves the user's TARNISHED SIN, up to the battlefield's PROVIDENCE, then defiles PROVIDENCE equal to the amount absolved. Raises BURDEN OF STIGMA rank by III.",
    },

    [effectKeys.BURDEN_OF_STIGMA]: {
        name: "BURDEN OF STIGMA",
        title: "Burden of Stigma",
        type: entryTypes.RANKED_RESOURCE,
        description:
            "Cannot die. At TURN START, lowers BURDEN OF STIGMA rank by I.",
    },

    [entryTypes.EDICT]: {
        name: "EDICTS",
        title: "Edicts",
        type: entryTypes.CATEGORY,
        description:
            "Includes EDICT OF ANGELS, EDICT OF ARCHANGELS, EDICT OF PRINCIPALITIES, EDICT OF POWERS, EDICT OF VIRTUES, EDICT OF DOMINIONS, EDICT OF THRONES, EDICT OF CHERUBIM, and EDICT OF SERAPHIM. Multiple EDICTS may be enabled at a time.",
    },

    [choirKeys.FIRST]: {
        name: "HEAVENLY CHOIR: THE FIRST",
        title: "Heavenly Choir: The First",
        type: entryTypes.HEAVENLY_CHOIR,
        description:
            "Unlocks EDICT OF ANGELS. At TURN START, becomes HEAVENLY CHOIR: THE SECOND.",
    },

    [edictKeys.ANGELS]: {
        name: "EDICT OF ANGELS",
        title: "Edict of Angels",
        type: entryTypes.EDICT,
        description:
            "When using CHASTEN, before inflicting PHYSICAL TRIBULATION, defiles a tenth of the battlefield's PROVIDENCE, then tarnishes EMPYREAN VIRTUE on all entities equal to half the PROVIDENCE defiled.",
    },

    [choirKeys.SECOND]: {
        name: "HEAVENLY CHOIR: THE SECOND",
        title: "Heavenly Choir: The Second",
        type: entryTypes.HEAVENLY_CHOIR,
        description:
            "Unlocks EDICT OF ARCHANGELS. At TURN START, becomes HEAVENLY CHOIR: THE THIRD.",
    },

    [edictKeys.ARCHANGELS]: {
        name: "EDICT OF ARCHANGELS",
        title: "Edict of Archangels",
        type: entryTypes.EDICT,
        description:
            "When losing ENLIGHTENMENT or INSIGHT, gains MARTYR equal to the amount lost. Raises GRACE by the {missing} ENLIGHTENMENT percentage.",
    },

    [effectKeys.MARTYR]: {
        name: "MARTYR",
        title: "Martyr",
        type: entryTypes.FREE_RESOURCE,
        description:
            "At TURN END, loses all MARTYR on self. Then, tarnishes 0.25% of the entity's EMPYREAN VIRTUE for every MARTYR lost and consecrates 2.5% of the battlefield's DEFILEMENT for every MARTYR lost.",
    },

    [choirKeys.THIRD]: {
        name: "HEAVENLY CHOIR: THE THIRD",
        title: "Heavenly Choir: The Third",
        type: entryTypes.HEAVENLY_CHOIR,
        description:
            "Unlocks EDICT OF PRINCIPALITIES. At TURN START, becomes HEAVENLY CHOIR: THE FOURTH.",
    },

    [edictKeys.PRINCIPALITIES]: {
        name: "EDICT OF PRINCIPALITIES",
        title: "Edict of Principalities",
        type: entryTypes.EDICT,
        description:
            "When using SUPPLICATE, gains SANCTUARY instead of restoring RESOURCES.",
    },

    [effectKeys.SANCTUARY]: {
        name: "SANCTUARY",
        title: "Sanctuary",
        type: entryTypes.MITIGATION_RESOURCE,
        description:
            "When receiving PHYSICAL TRIBULATION or MENTAL TRIBULATION, spends SANCTUARY to reduce the tribulation received, then gains SACRILEGE equal to the amount spent. At TURN START, loses all SANCTUARY on self and consecrates 2.5% of the battlefield's DEFILEMENT for every SANCTUARY lost.",
    },

    [effectKeys.SACRILEGE]: {
        name: "SACRILEGE",
        title: "Sacrilege",
        type: entryTypes.FREE_RESOURCE,
        description:
            "When using CHASTEN, spends all SACRILEGE to increase the {base} tribulation inflicted by the amount spent. At TURN END, loses all SACRILEGE on self and tarnishes 2.5% of the entity's EMPYREAN VIRTUE for every SACRILEGE lost.",
    },

    [choirKeys.FOURTH]: {
        name: "HEAVENLY CHOIR: THE FOURTH",
        title: "Heavenly Choir: The Fourth",
        type: entryTypes.HEAVENLY_CHOIR,
        description:
            "Unlocks EDICT OF POWERS. At TURN START, becomes HEAVENLY CHOIR: THE FIFTH.",
    },

    [edictKeys.POWERS]: {
        name: "EDICT OF POWERS",
        title: "Edict of Powers",
        type: entryTypes.EDICT,
        description:
            "When using DISCERN, gains SACRED FLAMES for every 10% PROVIDENCE on the battlefield.",
    },

    [effectKeys.SACRED_FLAMES]: {
        name: "SACRED FLAMES",
        title: "Sacred Flames",
        type: entryTypes.FREE_RESOURCE,
        description:
            "At TURN END, tarnishes 0.25% of the entity's EMPYREAN VIRTUE and restores RESOURCES on self for every SACRED FLAMES on self.",
    },

    [choirKeys.FIFTH]: {
        name: "HEAVENLY CHOIR: THE FIFTH",
        title: "Heavenly Choir: The Fifth",
        type: entryTypes.HEAVENLY_CHOIR,
        description:
            "Unlocks EDICT OF VIRTUES. At TURN START, becomes HEAVENLY CHOIR: THE SIXTH.",
    },

    [edictKeys.VIRTUES]: {
        name: "EDICT OF VIRTUES",
        title: "Edict of Virtues",
        type: entryTypes.EDICT,
        description:
            "When using ACTIONS, if not already a FREE ACTION, defiles 10% of the battlefield's PROVIDENCE to become a FREE ACTION. Increases the PROVIDENCE defiled by 10% for every time this effect has triggered on the current TURN. Does not activate if the battlefield does not have enough PROVIDENCE.",
    },

    [choirKeys.SIXTH]: {
        name: "HEAVENLY CHOIR: THE SIXTH",
        title: "Heavenly Choir: The Sixth",
        type: entryTypes.HEAVENLY_CHOIR,
        description:
            "Unlocks EDICT OF DOMINIONS and enables HALLOWED ECHOES. At TURN START, becomes HEAVENLY CHOIR: THE SEVENTH.",
    },

    [edictKeys.DOMINIONS]: {
        name: "EDICT OF DOMINIONS",
        title: "Edict of Dominions",
        type: entryTypes.EDICT,
        description:
            "When using CHASTEN, lowers HALLOWED ECHOES by 10%. When using SUPPLICATE, raises HALLOWED ECHOES by 10%. When using DISCERN, inverts HALLOWED ECHOES.",
    },

    [effectKeys.HALLOWED_ECHOES]: {
        name: "HALLOWED ECHOES",
        title: "Hallowed Echoes",
        type: entryTypes.FIXED_RESOURCE,
        description:
            "Starts at 0%. Can go from -50% to 50%. Raises MALEDICTION and DISGRACE equal to the entity's HALLOWED ECHOES lower than 0%. Raises BENEDICTION and GRACE equal to the entity's HALLOWED ECHOES higher than 0%. At TURN START, or upon exiting the HEAVENLY CHOIRS, sets HALLOWED ECHOES to 0%.",
    },

    [choirKeys.SEVENTH]: {
        name: "HEAVENLY CHOIR: THE SEVENTH",
        title: "Heavenly Choir: The Seventh",
        type: entryTypes.HEAVENLY_CHOIR,
        description:
            "Unlocks EDICT OF THRONES and enables the CODEX OF BLASPHEMY. At TURN START, becomes HEAVENLY CHOIR: THE EIGHTH.",
    },

    [edictKeys.THRONES]: {
        name: "EDICT OF THRONES",
        title: "Edict of Thrones",
        type: entryTypes.EDICT,
        description:
            "When using CHASTEN, SUPPLICATE, or DISCERN, adds BLASPHEMY OF YESTERDAY, BLASPHEMY OF TODAY, or BLASPHEMY OF TOMORROW to the CODEX OF BLASPHEMY, respectively.",
    },

    [effectKeys.CODEX_OF_BLASPHEMY]: {
        name: "CODEX OF BLASPHEMY",
        title: "Codex of Blasphemy",
        type: entryTypes.MECHANIC,
        description:
            "Can hold up to three BLASPHEMIES. When a fourth one is added, expunges the oldest one to make space. Clicking on any of the BLASPHEMIES expunges it. Upon exiting the HEAVENLY CHOIRS, expunges all BLASPHEMIES, starting from the oldest.",
    },

    [entryTypes.BLASPHEMY]: {
        name: "BLASPHEMIES",
        title: "Blasphemies",
        type: entryTypes.CATEGORY,
        description:
            "Includes BLASPHEMY OF YESTERDAY, BLASPHEMY OF TODAY, and BLASPHEMY OF TOMORROW. When BLASPHEMIES are expunged, removes them from the CODEX OF BLASPHEMY.",
    },

    [blasphemyKeys.YESTERDAY]: {
        name: "BLASPHEMY OF YESTERDAY",
        title: "Blasphemy of Yesterday",
        type: entryTypes.BLASPHEMY,
        description:
            "When expunged, if {missing} ENLIGHTENMENT is higher than {current} ENLIGHTENMENT, absolves TARNISHED SIN equal to a tenth of the {missing} ENLIGHTENMENT percentage. When expunged, if {current} ENLIGHTENMENT is higher than {missing} ENLIGHTENMENT, tarnishes EMPYREAN VIRTUE equal to a tenth of the percentage of MAX ENLIGHTENMENT filled by {current} ENLIGHTENMENT.",
    },

    [blasphemyKeys.TODAY]: {
        name: "BLASPHEMY OF TODAY",
        title: "Blasphemy of Today",
        type: entryTypes.BLASPHEMY,
        description:
            "When expunged, if the battlefield's PROVIDENCE is higher than its DEFILEMENT, absolves TARNISHED SIN equal to a tenth of the battlefield's PROVIDENCE. When expunged, if the battlefield's DEFILEMENT is higher than its PROVIDENCE, tarnishes EMPYREAN VIRTUE equal to a tenth of the battlefield's DEFILEMENT.",
    },

    [blasphemyKeys.TOMORROW]: {
        name: "BLASPHEMY OF TOMORROW",
        title: "Blasphemy of Tomorrow",
        type: entryTypes.BLASPHEMY,
        description:
            "When expunged, if TARNISHED SIN is higher than EMPYREAN VIRTUE, absolves a tenth of TARNISHED SIN on self, then tarnishes the opponent's EMPYREAN VIRTUE equal to the TARNISHED SIN absolved. When expunged, if EMPYREAN VIRTUE is higher than TARNISHED SIN, tarnishes a tenth of EMPYREAN VIRTUE on self, then absolves the opponent's TARNISHED SIN equal to the EMPYREAN VIRTUE tarnished.",
    },

    [choirKeys.EIGHTH]: {
        name: "HEAVENLY CHOIR: THE EIGHTH",
        title: "Heavenly Choir: The Eighth",
        type: entryTypes.HEAVENLY_CHOIR,
        description:
            "Unlocks EDICT OF CHERUBIM. At TURN START, becomes HEAVENLY CHOIR: THE NINTH.",
    },

    [edictKeys.CHERUBIM]: {
        name: "EDICT OF CHERUBIM",
        title: "Edict of Cherubim",
        type: entryTypes.EDICT,
        description:
            "When the battlefield's PROVIDENCE is defiled, gains MOTES OF RUIN for every 2.5% defiled. When the battlefield's DEFILEMENT is consecrated, gains MOTES OF CREATION for every 2.5% consecrated.",
    },

    [effectKeys.MOTES_OF_RUIN]: {
        name: "MOTES OF RUIN",
        title: "Motes of Ruin",
        type: entryTypes.FREE_RESOURCE,
        description:
            "At TURN END, converts MOTES OF RUIN into STARS OF APOCALYPSE for every 4 MOTES OF RUIN on self.",
    },

    [effectKeys.MOTES_OF_CREATION]: {
        name: "MOTES OF CREATION",
        title: "Motes of Creation",
        type: entryTypes.FREE_RESOURCE,
        description:
            "At TURN START, converts MOTES OF CREATION into STARS OF GENESIS for every 4 MOTES OF CREATION on self.",
    },

    [entryTypes.CELESTIAL_STAR]: {
        name: "CELESTIAL STARS",
        title: "Celestial Stars",
        type: entryTypes.CATEGORY,
        description:
            "Includes STARS OF APOCALYPSE and STARS OF GENESIS. Upon exiting the HEAVENLY CHOIRS, enacts all STARS OF GENESIS and STARS OF APOCALYPSE in this order.",
    },

    [effectKeys.STARS_OF_APOCALYPSE]: {
        name: "STARS OF APOCALYPSE",
        title: "Stars of Apocalypse",
        type: entryTypes.CELESTIAL_STAR,
        description:
            "Raises DISGRACE by 2.5% for every STARS OF APOCALYPSE on self. Clicking enacts a star, inflicting SPIRITUAL TRIBULATION on all entities. Right-clicking enacts in batches of 10.",
    },

    [effectKeys.STARS_OF_GENESIS]: {
        name: "STARS OF GENESIS",
        title: "Stars of Genesis",
        type: entryTypes.CELESTIAL_STAR,
        description:
            "Raises BENEDICTION by 2.5% for every STARS OF GENESIS on self. Clicking enacts a star, restoring RESOURCES to all entities. Right-clicking enacts in batches of 10.",
    },

    [choirKeys.NINTH]: {
        name: "HEAVENLY CHOIR: THE NINTH",
        title: "Heavenly Choir: The Ninth",
        type: entryTypes.HEAVENLY_CHOIR,
        description:
            "Unlocks EDICT OF SERAPHIM. Upon entering this choir, awakens the EYE OF HEAVENS.",
    },

    [effectKeys.EYE_OF_HEAVENS]: {
        name: "EYE OF HEAVENS",
        title: "Eye of Heavens",
        type: entryTypes.MECHANIC,
        description:
            "Can be CLOSED or OPEN. Awakens as OPEN. While awakened, adds RECKONING to the current ROUND cycle after ROUND START.",
    },

    [roundPhases.RECKONING]: {
        name: "RECKONING",
        title: "Reckoning",
        type: entryTypes.BATTLE_PHASE,
        description:
            "Added to ROUND after ROUND START. At RECKONING, if there is no entity on the battlefield on HEAVENLY CHOIR: THE NINTH, returns the EYE OF HEAVENS to dormancy.",
    },

    [eyeKeys.CLOSED]: {
        name: "CLOSED",
        title: "Closed",
        type: entryTypes.MECHANIC,
        description: "At RECKONING, becomes OPEN.",
    },

    [eyeKeys.OPEN]: {
        name: "OPEN",
        title: "Open",
        type: entryTypes.MECHANIC,
        description: "At RECKONING, becomes CLOSED.",
    },

    [edictKeys.SERAPHIM]: {
        name: "EDICT OF SERAPHIM",
        title: "Edict of Seraphim",
        type: entryTypes.EDICT,
        description:
            "When the EYE OF HEAVENS is OPEN: Raises BENEDICTION and GRACE by half the battlefield's PROVIDENCE. Raises MALEDICTION and DISGRACE by half the battlefield's DEFILEMENT. When the EYE OF HEAVENS is CLOSED: Raises MALEDICTION and DISGRACE by half the battlefield's PROVIDENCE. Raises BENEDICTION and GRACE by half the battlefield's DEFILEMENT.",
    },
};

export const DESCRIPTIONS = {
    ...GENERAL_DESCRIPTIONS,
    ...WARLOCK_DESCRIPTIONS,
    ...BLOODKNIGHT_DESCRIPTIONS,
    ...PALADIN_DESCRIPTIONS,
    ...CYBORG_DESCRIPTIONS,
    ...MAESTRO_DESCRIPTIONS,
    ...AUGUR_DESCRIPTIONS,
    ...SHADOW_SORCERER_DESCRIPTIONS,
    ...VOYAGER_DESCRIPTIONS,
    ...LUNATIC_DESCRIPTIONS,
    ...SERAPH_DESCRIPTIONS,
};
