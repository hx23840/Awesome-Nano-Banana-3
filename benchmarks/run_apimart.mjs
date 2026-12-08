import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const BENCHMARKS_PATH = path.join(ROOT, 'benchmarks', 'benchmark_prompts.json');

function loadEnvLocal() {
  const envPath = path.join(ROOT, '.env.local');
  if (!fs.existsSync(envPath)) return;
  const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    const val = trimmed.slice(eq + 1).trim().replace(/^["']|["']$/g, '');
    if (key && !process.env[key]) {
      process.env[key] = val;
    }
  }
}

function parseArgs(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i++) {
    const tok = argv[i];
    if (!tok.startsWith('--')) continue;
    const key = tok.slice(2);
    const next = argv[i + 1];
    if (!next || next.startsWith('--')) {
      args[key] = true;
    } else {
      args[key] = next;
      i++;
    }
  }
  return args;
}

function printHelp() {
  console.log(`
Awesome Nano Banana 3 — APIMart Async Benchmark Runner

Usage:
  1) List available GPT Image / Nano Banana models on APIMart:
     node benchmarks/run_apimart.mjs --list-models

  2) Fetch an already-submitted task by task_id:
     node benchmarks/run_apimart.mjs --fetch-task <task_id> --out-file benchmarks/outputs/gpt26/01.png

  3) Run all 10 benchmark prompts against a model:
     node benchmarks/run_apimart.mjs \\
       --model gpt-image-2.6-sunburst \\
       --out-dir benchmarks/outputs/gpt26 \\
       [--skip-existing] \\
       [--concurrency 3] \\
       [--only 01-dense-multilingual-poster]

Reads APIMART_API_KEY from environment or .env.local (gitignored).
`.trim());
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function mapAspectRatioToSize(ratio) {
  const supported = new Set(['1:1', '3:2', '2:3', '4:3', '3:4', '5:4', '4:5', '16:9', '9:16', '2:1', '1:2', '21:9', '9:21']);
  if (!ratio) return '1:1';
  if (supported.has(ratio)) return ratio;
  if (ratio === '4:1' || ratio === '8:1') return '21:9';
  return '1:1';
}

function extractImageFromPayload(obj) {
  if (!obj) return null;
  if (typeof obj === 'string') {
    if (/^https?:\/\//i.test(obj)) return { type: 'url', value: obj };
    return null;
  }
  if (Array.isArray(obj)) {
    for (const el of obj) {
      const found = extractImageFromPayload(el);
      if (found) return found;
    }
    return null;
  }
  if (typeof obj === 'object') {
    if (typeof obj.b64_json === 'string' && obj.b64_json.length > 100) {
      return { type: 'b64', value: obj.b64_json };
    }
    for (const key of ['url', 'image_url', 'images', 'result', 'data', 'output']) {
      if (obj[key] !== undefined) {
        const found = extractImageFromPayload(obj[key]);
        if (found) return found;
      }
    }
    for (const val of Object.values(obj)) {
      const found = extractImageFromPayload(val);
      if (found) return found;
    }
  }
  return null;
}

async function saveExtractedImage(extracted, destPath) {
  fs.mkdirSync(path.dirname(destPath), { recursive: true });
  if (extracted.type === 'b64') {
    fs.writeFileSync(destPath, Buffer.from(extracted.value, 'base64'));
    return 'b64';
  }
  const imgRes = await fetch(extracted.value);
  if (!imgRes.ok) {
    throw new Error(`Failed downloading image URL: HTTP ${imgRes.status}`);
  }
  const buf = Buffer.from(await imgRes.arrayBuffer());
  fs.writeFileSync(destPath, buf);
  return 'url';
}

async function pollTask(baseUrl, apiKey, taskId, maxWaitMs = 240000) {
  const start = Date.now();
  while (Date.now() - start < maxWaitMs) {
    const res = await fetch(`${baseUrl}/tasks/${encodeURIComponent(taskId)}?language=en`, {
      headers: { Authorization: `Bearer ${apiKey}` },
    });
    if (!res.ok) {
      throw new Error(`GET /tasks/${taskId} failed (HTTP ${res.status}): ${(await res.text()).slice(0, 240)}`);
    }
    const json = await res.json();
    const payload = json?.data ?? json;
    const status = String(payload?.status || '').toLowerCase();
    if (status === 'completed' || status === 'succeeded' || status === 'success') {
      return payload;
    }
    if (status === 'failed' || status === 'cancelled' || status === 'error') {
      throw new Error(`Task ${taskId} ${status}: ${JSON.stringify(payload?.error || payload).slice(0, 280)}`);
    }
    await sleep(3000);
  }
  throw new Error(`Task ${taskId} timed out after ${maxWaitMs / 1000}s`);
}

loadEnvLocal();
const args = parseArgs(process.argv.slice(2));
if (args.help || Object.keys(args).length === 0) {
  printHelp();
  process.exit(0);
}

const API_KEY = process.env.APIMART_API_KEY;
const BASE_URL = (process.env.APIMART_BASE_URL || 'https://api.apimart.ai/v1').replace(/\/$/, '');

if (!API_KEY) {
  console.error('Error: APIMART_API_KEY is not set. Export it or add APIMART_API_KEY=... to .env.local');
  process.exit(1);
}

if (args['list-models']) {
  const res = await fetch(`${BASE_URL}/models`, {
    headers: { Authorization: `Bearer ${API_KEY}` },
  });
  if (!res.ok) {
    console.error(`GET /models failed (HTTP ${res.status}): ${await res.text()}`);
    process.exit(1);
  }
  const json = await res.json();
  const ids = (json.data || [])
    .map((m) => m.id)
    .filter((id) => /gpt-image|nano-banana|gemini.*image|imagen/i.test(id))
    .sort();
  console.log(`Matching image models (${ids.length}):`);
  for (const id of ids) console.log(`- ${id}`);
  process.exit(0);
}

if (args['fetch-task']) {
  const taskId = args['fetch-task'];
  const outFile = args['out-file']
    ? path.resolve(ROOT, args['out-file'])
    : path.join(ROOT, 'benchmarks', 'outputs', 'gpt26', `${taskId}.png`);
  const payload = await pollTask(BASE_URL, API_KEY, taskId);
  const extracted = extractImageFromPayload(payload.result ?? payload);
  if (!extracted) {
    console.error(`No image URL/b64 found in completed task ${taskId}. Payload:`, JSON.stringify(payload).slice(0, 600));
    process.exit(1);
  }
  const mode = await saveExtractedImage(extracted, outFile);
  console.log(`Saved ${taskId} -> ${path.relative(ROOT, outFile)} (${mode})`);
  process.exit(0);
}

const model = args.model;
const outDir = args['out-dir'] ? path.resolve(ROOT, args['out-dir']) : path.join(ROOT, 'benchmarks', 'outputs', 'gpt26');
const skipExisting = Boolean(args['skip-existing']);
const concurrency = Math.max(1, Math.min(Number(args.concurrency || 3), 5));

if (!model) {
  console.error('Error: --model <model-id> is required. Run --list-models first.');
  process.exit(1);
}

const data = JSON.parse(fs.readFileSync(BENCHMARKS_PATH, 'utf8'));
let items = data.benchmarks || [];
if (args.only) {
  items = items.filter((b) => b.id === args.only);
  if (items.length === 0) {
    console.error(`Error: benchmark "${args.only}" not found.`);
    process.exit(1);
  }
}

fs.mkdirSync(outDir, { recursive: true });

const INPUT_MAP = {
  '04-ecommerce-packaging-logo-lock': path.join(ROOT, 'benchmarks', 'inputs', 'ref-skincare-jar.jpg'),
  '05-character-3view-consistency': path.join(ROOT, 'benchmarks', 'inputs', 'ref-portrait.jpg'),
};

async function submitAndDownload(item) {
  const destPath = path.join(outDir, `${item.id}.png`);
  if (skipExisting && fs.existsSync(destPath) && fs.statSync(destPath).size > 1024) {
    console.log(`[SKIP] ${item.id} (already exists)`);
    return { id: item.id, status: 'skipped', file: path.relative(ROOT, destPath) };
  }

  const t0 = Date.now();
  const body = {
    model,
    prompt: item.prompt,
    size: mapAspectRatioToSize(item.aspectRatio),
    n: 1,
  };

  if (item.requiresInputImage && INPUT_MAP[item.id] && fs.existsSync(INPUT_MAP[item.id])) {
    const b64 = fs.readFileSync(INPUT_MAP[item.id]).toString('base64');
    body.image_urls = [`data:image/jpeg;base64,${b64}`];
  }

  try {
    let res = await fetch(`${BASE_URL}/images/generations`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    });

    if (!res.ok && body.image_urls && (res.status === 400 || res.status === 422)) {
      res = await fetch(`${BASE_URL}/images/edits`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
      });
    }

    if (!res.ok) {
      throw new Error(`HTTP ${res.status}: ${(await res.text()).slice(0, 260)}`);
    }

    const json = await res.json();
    let finalPayload = json;

    const taskId =
      json?.task_id ||
      json?.data?.task_id ||
      (Array.isArray(json?.data) ? json.data[0]?.task_id : null);

    if (taskId) {
      console.log(`[SUBMITTED] ${item.id} -> ${taskId}`);
      finalPayload = await pollTask(BASE_URL, API_KEY, taskId);
    }

    const extracted = extractImageFromPayload(finalPayload?.result ?? finalPayload);
    if (!extracted) {
      throw new Error(`No image URL/b64 found in response: ${JSON.stringify(finalPayload).slice(0, 300)}`);
    }
    const mode = await saveExtractedImage(extracted, destPath);
    const ms = Date.now() - t0;
    console.log(`[OK] ${item.id} (${(ms / 1000).toFixed(1)}s, ${mode})`);
    return { id: item.id, status: 'ok', taskId: taskId || null, ms, size: body.size, file: path.relative(ROOT, destPath) };
  } catch (err) {
    const ms = Date.now() - t0;
    console.log(`[FAILED] ${item.id} (${(ms / 1000).toFixed(1)}s): ${err.message}`);
    return { id: item.id, status: 'error', ms, error: err.message };
  }
}

const results = new Array(items.length);
let cursor = 0;

async function worker() {
  while (cursor < items.length) {
    const idx = cursor++;
    results[idx] = await submitAndDownload(items[idx]);
  }
}

await Promise.all(Array.from({ length: Math.min(concurrency, items.length) }, () => worker()));

fs.writeFileSync(
  path.join(outDir, 'results.json'),
  JSON.stringify({ model, ranAt: new Date().toISOString(), results }, null, 2) + '\n',
  'utf8'
);
const okCount = results.filter((r) => r.status === 'ok' || r.status === 'skipped').length;
console.log(`Done: ${okCount}/${results.length} ready. Summary: ${path.relative(ROOT, path.join(outDir, 'results.json'))}`);
