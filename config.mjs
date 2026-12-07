/**
 * Creative Search config — view and update plugin settings.
 */
import path from 'node:path';
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';

const DEFAULTS = {
  searxngUrl: '',
  defaultLang: 'en',
  maxResults: 15,
  categories: ['general', 'science'],
  deepResearchSteps: 3,
  autoSave: false,
  timeoutMs: 10000,
  includeSnippets: true,
  engines: [],
};

const CATEGORY_DESCRIPTIONS = {
  categories: 'Default search categories (comma-separated: general,science,news,images,videos,music,it,files,social media)',
  engines: 'Explicit configured engine names (comma-separated; empty uses instance defaults)',
  deepResearchSteps: 'Number of iterative search rounds in deep research (1-5)',
  autoSave: 'Automatically save searches to TR memory (true/false)',
  maxResults: 'Maximum results per search',
  includeSnippets: 'Include content snippets in results',
  searxngUrl: 'SearXNG instance URL',
  defaultLang: 'Default search language',
  timeoutMs: 'Request timeout in milliseconds',
};

export function validateConfig(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw new Error('Configuration must be an object');
  for (const key of Object.keys(input)) if (!Object.hasOwn(DEFAULTS, key)) throw new Error(`Unsupported setting: ${key}`);
  const config = { ...DEFAULTS, ...input };
  if (typeof config.searxngUrl !== 'string') throw new Error('Instance URL must be a string');
  if (config.searxngUrl) {
    const url = new URL(config.searxngUrl);
    if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password || url.search || url.hash) throw new Error('Use HTTP(S) without URL credentials, query or fragment');
    config.searxngUrl = url.href.replace(/\/$/, '');
  }
  for (const [key, min, max] of [['maxResults', 1, 100], ['timeoutMs', 100, 60000], ['deepResearchSteps', 1, 5]]) {
    if (!Number.isInteger(config[key]) || config[key] < min || config[key] > max) throw new Error(`${key} must be ${min}..${max}`);
  }
  for (const key of ['categories', 'engines']) if (!Array.isArray(config[key]) || config[key].some(v => typeof v !== 'string' || !v.trim())) throw new Error(`${key} must contain strings`);
  if (config.engines.some(engine => !/^[A-Za-z0-9][A-Za-z0-9 ._-]{0,99}$/.test(engine))) throw new Error('Invalid engine identifier');
  for (const key of ['autoSave', 'includeSnippets']) if (typeof config[key] !== 'boolean') throw new Error(`${key} must be boolean`);
  if (typeof config.defaultLang !== 'string' || !config.defaultLang.trim()) throw new Error('Language must be nonempty');
  return config;
}

async function hostApi({ packageRoot = process.env.TR_PACKAGE_ROOT, projectRoot = process.cwd(), plugin } = {}) {
  if (!packageRoot) throw new Error('Run through the Total Recall plugin host');
  if (!path.isAbsolute(packageRoot) || JSON.parse(fs.readFileSync(path.join(packageRoot, 'package.json'), 'utf8')).name !== 'total-recall-brain') throw new Error('Invalid native Total Recall host');
  const load = name => import(pathToFileURL(path.join(packageRoot, 'src/core', name)).href);
  const [{ getPlugin }, store] = await Promise.all([load('plugin-loader.mjs'), load('plugin-store.mjs')]);
  const installed = plugin || getPlugin('creative-search', projectRoot);
  if (!installed?.valid) throw new Error('Install Creative Search first');
  return { plugin: installed, store };
}

async function readSharedEndpoint({ packageRoot = process.env.TR_PACKAGE_ROOT, projectRoot } = {}) {
  try {
    const { loadPluginModule } = await import(pathToFileURL(path.join(packageRoot, 'src/core/plugin-runtime.mjs')).href);
    const scope = { activeRequired: true, projectRoot };
    const { hostSecretsBrainDir } = await loadPluginModule('auth', 'host-secrets-store', scope);
    const { getSecret } = await loadPluginModule('auth', 'secrets-store', scope);
    const result = await getSecret(hostSecretsBrainDir(), 'SEARXNG_URL', { actor: 'creative-search', action: 'use' });
    return result.found ? result.value : '';
  } catch {
    throw new Error('Could not read the shared search endpoint from Auth');
  }
}

export async function resolveSearchSettings(settings, envEndpoint, readEndpoint) {
  const configured = validateConfig({ ...settings, ...(envEndpoint ? { searxngUrl: envEndpoint } : {}) });
  if (configured.searxngUrl) {
    return { config: configured, endpointSource: envEndpoint ? 'environment' : 'settings' };
  }
  const endpoint = await readEndpoint();
  try {
    return { config: validateConfig({ ...configured, searxngUrl: endpoint }), endpointSource: endpoint ? 'auth' : 'unset' };
  } catch {
    throw new Error('Auth contains an invalid search endpoint');
  }
}

async function readSettings(host) {
  const { plugin, store } = await hostApi(host);
  const raw = store.readPluginRecord(plugin)?.search_config || {};
  const config = Object.fromEntries(Object.entries(raw).filter(([k]) => Object.hasOwn(DEFAULTS, k)));
  return resolveSearchSettings(config, process.env.SEARXNG_URL, () => readSharedEndpoint(host));
}

export async function loadConfig(host) {
  return (await readSettings(host)).config;
}

export async function saveConfig(config, host) {
  const { plugin, store } = await hostApi(host);
  const normalized = validateConfig(config);
  await store.patchPluginRecord(plugin, { search_config: normalized });
  return normalized;
}

