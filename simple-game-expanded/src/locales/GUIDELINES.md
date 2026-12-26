# Description writing guidelines

Rules for the text of the Glossary entries (`en.json`).

## Rule 1

Never address the reader directly. Describe what happens to "self", "the user", "the opponent", "the target", or "all entities" instead of "you"/"your".

- Bad: "You gain 1 MANA."
- Good: "Gains 1 MANA."

Exception: the descriptions of the enemies tell the player how to unlock what comes next, with this sentence: "In PROGRESSION MODE, defeat this enemy to unlock SACRIFICE and the PALADIN enemy." "Enemy" is only needed to tell the enemy apart from the ACTION in the same sentence. The WARLOCK unlocks no ACTION, so its sentence leaves it out: "In PROGRESSION MODE, defeat this enemy to unlock the BLOODKNIGHT."

## Rule 2

Write effects as verbs in the third-person singular present tense (the "-s" form), with the subject implied.

- Bad: "Gain HARMONY.", "Lose all HALO."
- Good: "Gains HARMONY.", "Loses all HALO.", "Restores RESOURCES.", "Deals PIERCING DAMAGE."

## Rule 3

Omit the conversion rate when it is 1:1 between integers.

- Bad: "Gains 1 MOONSHINE for every 1 HEALTH lost."
- Good: "Gains MOONSHINE equal to the HEALTH lost."

## Rule 4

Always specify the conversion rate when converting between floats and integers.

- Floats: percentages (DAMAGE MODIFIERS, SPIRITUAL ORDINANCES, JOINT RESOURCES, FIXED RESOURCES).
- Integers: all other RESOURCES, and ATTRIBUTES.
- Bad: "Raises DYNAMO for every CHARGE BARRIER lost."
- Good: "Raises DYNAMO by 5% for every CHARGE BARRIER lost.", "Gains PRECOGNITION for every 10% excess."

Always write rates with "for every", never "per".

- Bad: "Raises LUNACY by 2.5% per MOONSHINE spent."
- Good: "Raises LUNACY by 2.5% for every MOONSHINE spent."

Omit the integer side of the rate when it is 1.

- Bad: "Gains 1 PRECOGNITION for every 10% excess."
- Good: "Gains PRECOGNITION for every 10% excess.", "Gains 2 PRECOGNITION for every 10% excess."

## Rule 5

When referencing another entry, write its name exactly as defined in that entry's `name` field, including case. The keyword dictionary matches names verbatim to highlight terms and link tooltips, so any variation breaks the integration.

- Bad: "Gains Radiance.", "Enters weapons deployed.", "Raises the DIVINE SPARKS."
- Good: "Gains RADIANCE.", "Enters WEAPONS DEPLOYED.", "Raises DIVINE SPARK."

## Rule 6

Use the verb pair that matches the kind of value being changed (increase / decrease):

| Value | Verbs |
|---|---|
| Resource categories (RESOURCES, LIMITED RESOURCES, etc.) | restores / consumes |
| LIMITED RESOURCES, each {fill} (HEALTH, MANA, etc.) | replenishes / loses |
| LIMITED RESOURCES, each {cap} (MAX HEALTH, MAX MANA, etc.) | raises / lowers |
| OVERFLOWN RESOURCES, FREE RESOURCES, MITIGATION RESOURCES | gains / loses |
| STARS | gains / loses |
| Fixed resources | raises / lowers |
| Ranked resources | raises / lowers, followed by "rank" |
| Dual resources | see rule 16 |
| DAMAGE MODIFIERS, SPIRITUAL ORDINANCES | raises / lowers |
| ATTRIBUTES | raises / lowers |

- Good: "Restores RESOURCES.", "Replenishes ENLIGHTENMENT.", "Gains MOONSHINE.", "Raises DYNAMO by 10%.", "Raises STARBREACH rank by I.", "Lowers WEAKNESS by 10%.", "Raises STRENGTH by 1."

