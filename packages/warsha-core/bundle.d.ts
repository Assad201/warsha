export interface BundleParts {
  /** The text of warsha.js */
  core: string;
  /** The text of the template's app.js */
  js: string;
  /** Style sheets, in order */
  css: string[];
  /** Becomes `window.WARSHA_CONFIG` */
  config?: Record<string, unknown>;
  title?: string;
  lang?: 'ar' | 'en';
}

/** Turns a template and its settings into one HTML file that works on its own. */
export declare function bundleApp(parts: BundleParts): Promise<string>;

/** The names that a copy of warsha.js exports. */
export declare function exportedNames(core: string): string[];