/** Current instance's configured capabilities, not a hardcoded vendor list. */
export async function configuredEngines(config, fetchImpl = fetch) {
  if (!config.searxngUrl) throw new Error('Configure the search instance first');
  const response = await fetchImpl(`${config.searxngUrl}/config`, { signal: AbortSignal.timeout(config.timeoutMs) });
  if (!response.ok) throw new Error('Unable to read configured search engines');
  const data = await response.json();
  if (!Array.isArray(data.engines) || data.engines.some(engine => typeof engine.name !== 'string' || !/^[A-Za-z0-9][A-Za-z0-9 ._-]{0,99}$/.test(engine.name))) throw new Error('Invalid configured engine response');
  return { engines: data.engines.map(engine => ({ name: engine.name, categories: Array.isArray(engine.categories) ? engine.categories : [], enabled: engine.enabled === true })), categories: Array.isArray(data.categories) ? data.categories : [] };
}

export async function run(argv, host) {
  const rawArgs = argv.slice(3);
  const json = rawArgs.includes('--json');
  const positional = rawArgs.filter(arg => arg !== '--json');
  const sub = positional[0] || 'show';
  switch (sub) {
    case 'show': {
      const { config, endpointSource } = await readSettings(host);
      const c = {
        ...config,
        searxngUrl: endpointSource === 'auth' ? '' : config.searxngUrl,
        endpointSource,
        endpointConfigured: Boolean(config.searxngUrl),
      };
      process.exitCode = 0;
      if (json) { console.log(JSON.stringify(c)); return { data: c, exitCode: 0 }; }
      console.log('\n  Creative Search — Configuration\n');
      for (const [k, v] of Object.entries(c)) {
        const desc = CATEGORY_DESCRIPTIONS[k];
        console.log(`  ${k}: ${JSON.stringify(v)}`);
        if (desc) console.log(`       ${desc}`);
        console.log();
      }
      console.log('  Storage: SSSS plugin record\n');
      return { data: c, exitCode: 0 };
    }
    case 'set': {
      const key = positional[1], value = positional[2];
      if (!key || value === undefined) {
        const error = 'Usage: total-recall csearch config set <key> <value>';
        const data = { ok: false, status: 'error', error, keys: Object.keys(CATEGORY_DESCRIPTIONS) };
        process.exitCode = 1;
        if (json) console.log(JSON.stringify(data));
        else {
          console.error(error);
          console.log('\nValid keys:');
          for (const [k, desc] of Object.entries(CATEGORY_DESCRIPTIONS)) {
            console.log(`  ${k} — ${desc}`);
          }
        }
        return { data, exitCode: 1 };
      }
      if (!Object.hasOwn(DEFAULTS, key)) throw new Error(`Unsupported setting: ${key}`);
      const { plugin, store } = await hostApi(host);
      const c = validateConfig(store.readPluginRecord(plugin)?.search_config || {});
      // Parse strictly by setting type so empty strings are not coerced to 0
      if (key === 'categories' || key === 'engines') {
        c[key] = value ? value.split(',').map(s => s.trim()).filter(Boolean) : [];
      } else if (key === 'deepResearchSteps' || key === 'maxResults' || key === 'timeoutMs') {
        c[key] = Number(value);
      } else if (key === 'autoSave' || key === 'includeSnippets') {
        if (value === 'true') c[key] = true;
        else if (value === 'false') c[key] = false;
        else throw new Error(`${key} must be boolean`);
      } else {
        c[key] = value;
      }
      const normalized = await saveConfig(c, host);
      process.exitCode = 0;
      const data = { [key]: normalized[key] };
      if (json) console.log(JSON.stringify(data));
      else console.log(` Set ${key} = ${JSON.stringify(normalized[key])}`);
      return { data, exitCode: 0 };
    }
    case 'apply': {
      if (positional[1] === undefined) throw new Error('Usage: total-recall csearch config apply <JSON>');
      const patch = JSON.parse(positional[1]);
      const { plugin, store } = await hostApi(host);
      const current = store.readPluginRecord(plugin)?.search_config || {};
      const updated = await saveConfig({ ...current, ...patch }, host);
      process.exitCode = 0;
      console.log(JSON.stringify(updated));
      return { data: updated, exitCode: 0 };
    }
    case 'engines': {
      const data = await configuredEngines(await loadConfig(host));
      process.exitCode = 0;
      console.log(JSON.stringify(data));
      return { data, exitCode: 0 };
    }
    case 'reset':
      await saveConfig({ ...DEFAULTS }, host);
      process.exitCode = 0;
      console.log(json ? JSON.stringify(DEFAULTS) : ' Config reset to defaults');
      return { data: { ...DEFAULTS }, exitCode: 0 };
    default: {
      const error = `Unknown config subcommand: ${sub}. Usage: total-recall csearch config show|set <key> <value>|apply <JSON>|engines|reset`;
      const data = { ok: false, status: 'error', error, keys: Object.keys(CATEGORY_DESCRIPTIONS) };
      process.exitCode = 1;
      if (json) console.log(JSON.stringify(data));
      else {
        console.error(error);
        console.log('\nValid keys:');
        for (const [k, desc] of Object.entries(CATEGORY_DESCRIPTIONS)) {
          console.log(`  ${k} — ${desc}`);
        }
      }
      return { data, exitCode: 1 };
    }
  }
}
