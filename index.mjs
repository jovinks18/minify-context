#!/usr/bin/env node

import fs from 'fs';
import path from 'path';
import { compressLog, compressJson, compressCode } from './compressor.mjs';

const [,, command, filePath] = process.argv;

const usage = `
Minify-Context (mcx) - Ship your data to LLMs without token waste.

Usage:
  mcx log <file>   - Shrink logs, remove timestamps & duplicate noise
  mcx json <file>  - Minify JSON and truncate massive repeating arrays
  mcx code <file>  - Strip comments and collapse whitespace
`;

if (!command || !filePath) {
  console.log(usage);
  process.exit(1);
}

const resolvedPath = path.resolve(filePath);

if (!fs.existsSync(resolvedPath)) {
  console.error(`❌ Error: File not found at ${filePath}`);
  process.exit(1);
}

const rawContent = fs.readFileSync(resolvedPath, 'utf8');
let output = '';

try {
  switch (command) {
    case 'log':
      output = compressLog(rawContent);
      break;
    case 'json':
      output = compressJson(rawContent);
      break;
    case 'code':
      output = compressCode(rawContent);
      break;
    default:
      console.error(`❌ Unknown command: ${command}`);
      console.log(usage);
      process.exit(1);
  }
} catch (error) {
  console.error(`❌ Error processing file: ${error.message}`);
  process.exit(1);
}

// Print the compressed output to stdout
console.log(output);

// Print token metrics to stderr so it doesn't pollute piped outputs
const originalTokens = Math.round(rawContent.length / 4);
const newTokens = Math.round(output.length / 4);
const saved = originalTokens - newTokens;
const savingsPercent = originalTokens > 0 ? ((saved / originalTokens) * 100).toFixed(1) : 0;

console.error(`\n---`);
console.error(`📉 Token Stats: ${originalTokens} ➡️  ${newTokens} tokens | Saved: ${savingsPercent}% (~${saved} tokens)`);