# Simple Game

A turn-based combat and resource-management game built with React and Vite. Both players take turns executing actions, managing resource pools, and countering their opponent. A match ends when either player's health or max health reaches 0, ending in victory, defeat, or a draw.

![Setup Print](readme-assets/simple-game-setup.png)

Simple Game Expanded can be played at: https://simple-game-hd.vercel.app/

## Pre-Battle Setup & Attribute Allocation

Before starting a match, players configure battle settings during the setup phase:

* **Attribute Allocation:** Players have 10 base attribute points to distribute freely between two core attributes:
  * **Str (Strength):** Increases the damage dealt by certain offensive actions.
  * **Def (Defense):** Decreases the physical damage taken.
* **Stat Distribution Modes:** Stat points can be allocated manually or assigned through preset distribution modes:
  * **Custom:** Manual point distribution, with an optional random roller.
  * **Challenge:** Assigns the preset attribute distribution used by the controller in Progression Mode.
  * **Balanced:** Splits points evenly between Str and Def.
  * **Full Str / Full Def:** Assigns all 10 available points into a single attribute.
* **Match Configuration:** Players choose who takes the first turn (Player One, Player Two, or Random) and set the controller for each entity (Human manual control or autonomous AI archetypes).

## Battle Structure

A basic round consists of the following phases, though rounds can be extended with additional transitional phases:

* **Round Start:** A transitional phase at the start of a round.
* **Turn:** An active player's sequence, subdivided into three subphases:
  * **Upkeep:** Applies turn-start triggers, states, and resource conversions.
  * **Plan:** The player executes available actions and manages combat interactions.
  * **Commit:** Applies turn-end effects, resource decays, and damage over time.
* **Round End:** A transitional phase concluding the active round.

## Resources

Abilities that consume resources draw from **Mitigation Resources**, **Free Resources**, and **Limited Resources** in that order, while resource restoration occurs in reverse:

* **Mitigation Resources:** Temporary defensive pools that absorb incoming physical and piercing damage before health is lost.
* **Free Resources:** Uncapped pools used to scale damage, fuel actions, or trigger mechanical effects.
* **Limited Resources:** Primary capacity pools (health and mana) with non-fixed caps that route overflow recovery into secondary pools.
* **Overflown Resources:** Secondary pools gained when restoring limited resources above their cap, consumed before primary resources.
* **Fixed Resources:** Percentage-based meters with strict limits that track mechanic progress, trigger state transformations, or modify damage parameters.
* **Ranked Resources:** Tier-based counters that scale the strength of specific effects.
* **Global Resources:** Shared battleground pools that affect both players.

## Progression Mode

- **Warlock:** Focuses on Special Attack damage scaling based on mana imbalance.
- **Bloodknight:** Uses Sacrifice to convert health into extra attributes.
- **Paladin:** Generates mitigation shields and builds divine energy to scale Strength and restore resources.
- **Shadow Sorcerer:** Enters Umbral Core to manage self-damaging burn loops and restoration triggers.
- **Cyborg:** Fires laser attacks while managing heat buildup and dynamo charge.
- **Maestro:** Manipulates Sonority through offensive and defensive actions, using Babel and The Sound of Silence to invert its polarity.
- **Augur:** Sockets runes into an array through actions and detonates them with Curse.
- **Voyager:** Assigns colored stars to resolve Starfall effects.
- **Lunatic:** Configures elemental crystal combinations and adapts actions according to the mirrored moon phase.
- **Seraph:** Ascend through the Heavenly Choirs, managing Edicts and Tarnishment to deliver the final Judgement.

## Controls & Shortcuts

* **Spacebar:** Starts a match, pauses/resumes automatic turn progression timers during a match, or continues to the next opponent after a win in Progression Mode.
* **Welcome, continue, and completion screens:** Spacebar presses the main button. M plays Custom on the welcome screen, and Alt + R resets the match on the continue screen.
* **Middle Mouse Click (Wheel):** Click on any term or UI element to open a tooltip; clicking highlighted terms inside opens nested tooltips. Hovering an element shows its name, which can be turned off in the settings.
* **Hover Over Actions:** Simulates the immediate outcome of an action (can be combined with Shift). Can be turned off in the settings.
* **Shift (Hold):** Simulates turn-end effects and upcoming Starfall resolutions. Can be set to toggle or turned off in the settings.
* **Ctrl / Cmd (Hold):** Shows the next round on the timeline. Can be set to toggle or turned off in the settings.
* **F / Shift + F:** Cycle through game speed settings (1x, 1.5x, 2x, or 4x) forwards or backwards.
* **V:** Toggle Inf speed.
* **E / Shift + E:** Switch to the next or previous number mode available (Actions, Elements, Stars, or Edicts).
* **1 to 9, 0, -, =:** Use the action or interaction of the current number mode. The keys are shown on the buttons, and can be configured in the settings.
* **Stars mode:** 1 to 7 select a color, - / = subtract or add a star (Alt for batches of 10), and 8 / 9 toggle the Crimson or Azure Constellation.
* **Actions mode while ascended:** 1 to 4 use an action, 5 to 7 expunge a blasphemy, and 8 / 9 use a Star of Apocalypse or Genesis (Alt for batches of 10).
* **Shift + number key (Actions mode):** Simulate it instead. The simulation stays after releasing Shift, and pressing the same keys again ends it.
* **A:** Ascend, in any number mode.
* **Z / X:** Undo or redo the previous action on the current turn.
* **G / H / C:** Toggle the Glossary, History, or Code Insert panels.
* **Setup codes:** The Code panel shows a code with the current setup (controllers, attributes, starting player, turn timer, and deathmatch), such as `S2-HUMAN.7.3-SERAPH.BEST-P1`. Entering it in the same panel loads that setup, and turns off Progression Mode.
* **Q / K:** Toggle the Settings or the Shortcuts list.
* **S:** Toggle the match statistics (after a match).
* **M:** Toggle Progression Mode (setup screen).
* **Esc:** Close the open tooltip or panel, leave the selected Planner or History step, hide the setup selection, or end the simulation of a number key.
* **P:** Toggle the Planner, where you build a plan step by step (by hand or by an AI) and see the result of each step.
* **↑ / ↓:** Browse the steps of the open Planner or History (the one with a selected step, if both are open).
* **Home / End:** Go to the first or last step of the open Planner or History.
* **L:** Play or stop the steps of the open History, at the current game speed.
* **B:** Play from the selected History step: the match goes back to it, paused. Spacebar confirms and Esc cancels. Not available in Progression Mode.
* **O / I:** Export the match to a file (while paused or after it ends), or import one (setup screen or after a match). An imported match can be browsed in the History, and continued if it wasn't over.
* **Shift + O / I:** Export the steps of the open Planner to a file, or import them on top of the current state. Importing is not available in Progression Mode.
* **Shift + R:** Restart the current match.
* **Alt + R:** Reset the match and return to the setup screen.
* **W:** Toggle which player starts a match (setup screen).
* **E (setup screen):** Switch the selected player.
* **↑ / ↓ (setup screen):** Move between the options of the selected player (Attributes, Controller, STR, and DEF).
* **← / → (setup screen):** Change the selected option.
* **R (setup screen):** Randomize the attributes of the selected player (Custom attributes only).

## Getting Started

### Prerequisites

* Node.js (v18 or higher recommended)
* npm

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd <project-folder>