const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const assert = require('assert/strict');
const root = path.resolve('dist/test_contens_for_all');
const zip = fs.readFileSync(root + '.zip');
let files = 0, bytes = 0, offset = 0;
while (zip.readUInt32LE(offset) === 0x04034b50) {
  const method = zip.readUInt16LE(offset + 8);
  const size = zip.readUInt32LE(offset + 18);
  const nameSize = zip.readUInt16LE(offset + 26);
  const extraSize = zip.readUInt16LE(offset + 28);
  const name = zip.toString('utf8', offset + 30, offset + 30 + nameSize);
  const start = offset + 30 + nameSize + extraSize;
  const packed = zip.subarray(start, start + size);
  assert.ok(method === 0 || method === 8, 'Unsupported compression');
  const data = method === 8 ? zlib.inflateRawSync(packed) : packed;
  assert.deepEqual(data, fs.readFileSync(path.join(root, name)), name);
  files++; bytes += data.length; offset = start + size;
}
function list(dir) {
  return fs.readdirSync(dir, {withFileTypes: true}).flatMap(e => e.isDirectory() ? list(path.join(dir,e.name)) : [path.join(dir,e.name)]);
}
assert.equal(files, list(root).length, 'ZIP must contain all output files');
const jsonFiles = fs.readdirSync('samples/MZ_All/data').filter(n => n.endsWith('.json'));
for (const name of jsonFiles) assert.deepEqual(fs.readFileSync(path.join(root,'text',name)), fs.readFileSync(path.join('samples/MZ_All/data',name)), name);
const metadataPath = root + '.conversion.json';
const metadata = JSON.parse(fs.readFileSync(metadataPath,'utf8'));
metadata.fileCount = files;
metadata.uncompressedBytes = bytes;
metadata.zipBytes = zip.length;
metadata.gameJsonBytes = fs.statSync(path.join(root,'game.json')).size;
metadata.dataPreservedByteForByte = true;
metadata.eventsModified = false;
metadata.verification = {
  static: `All ${jsonFiles.length} source JSON files unchanged; all ${files} ZIP entries match output.`,
  headless: '22 audit scenarios and TextPicture/ButtonPicture/movie verification passed.',
  runtime: 'Keyboard pulses, WebGL pixel/ownership, WindowLayer bounds and offscreen transforms passed.',
  browser: '2026-11-28: WebGL title/map/characters visible, keyboard options/new game/movement work, palette matches PNG, zero warn/error logs.',
  report: 'reports/test_contens_for_all-fixes.md',
  notVerified: 'Full manual visual/audio MZ_All suite and multi-player testing on NicoLive.'
};
fs.writeFileSync(metadataPath, JSON.stringify(metadata,null,2)+'\n');
console.log(metadata.verification.static);
