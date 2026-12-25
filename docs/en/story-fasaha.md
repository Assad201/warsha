<!-- Made by scripts/lessons-to-docs.mjs from site/content. Do not edit by hand. -->

# Fasaha

**An Arabic public-speaking and voice coach**

A web page that we wrapped as an iPhone app. You record yourself speaking, it measures the delivery and suggests an exercise. The hardest part was the sound itself.

## What is in the app

- Training levels
- Studio: recording and measurements
- Chat with the coach
- Role-play conversations
- Voice lab
- Poems

## Every browser records a different format

**What broke:** A recording made in one browser is not the same kind of file as one made in another. What works on your device can fail on a friend’s.

**The repair:** We now convert every recording to one format before sending it: a WAV file with one channel and 16,000 samples a second.

Copy this: make files uniform at the door. Do not leave that job to the service that receives them.

## A complete sound that no player would open

**What broke:** Some generated voices arrive as raw numbers. The sound is all there, but nothing in the file tells a player how to read it.

**The repair:** We added 44 bytes at the start that describe the sound: its rate, its channels and its length. After that every player opened it.

Copy this: look at the start of the file first. If the description is there, leave it alone. If the data is raw, add it.

## A correct key that the server refuses

**What broke:** People copy a key out of an Arabic message or note, and invisible marks that control writing direction come with it. The key looks fine on screen and the service refuses it.

**The repair:** We strip spaces, quotes and invisible marks from the key before saving it.

Copy this: clean everything that gets pasted. Never ask people to fix something they cannot see.

## A busy model should not stop the app

**What broke:** At busy hours a model turns requests away. Asking the same one again and again only makes the person wait for nothing.

**The repair:** A model that refuses rests for ten minutes and another one answers in its place.

Copy this: keep a short list of models, and remember which one refused a moment ago.

## Four layers for sound data

**What broke:** The measurement screen needs numbers in fixed places. Asking the model nicely is not enough, because it may add chatter around them or forget one.

**The repair:** We use four layers: a schema that fixes the shape, a description in words, a forgiving reader that finds the data inside other text, and a last check on the values.

Copy this: each layer catches what another misses, and the last check is the one you cannot skip.

## A repair that broke every number

**What broke:** We added a guard that kept every number between 0 and 100, because scores are. It ran on all numbers, so a sound filter set to 8000 Hz quietly became 100 Hz. No error appeared. Even the test passed, because its fake answers were all small.

**The repair:** We wrote the limits of each number in the schema itself and tested the values at the edges.

Copy this: never use one rule for all numbers, and test the smallest and largest values that are allowed.

## Do not hide the backup voice

**What broke:** When the generated voice fails, the device voice can read instead. If that happens silently, the listener thinks the poorer voice is what we promised.

**The repair:** We say on screen which voice is speaking.

Copy this: a backup is a good thing as long as you announce it.

## Verses that nobody wrote

**What broke:** Ask a model for a verse about patience and it may write one itself and credit a famous poet. It scans well and the credit is false.

**The repair:** We let the model say that it found nothing, and the app shows only verses that exist in a real source.

Copy this: make “not found” an acceptable answer, and compare every quotation with its source in code.

## Tests that use no quota

**What broke:** If every test asked the real model, the free quota would be gone before we opened the app.

**The repair:** Our tests get their answers from a fake model whose replies we write ourselves, so they cost nothing.

Copy this: test your code with saved replies, and include bad ones: cut off, empty and incomplete. Leave the quota for people.

## A new address means starting from zero

**What broke:** A browser saves progress under the address of the page. If the address inside the app wrapper changes, the saved progress seems to be gone.

**The repair:** We keep the same address in every version.

Copy this: choose the address before you publish and leave it alone once people are using it.

---

[Try the app taken from this story](https://assad201.github.io/warsha/#/apps/fasaha) · [All lessons](README.md)
