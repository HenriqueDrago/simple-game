# Simple Game

**Simple Game** is a simple, yet highly complex, turn-based combat game. Two players take turns using actions to attack, defend, and recover, managing their resources until one of them is defeated.

Play it on [itch.io](https://hdrago.itch.io/simple-game) or at [simple-game-hd.vercel.app](https://simple-game-hd.vercel.app/), in English or Brazilian Portuguese.

![The setup of a match](readme-assets/simple-game-setup.png)

## How it plays

Before a match, each player splits 10 points between Strength and Defense. During it, most actions end the turn, but some can be used several times in a row. A player is defeated when their Health or Max Health reaches 0.

Almost nothing is free. Healing spends your mana, but recovering more mana than you can hold damages you at the end of your turn. Having more mana than your opponent makes your Special Attack stronger, but hitting them with it gives them the difference. Each new action adds resources of its own, which interact with the ones you already have.

Hover over an action to see its exact result before using it. Middle-click almost anything to read what it does, or open the Glossary to read every rule.

Everything can be done with the mouse, and almost everything with the keyboard too. Most buttons show their own key, and pressing **K** shows the full list.

![The Glossary](readme-assets/simple-game-glossary.png)

## Progression Mode

Start with four actions, Attack, Guard, Heal, and Special Attack, and face ten enemies in order. From the second one on, each enemy unlocks the action it's based on:

- **Warlock:** fights with the four starting actions, using its mana advantage to deal more damage.
- **Bloodknight:** sacrifices its health to raise its attributes and reduce the damage it takes.
- **Paladin:** blocks damage with a shield, using what it absorbs to strengthen its counterattack.
- **Shadow Sorcerer:** burns both players with a growing flame, keeping it from consuming itself first.
- **Cyborg:** fires several lasers per turn, using the heat they generate to become stronger.
- **Maestro:** shifts its balance between offense and defense, inverting it to recover or to damage the opponent.
- **Augur:** gains runes as it acts, enduring their penalties and detonating them to trigger their final effects.
- **Voyager:** gathers stars over several turns, assigning them colors to defend, recover, or attack.
- **Lunatic:** combines elements to change what it can do, using the moon to grow stronger.
- **Seraph:** ascends beyond health and mana, fighting over virtue and sin instead.

These aren't classes, and everything you unlock works together. The Bloodknight's sacrifice makes the Paladin's shield bigger, and each of the Cyborg's lasers shifts the Maestro's balance. The enemies use a few of these combinations, but there are many more.

To skip an enemy, type its name in the Code panel during the setup, such as `WARLOCK`. There is one more code, revealed after defeating all ten.

## Custom Mode

Everything is unlocked, and you decide how the match works. Each player can be controlled by a person or by any of the ten AIs, so you can fight a specific enemy, play against someone on the same screen, or watch two AIs fight. You can also change who controls each player in the middle of a match.

The turn timer limits how long each person has to play. It can give a fixed time for each turn, a time bank for the whole match, or both. Running out of time on a turn ends it, and emptying the bank loses the match.

Deathmatch keeps a match from going on for too long. From a chosen round onward, both players receive penalties at the start of every round, such as taking damage, losing Damage Reduction, or having less time to play. You choose which penalties to use, when each one starts, and how much it grows.

Every setup has a code, which can be shared or used to repeat it later.

![A match between two people, with the turn timer and Deathmatch on](readme-assets/simple-game-custom.png)

## Tools

### Simulations

Nothing is random during a match, so every result can be known in advance. Hovering over an action shows what it does to both players, and hovering over a phase of the timeline shows how the match will be when it gets there.

![The result of Dark Promise being simulated](readme-assets/simple-game-simulation.png)

### Planner

Tests a whole sequence of moves for both players without changing the match. You can click each step to see its result, change the ones that don't work, and then have the plan played for you.

![A turn being tested in the Planner](readme-assets/simple-game-planner.png)

### History

Keeps everything that has happened in the match. You can go back to any step to see how both players were at that point and, in Custom Mode, continue playing from there.

A match can also be saved as a file, to continue it later or send it to someone. The file keeps every move, so the whole match can still be reviewed.

![The History of a match](readme-assets/simple-game-history.png)

### Statistics

When a match ends, shows charts of the damage, actions, and resources of each player.

![The Statistics of a finished match](readme-assets/simple-game-statistics.png)

## How it's built

Simple Game started as a single page in plain HTML, CSS, and JavaScript, which is still in `simple-game-classic/`. The current version, in `simple-game-expanded/`, uses React 19 and Vite, with an engine that can run a whole match without the interface.

### The round rebuilds itself

A round isn't a fixed list of turns. After every step, the game keeps the phases up to the current one and builds the rest again, based on what already happened in the round and on the current state of both players. Assigning a star adds a Starfall after that player's turn, and removing it takes the Starfall away. Actions only change the state of the match, and don't need to know anything about the order of the round.

### Previews are real moves

A match is a single immutable object, and each action is a function that receives it and returns a new one. This means any action can be tried without affecting the match. Previews, the Planner, and the AIs all use the real actions this way, and even the color that warns about a dangerous action comes from trying it first. No prediction is written separately, so a new rule works in all of them at once.

### Matches are saved as moves

Nothing is random once a match starts, so the same moves always lead to the same result. A match file has the setup, every move, and the final state, and importing it plays the whole match again. If it ends differently, the file was damaged or the rules have changed, and the game refuses it. The History uses the same replay to show any point of the match.

### Tooltips link themselves

Most descriptions mention other rules, which have descriptions of their own. To make them easier to follow, every name that appears in a tooltip is highlighted and opens its own tooltip below the current one, so a rule can be followed as far as needed without leaving the match.

The descriptions are written as plain text, with no links in them. When the game loads, it makes a list of the names of every entry, and each text is searched for them before being shown. The list comes from the same language file as the descriptions, so a new entry is linked in every text that mentions it, and a translation gets its links without any extra work.

### AIs play the same game

Each enemy has its own AI, written for the way it plays. They choose by trying actions on a copy of the match, and some look several actions ahead. This can take a while, so they run in a Web Worker to keep the interface from freezing.

Since any actions can be combined, and the controller of a player can change in the middle of a match, an AI may have to continue from a situation it would never reach by itself. When a state replaces the actions of a player, such as the Seraph's ascension, the AI made for that state plays instead.

The engine also runs in Node, where a script plays the AIs against each other with different attributes. It saves the result and the history of every match, and I use them to balance the game and improve the AIs.

## Project structure

- `simple-game-expanded/`: the current game.
  - `src/utils/`: the game engine and the AIs.
  - `src/components/` and `src/contexts/`: the interface.
  - `src/locales/`: every text of the game, one file per language, with writing guidelines.
  - `src/cli/`: scripts that run the engine without the interface.
- `simple-game-classic/`: the original version, in plain HTML, CSS, and JavaScript.

## Running it locally

You need npm and [Node.js](https://nodejs.org/) 20.19 or higher (22.13 or higher on version 22).

```bash
git clone https://github.com/HenriqueDrago/simple-game.git
cd simple-game/simple-game-expanded
npm install
npm run dev
```

To create a build, use `npm run build`, and `npm run preview` to open it. `npm run lint` checks the code, and `npx tsx src/cli/eval.js` plays the AIs against each other.
