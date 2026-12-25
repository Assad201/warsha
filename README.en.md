# Warsha

[العربية](README.md)

Warsha (ورشة, "workshop") is an open-source project that helps you make your first AI app with the free Gemini models.
It has short lessons, ready apps that you change to suit yourself, and a small library that handles the usual failures.
Everything is in Arabic and English.

**The site:** <https://assad201.github.io/warsha/>

## Who it is for

- People who have never written code and want an app that works, and to understand what is inside it.
- Developers who want a clean start without outside libraries.
- People who train adults and need clear Arabic examples.

## Start in a minute

1. Open the [site](https://assad201.github.io/warsha/). There is nothing to install and no account to make with us.
2. Pick a ready app and try it. It answers with examples until you add a key.
3. Change the name, colour and texts, then download your app as one file that opens in a browser.
4. When you want real answers, create a free key in [Google AI Studio](https://aistudio.google.com/apikey) and paste it into the app.

## Ready apps

<!-- templates:start -->

| App | What it does | Level | Try it |
| --- | --- | --- | --- |
| [Chat assistant](templates/chat/) | An assistant with a character and knowledge that you decide. | Easy | [Open](https://assad201.github.io/warsha/templates/chat/) |
| [Ask a photo](templates/photo/) | Pick a photo and the model explains it, reads the text in it, or answers your question about it. | Easy | [Open](https://assad201.github.io/warsha/templates/photo/) |
| [Quiz maker](templates/quiz/) | A short quiz on any topic or text, to play alone or in turns. | Easy | [Open](https://assad201.github.io/warsha/templates/quiz/) |
| [Translator that keeps the tone](templates/translate/) | Translates into languages and Arabic dialects, keeps the tone of the text, and splits long texts into parts. | Easy | [Open](https://assad201.github.io/warsha/templates/translate/) |
| [Writing helper](templates/writer/) | Paste your text to improve it, shorten it or change its tone, and see every word that changed. | Easy | [Open](https://assad201.github.io/warsha/templates/writer/) |
| [Speaking coach](templates/fasaha/) | Speak for a minute. The app measures your pauses and how steady your voice is, then the coach gives honest notes and a short drill. | Medium | [Open](https://assad201.github.io/warsha/templates/fasaha/) |
| [What can I cook?](templates/kitchen/) | Photograph your fridge or type what is in it, correct the list, and get three recipes and a shopping list. | Medium | [Open](https://assad201.github.io/warsha/templates/kitchen/) |
| [Week planner](templates/planner/) | Write a goal and pick your days, and get a week you can tick off and put in your calendar. | Medium | [Open](https://assad201.github.io/warsha/templates/planner/) |
| [Choose-your-path story](templates/story/) | Pick a hero, a place and a mood, then decide what happens in each chapter until the end. | Medium | [Open](https://assad201.github.io/warsha/templates/story/) |
| [Study companion](templates/study/) | Paste your notes to get a summary, flashcards and key terms, each card tied to a phrase in your text. | Medium | [Open](https://assad201.github.io/warsha/templates/study/) |
| [Library and reader](templates/library/) | A shelf and a calm reader, with a helper that explains, summarises and answers from the open chapter only. | Advanced | [Open](https://assad201.github.io/warsha/templates/library/) |
| [Maze of rooms](templates/maze/) | A 3D maze game where the AI designs the look of a level from your description. | Advanced | [Open](https://assad201.github.io/warsha/templates/maze/) |

<!-- templates:end -->

## How it works

An app is an ordinary web page. When you press send:

1. The app puts your words together with the instructions you wrote.
2. The library, `warsha.js`, sends the request from your browser straight to Google. It does not pass through a server of ours.
3. If a model is busy or its quota is used up, the library asks the next free model.
4. The library checks that the reply is complete and has the right shape, and then you see it.

The library is one file, written to be read: [`warsha.js`](packages/warsha-core/src/warsha.js). It is explained on
[its own page](packages/warsha-core/README.md).

## Lessons from real apps

Warsha grew out of problems we met in four projects: a speaking coach, an Arabic library, a maze game and a fitness coach.
Some of the lessons:

- Every browser records sound in a different format, so convert a recording to one format before sending it.
- A key copied out of Arabic text can carry invisible direction marks that break it, so clean it before saving.
- The minute limit and the day limit are different problems. Each needs its own message and its own fix.
- A model can repeat the same sentence forever, so notice the loop and stop it.
- Check numbers and ids written by a model in code before you use them.

The rest, each with its problem and fix, are on the [stories page](https://assad201.github.io/warsha/#/stories).

## Privacy and the terms of the free tier

- Warsha has no tracking, no advertising, and no server that collects what you write.
- The site and the ready apps keep your key in your browser and send it to Google only. You can remove it at any time.
- An app that AI writes for you is new code that nobody has checked. The preview keeps it away from your key. Read it, or ask someone who can, before you use your key in the downloaded file.
- On the free tier Google uses what you send and receive to improve its products, and people may review it. Do not send private or confidential information.
- You must be 18 or older. You may not make an app that is directed at people under 18 or likely to be used by them.
- Your app may not give medical advice.
- The terms say the API is for building with the models for professional or business purposes, not for consumer use. Read them before you publish an app.
- If you offer your app to users in the EEA, Switzerland or the UK, Google's terms require the paid tier.
- The free quota is limited and it changes, so we do not print numbers here. See your own limits in [AI Studio](https://aistudio.google.com/rate-limit).
- Never put your key in a public page or repository. Ask each user for their own, or keep yours in a [small server](deploy/README.en.md).

[Google's terms](https://ai.google.dev/gemini-api/terms) always have the last word.

## On your computer

You need Node 20.11 or newer. There are no libraries to install.

```sh
git clone https://github.com/Assad201/warsha.git
cd warsha
npm run dev
```

To make an app in its own folder, run the tool and answer its questions:

```sh
node packages/create-warsha-app/bin/create-warsha-app.js
```

To run the tests:

```sh
npm test
npm install --no-save playwright
npm run test:e2e
```

The first line needs no network and no key. The other two test the pages in Chrome.

## Project map

| Place | What is in it |
| --- | --- |
| [`site/`](site/) | The site and the lessons |
| [`templates/`](templates/) | The ready apps |
| [`packages/warsha-core/`](packages/warsha-core/) | The library, and the tool that packs an app into one file |
| [`packages/create-warsha-app/`](packages/create-warsha-app/) | The command line tool |
| [`docs/`](docs/) | The lessons and stories to read on GitHub, written by a script from the texts of the site |
| [`deploy/`](deploy/) | Two small servers that keep a key secret |
| [`scripts/`](scripts/) | Build, local server and checks |
| [`tests/`](tests/) | The tests |
| [`SPEC.md`](SPEC.md) | The agreement that every part of the project follows |

## How to help

The easiest start is to fix a sentence in a lesson from the GitHub website, with nothing installed. You can also add a new
ready app. The steps are in the [contributing guide](CONTRIBUTING.md). Please read the [code of conduct](CODE_OF_CONDUCT.md) too.

To report a security problem, read [`SECURITY.md`](SECURITY.md).

## To be clear

- This is an independent project. It is not affiliated with Google or sponsored by it.
- It was built with the help of AI coding agents and is reviewed by automated tests.
- The automated tests use a server that imitates Gemini. They do not call the real service, so if Google changes something we may not know until someone tells us.
- Models make mistakes. Check an answer before you rely on it.

## Licence

[MIT](LICENSE): use it, change it and publish it, and keep the licence text.
