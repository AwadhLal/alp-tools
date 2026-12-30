import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '../..');
const ocrDir = path.resolve(__dirname, '../public/ocr');

fs.mkdirSync(ocrDir, { recursive: true });

const workerSrc = path.join(rootDir, 'node_modules/tesseract.js/dist/worker.min.js');
if (fs.existsSync(workerSrc)) {
  fs.copyFileSync(workerSrc, path.join(ocrDir, 'worker.min.js'));
}

const coreDir = path.join(rootDir, 'node_modules/tesseract.js-core');
if (fs.existsSync(coreDir)) {
  const coreFiles = fs
    .readdirSync(coreDir)
    .filter((name) => /^tesseract-core.*\.(js|wasm)$/.test(name));
  for (const file of coreFiles) {
    fs.copyFileSync(path.join(coreDir, file), path.join(ocrDir, file));
  }
}

console.log('Prepared local OCR worker and WASM runtime assets in client/public/ocr/.');
