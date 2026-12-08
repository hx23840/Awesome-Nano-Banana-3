#!/usr/bin/env node
/**
 * Official Google Gemini REST API Benchmark Runner for Nano Banana 3 (gemini-nano-banana-3).
 *
 * Usage:
 *   GEMINI_API_KEY=... node benchmarks/run_gemini_official.mjs
 *   node benchmarks/run_gemini_official.mjs --model gemini-nano-banana-3 --size 2K --concurrency 2
 *   node benchmarks/run_gemini_official.mjs --only 01-dense-multilingual-poster
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const BENCH_PATH = path.join(__dirname, 'benchmark_prompts.json');

const INPUT_IMAGES = {
  '04-ecommerce-packaging-logo-lock': path.join(__dirname, 'inputs', 'ref-skincare-jar.jpg'),
  '05-character-3view-consistency': path.join(__dirname, 'inputs', 'ref-portrait.jpg'),
};

const SUPPORTED_ASPECTS = new Set([
  '1:1', '2:3', '3:2', '3:4', '4:3', '4:5', '5:4', '9:16', '16:9', '21:9',
]);

function parseArgs(argv) {
  const args = {
    model: 'gemini-nano-banana-3',
    outDir: path.join(__dirname, 'outputs', 'nb3'),
    size: '2K',
    concurrency: 2,
    only: null,
  };
  for (let i = 0; i < argv.length; i++) {
    const k = argv[i];
    if (k === '--model') args.model = argv[++i];
    else if (k === '--out-dir') args.outDir = path.resolve(argv[++i]);
    else if (k === '--size') args.size = argv[++i];
    else if (k === '--concurrency') args.concurrency = Math.max(1, Number(argv[++i]) || 2);
    else if (k === '--only') args.only = argv[++i];
  }
  return args;
}

function loadGeminiKey() {
  if (process.env.GEMINI_API_KEY?.trim()) return process.env.GEMINI_API_KEY.trim();
  const webEnvPath = path.resolve(__dirname, '..', '..', 'awesomenanobanana3-web', '.env');
  if (fs.existsSync(webEnvPath)) {
    const content = fs.readFileSync(webEnvPath, 'utf8');
    const match = content.match(/^GEMINI_API_KEY=(.+)$/m);
    if (match?.[1]) {
      return match[1].trim().replace(/^['"]|['"]$/g, '');
    }
  }
  throw new Error(
    'Missing GEMINI_API_KEY. Set GEMINI_API_KEY in your shell or add GEMINI_API_KEY=... to awesomenanobanana3-web/.env'
  );
}

function normalizeAspect(ratio) {
  if (!ratio) return '1:1';
  if (SUPPORTED_ASPECTS.has(ratio)) return ratio;
  if (ratio === '4:1') return '21:9';
  return '16:9';
}

async function runCase(item, { apiKey, model, size, outDir }) {
  const started = Date.now();
  const parts = [];
  const inputPath = INPUT_IMAGES[item.id];
  if (item.requiresInputImage && inputPath && fs.existsSync(inputPath)) {
    const buf = fs.readFileSync(inputPath);
    parts.push({
      inlineData: {
        mimeType: 'image/jpeg',
        data: buf.toString('base64'),
      },
    });
  }
  parts.push({ text: item.prompt });

  const imageConfig = {
    aspectRatio: normalizeAspect(item.aspectRatio),
    imageSize: size,
  };
  if (item.id === '03-transparent-png-stickers') {
    imageConfig.background = 'TRANSPARENT';
  }

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey,
      },
      body: JSON.stringify({
        contents: [{ role: 'user', parts }],
        generationConfig: {
          responseModalities: ['IMAGE'],
          imageConfig,
        },
      }),
    }
  );

  if (!res.ok) {
    const errText = (await res.text()).slice(0, 300);
    throw new Error(`HTTP ${res.status}: ${errText}`);
  }

  const json = await res.json();
  const outParts = json.candidates?.[0]?.content?.parts ?? [];
  let imageBuf = null;
  let ext = 'png';

  for (const part of outParts) {
    const inline = part.inlineData ?? part.inline_data;
    if (inline?.data && inline.data.length > 100) {
      const mime = inline.mimeType ?? inline.mime_type ?? 'image/png';
      ext = mime.includes('jpeg') || mime.includes('jpg') ? 'jpg' : mime.includes('webp') ? 'webp' : 'png';
      imageBuf = Buffer.from(inline.data, 'base64');
      break;
    }
  }

  if (!imageBuf) {
    throw new Error('Response contained no image inlineData');
  }

  const outFile = path.join(outDir, `${item.id}.${ext}`);
  fs.writeFileSync(outFile, imageBuf);
  const elapsedSec = Number(((Date.now() - started) / 1000).toFixed(1));
  console.log(`[OK] ${item.id} -> ${path.basename(outFile)} (${(imageBuf.length / 1024).toFixed(0)} KB, ${elapsedSec}s)`);
  return { id: item.id, ok: true, file: path.basename(outFile), bytes: imageBuf.length, elapsedSec };
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const apiKey = loadGeminiKey();
  const data = JSON.parse(fs.readFileSync(BENCH_PATH, 'utf8'));
  let items = data.benchmarks;
  if (args.only) {
    items = items.filter((b) => b.id === args.only);
    if (!items.length) throw new Error(`No benchmark found with id "${args.only}"`);
  }

  fs.mkdirSync(args.outDir, { recursive: true });
  console.log(`Running ${items.length} benchmark(s) on ${args.model} (${args.size}, concurrency=${args.concurrency})...`);

  const results = [];
  let idx = 0;
  async function worker() {
    while (idx < items.length) {
      const item = items[idx++];
      try {
        results.push(await runCase(item, { apiKey, model: args.model, size: args.size, outDir: args.outDir }));
      } catch (err) {
        console.error(`[FAIL] ${item.id}: ${err.message}`);
        results.push({ id: item.id, ok: false, error: err.message });
      }
    }
  }

  await Promise.all(Array.from({ length: Math.min(args.concurrency, items.length) }, () => worker()));
  const resultsPath = path.join(args.outDir, 'results.json');
  fs.writeFileSync(resultsPath, JSON.stringify({ model: args.model, size: args.size, runAt: new Date().toISOString(), results }, null, 2));
  const passed = results.filter((r) => r.ok).length;
  console.log(`Done: ${passed}/${results.length} succeeded. Log saved to ${resultsPath}`);
  if (passed < results.length) process.exitCode = 1;
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
