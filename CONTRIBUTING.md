# Contributing

[العربية](CONTRIBUTING.ar.md)

Thank you for your time. Write in Arabic or English, whichever suits you. You do not need permission to start. For a large
change, open an issue first so that your work is not wasted.

## The easiest contribution: fix a sentence in a lesson

The GitHub website and an account there are enough. There is nothing to install.

1. Open the [lessons folder](site/content/lessons/) and pick a lesson.
2. Press the pencil at the top of the file. GitHub makes a copy under your name.
3. Find the sentence with `Ctrl+F` and change only the words between the quotes.
4. Every text exists twice: `ar` for Arabic and `en` for English. If the meaning changes, change both. If you know only one of them, say so and we will do the other.
5. Press `Commit changes`, then `Propose changes`, then `Create pull request`.

We write plainly: short sentences that say what a thing does. The Arabic is written as Arabic, not translated word by word.

Would you rather not edit? Open a [lesson fix issue](https://github.com/Assad201/warsha/issues/new?template=lesson.yml) and
tell us what was unclear. That helps too.

## Add a ready app

**What we accept:** a small, useful app that a beginner can understand and that the free models can run.
[Google's terms](https://ai.google.dev/gemini-api/terms) mean we cannot accept:

- An app directed at people under 18, or likely to be used by them, such as apps for schools or children.
- An app that gives medical advice, such as reading symptoms or suggesting a medicine or dose.

The terms also say the API is for building for professional or business purposes and not for consumer use, so prefer an idea that
helps someone in their work or business. If you are not sure, ask in an issue before you start.

You need Node 20.11 or newer and a copy of the project on your computer.

**1.** Copy the chat app under a new name, in small English letters:

```sh
cp -r templates/chat templates/my-idea
```

**2.** Edit `template.json`. Set `id` to the folder name, then the name, the summary, the level and what a beginner learns.
List what people can change in `fields`.

**3.** Change the title in `index.html`, and nothing else there.

**4.** Write the app in `app.js`. The main rules:

- The first line is the only import, from `./warsha.js`.
- The values in `appConfig` match the ones in `template.json`.
- `onDemo` returns an example answer in both languages, so the app works without a key.
- Every text people see is written as `t({ ar: '…', en: '…' })`.
- The page is built with `h()`. Do not use `innerHTML`.

**5.** Put only what the shared look lacks in `style.css`. Use `margin-inline-start` instead of `margin-left`, so the layout works
in both directions.

**6.** Run the project:

```sh
npm run dev
```

Then open `http://127.0.0.1:5180/templates/my-idea/`. Try it in Arabic and English, on a narrow screen, and without a key.

**7.** Update the list in the README, then run the tests:

```sh
node scripts/check-repo.mjs --fix
npm test
```

**8.** Send a pull request. Say in a sentence what the app is good for and how you tried it.

All the details are in [`SPEC.md`](SPEC.md), and the best example to read is the [chat app](templates/chat/).

## Fix the code

- Add a test that fails before the fix and passes after it.
- We do not add outside libraries to anything that runs in the browser.
- Beginners read this code: clear names, short functions, and comments that explain why.
- You may use AI tools. Read and try what they wrote before you send it, because you are responsible for it.

## Never send

- A real key, not even in a picture. If it happens, delete the key in [AI Studio](https://aistudio.google.com/apikey) at once. Removing it from GitHub is not enough.
- Personal information about anyone.
- Pictures, sounds or texts that you have no right to publish.

## Labels

| Label | Meaning |
| --- | --- |
| `good first issue` | Suits a first contribution, and explains what is needed |
| `help wanted` | Anyone is welcome to take it |
| `documentation` | A lesson or explanation needs fixing |
| `enhancement` | A new ready app or feature |
| `bug` | Something does not work as it should |

If you want an issue, leave a comment on it so that two people do not do the same work. What you send is published under the
[MIT licence](LICENSE), like the rest of the project.
