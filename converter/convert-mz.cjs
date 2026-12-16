#!/usr/bin/env node
const path = require('node:path');
const converter = require('../skills/convert-tkoolmz-nicolive/scripts/convert.cjs');
try {
 const options = converter.parseArgs(process.argv.slice(2));
 if (options.help) {
  console.log('node converter/convert-mz.cjs --input MZ_CONTENT --output NEW_FOLDER [--runtime RUNTIME] [--audit-only] [--omit-effekseer] [--assets-file list.json] [--mobile] [--bake-effects] [--effect-fps 30|60] [--image-limits limits.json] [--compression auto|lossless|converter]');
 } else {
  options.runtime ??= path.resolve(__dirname, '..');
  converter.convert(options).catch(error => { console.error(error.message); process.exitCode = 1; });
 }
} catch (error) { console.error(error.message); process.exitCode = 1; }
