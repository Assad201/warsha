<!-- Made by scripts/lessons-to-docs.mjs from site/content. Do not edit by hand. -->

# The library

**An Arabic e-library and reader**

A library you walk through like a room. You read, take notes, listen to the text and ask about it. Reading itself needs no key.

## What is in the app

- A 3D room
- The reader
- Notes
- Narration
- Ask about the book

## AI never writes inside a text that has an author

**What broke:** It is easy to ask a model to complete a missing page or simplify a hard sentence. Then the reader cannot tell which words are the author’s.

**The repair:** The original text stays as it is. What the model writes comes after it, separate and clearly labelled.

Copy this: store the original and the model’s additions in two places, never in one text.

## Free to read is not free to sell

**What broke:** A book that is free online is not yours to publish or sell. A story may be old while its edition or translation is new and protected.

**The repair:** Each book shows its source, its edition and its licence.

Copy this: write the licence down on the day you add the material. Finding it months later is much harder.

## The minute limit and the day limit are two problems

**What broke:** Both arrive with the same error number. One goes away in moments. For the other, a short wait does nothing.

**The repair:** For the minute limit we wait and retry. For the day limit we stop using that model and tell the person when it renews. Background work uses light models, so the strong ones are left for the reader’s questions.

Copy this: read the text of the error and not only its number.

## A limit on silence, not on the whole reply

**What broke:** A limit on total time cuts off a long reply that is going well, and still makes you wait for one that died at the start.

**The repair:** The timer now starts again whenever a piece of the reply arrives. If the silence is long, we stop.

Copy this: ask “when did something last arrive?” and not “when did we start?”.

## The same sentence forever

**What broke:** Sometimes a model gets stuck and repeats one sentence without end, using up quota with every line.

**The repair:** We check the end of the text while it arrives and stop when the same piece keeps repeating. We also treat every ending except the normal one as an error, so a cut-off text is never saved as a complete one.

Copy this: getting some text does not mean you got all of it.

## Long work, piece by piece

**What broke:** Sending a whole chapter in one request is a gamble. If the connection drops near the end, everything is lost.

**The repair:** We split the text into pieces of a few thousand characters and save each one when it is done. When the model needs tools, it gets a few rounds at most and then has to answer.

Copy this: save as you go, and put a limit on anything that can repeat.

## Right-to-left is more than alignment

**What broke:** Setting the page direction flips the text. It does not flip swipes, arrow keys or taps on the page edge. A reader who swipes forward lands on the previous page.

**The repair:** We mirrored every movement. In Arabic the next page is to the left, for touch and for the keyboard.

Copy this: use the app with your finger in both languages. Looking at it is not enough.

## Where did the reader stop?

**What broke:** A page number is a poor bookmark. A larger font or another screen moves every page.

**The repair:** We save the position of the character in the text and work out the page when the book opens.

Copy this: save what stays the same and calculate what changes.

---

[Try the app taken from this story](https://assad201.github.io/warsha/#/apps/library) · [All lessons](README.md)
