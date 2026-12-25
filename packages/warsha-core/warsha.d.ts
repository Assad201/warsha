/** Types for warsha-core. Written by hand; tests/cli.test.js checks that nothing is missing or extra. */

export type Lang = 'ar' | 'en';
/** A plain string, or the same text in both languages. */
export type Text = string | { ar?: string; en?: string };

export declare const VERSION: string;
export declare const API_BASE: string;
export declare const KEY_PAGE: string;
export declare const LIMITS_PAGE: string;

/** Models with a free tier, best first. */
export declare const FREE_TEXT_MODELS: string[];
/** The same, lightest first. */
export declare const FREE_LIGHT_MODELS: string[];
/** Models that read text aloud. */
export declare const FREE_VOICE_MODELS: string[];

/* language */

export declare function getLang(): Lang;
/** Sets the language, and the page direction when there is a page. */
export declare function setLang(lang: string): Lang;
/** Picks the text for the current language. */
export declare function t(text: Text | number | null | undefined, lang?: Lang): string;

/* storage */

/** Storage that never throws. */
export declare const store: {
  get<T = unknown>(name: string, fallback?: T): T;
  set(name: string, value: unknown): boolean;
  remove(name: string): void;
};

/** The user's own key, kept in this browser. */
export declare const keyStore: {
  get(): string;
  set(key: string, options?: { remember?: boolean }): void;
  clear(): void;
  isRemembered(): boolean;
  looksRight(key: string): boolean;
};

/* errors */

export type ErrorCode =
  | 'no_key'
  | 'bad_key'
  | 'forbidden'
  | 'region'
  | 'no_model'
  | 'quota_minute'
  | 'quota_day'
  | 'too_large'
  | 'bad_request'
  | 'blocked'
  | 'cut_short'
  | 'looped'
  | 'empty'
  | 'bad_json'
  | 'server'
  | 'timeout'
  | 'network'
  | 'cancelled'
  | 'no_mic'
  | 'bad_file'
  | 'unknown';

/** What went wrong and what to do about it. */
export declare const ERROR_HELP: Record<ErrorCode, { ar: string; en: string }>;

export declare class WarshaError extends Error {
  constructor(code: ErrorCode, options?: { status?: number; detail?: string; retryIn?: number });
  code: ErrorCode;
  status: number;
  /** The technical message. Show it to developers, not to users. */
  detail: string;
  /** Seconds until it is worth trying again, or 0. */
  retryIn: number;
  /** A sentence you can show to the user. */
  say(lang?: Lang): string;
}

/** Turns anything that was thrown into a sentence for the user. */
export declare function explain(error: unknown, lang?: Lang): string;
export declare function classifyError(status: number, body: unknown): WarshaError;

/* reading replies */

export declare function looksLooped(text: string): boolean;
/** Finds the JSON in a reply. Throws a `bad_json` error when there is none. */
export declare function parseJson(text: string): unknown;

/** The part of JSON Schema that Warsha checks. */
export interface Schema {
  type?: 'object' | 'array' | 'string' | 'number' | 'integer' | 'boolean' | 'null';
  description?: string;
  enum?: unknown[];
  minimum?: number;
  maximum?: number;
  required?: string[];
  properties?: Record<string, Schema>;
  items?: Schema;
  minItems?: number;
  maxItems?: number;
  [other: string]: unknown;
}

/** Lists what does not fit. Empty when the value is right. */
export declare function checkShape(value: unknown, schema?: Schema, path?: string): string[];
export declare function readEvents(stream: ReadableStream<Uint8Array>): AsyncGenerator<any, void, unknown>;

/* the client */

export interface FilePart {
  mime: string;
  /** Base64, without the `data:` prefix. */
  data: string;
}

export interface Message {
  role: 'user' | 'model';
  text: string;
}

export interface Ask {
  /** What the user wants. Use this or `messages`. */
  prompt?: string;
  /** A conversation, oldest first. */
  messages?: Message[];
  /** The role and rules for the model. */
  system?: string;
  files?: FilePart[];
  /** Small work: start with the lightest model. */
  light?: boolean;
  signal?: AbortSignal;
  maxTokens?: number;
}

