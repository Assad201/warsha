<!-- Made by scripts/lessons-to-docs.mjs from site/content. Do not edit by hand. -->

# Backrooms

**An Arabic maze horror game**

A first-person game. It began as a single web page and was rebuilt as a phone app with three levels. Most of its lessons are about fairness: how to scare a player without cheating them.

## What is in the app

- Menu and difficulty
- The maze
- Puzzles
- Three levels

## A perfect maze is a dull one

**What broke:** The well-known way to generate a maze leaves exactly one route between any two points. The rest is dead ends, and a monster behind you in a dead end means no escape.

**The repair:** We opened some walls after generating it. Now there are loops you can run around to get away.

Copy this: the mathematically neat result is not always fun. Play it before you keep it.

## A key behind a sealed wall

**What broke:** Put goals in random places and one of them may land where nobody can go. The player will search for a long time for something out of reach.

**The repair:** The code starts from the player and walks every open corridor. Goals go only in places it reached.

Copy this: anything generated at random needs a check that proves it can be solved.

## Three mistakes you could not see

**What broke:** In the first version, sounds on the right came from the left. Footsteps were tied to how fast the screen was drawn, so they were mostly silent. And easy was harder than hard, because we divided by a number that should have been multiplied.

**The repair:** We put the difficulty numbers in one table that is easy to look at, with a test that each level is harder than the one before. Footsteps no longer depend on how fast the screen is drawn.

Copy this: keep important numbers in one place, and test what they mean and not only that they exist.

## Start from the answer, then make the puzzle

**What broke:** A random puzzle may have no answer, or several while the game accepts only one.

**The repair:** We pick the answer first and build the puzzle around it. Then a small program tries to solve it, to be sure.

Copy this: it works for any quiz. Let the code know the answer before the question is shown.

## A robot that finishes the levels

**What broke:** Nobody can play three full levels after every small change.

**The repair:** We wrote a robot player that finishes the levels inside the test. If it gets stuck, something broke.

Copy this: test the whole trip from the first screen to the last, not just the parts.

## One monster, one rule

**What broke:** A player who loses without knowing why is not scared the next time. They are annoyed, and they close the game.

**The repair:** Each monster has one rule that a player can work out, and one way to deal with it.

Copy this: make your app react in ways people can predict, and tell them what to do when something goes wrong.

## A bug you can bring back

**What broke:** Every maze is different. Someone says they got stuck in a corner, you play another maze and see nothing.

**The repair:** Each round starts from a number called the seed. The same number gives the same maze, so we can see the bug happen and then fix it.

Copy this: if anything in your app is random, save the number it started from.

## Pictures and sounds you may use

**What broke:** A picture you find in a search usually belongs to someone, even if no name is written under it.

**The repair:** We used material under CC0, a licence by which the maker gives up their rights to everyone. It does not require credit. We gave it anyway.

Copy this: keep a list with the name, source and licence of every file.

---

[Try the app taken from this story](https://assad201.github.io/warsha/#/apps/maze) · [All lessons](README.md)