Exceptions:

- Use "sets" when a value becomes another regardless of its current value.
  - Example: "Sets MAX HEALTH to 0."
- Use "converts" when a resource is turned into another resource within the same sentence.
  - Example: "Converts all RED STARS into WHITE STARS."
- Use "spends" when a value is used up to trigger an effect and "converts" does not apply.
  - Example: "Spends MOONSHINE to increase the base damage dealt."
- Use "halves" when a value is reduced to half of its current amount.
  - Example: "Halves total HEALTH."
- In SHADOW SORCERER entries, use "burns" for removing resources, unless the resource cannot be burned, or it is part of a list that includes a resource that cannot be burned; in those cases, use "extinguishes".
  - Example: "Burns RESOURCES on all entities.", "Extinguishes all SHADOWFLAME on self."
- When several ranked resources share one operation, list them and write "ranks" once at the end instead of repeating "rank" after each.
  - Example: "Sets STARBREACH, CONSTELLATION, AZURE CONSTELLATION, and CRIMSON CONSTELLATION ranks to 0."
- Use "grants" where "gains" would apply, but the receiver is an entity other than self.
  - Example: "Grants DISSONANCE to the opponent."
- Likewise, use "depletes" where "loses" would apply, but the loss is inflicted by an effect on a named entity rather than simply happening to self.
  - Example: "Spends PROPHECY OF DOOM to deplete the entity's PRECOGNITION, then MANA."
- Use "reduces" / "increases" when the verbs above do not fit grammatically, such as in DAMAGE TYPES and TRIBULATION TYPES entries, where the damage itself is the subject.
  - Example: "Reduces the target's HEALTH.", "Reduces the target's MAX ENLIGHTENMENT."

## Rule 7

When an effect replenishes a LIMITED RESOURCE but cannot make it overflow, write "missing" before the resource name.

- Bad: "Replenishes ENLIGHTENMENT." (when capped at MAX ENLIGHTENMENT)
- Good: "Replenishes missing ENLIGHTENMENT."

## Rule 8

When damage or tribulation is mentioned explicitly, use "deals" / "takes" for damage and "inflicts" / "receives" for tribulation.

- Bad: "Inflicts PHYSICAL DAMAGE.", "Takes SPIRITUAL TRIBULATION."
- Good: "Deals PHYSICAL DAMAGE.", "Takes TRUE DAMAGE.", "Inflicts PHYSICAL TRIBULATION.", "Receives SPIRITUAL TRIBULATION."

## Rule 9

Use "enters" / "exits" for STATES. Use "grants" when an entity other than self enters a state.

- Bad: "Removes this state.", "Gains GUARDING.", "The opponent enters ANOINTED PROXY."
- Good: "Enters GUARDING.", "At TURN START, exits this state.", "Grants ANOINTED PROXY to the opponent."

## Rule 10

Refer to entities as follows:

- Always specify which entity is affected, unless the verb already makes it explicit ("gains", "spends", "sets", "enters", "exits", "deals", "takes", "inflicts", "receives"). "Sets" only names the entity when it is someone other than self. In ACTIONS, "replenishes" also counts as explicit.
- In STATES, ELEMENTAL CRYSTALS elements, EDICTS, RUNES, and BLASPHEMIES entries, assume self; only specify the entity when it is someone else.
  - Example: "Raises DAMAGE REDUCTION by 50%." (GUARDING), "Raises DEFENSE by MOONLIGHT." (FROST)
- For DAMAGE MODIFIERS, SPIRITUAL ORDINANCES, and ATTRIBUTES being changed, assume self unless stated otherwise. ATTRIBUTES used as a scaling source still name their owner.
  - Example: "Raises WEAKNESS and FRAGILITY by the entity's BAD OMEN."
  - Example: "Raises DEFENSE by the user's STRENGTH."
