#!/usr/bin/env node
/* Local, non-destructive MZ -> Akashic packaging. No editor plugin JS is executed. */
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const cp = require('node:child_process');
const crypto = require('node:crypto');
const { writeZip } = require('./export-nicolive.cjs');
const { createRequire } = require('node:module');
const { planPlugins } = require('./convert-plugins.cjs');

function parseArgs(argv) {
 const options = {};
 const flags = new Set(['audit-only', 'mobile', 'bake-effects', 'skip-build', 'omit-effekseer', 'help']);
 const values = new Set(['input', 'runtime', 'output', 'assets-file', 'image-limits', 'time-limit', 'score-variable', 'max-bytes', 'max-manifest-bytes', 'effect-fps', 'compression']);
 for (let i = 0; i < argv.length; i++) {
  const key = argv[i].replace(/^--/, '');
  if (!argv[i].startsWith('--') || (!flags.has(key) && !values.has(key))) throw new Error('Unknown option: ' + argv[i]);
  if (flags.has(key)) options[key] = true;
  else { if (!argv[i + 1] || argv[i + 1].startsWith('--')) throw new Error('Missing value: --' + key); options[key] = argv[++i]; }
 }
 return options;
}
const json = file => JSON.parse(fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, ''));
const slash = value => value.split(path.sep).join('/');
const inside = (parent, target) => { const rel = path.relative(parent, target); return rel === '' || (!path.isAbsolute(rel) && rel !== '..' && !rel.startsWith('..' + path.sep)); };
function listFiles(dir) {
 if (!fs.existsSync(dir)) return [];
 return fs.readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
  const file = path.join(dir, entry.name);
  if (entry.isSymbolicLink()) throw new Error('Review symlink before conversion: ' + file);
  return entry.isDirectory() ? listFiles(file) : entry.isFile() ? [file] : [];
 });
}
function readPlugins(root) {
 const file = path.join(root, 'js', 'plugins.js');
 if (!fs.existsSync(file)) throw new Error('Missing js/plugins.js; select the actual MZ content folder.');
 const text = fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, '');
 const match = /(?:var|let|const)\s+\$plugins\s*=/.exec(text);
 if (!match) throw new Error('plugins.js must contain the generated $plugins JSON assignment.');
 const plugins = JSON.parse(text.slice(match.index + match[0].length).trim().replace(/;\s*$/, ''));
 if (!Array.isArray(plugins) || plugins.some(p => !p || typeof p.name !== 'string' || typeof p.status !== 'boolean' || !p.parameters || typeof p.parameters !== 'object' || Array.isArray(p.parameters))) throw new Error('Invalid generated plugin list.');
 const names = new Set();
 for (const p of plugins) {
  if (!p.name || p.name === '.' || p.name === '..' || /[/\\]/.test(p.name)) throw new Error('Flat runtime plugin names required: ' + p.name);
  const key = p.name.toLowerCase(); if (names.has(key)) throw new Error('Duplicate plugin: ' + p.name); names.add(key);
 }
 return plugins;
}
function positive(value, label) {
 const n = Number(value); if (!Number.isSafeInteger(n) || n <= 0) throw new Error(label + ' must be a positive integer.'); return n;
}
function inspect(options) {
 if(options.compression!==undefined&&!['auto','lossless','converter'].includes(options.compression))throw new Error('compression must be auto, lossless or converter');
 if (!options.input || !options.runtime) throw new Error('--input and --runtime are required.');
 const input = fs.realpathSync(path.resolve(options.input));
 const runtime = fs.realpathSync(path.resolve(options.runtime));
 const system = json(path.join(input, 'data', 'System.json'));
 if (!system.advanced || (!fs.existsSync(path.join(input, 'js', 'rmmz_core.js')) && !fs.readdirSync(input).some(n => n.endsWith('.rmmzproject')))) throw new Error('Expected RPG Maker MZ content.');
 const utils = fs.readFileSync(path.join(runtime, 'src/tkool/core/Utils.ts'), 'utf8');
 if (!/RPGMAKER_NAME[^\n]*["']MZ["']/.test(utils)) throw new Error('The selected runtime must be the MZ port.');
 const plugins = readPlugins(input);
 const blockers = [], warnings = [];
 if (system.hasEncryptedImages || system.hasEncryptedAudio) blockers.push('Encrypted assets: supply an unencrypted export or prepare decoded assets first.');
 const ranking = plugins.find(p => p.name === 'AkashicRankingMode' && p.status);
 const rankingEnabled = Boolean(ranking);
 if (!rankingEnabled && (options['time-limit'] !== undefined || options['score-variable'] !== undefined)) throw new Error('Ranking options require AkashicRankingMode to be enabled in the source content.');
 const timeLimit = rankingEnabled ? positive(options['time-limit'] ?? ranking.parameters.totalTimeLimit ?? 75, 'time-limit') : null;
 const scoreVariable = rankingEnabled ? positive(options['score-variable'] ?? ranking.parameters.scoreVariableNumber ?? 1, 'score-variable') : null;
 if (ranking && ranking.status) {
  if (options['time-limit'] !== undefined) ranking.parameters.totalTimeLimit = String(timeLimit);
  if (options['score-variable'] !== undefined) ranking.parameters.scoreVariableNumber = String(scoreVariable);
  if (Array.isArray(system.variables) && scoreVariable >= system.variables.length) blockers.push('Score variable is outside System.variables: ' + scoreVariable);
  const titleTime = Number(ranking.parameters.titleTime ?? 5), graceTime = Number(ranking.parameters.graceTime ?? 10);
  if (!Number.isFinite(titleTime + graceTime) || timeLimit <= titleTime + graceTime) blockers.push('Time limit must exceed title time plus grace time.');
 }
 const pluginPlan = planPlugins(plugins, input, runtime, blockers, warnings);
 const dataFiles = fs.readdirSync(path.join(input, 'data')).filter(n => n.endsWith('.json')).sort();
 const data = Object.fromEntries(dataFiles.map(name => [name, json(path.join(input, 'data', name))]));
 const animationData = data['Animations.json'] || [];
 const featureUse = { scripts: [], movies: [], animationEvents: [], battles: [], timerStarts: 0, declaredEffekseer: animationData.filter(a => a && a.effectName && !a.frames).length };
 const scan = (node, file) => {
  if (!node || typeof node !== 'object') return;
  if (!Array.isArray(node) && Array.isArray(node.parameters) && typeof node.code === 'number') {
   if ([355, 655, 45].includes(node.code)) featureUse.scripts.push({ file, code: node.code });
   if (node.code === 261 && node.parameters[0]) featureUse.movies.push({ file, name: node.parameters[0] });
   if ([212, 337].includes(node.code)) featureUse.animationEvents.push({ file, id: node.parameters[1] });
   if (node.code === 301) featureUse.battles.push({ file, kind: 'event' });
   if (node.code === 124 && node.parameters[0] === 0) featureUse.timerStarts++;
  }
  for (const value of Object.values(node)) scan(value, file);
 };
 for (const [file, value] of Object.entries(data)) {
  scan(value, file);
  if (/^Map\d+\.json$/.test(file) && value.encounterList?.length) featureUse.battles.push({ file, kind: 'encounter' });
 }
 const movieSources = [];
 const movieFiles = listFiles(path.join(input, 'movies'));
 for (const name of new Set(featureUse.movies.map(use => use.name))) {
  if (typeof name !== 'string' || name.split(/[/\\]/).some(part => part === '..') || path.isAbsolute(name)) throw new Error('Unsafe movie name: ' + name);
  const file = ['.mp4', '.webm'].map(ext => path.join(input, 'movies', name + ext)).find(file => movieFiles.includes(file));
  if (!file) blockers.push('Missing movie source: ' + name);
  else movieSources.push({ name, file });
 }
 const effectEvents = featureUse.animationEvents.filter(use => animationData[use.id]?.effectName && !animationData[use.id]?.frames);
 const wasmPath = path.join(runtime, 'node_modules/@akashic-extension/effekseer-for-akashic-engine/Release/effekseer.wasm');
 const effectFiles = options['omit-effekseer'] ? [] : listFiles(path.join(input, 'effects'));
 const hasEffects = effectFiles.some(file => file.endsWith('.efkefc'));
 const effekseerEnabled = hasEffects && fs.existsSync(wasmPath);
 if (!options['omit-effekseer'] && !effekseerEnabled && effectEvents.length) blockers.push('Used Effekseer event animations need a supported replacement.');
 if (!options['omit-effekseer'] && !effekseerEnabled && featureUse.battles.length && featureUse.declaredEffekseer) blockers.push('Battle paths and Effekseer definitions coexist; review and adapt battle animations before packaging.');
 if (featureUse.scripts.length) warnings.push('Review event/route scripts for dynamic asset names, DOM, external APIs and unsupported runtime methods.');
 if (featureUse.declaredEffekseer && !effectEvents.length && !featureUse.battles.length) warnings.push('Unused-looking Effekseer definitions remain in the database; confirm they cannot be invoked dynamically.');
 if (rankingEnabled && !featureUse.timerStarts) warnings.push('No event starts a gameplay timer. The converter does not add or replace events. Host session duration is configured separately.');
 const candidates = ['img', 'audio'].flatMap(dir => listFiles(path.join(input, dir))).map(file => slash(path.relative(input, file)));
 let selected;
 if (options['assets-file']) {
  selected = json(path.resolve(options['assets-file']));
  if (!Array.isArray(selected) || selected.some(n => typeof n !== 'string')) throw new Error('assets-file must be a JSON array of input-relative image/audio filenames.');
  selected = [...new Set(selected)];
  const allowed = new Set(candidates);
  for (const name of selected) if (name.includes('\\') || !allowed.has(name)) throw new Error('Unknown or unsafe asset selection: ' + name);
  warnings.push('Explicit asset list used: static and dynamic references must be checked by the caller.');
 } else selected = candidates.filter(n => /^img\/.*\.png$/i.test(n) || /^audio\/(bgm|bgs|me|se)\/.*\.(ogg|aac|m4a|wav|mp3)$/i.test(n));
 const images = selected.filter(n => /^img\/.*\.png$/i.test(n));
 for (const plugin of pluginPlan) for (const image of plugin.imageReferences || []) {
  if (!images.includes(image)) blockers.push('Missing or excluded image referenced by plugin ' + plugin.name + ': ' + image);
 }
 const audio = new Map();
 for (const name of selected.filter(n => n.startsWith('audio/'))) {
  if (!/^audio\/(bgm|bgs|me|se)\/.*\.(ogg|aac|m4a|wav|mp3)$/i.test(name)) throw new Error('Unsupported audio path: ' + name);
  const stem = name.slice(0, -path.extname(name).length); if (!audio.has(stem)) audio.set(stem, name);
  if (path.extname(name).toLowerCase() === '.ogg') audio.set(stem, name);
 }
 if (images.length + [...audio.values()].length !== selected.length && options['assets-file']) {
  const unknown = selected.filter(n => !images.includes(n) && !n.startsWith('audio/')); if (unknown.length) throw new Error('Unsupported selected files: ' + unknown.join(', '));
 }
 const mobile = Boolean(options.mobile);
 if (!['30','60'].includes(String(options['effect-fps'] ?? 60))) throw new Error('--effect-fps must be 30 or 60');
 const requestedBake = Boolean(options['bake-effects']);
 if (requestedBake && options['omit-effekseer']) throw Error('--bake-effects cannot use --omit-effekseer');
 if (requestedBake && options['effect-fps'] && Number(options['effect-fps']) !== 30) throw Error('--bake-effects uses 30 fps');
 const bakeEffects = requestedBake && (hasEffects || featureUse.declaredEffekseer > 0);
 if (bakeEffects && !effekseerEnabled) throw Error('--bake-effects requires Effekseer files and effekseer.wasm');
 if (requestedBake && !bakeEffects) warnings.push('Skipping --bake-effects: no Effekseer animations or files. Continuing with normal conversion settings.');
 const effectFps = Number(options['effect-fps'] ?? (bakeEffects ? 30 : 60));
 const compressionMode = options.compression ?? (mobile ? 'converter' : 'auto');
 const projectLimits = path.join(input, 'mobile-image-limits.json');
 let imageLimitsFile = options['image-limits'] ? path.resolve(options['image-limits']) : null;
 if (mobile && !imageLimitsFile && fs.existsSync(projectLimits)) imageLimitsFile = projectLimits;
 const mobileFile = path.join(input, 'mobile-assets.json');
 const mobileAssets = !mobile ? undefined : fs.existsSync(mobileFile) ? json(mobileFile) : options.mobileAssets;
 if (mobileAssets !== undefined) {
  const {atlasDirectory, preload = []} = mobileAssets ?? {};
  const imagePath = file => typeof file === 'string' && file.startsWith('img/') &&
   !file.includes('\\') && file.split('/').every(part => part && part !== '.' && part !== '..');
  if (typeof atlasDirectory !== 'string' || !atlasDirectory.endsWith('/') ||
      !imagePath(atlasDirectory.slice(0, -1)) || !Array.isArray(preload) || !preload.every(imagePath)) {
   throw new Error('Invalid mobile-assets.json: expected atlasDirectory like img/buttons/ and an optional preload array of image paths.');
  }
 }
 const imageLimits = imageLimitsFile ? json(imageLimitsFile) : {};
 if (mobile && !imageLimitsFile) warnings.push('No mobile image limits found. Keeping original dimensions. Set --image-limits or add mobile-image-limits.json in the project root.');
 if (!imageLimits || Array.isArray(imageLimits) || typeof imageLimits !== 'object') throw new Error('image-limits must map selected PNG paths to maximum edge lengths.');
 for (const [name, limit] of Object.entries(imageLimits)) {
  if (!images.includes(name) || !Number.isSafeInteger(limit) || limit < 1) throw new Error('Invalid image-limits entry: ' + name);
 }
 if (Object.keys(imageLimits).length) warnings.push('Selected images may be downscaled. Check sprite sheets and any fixed pixel coordinates.');
 const imageBytes = images.reduce((n, name) => n + fs.statSync(path.join(input, name)).size, 0);
 const maxBytes = positive(options['max-bytes'] ?? 30000000, 'max-bytes');
 if (imageBytes > maxBytes) warnings.push('Selected PNGs exceed the raw budget; final size will be checked after compression.');
 const community = plugins.find(p => p.status && p.name === 'Community_Basic')?.parameters || {};
 const width = positive(Number(community.screenWidth) > 0 ? community.screenWidth : system.advanced.screenWidth || 816, 'screen width');
 const height = positive(Number(community.screenHeight) > 0 ? community.screenHeight : system.advanced.screenHeight || 624, 'screen height');
 return { input, runtime, system, movieSources, dataFiles, plugins, pluginPlan, images, audio, width, height, effekseerEnabled: effekseerEnabled && !bakeEffects, effectFiles, wasmPath, rankingEnabled, timeLimit, scoreVariable, maxBytes,
  report: { mobile, mobileAssets, bakeEffects, effectFps, compressionMode, imageLimitsFile, imageLimits, pluginConversions: pluginPlan.map(({name, mode}) => ({name, mode})), source: input, runtime, gameTitle: system.gameTitle, activePlugins: plugins.filter(p => p.status).map(p => p.name), dataFileCount: dataFiles.length, mapCount: dataFiles.filter(n => /^Map\d+\.json$/.test(n)).length, images: images.length, imageBytes, audioGroups: audio.size, featureUse, movieCount: movieSources.length, movieEncoding: movieSources.length ? 'PNG frame sheets and optional OGG/AAC audio' : null, effekseerEnabled: effekseerEnabled && !bakeEffects, adaptations: options['omit-effekseer'] ? ['Effekseer visuals omitted in output; animation sounds and flashes retained.'] : [], rankingEnabled, scoreVariable, timeLimit, renderers: ['webgl', 'canvas'], blockers, warnings } };
}
function createManifest(state, assets) {
 const environment = { 'sandbox-runtime': '3' };
 if (state.effekseerEnabled) environment.features = ['WebAssembly'];
 if (state.rankingEnabled) environment.nicolive = { supportedModes: ['ranking'], preferredSessionParameters: { totalTimeLimit: state.timeLimit } };
 else environment.nicolive = { supportedModes: ['single'] };
 // Keep MZ's logical resolution in System.json and scale the Akashic viewport only.
 const scale = Math.min(1, 1280 / state.width, 720 / state.height);
 const width = Math.max(1, Math.round(state.width * scale)), height = Math.max(1, Math.round(state.height * scale));
 return { width, height, fps: 60, renderers: ['webgl', 'canvas'], main: './script/_bootstrap.js', assets, environment };
}
function ensureDirectory(directory) {
 if (fs.existsSync(directory)) return;
 const parent = path.dirname(directory); if (parent === directory) throw new Error('Cannot create directory: ' + directory);
 ensureDirectory(parent); fs.mkdirSync(directory);
}
function outputPaths(options, state) {
 if (!options.output) throw new Error('--output is required for conversion.');
 let output = path.resolve(options.output);
 const missing = []; let ancestor = output;
 while (!fs.existsSync(ancestor)) { const parent = path.dirname(ancestor); if (parent === ancestor) throw new Error('Cannot resolve output ancestor.'); missing.unshift(path.basename(ancestor)); ancestor = parent; }
 output = path.join(fs.realpathSync(ancestor), ...missing);
 if (inside(state.input, output) || inside(output, state.input) || inside(output, state.runtime)) throw new Error('Output must not overlap the input or replace the runtime.');
 for (const dir of ['src', 'script', 'plugins', 'node_modules', '.git', '.agents', '.codex']) if (inside(path.join(state.runtime, dir), output)) throw new Error('Output overlaps runtime sources/dependencies: ' + dir);
 const zip = output + '.zip', report = output + '.conversion.json';
 for (const file of [output, zip, report]) if (fs.existsSync(file)) throw new Error('Choose a fresh output name; already exists: ' + file);
 return { output, zip, report };
}
function command(program, args, options = {}) { return cp.execFileSync(program, args, { windowsHide: true, ...options }); }
async function bundleRuntime(state, staged, scratch, options, add, put) {
 const compact = options.mobile && !options['skip-build'];
 const compiled = compact ? path.join(scratch, 'compiled') : path.join(state.runtime, 'script');
 if (options.mobile && options['skip-build'] && state.report.mobileAssets &&
     !fs.readFileSync(path.join(compiled, 'tkool/core/Bitmap.js'), 'utf8').includes('mobileRegions')) {
  throw new Error('Rebuild the runtime without --skip-build before using mobile UI atlases.');
 }
 if (!options['skip-build']) command(process.execPath, [path.join(state.runtime, 'node_modules/typescript/bin/tsc'), '--project', path.join(state.runtime, 'tsconfig.json'), ...(compact ? ['--outDir', compiled, '--removeComments'] : [])], { cwd: state.runtime, stdio: 'inherit' });
 const build = path.join(scratch, 'runtime-build');
 fs.mkdirSync(build, { recursive: true });
 fs.cpSync(path.join(compiled, 'tkool'), path.join(build, 'script/tkool'), { recursive: true });
 fs.copyFileSync(path.join(compiled, 'createStandardBuiltinObjectExtensions.js'), path.join(build, 'script/createStandardBuiltinObjectExtensions.js'));
 const hover = path.join(build, 'node_modules/@akashic-extension/akashic-hover-plugin');
 fs.mkdirSync(hover, { recursive: true });
 fs.cpSync(path.join(state.runtime, 'node_modules/@akashic-extension/akashic-hover-plugin/lib'), path.join(hover, 'lib'), { recursive: true });
 fs.copyFileSync(path.join(state.runtime, 'node_modules/@akashic-extension/akashic-hover-plugin/package.json'), path.join(hover, 'package.json'));
 fs.writeFileSync(path.join(build, 'package.json'), JSON.stringify({ name: 'mz-runtime-build', version: '1.0.0' }));
 const effekseerPackage = path.join(state.runtime, 'node_modules/@akashic-extension/effekseer-for-akashic-engine');
 if (fs.existsSync(effekseerPackage)) fs.cpSync(effekseerPackage, path.join(build, 'node_modules/@akashic-extension/effekseer-for-akashic-engine'), { recursive: true });
 const runtimeRequire = createRequire(path.join(state.runtime, 'package.json'));
 const Module = require('node:module'), originalResolve = Module._resolveFilename;
 // Build-only fallback for inaccessible nested dependency links on Windows/WSL.
 Module._resolveFilename = function(request, parent, isMain, config) {
  try { return originalResolve.call(this, request, parent, isMain, config); }
  catch (error) { if (request.startsWith('.') || path.isAbsolute(request)) throw error; return originalResolve.call(this, request, { paths: runtimeRequire.resolve.paths(request) || [] }, isMain, config); }
 };
 try {
  const browserify = runtimeRequire('browserify');
  // Resolve browser shims in the local build tree too (UNC module paths confuse resolve).
  const builtinModules = runtimeRequire('browserify/lib/builtins');
  const builtins = {};
  const copied = new Set();
  function copyDependency(name) {
   if (copied.has(name)) return; copied.add(name);
   const source = path.join(state.runtime, 'node_modules', name);
   if (!fs.existsSync(source)) return;
   fs.cpSync(source, path.join(build, 'node_modules', name), { recursive: true });
   const manifest = path.join(source, 'package.json');
   if (fs.existsSync(manifest)) for (const dependency of Object.keys(json(manifest).dependencies || {})) copyDependency(dependency);
  }
  for (const [key, file] of Object.entries(builtinModules)) {
   if (typeof file !== 'string') { builtins[key] = file; continue; }
   const relative = path.relative(path.join(state.runtime, 'node_modules'), file);
   if (relative.startsWith('..')) throw new Error('Browser shim outside node_modules: ' + file);
   if (relative === path.join('browserify', 'lib', '_empty.js')) {
    const target = path.join(build, 'node_modules', relative); fs.mkdirSync(path.dirname(target), { recursive: true }); fs.copyFileSync(file, target); builtins[key] = target; continue;
   }
   const parts = relative.split(path.sep); copyDependency(parts[0].startsWith('@') ? parts.slice(0, 2).join('/') : parts[0]);
   builtins[key] = path.join(build, 'node_modules', relative);
  }
  const bundler = browserify({ builtins, basedir: build, entries: [path.join(build, 'script/tkool/index.js')], standalone: 'MzNamageConverter' });
  if (options.mobile && state.report.bakeEffects) bundler.ignore('@akashic-extension/effekseer-for-akashic-engine');
  const buffer = await new Promise((resolve, reject) => bundler.bundle((err, result) => err ? reject(err) : resolve(result)));
  put('script/tkool/index.js', buffer); add('index', { type: 'script', path: 'script/tkool/index.js', global: true });
 } finally { Module._resolveFilename = originalResolve; }
 for (const name of ['_bootstrap', 'main', 'createStandardBuiltinObjectExtensions']) {
  const relative = 'script/' + name + '.js';
  let prefix = '';
  if (name === 'main' && state.report.effectFps === 30) prefix += 'require("./tkool").EffectManager.effectFps = 30;\n';
  if (name === 'main' && options['omit-effekseer']) prefix += 'require("./tkool").EffectManager.load = function () { return null; };\n';
  put(relative, Buffer.concat([Buffer.from(prefix), fs.readFileSync(path.join(compiled, name + '.js'))]));
  add(name, { type: 'script', path: relative, global: true });
 }
 for (const plugin of state.pluginPlan) {
  const relative = 'script/tkool/plugins/' + plugin.name + '.js';
  put(relative, plugin.mode === 'generated' ? plugin.code : fs.readFileSync(path.join(compiled, 'tkool/plugins', plugin.name + '.js'))); add(plugin.name, { type: 'script', path: relative, global: true });
 }
 if (fs.existsSync(path.join(state.runtime, 'LICENSE'))) put('LICENSE.txt', fs.readFileSync(path.join(state.runtime, 'LICENSE')));
 for (const name of ['LICENSE', 'LICENSE-Effekseer']) {
  const file = path.join(state.runtime, 'node_modules/@akashic-extension/effekseer-for-akashic-engine', name);
  if (fs.existsSync(file)) put(name === 'LICENSE' ? 'LICENSE-effekseer-for-akashic-engine.txt' : 'LICENSE-Effekseer.txt', fs.readFileSync(file));
 }
}
function assetId(name) { return 'asset_' + name.replace(/[^A-Za-z0-9_]/g, '_') + '_' + crypto.createHash('sha256').update(name).digest('hex').slice(0, 10); }
async function resizeImages(runtime, assets, read, put, limits) {
 const changes = [];
 if (!Object.keys(limits).length) return changes;
 const sharp = createRequire(path.resolve(runtime, 'package.json'))('sharp');
 for (const asset of Object.values(assets)) {
  if (asset.type !== 'image' || !asset.path.startsWith('assets/img/')) continue;
  const limit = limits[asset.path.slice('assets/'.length)];
  const { width, height } = asset;
  if (!limit || Math.max(width, height) <= limit) continue;
  const source = read(asset.path);
  const metadata = await sharp(source, { animated: true }).metadata();
  if ((metadata.pages || 1) > 1) throw new Error('Cannot resize animated PNG: ' + asset.path);
  const { data, info } = await sharp(source).resize(limit, limit, { fit: 'inside', withoutEnlargement: true })
   .png({ compressionLevel: 9 }).toBuffer({ resolveWithObject: true });
  put(asset.path, data);
  asset.width = info.width;
  asset.height = info.height;
  changes.push({ path: asset.path, width, height, outputWidth: info.width, outputHeight: info.height });
 }
 return changes;
}

async function convert(options, preparePlugins) {
 const state = inspect(options);
 if (preparePlugins) {
  preparePlugins(state.pluginPlan);
  state.report.customPlugins = true;
 }
 if (options['audit-only']) { console.log(JSON.stringify(state.report, null, 2)); return state.report; }
 if (state.report.blockers.length) throw new Error(state.report.blockers.join('\n'));
 const paths = outputPaths(options, state);
 const scratch = fs.mkdtempSync(path.join(os.tmpdir(), 'tkoolmz-skill-'));
 const staged = path.join(scratch, 'game'); fs.mkdirSync(staged);
 const assets = {};
 const put = (relative, data) => { const file = path.join(staged, relative); if (!inside(staged, file)) throw new Error('Unsafe output asset path'); fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, data); };
 const add = (id, asset) => { if (assets[id]) throw new Error('Duplicate asset ID: ' + id); assets[id] = asset; };
 try {
  await bundleRuntime(state, staged, scratch, options, add, put);
  for (const name of state.dataFiles) { put('text/' + name, fs.readFileSync(path.join(state.input, 'data', name))); add(name.slice(0, -5), { type: 'text', path: 'text/' + name }); }
  put('text/Plugins.json', JSON.stringify(state.plugins)); add('Plugins', { type: 'text', path: 'text/Plugins.json', global: true });
  for (const name of state.images) {
   const buffer = fs.readFileSync(path.join(state.input, name));
   if (buffer.length < 24 || buffer.toString('hex', 0, 8) !== '89504e470d0a1a0a') throw new Error('Invalid PNG: ' + name);
   const width = buffer.readUInt32BE(16), height = buffer.readUInt32BE(20); if (!width || !height) throw new Error('Invalid PNG dimensions: ' + name);
   put('assets/' + name, buffer); add(assetId(name), { type: 'image', path: 'assets/' + name, width, height });
  }
  state.report.resizedImages = await resizeImages(state.runtime, assets, file => fs.readFileSync(path.join(staged, file)), put, state.report.imageLimits);
  for (const [stem, sourceName] of state.audio) {
   const sourceFile = path.join(state.input, sourceName), target = path.join(staged, 'assets', stem); fs.mkdirSync(path.dirname(target), { recursive: true });
   const extension = path.extname(sourceName).toLowerCase();
   if (extension === '.ogg') fs.copyFileSync(sourceFile, target + '.ogg');
   else command('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-i', sourceFile, '-vn', '-ac', '2', '-ar', '44100', '-c:a', 'libvorbis', '-q:a', '4', target + '.ogg']);
   command('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-i', sourceFile, '-vn', '-ac', '2', '-ar', '44100', '-c:a', 'aac', '-b:a', '96k', '-f', 'adts', target + '.aac']);
   const duration = Number(command('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=noprint_wrappers=1:nokey=1', sourceFile], { encoding: 'utf8' }).trim());
   if (!Number.isFinite(duration) || duration <= 0) throw new Error('Invalid audio duration: ' + sourceName);
   add(assetId(stem), { type: 'audio', path: 'assets/' + stem, duration: Math.ceil(duration * 1000), systemId: /^audio\/(bgm|bgs)\//.test(stem) ? 'music' : 'sound', global: true });
  }
  if (state.effekseerEnabled) {
   put('assets/effekseer.wasm', fs.readFileSync(state.wasmPath));
   add('effekseer_wasm', { type: 'binary', path: 'assets/effekseer.wasm', global: true });
   for (const file of state.effectFiles) {
    const relative = 'assets/' + slash(path.relative(state.input, file));
    const buffer = fs.readFileSync(file); put(relative, buffer);
    if (file.endsWith('.png')) {
     if (buffer.length < 24 || buffer.toString('hex', 0, 8) !== '89504e470d0a1a0a') throw new Error('Invalid effect PNG: ' + file);
     add(assetId(relative), { type: 'image', path: relative, width: buffer.readUInt32BE(16), height: buffer.readUInt32BE(20), global: true });
    } else if (/\.(efkefc|efkmodel|efkcurve|efkmat)$/.test(file)) {
     add(assetId(relative), { type: 'binary', path: relative, global: true });
    } else throw new Error('Unsupported Effekseer resource: ' + file);
   }
  }
  if (state.report.bakeEffects) await require('./bake-effects.cjs').bake(state,scratch,put,add);
  require('./convert-movies.cjs')(state, scratch, put, add);
  const manifest = createManifest(state, assets);
  const text = JSON.stringify(manifest);
  if (Buffer.byteLength(text) > positive(options['max-manifest-bytes'] ?? 100000, 'max-manifest-bytes')) throw new Error('Manifest exceeds the configured limit; review asset count.');
  put('game.json', text);
  const audioSources=new Map([...state.audio].map(([stem,name])=>['assets/'+stem,path.join(state.input,name)]));
  for(const movie of state.movieSources){const id='movie_'+crypto.createHash('sha256').update(movie.name).digest('hex').slice(0,16);audioSources.set('assets/movies/'+id,movie.file);}
  const packUi = options.mobile && state.report.mobileAssets ? async () => {
   const {regions, ...stats} = await require('./mobile-ui.cjs').packUi(staged, assets, createRequire(path.join(state.runtime,'package.json'))('sharp'), state.report.mobileAssets.atlasDirectory);
   // Start known first-screen requests in parallel with the database. Don't
   // delay the title or change when time-critical sounds become available.
   const preload = Object.keys(assets).filter(id => id === 'mobile_ui' ||
    (assets[id].type === 'image' && state.report.mobileAssets.preload?.includes(assets[id].path.slice('assets/'.length))));
   state.report.mobileUi = {...stats, preload};
   fs.appendFileSync(path.join(staged, 'script/main.js'),
    '\nrequire("./tkool").Bitmap.mobileRegions = '+JSON.stringify(regions || {})+';\n'+
    'require("./tkool").StartupScreen.preload = '+JSON.stringify(preload)+';\n');
   put('game.json', JSON.stringify(manifest));
  } : undefined;
  const compression=await require('./compress-assets.cjs').compressAssets(staged,assets,state.maxBytes,scratch,audioSources,state.report.compressionMode,message=>console.error(message),state.runtime,packUi);
  const bytes = compression.afterBytes;
  if (bytes > state.maxBytes) throw new Error('Game still exceeds budget after compression: ' + bytes + ' > ' + state.maxBytes + ' (before: '+compression.beforeBytes+', saved: '+compression.savedBytes+'). Image dimensions and required assets were retained. Mode: '+compression.mode+'. Largest files: '+compression.largestFiles.map(f=>f.path+'='+f.bytes).join(', ')+'. Reduce source media or select assets explicitly; source files were not changed.');
  const stagedZip = path.join(scratch, 'game.zip');
  const submission = writeZip(staged, stagedZip, { runtime: state.runtime, maxBytes: state.maxBytes, maxManifestBytes: options['max-manifest-bytes'] });
  const rgbaBytes = Object.values(assets).reduce((sum, a) => sum + (a.type === 'image' ? a.width * a.height * 4 : 0), 0);
  const report = { ...state.report, rgbaBytes, compression, output: paths.output, zip: paths.zip, ...submission, selectedImages: state.images, selectedAudioSources: [...state.audio.values()], dataPreservedByteForByte: true, eventsModified: false, verification: 'Static packaging verified; run the game separately before claiming playback success.' };
  // Publish only after all staging checks have passed. Never merge into an existing game.
  ensureDirectory(path.dirname(paths.output)); fs.mkdirSync(paths.output);
  fs.cpSync(staged, paths.output, { recursive: true }); fs.copyFileSync(stagedZip, paths.zip, fs.constants.COPYFILE_EXCL); fs.writeFileSync(paths.report, JSON.stringify(report, null, 2) + '\n', { flag: 'wx' });
  console.log(JSON.stringify(report, null, 2)); return report;
 } finally {
  // This is the exact directory created above, inside the OS temporary root.
  const tempRoot = fs.realpathSync(os.tmpdir()), target = fs.realpathSync(scratch);
  if (path.dirname(target) !== tempRoot || !path.basename(target).startsWith('tkoolmz-skill-')) throw new Error('Unsafe temporary cleanup path');
  fs.rmSync(target, { recursive: true });
 }
}
module.exports = { parseArgs, inspect, outputPaths, writeZip, convert, createManifest, bundleRuntime, resizeImages };
if (require.main === module) {
 try { const options = parseArgs(process.argv.slice(2)); if (options.help) console.log('node convert.cjs --input MZ --runtime RUNTIME [--audit-only | --output NEW_FOLDER] [--assets-file list.json] [--mobile] [--bake-effects] [--effect-fps 30|60] [--image-limits limits.json] [--time-limit SECONDS] [--score-variable ID] [--omit-effekseer] [--skip-build] [--compression auto|lossless|converter]'); else convert(options).catch(error => { console.error(error.message); process.exitCode = 1; }); }
 catch (error) { console.error(error.message); process.exitCode = 1; }
}
