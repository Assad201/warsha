<!-- Made by scripts/lessons-to-docs.mjs from site/content. Do not edit by hand. -->

# The fitness coach

**An Arabic fitness coach for iPhone**

An app that writes an exercise plan for your goal and your injuries. It taught us that a tidy answer can still hurt someone, and that safety is the job of the code.

## What is in the app

- The plan
- Chat
- Estimate from a photo
- Settings and key

## A tidy plan can do harm

**What broke:** The data arrived in perfect shape. That does not stop a plan from loading an injured knee, naming an exercise that does not exist, or asking for far too many sets.

**The repair:** The code removes any exercise it does not know and any that is unsafe for the injury. It keeps sets and rest within sensible limits.

Copy this: the model suggests and the code decides. If a rule matters, write it in code even when it is also in the prompt.

## A list too long for the schema

**What broke:** We listed every exercise name in the schema so that the model could pick no other. When the list grew, the request itself was refused.

**The repair:** We made the field plain text, moved the list into the prompt, and let the code check each name that comes back.

Copy this: keep the schema simple and move long lists into a check in code.

## A second reviewer is not enough

**What broke:** We asked a second, light model to review the plan. But when the review itself fails it comes back empty, and empty looks exactly like “no problems”.

**The repair:** We kept the review because it notices useful things, and we kept the checks in code because they run every time.

Copy this: tell “we looked and found nothing” apart from “we could not look”.

## The key in the phone’s safe

**What broke:** A person’s key is like a password. Keeping it in an ordinary settings file makes it easy to reach.

**The repair:** We keep it in the keychain, the place on an iPhone made for secrets.

Copy this: in a phone app, use the store for secrets that the system gives you. On a web page, let people choose whether the key is remembered or forgotten on closing.

## Words that cannot wait for a model

**What broke:** Someone might write in the middle of a workout that their chest hurts. A model can be slow, cut off, or answer with a training tip.

**The repair:** The code looks for emergency phrases before asking the model and shows at once what to do. The safety rules go with every chat, not only the first message.

Copy this: write the replies to dangerous situations by hand and do not leave them to a model.

## An estimate from a photo is a guess

**What broke:** A photo of a plate of rice does not say how much oil is in it. Show one bare number and people will read it as a measurement.

**The repair:** We show the estimate with how confident it is, and people can change it before saving.

Copy this: whatever a model guesses should look like a guess and be easy to correct.

---

[Try the app taken from this story](https://assad201.github.io/warsha/#/apps/planner) · [All lessons](README.md)