- When a rate counts an amount the entity holds ("for every"), write "X on self" (or "X on the battlefield" for JOINT RESOURCES that belong to the battlefield) instead of the possessive form.
  - Bad: "Raises STRENGTH for every 5% of the entity's DIVINE SPARK."
  - Good: "Raises STRENGTH for every 5% DIVINE SPARK on self." "Gains INSPIRATION for every 10% PROVIDENCE on the battlefield."
- FIXED RESOURCES, JOINT RESOURCES, LIMITED RESOURCES, and CONDITION avoid "on self"; name their owner with the possessive form instead ("the user's", "the entity's", "the target's", etc.), unless the entry already assumes self. The exception is an amount counted by a rate ("for every").
  - Example: "Raises the user's DYNAMO and OVERHEAT by 10%." (LASER)
  - Example: "Raises STRENGTH for every 5% DIVINE SPARK on self."

  LIMITED RESOURCES also use "on self" when an entry says "loses all".

  - Example: "Loses all PERMAFROST on self."
- With "converts" (X into Y), specify X's entity when the other rules require it, but only specify Y's entity when it ends up with a different entity than X.
  - Example: "At TURN START, converts all CONJECTURE on self into PRECOGNITION."

  STARS converted into other STARS always stay with the same entity, so neither side is specified, unless it is an ACTION.

  - Example: "At RED STARFALL, converts all RED STARS into WHITE STARS."
  - Example: "Converts all GRAY STARS on self into WHITE STARS." (CHART)
- With "halves", use "the user's" (in ACTIONS) or "the entity's" (elsewhere) instead of "on self".
  - Example: "Halves the user's total HEALTH."
- Self: use "self" for values that are changed by the effect, such as resources being restored, consumed, or transformed.
  - Example: "Consumes all RESOURCES on self.", "Loses all HALO on self.", "Restores RESOURCES on self."
- User / entity: use "the user's" (in ACTIONS) or "the entity's" (elsewhere) for values that an effect scales on or converts from, but that are not changed by it.
  - Example: "Deals PHYSICAL DAMAGE equal to the user's STRENGTH."
  - Example: "Raises REVELATION by the entity's INSPIRATION."
- Opponent: in OFFENSIVE ACTIONS and in DAMAGE TYPES / TRIBULATION TYPES entries, use "target", since they carry offensive intent (even when they can affect self). Everywhere else, including class AI entries, use "opponent".
  - Example: "Reduces the target's HEALTH." (DAMAGE TYPES)
  - Example: "Raises the opponent's BAD OMEN by 30%." (elsewhere)
- Multiple entities: use "all entities", with "to" after "restores" and "on" otherwise.
  - Example: "Restores RESOURCES to all entities.", "Burns RESOURCES on all entities."
- Battlefield: use "the battlefield" for JOINT RESOURCES that belong to the battlefield (PROVIDENCE and DEFILEMENT) rather than to any entity.
  - Example: "Consecrates 2.5% of the battlefield's DEFILEMENT."
- Master: use "the master" for the owner of STARS.
  - Example: "Consumes the master's RESOURCES equal to normal ORANGE STARS converted."
- Player: use "player" for general definitions outside of a MATCH or of any specific class.
  - Example: "During SETUP, players have 10 points to distribute freely."
- Player One / Player Two: use only when referring to that specific player.
- Prefer the possessive form ("the opponent's X") over a prepositional one ("X on the opponent"), except with "self", which always uses "on self", even after "restores".
  - Bad: "PROVIDENCE on the battlefield", "BAD OMEN on the opponent", "RESOURCES to self"
  - Good: "the battlefield's PROVIDENCE", "the opponent's BAD OMEN", "HALO on self", "Restores RESOURCES on self."
- "their" / "its" may replace a repeated entity term, as long as the meaning stays clear.
  - Example: "When reducing the target's ENLIGHTENMENT below 0, tarnishes their EMPYREAN VIRTUE instead."
