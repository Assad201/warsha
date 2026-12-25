/**
 * A small server that keeps your Gemini key secret. It needs Node 20.11 or newer and nothing else.
 *
 *   node --env-file=.env server.mjs
 *
 * It writes nothing about visitors or their messages to the log.
 */
import { createServer } from 'node:http';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { pathToFileURL } from 'node:url';
import { createProxy, googleError, settingsFromEnv } from '../shared/rules.js';

/** Collects the body, but never keeps more than the limit in memory. The rules refuse it if it is over. */
function readBody(request, limit) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    request.on('data', (chunk) => {
      if (size <= limit) chunks.push(chunk);
      size += chunk.length;
    });
    request.on('end', () => resolve(Buffer.concat(chunks)));
    request.on('error', reject);
  });
}

/**
 * The visitor's address. Behind another server (Render, nginx and so on) the connection always comes
 * from that server, which writes the real address last in X-Forwarded-For. Visitors can write that header
 * too, so it is read only when you set TRUST_PROXY=1.
 */
function addressOf(request, trustProxy) {
  const forwarded = trustProxy ? String(request.headers['x-forwarded-for'] ?? '').split(',').at(-1).trim() : '';
  return forwarded || request.socket.remoteAddress;
}

/** Starts the server. `options` is for tests: a fake `fetch` or `upstream`. */
export function startServer(env = process.env, options = {}) {
  const settings = settingsFromEnv(env);
  const answer = createProxy({ key: env.GEMINI_API_KEY?.trim(), settings, ...options });
  const trustProxy = env.TRUST_PROXY === '1';

  const server = createServer(async (request, response) => {
    // When the visitor leaves or presses stop, the request to Google stops too.
    const left = new AbortController();
    response.on('close', () => left.abort());
    try {
      const hasBody = request.method === 'POST';
      const reply = await answer(
        new Request(new URL(request.url, 'http://localhost'), {
          method: request.method,
          headers: { origin: request.headers.origin ?? '' },
          body: hasBody ? await readBody(request, settings.maxBodyBytes) : undefined,
        }),
        { address: addressOf(request, trustProxy), signal: left.signal },
      );
      response.writeHead(reply.status, Object.fromEntries(reply.headers));
      if (reply.body) await pipeline(Readable.fromWeb(reply.body), response);
      else response.end();
    } catch {
      if (response.headersSent) return response.destroy();
      response.writeHead(500, { 'Content-Type': 'application/json; charset=utf-8' });
      response.end(JSON.stringify(googleError(500, 'Something went wrong in this server.')));
    }
  });
  server.requestTimeout = 60_000;

  return new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(Number(env.PORT ?? 8787), env.HOST ?? '127.0.0.1', () => {
      const { address, port } = server.address();
      resolve({ server, url: `http://${address}:${port}` });
    });
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const { url } = await startServer();
    console.log(`The server is running at ${url}`);
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
