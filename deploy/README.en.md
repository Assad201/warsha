# A small server that keeps your key

[العربية](README.md)

Normally each user adds their own key and you need no server. Use this folder when you want people to use your app with your key,
without ever seeing it.

The app sends its request to your server. The server adds the key and passes the request on to Google.

## Read this first

- **Every request counts against your quota.** Anyone who knows the address of the server can spend it. That is what the rules below are for.
- **EEA, UK and Switzerland:** if you offer the app to users there, Google's terms require the paid tier.
- **Age:** users must be 18 or older. The app may not be directed at people under 18 or likely to be used by them.
- **Purpose:** the app may not give medical advice. The [terms](https://ai.google.dev/gemini-api/terms) say the API is for building for professional or business purposes, not for consumer use. When people use your key, you are the one who must keep to them.
- **Privacy:** tell people that what they write passes through your server and then goes to Google. On the free tier Google uses it to improve its products, and people may review it.

## What the server does

- Accepts requests only from the site addresses you list.
- Passes questions to the free models only, and refuses tools and links to files.
- Limits the size of a request and the length of an answer.
- Limits requests for each visitor per minute and per day, and for all visitors per day.
- Never writes the key or what people say to the log.

All the rules are in one file: [`shared/rules.js`](shared/rules.js).

## The first way: Cloudflare Workers

You need a Cloudflare account and a copy of this project on your computer.

**1.** Open [`cloudflare/wrangler.toml`](cloudflare/wrangler.toml) and write the address of your site in `ALLOWED_ORIGINS`, with nothing after the domain:

```toml
ALLOWED_ORIGINS = "https://your-name.github.io"
```

**2.** Sign in and deploy:

```sh
cd deploy/cloudflare
npx wrangler login
npx wrangler deploy
```

**3.** Add the key. You will be asked to paste it, and it is not written to any file:

```sh
npx wrangler secret put GEMINI_API_KEY
```

**4.** Try the server with its own address and the address of your site. You should see the list of models:

```sh
curl -H "Origin: https://your-name.github.io" https://warsha-proxy.your-account.workers.dev/models
```

Cloudflare's free plan gives each request very little processing time. It is enough for text, and may not be if your app sends large pictures
or recordings.

## The second way: Node

This suits any host that runs Node 20.11 or newer. There are no libraries to install.

**1.** Make a file called `.env` inside `deploy/node`. It is never uploaded to GitHub:

```sh
GEMINI_API_KEY=paste-your-key-here
ALLOWED_ORIGINS=http://localhost:5190
```

**2.** Start the server:

```sh
cd deploy/node
node --env-file=.env server.mjs
```

**3.** To publish it, upload the whole `deploy` folder, because the server reads its rules from `deploy/shared`. Write the key in the settings of your host, and add:

```sh
HOST=0.0.0.0
TRUST_PROXY=1
```

The first allows connections from outside the machine. The second tells the server to read the visitor's real address when your host puts another
server in front of it, which is usual. Leave it out if people connect to your server directly, because then a visitor could invent an address.

The address of the server must start with `https`, or the browser refuses it.

## Connect your app to the server

Two changes in the app folder that `create-warsha-app` made:

**1.** In `config.js`, add the address of the server to the settings:

```js
proxyUrl: 'https://warsha-proxy.your-account.workers.dev',
```

The key box then disappears, because users no longer need a key. The note that says where their words go stays.

**2.** In `index.html`, add the server to `connect-src`, because the page only connects to the addresses listed there:

```html
connect-src https://warsha-proxy.your-account.workers.dev;
```

The server does not work with an HTML file opened straight from your computer, because such a file has no site address. Publish the app, or run it with `server.mjs`.

## Settings

| Name | Meaning | Default |
| --- | --- | --- |
| `GEMINI_API_KEY` | The key | Required |
| `ALLOWED_ORIGINS` | The addresses of your sites, separated by commas | Required |
| `REQUESTS_PER_MINUTE` | Requests from one visitor in a minute | 10 |
| `REQUESTS_PER_VISITOR_DAY` | Requests from one visitor in a day | 40 |
| `REQUESTS_PER_DAY` | Requests from everyone in a day | 300 |
| `MAX_OUTPUT_TOKENS` | The longest answer, including the model's thinking | 8192 |
| `MAX_BODY_BYTES` | The largest request, in bytes | 5000000 |
| `PORT`, `HOST`, `TRUST_PROXY` | For the Node server only | 8787, 127.0.0.1, not set |

We chose these numbers. They are not Google's limits. Keep `REQUESTS_PER_DAY` below your own quota in
[AI Studio](https://aistudio.google.com/rate-limit). When a model refuses, the app asks another one, so one question can count as several requests.

## What these limits do not protect you from

The counts are kept in the memory of the server. They go back to zero whenever it restarts, and two copies of the server do not share them. On
Cloudflare many copies run in different places. A program outside a browser can also write any address in `Origin`. These rules stop mistakes and
casual misuse. They do not stop someone who is determined.

For real protection:

- Use a Google project without billing. The worst that can happen then is that the day's quota runs out, and no bill arrives.
- On Cloudflare, `wrangler.toml` turns on a per-minute counter that Cloudflare keeps. It is approximate, and each location counts on its own.
- For an exact, shared count, keep the numbers outside the server, for example in Durable Objects or Redis.
- Ask people to sign in, or add a check that tells people from programs, such as Turnstile, and verify it in the server.
- Do not use this key anywhere else, so that you can delete it without breaking something.

## If it does not work

| What you see | The usual cause |
| --- | --- |
| Could not reach the service | Your site is not in `ALLOWED_ORIGINS`, or the server is not in `connect-src` |
| Google did not accept this key | The key on the server is incomplete or was deleted |
| Too many requests in one minute | A limit of the server or of Google |
| The quota for today is used up | A limit of the server or of Google. Both renew at midnight Pacific time |