- When one effect changes values on both self and another entity, also name self with "on self", even in entries that assume self, and even for FIXED RESOURCES and JOINT RESOURCES.
  - Bad: "Absolves a tenth of TARNISHED SIN, then tarnishes the opponent's EMPYREAN VIRTUE …"
  - Good: "Absolves a tenth of TARNISHED SIN on self, then tarnishes the opponent's EMPYREAN VIRTUE …"

## Rule 11

When referring to amounts of a LIMITED RESOURCE:

- Use "missing" for the gap between its max and its current amount.
  - Example: "Replenishes missing MANA by 30% of the user's MAX MANA."
- Use "current" for the filled amount, explicitly excluding its OVERFLOWN RESOURCES.
  - Example: "Converts current MANA equal to 30% of MAX MANA into PAST MEMORIES." (RUNE OF URD)
- Use "total" to include its OVERFLOWN RESOURCES, only where leaving it out would be ambiguous, such as effects that halve or compare it.
  - Example: "Halves the user's total HEALTH." (SACRIFICE, LUNAR SHED)
  - Example: "Halves the entity's total ENLIGHTENMENT." (EDICT OF ANGELS)

## Rule 12

Use these verbs when something becomes available:

- "enables" when an entry passively causes a unique UI segment to be displayed.
  - Example: "Enables the RUNIC ARRAY." (VISIONARY), "Enables the CODEX OF BLASPHEMY."
- "enables" / "disables" when effects are turned on or off.
  - Example: "Enables the effects of FROST, NATURE, …" (SHATTERED), "Disables LUNACY's FRAGILITY."
- "unlocks" when an option becomes selectable.
  - Example: "Unlocks EDICT OF ANGELS."
- "adds" for BATTLE PHASES, stating where in the current ROUND cycle they are added. Name the entity whose phase is referenced, even in entries that otherwise assume self.
  - Example: "Adds MOON PHASE to the current ROUND cycle before ROUND END."
  - Example: "Adds SINGULARITY to the current ROUND cycle after the entity's STARFALL."

## Rule 13

When mixing percentages and integers:

- When changing an integer by a percentage, state what the percentage is taken from, since an integer can only change by an integer amount. It can be the value itself.
  - Bad: "Lowers STRENGTH by 30%."
  - Good: "Lowers STRENGTH by 30% of itself.", "Replenishes HEALTH by 15% of MAX HEALTH."
- When turning an integer into a percentage, state what it is compared against, unless it is the missing amount of a LIMITED RESOURCE (compared against its max implicitly).
  - Example: "Raises DAMAGE REDUCTION by the percentage of MAX HEALTH filled by BLOOD SACRIFICE."
  - Example: "Raises DAMAGE REDUCTION by the missing HEALTH percentage."
- For values displayed as percentages (FIXED RESOURCES, JOINT RESOURCES, DAMAGE MODIFIERS, SPIRITUAL ORDINANCES), use percentages for direct additions and subtractions, and fractions for scaling.
  - Example: "Raises DYNAMO by 10%." (10% + 10% = 20%)
  - Example: "Raises MALEDICTION by half the missing ENLIGHTENMENT percentage." (66% / 2 = 33%)

## Rule 14

Only write a word in full caps when it is the name of an entry. Other important words (UI elements, buttons, keys, modes, outcomes, etc.) only capitalize their first letter. Acronyms (AI, UI) and single-letter keys (P, F, Z) keep their usual form.

- Bad: "Pressing SPACE starts a MATCH.", "Opens the GLOSSARY.", "Ends in VICTORY."
- Good: "Pressing Space starts a MATCH.", "Opens the Glossary.", "Ends in Victory."

## Rule 15

Never describe rounding in words. Wrap the rounded words in a marker instead: ⌊floor⌋ or ⌈ceil⌉. The only exceptions are the ROUNDED DOWN and ROUNDED UP entries.

