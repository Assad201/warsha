/**
 * The same server for Cloudflare Workers. The settings are in wrangler.toml and the key is a secret.
 * It writes nothing about visitors or their messages to the log.
 */
import { createProxy, googleError, settingsFromEnv } from '../shared/rules.js';

let answer = null;

function start(env) {
  return createProxy({
    key: env.GEMINI_API_KEY?.trim(),
    settings: settingsFromEnv(env),
    // Cloudflare's own counter, when wrangler.toml sets one up.
    allow: env.VISITOR_LIMIT && (async (visitor) => (await env.VISITOR_LIMIT.limit({ key: visitor })).success),
  });
}

export default {
  async fetch(request, env) {
    try {
      answer ??= start(env);
    } catch (error) {
      // Only a mistake in the settings ends up here. The message names the setting and never contains the key.
      return Response.json(googleError(500, error.message), { status: 500 });
    }
    return answer(request, { address: request.headers.get('cf-connecting-ip') });
  },
};
