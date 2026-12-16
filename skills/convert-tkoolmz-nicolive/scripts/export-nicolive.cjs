const fs = require('node:fs');
const path = require('node:path');
const cp = require('node:child_process');
const zlib = require('node:zlib');
const { TextDecoder } = require('node:util');

const installHint = 'Install @akashic/akashic-cli (>= 2.16.22) with npm install -g @akashic/akashic-cli.';

function exportZip(root, output, runtime) {
 // Launch npm's JS entry directly on Windows. cmd.exe cannot use a UNC working directory.
 const bin = 'node_modules/@akashic/akashic-cli/bin/akashic.js';
 const candidates = [path.join(runtime, bin)];
 if (process.platform === 'win32') {
  for (const dir of process.env.PATH.split(path.delimiter).filter(Boolean)) candidates.push(path.join(dir, bin));
 }
 const cli = candidates.find(file => fs.existsSync(file));
 const args = ['export', 'zip', '--cwd', root, '--output', output, '--nicolive'];
 const result = cp.spawnSync(cli ? process.execPath : 'akashic', cli ? [cli, ...args] : args,
  { windowsHide: true, encoding: 'utf8' });
 if (result.error || result.status !== 0) {
  throw new Error(['akashic export zip --nicolive failed.', result.error?.message, result.stderr, result.stdout, installHint].filter(Boolean).join('\n'));
 }
 if (result.stderr) process.stderr.write(result.stderr);
}

// Inspect the CLI's ZIP32 central directory. The exporter bundles scripts and
// rewrites paths, so the source directory sizes are not submission sizes.
function inspectZip(file, maxBytes = 30000000, maxManifestBytes = 100000) {
 const zip = fs.readFileSync(file);
 const end = zip.lastIndexOf(Buffer.from([0x50, 0x4b, 0x05, 0x06]));
 if (end < 0 || end + 22 > zip.length) throw new Error('Invalid Akashic ZIP.');
 let offset = zip.readUInt32LE(end + 16), uncompressedBytes = 0, fileCount = 0;
 let manifest, gameJsonBytes;
 const decoder = new TextDecoder('utf-8', { fatal: true });
 for (let i = 0; i < zip.readUInt16LE(end + 10); i++) {
  if (zip.readUInt32LE(offset) !== 0x02014b50) throw new Error('Invalid ZIP directory.');
  const nameLength = zip.readUInt16LE(offset + 28);
  const name = decoder.decode(zip.subarray(offset + 46, offset + 46 + nameLength));
  const size = zip.readUInt32LE(offset + 24);
  uncompressedBytes += size;
  if (uncompressedBytes > maxBytes) throw new Error('Exported game exceeds the uncompressed limit of ' + maxBytes + ' bytes.');
  if (!name.endsWith('/')) fileCount++;
  if (/\.(js|json|txt)$/i.test(name)) {
   const local = zip.readUInt32LE(offset + 42);
   const start = local + 30 + zip.readUInt16LE(local + 26) + zip.readUInt16LE(local + 28);
   const data = zip.subarray(start, start + zip.readUInt32LE(offset + 20));
   const raw = zip.readUInt16LE(offset + 10) === 8 ? zlib.inflateRawSync(data) : data;
   if (raw.length !== size) throw new Error('Invalid ZIP entry: ' + name);
   const text = decoder.decode(raw);
   if (name === 'game.json') {
    if (size > maxManifestBytes) throw new Error('Exported game.json exceeds ' + maxManifestBytes + ' bytes: ' + size);
    gameJsonBytes = size;
    manifest = JSON.parse(text);
   }
  }
  offset += 46 + nameLength + zip.readUInt16LE(offset + 30) + zip.readUInt16LE(offset + 32);
 }
 const env = manifest?.environment;
 if (!env?.nicolive?.supportedModes?.length || !env['akashic-runtime']?.version || env.external?.send !== '0') {
  throw new Error('Missing nicolive settings in exported game.json. ' + installHint);
 }
 const { width, height, fps } = manifest;
 if (!(width > 0 && width <= 1280 && height > 0 && height <= 720 && fps >= 1 && fps <= 60)) {
  throw new Error('Unsupported nicolive viewport or FPS. Reconvert the game with the current runtime.');
 }
 return { fileCount, uncompressedBytes, gameJsonBytes, zipBytes: zip.length, width, height, fps, supportedModes: env.nicolive.supportedModes,
  akashicRuntime: env['akashic-runtime'].version, exporter: 'akashic export zip --nicolive' };
}

function writeZip(root, destination, options = {}) {
 const output = path.resolve(destination);
 if (fs.existsSync(output)) throw new Error('ZIP already exists: ' + output);
 const scratch = fs.mkdtempSync(path.join(path.dirname(output), '.nicolive-'));
 try {
  const temp = path.join(scratch, 'game.zip');
  exportZip(path.resolve(root), temp, options.runtime || process.cwd());
  const info = inspectZip(temp, options.maxBytes, options.maxManifestBytes);
  fs.copyFileSync(temp, output, fs.constants.COPYFILE_EXCL);
  return info;
 } finally {
  fs.rmSync(scratch, { recursive: true, force: true });
 }
}

module.exports = { writeZip, inspectZip };