- Bad: "Gains PENITENCE equal to half the user's REVELATION, rounded down."
- Good: "Gains PENITENCE equal to ⌊half⌋ the user's REVELATION."
- Only mark rounding that can change a result. Values that always come out whole and splits covered by "alternating" get no marker.
  - Example: "Gains HALO equal to twice the user's DEFENSE."
- Never mark "for every", since it always counts full steps. The rest of the entry says what happens to the leftover.
  - Example: "Spends all LUNACY. Deals LUNIC DAMAGE for every 5% LUNACY spent." (leftover lost)
  - Example: "Converts STARDUST into WHITE STARS for every 3 STARDUST on self." (leftover kept)
- The marker follows the result the player sees, not the function used in the code.
  - Example: "⌊Halves⌋ the user's total HEALTH." (19 becomes 9, even if the loss is a ceil)
- The wording decides which words are marked:
  1. "halves", "lowers", "increases", "decreases": mark the verb.
     - Example: "⌊Lowers⌋ STRENGTH by 30% of itself."
  1. Any other verb ("gains", "deals", "extinguishes"): mark the amount.
     - Example: "Gains LINGERING EMBER equal to ⌈half⌉ the amount extinguished."

  When the rounded part is a total split between values, mark the amount (ATTAIN).

- Mark as few words as possible, and leave entry names outside.
  - Bad: "⌊Halves the user's total HEALTH⌋."
- Use one marker for each rounding, and never nest them.

Examples in the other rules leave the markers out.

## Rule 16

JOINT RESOURCES come in groups that share one fixed range, so raising one lowers the others by the same amount. Instead of "raises" / "lowers", each group uses its own verbs, whose object is the side being lost:

- "consecrates" converts DEFILEMENT into PROVIDENCE, "defiles" converts PROVIDENCE into DEFILEMENT.
- "tarnishes" converts EMPYREAN VIRTUE into TARNISHED SIN, "absolves" converts TARNISHED SIN into EMPYREAN VIRTUE.
- "taints" converts TARNISHED SIN and EMPYREAN VIRTUE into TAINTED SOUL.

Unlike the standard sentence order ("Raises X by Y%"), the amount comes first ("Consecrates Y% of X"). When the amount is not a direct percentage, write it after the resource with "equal to".

- Bad: "Raises the battlefield's PROVIDENCE by 2.5%.", "Consecrates the battlefield's DEFILEMENT by 2.5%.", "Raises the entity's TARNISHED SIN by 0.25%."
- Good: "Consecrates 2.5% of the battlefield's DEFILEMENT.", "Defiles 10% of the battlefield's PROVIDENCE.", "Tarnishes 0.25% of the entity's EMPYREAN VIRTUE.", "Absolves TARNISHED SIN equal to a tenth of the battlefield's PROVIDENCE."

## Rule 17

When one effect converts several resources at once, split in proportion to their current values, name the resources and the split first, then the total amount and what it becomes, so the amount does not read as applying to each resource.

- Bad: "Taints 2.5% of TARNISHED SIN and EMPYREAN VIRTUE.", "Taints 2.5% of TARNISHED SIN and EMPYREAN VIRTUE into TAINTED SOUL for every ENLIGHTENMENT lost, in proportion to their current values.", "Taints 1.25% of TARNISHED SIN and 1.25% of EMPYREAN VIRTUE."
- Good: "Taints TARNISHED SIN and EMPYREAN VIRTUE in proportion to their current values, converting a total of 2.5% into TAINTED SOUL."

## Rule 18

RANKED RESOURCES use Roman numerals wherever an integer would be written for their rank. A rank of 0 stays "0", since Roman numerals have no zero. For every other rule, ranks are treated as integers.

- Bad: "Raises STARBREACH rank by 1.", "Raises BURDEN OF STIGMA rank by 3."
- Good: "Raises STARBREACH rank by I.", "Raises BURDEN OF STIGMA rank by III.", "Sets STARBREACH rank to 0."

## Rule 19

