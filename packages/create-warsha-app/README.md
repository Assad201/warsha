# create-warsha-app

أداة تصنع لك تطبيقاً صغيراً يستخدم النماذج المجانية من Gemini، من أحد [التطبيقات الجاهزة](https://assad201.github.io/warsha/#/apps) في ورشة.

A tool that makes a small app for the free Gemini models, from one of the [ready apps](https://assad201.github.io/warsha/#/apps) in Warsha.

It needs Node 20.11 or newer and has no dependencies. It is not on npm yet, so run it from a copy of the
[repository](https://github.com/Assad201/warsha):

```sh
node packages/create-warsha-app/bin/create-warsha-app.js
```

Without a name it asks a few questions, in Arabic or English. With a name it goes straight to work:

```sh
node packages/create-warsha-app/bin/create-warsha-app.js my-app --template chat --lang ar --title "مساعدي"
```

| Option | Meaning | Default |
| --- | --- | --- |
| `--template`, `-t` | Which ready app | `chat` |
| `--lang`, `-l` | `ar` or `en` | `ar` |
| `--title` | The name people see | The name of the ready app |
| `--single` | Write one HTML file, `my-app.html` | A folder |
| `--list` | List the ready apps | |

## What you get

A folder with the app, the library, a README and `server.mjs` for trying it on your computer:

```sh
cd my-app
node server.mjs
```

Change the name, colour and texts in `config.js`. It is a file of its own because the page's security policy refuses scripts
written inside the page.

The tool never writes into a folder that has files in it and never replaces a file. A name may hold letters of any language, digits,
dots, dashes and underscores.

## Licence

MIT
