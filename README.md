# Simple Game

A turn-based combat game between two players, built with React and Vite. The rules start simple: attack, guard, heal, and manage your mana. Each enemy you defeat adds a new way to fight, and any of them can be combined.

**Play it at [simple-game-hd.vercel.app](https://simple-game-hd.vercel.app/)**, in English or Brazilian Portuguese.

![The setup of a match](readme-assets/simple-game-setup.png)

## How a match works

Each player distributes 10 points between two attributes: **Strength**, which increases the damage of certain actions, and **Defense**, which decreases the physical damage taken.

In every round, each player has a turn to act. Most actions end the turn, but some are free. A player whose Health or Max Health reaches 0 loses, and if it happens to both at once, the match ends in a draw.

You don't need to learn the rules beforehand:

- **Tooltips:** middle-click almost anything on the screen to see what it does. Highlighted terms open their own tooltips.
- **Glossary:** every rule in the game, with search.
- **Simulations:** hover over an action to see its exact outcome before using it.

## Game modes

- **Progression Mode:** face ten AIs, one at a time, unlocking new actions along the way. Recommended for new players.
- **Custom matches:** every action is available from the start. Each side can be played by a person or by any of the AIs, so you can play against a friend on the same screen, or watch two AIs fight.

### The enemies

| Enemy               | Fights with                                     |
| ------------------- | ----------------------------------------------- |
| **Warlock**         | A mana advantage that strengthens its attacks   |
| **Bloodknight**     | Its own health, traded for attributes           |
| **Paladin**         | Shields that build up divine power              |
| **Shadow Sorcerer** | Flames that burn both players                   |
| **Cyborg**          | Lasers, and the heat they build up              |
| **Maestro**         | The balance between offense and defense         |
| **Augur**           | Runes that are stored, then detonated           |
| **Voyager**         | Stars of seven colors, each with its own effect |
| **Lunatic**         | Elemental crystals and the phases of the moon   |
| **Seraph**          | Ascension, virtue, and sin                      |

### Secret codes

During the setup, the Code panel (**C**) accepts codes that skip an enemy of Progression Mode. The code is the name of the enemy, such as `WARLOCK` or `SHADOW SORCERER`. It unlocks the action and the next enemy that defeating it would, but the skipped enemy doesn't count as defeated.

There is one more code, which unlocks something else. It's revealed at the end of Progression Mode, to those who defeat all ten enemies.

## Features

- **Timeline:** shows every phase of the round, and simulates the match up to any of them.
- **Planner:** tests a sequence of moves for both players without changing the match.
- **History:** goes back to any point of the match, and plays again from there.
- **Statistics:** charts of the damage, actions, and resources of a finished match.
- **Match files:** export a match to keep, share, or continue it.
- **Setup codes:** share a setup as a short text, such as `S2-HUMAN.7.3-SERAPH.BEST-P1`, loaded in the same Code panel.
- **Turn timer and Deathmatch:** optional limits for faster matches.

## Controls

Everything can be played with the mouse, and almost everything with the keyboard. These are the main keys, and **K** shows the full list in the game.

| Key          | Effect                                 |
| ------------ | -------------------------------------- |
| Middle click | Open a tooltip                         |
| Space        | Start, pause, or resume the match      |
| 1 to =       | Use an action or interaction           |
| E            | Change what the number keys do         |
| Shift (hold) | Simulate up to the selected phase      |
| Z / X        | Undo or redo                           |
| F            | Change the game speed                  |
| G / H / P    | Open the Glossary, History, or Planner |
| Q            | Open the Settings                      |

## Running it locally

Requires [Node.js](https://nodejs.org/) 20.19 or higher (22.13 or higher on version 22) and npm.

```bash
git clone https://github.com/HenriqueDrago/simple-game.git
cd simple-game/simple-game-expanded
npm install
npm run dev
```

| Command                   | Effect                                                                       |
| ------------------------- | ---------------------------------------------------------------------------- |
| `npm run dev`             | Starts the development server                                                |
| `npm run build`           | Builds the game to `dist/`                                                   |
| `npm run preview`         | Serves the build                                                             |
| `npm run lint`            | Runs ESLint                                                                  |
| `npx tsx src/cli/eval.js` | Plays the AIs against each other and saves the results, to check the balance |

## Project structure

- `simple-game-expanded/`: the current game.
    - `src/utils/`: the game engine and the AIs.
    - `src/components/` and `src/contexts/`: the interface.
    - `src/locales/`: every text of the game, one file per language, with writing guidelines.
    - `src/cli/`: scripts that run the engine without the interface.
- `simple-game-classic/`: the original version, in plain HTML, CSS, and JavaScript.