Never put a clause or condition in parentheses; fold it into the sentence instead. Parentheses only hold a short gloss of a single term or a list of values.

- Bad: "With a minimum of 10 seconds (or the time per TURN, if lower)."
- Good: "With a minimum of 10 seconds or the time per TURN, whichever is lower.", "HUMAN (manual) control", "game speed settings (1x/1.5x/2x/4x)"

## Rule 20

Wrap "cap", "fill", "missing", "current", "total", "base", "final", "suppressed", "clogs", and "augmented" in braces when they have the meaning of their entries. The word inside must be in the `terms` list of an entry, which holds every form used, such as "clogs" and "clogging". Leave their ordinary uses plain.

Names in capitals link without braces. Never use another form of a name, such as "TURNS"; reword the sentence instead.

- Good: "Replenishes {missing} MANA.", "⌊Halves⌋ the user's {total} HEALTH.", "Increases {base} damage dealt."
- Good: "Gains CINDERS equal to the total amount burned.", "Added to the current ROUND cycle.", "Can be raised above the cap." (FIXED RESOURCES have no {cap})

Examples in the other rules leave the braces out.

## Rule 21

When the order of the effects changes the outcome, write them in the order they happen.

- Bad: "Halves the user's total HEALTH. Enters CEREMONIAL." (the HEALTH lost would not become BLOOD SACRIFICE)
- Good: "Enters CEREMONIAL. Then, halves the user's total HEALTH."
- This includes when a value is measured: a value changed by an earlier effect is read as already changed.
- Use "then" or "before" when the order could be missed.
- Effects whose order does not change the outcome may go in any order.
- For effects of using ACTIONS, use "when" if they happen as part of the ACTION, and "after" if they happen once it is done.
    - Good: "When using ATTACK, spends all RADIANCE to increase the final damage dealt."
    - Good: "After using OFFENSIVE ACTIONS, sets RECOLLECTION to 0%."

## Rule 22

Write "Capped at" before a value and "Capped by" before another entry.

- Good: "Capped at 100%.", "Capped by MAX HEALTH."

## Rule 23

With phases, use "at" when an effect triggers, and "during" for what a player can or cannot do.

- Good: "At MOON PHASE, raises MOONLIGHT by 1.", "Cannot assign STARS during this phase."

## Rule 24

Never put a colon between a condition and its effect; use a comma. Colons only introduce lists. The exception is RUNES entries, where they separate the effects of each moment.

- Bad: "When the EYE OF HEAVENS is OPEN: Raises BENEDICTION."
- Good: "When the EYE OF HEAVENS is OPEN, raises BENEDICTION."
- Good: "Upon acquisition: Raises RECOLLECTION by 50%." (RUNE OF URD)

## Rule 25

Entries that appear on the screen have an `interaction` field, shown in italics below the description. The description says what the entry does, and `interaction` says how it appears and how the player uses it. Only include what the screen does not explain by itself. When a category has members, only the category has the field, except for details that belong to a single member.

- Bad: "Can hold up to three BLASPHEMIES. Clicking on any of the BLASPHEMIES expunges it." (in the description)
- Good: "Clicking a filled slot expunges it." (in `interaction`)

Write it in this order, leaving out what does not apply:

1. Where the control appears, and when.
2. What its numbers, marks, and colors mean.
3. What each click does.
4. What hovering does.
5. The main keys, last, starting with "On the keyboard,".

- Bad: "Opened by the Glossary button at the top of the screen or by pressing G."
- Good: "Opened by the Glossary button at the top of the screen. […] On the keyboard, G opens it, and Esc closes it."

## Rule 26

General entries do not mention specific effects outside of their "Includes" lists, to avoid spoilers. Describe the interaction in the entry of the specific effect instead.

- Bad: "Changes to SONORITY happen after the effects of the ACTION." (in ACTIONS)
- Good: "After using DEFENSIVE ACTIONS, raises the entity's SONORITY by 15%." (in SONORITY)