export interface AIEvent {
  type: 'start' | 'done' | 'refused';
  model: string;
  code?: ErrorCode;
}

export interface AIOptions {
  /** Leave it out to use the key the user saved with `keyStore`. */
  key?: string;
  /** Your own server, which holds the key. */
  proxyUrl?: string;
  /** Try this model first. */
  model?: string;
  /** Always answer from `onDemo`. */
  demo?: boolean;
  /** Example answers, so the app works before there is a key. */
  onDemo?: (ask: Ask & { schema?: Schema }) => unknown;
  onEvent?: (event: AIEvent) => void;
  fetch?: typeof fetch;
  silenceMs?: number;
  totalMs?: number;
  retryDelayMs?: number;
}

export interface AI {
  /** True when answers are examples and not from Gemini. */
  readonly isDemo: boolean;
  /** True when there is a key to use. */
  readonly hasKey: boolean;
  /** True when requests go through your own server, so the user needs no key. */
  readonly usesProxy: boolean;
  /** The model that gave the last answer. */
  readonly lastModel: string;
  /** Asks for text. `onText` receives all of the text so far. */
  text(ask: Ask & { onText?: (soFar: string) => void }): Promise<string>;
  /** Asks for data in a fixed shape, and checks it. */
  json<T = any>(ask: Ask & { schema: Schema }): Promise<T>;
  /** Reads a text aloud. Returns a WAV, or null in demo mode. */
  speak(ask: { text: string; voice?: string; style?: string; signal?: AbortSignal }): Promise<Blob | null>;
  listModels(signal?: AbortSignal): Promise<string[]>;
  /** Checks the key without generating anything. */
  checkKey(signal?: AbortSignal): Promise<{ ok: true; free: string[] } | { ok: false; error: WarshaError }>;
}

export declare function createAI(options?: AIOptions): AI;

/* sound */

export interface Recording extends FilePart {
  seconds: number;
  blob: Blob;
  samples: Float32Array;
  rate: number;
}

export declare function base64ToBytes(base64: string): Uint8Array;
export declare function bytesToBase64(bytes: Uint8Array): string;
export declare function wavFromPcm(pcm: Uint8Array, sampleRate?: number): Uint8Array;
export declare function resample(samples: Float32Array, from: number, to: number): Float32Array;
export declare function pcmFromFloat(samples: Float32Array): Uint8Array;
/** Records the microphone. `stop()` gives a WAV that Gemini accepts. */
export declare function recordVoice(options?: {
  maxSeconds?: number;
  onLimit?: () => void;
}): Promise<{ stop(): Promise<Recording>; cancel(): void }>;
export declare function voiceToWav(blob: Blob, maxSeconds?: number): Promise<Recording>;
/** Reads text with the voice of the device. Returns false when there is none. */
export declare function speakWithDevice(text: string, lang?: Lang): boolean;

/* images */

/** Shrinks a photo and gives it back as a JPEG. */
export declare function imageFromFile(
  file: File,
  options?: { maxSide?: number; quality?: number },
): Promise<FilePart & { preview: string }>;

/* page */

export type Child = Node | string | number | boolean | null | undefined | Child[];

/** Builds an element. Text is always added as text, never as HTML. */
export declare function h<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  props?: Record<string, unknown> | null,
  ...children: Child[]
): HTMLElementTagNameMap[K];
export declare function h(tag: string, props?: Record<string, unknown> | null, ...children: Child[]): HTMLElement;
/** Replaces what is inside an element. */
export declare function fill<E extends Element>(element: E, ...children: Child[]): E;
export declare function safeUrl(url: string): boolean;
/** Turns simple Markdown into elements. */
export declare function richText(markdown: string): DocumentFragment;

/* parts for an app */

/** Settings for one app. `globalThis.WARSHA_CONFIG` wins over the defaults. */
export declare function appConfig<T extends { title?: Text; color?: string; lang?: Lang }>(defaults: T): T & Record<string, any>;
/** Black or white, whichever is easier to read on this colour. */
export declare function readableOn(hex: string): '#000000' | '#ffffff';
/** The box where the user pastes a key. */
export declare function keyPanel(ai: AI, options?: { onChange?: () => void }): HTMLElement;
