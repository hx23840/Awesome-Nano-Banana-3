import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const DATA_PATH = path.join(ROOT, 'data', 'cases.json');

function printHelp() {
  console.log(`
Awesome Nano Banana 3 — X Thread / Roundup Post Generator

Usage:
  node scripts/draft_x_thread.mjs [--lang en|zh] [--category <id>] [--limit <n>] [--out <file>]

Options:
  --lang       Output language: "en" (default) or "zh"
  --category   Optional category ID filter (e.g. new-in-v3, ecommerce, 3d-stickers)
  --limit      Number of cases to include in the thread (default: 5)
  --out        Optional file path to save the generated thread markdown
  --help       Show this help message
`.trim());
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

function truncate(str, maxLen) {
  const clean = String(str || '').replace(/\s+/g, ' ').trim();
  if (clean.length <= maxLen) return clean;
  return clean.slice(0, maxLen - 1).trimEnd() + '…';
}

const args = parseArgs(process.argv.slice(2));
if (args.help) {
  printHelp();
  process.exit(0);
}

const lang = args.lang === 'zh' ? 'zh' : 'en';
const limit = Math.max(1, Number(args.limit || 5));
const data = JSON.parse(fs.readFileSync(DATA_PATH, 'utf8'));
const baseUrl = data.site.baseUrl.replace(/\/$/, '');
const repoUrl = `https://github.com/${data.site.repoSlug}`;

let selected = data.cases || [];
if (args.category) {
  selected = selected.filter((c) => c.category === args.category);
  if (selected.length === 0) {
    console.error(`No cases found for category "${args.category}".`);
    process.exit(1);
  }
}
selected = selected.slice(0, limit);

const posts = [];

// Post 1: Hook (NO external links to avoid X reach suppression)
if (lang === 'zh') {
  posts.push([
    `### Post 1 / ${selected.length + 2}（主帖 Hook — 切记不要放外链防限流，配 4 宫格拼图）`,
    '',
    `Nano Banana 3 玩法彻底炸了！🍌`,
    '',
    `我整理了全网最惊艳的 ${selected.length} 个实测案例（8K 微距、原生透明底 PNG、人物一致性、3D 盲盒），全部附完整可直接抄的 Prompt。`,
    '',
    `先收藏，直接看拆解 🧵👇`,
  ].join('\n'));
} else {
  posts.push([
    `### Post 1 / ${selected.length + 2} (Hook — NO external links; attach a 4-image collage)`,
    '',
    `Nano Banana 3 is wild. 🍌`,
    '',
    `I curated ${selected.length} of the craziest community prompts & workflows (8K macro, native transparent PNG, character consistency, 3D figurines) — all copy-paste ready.`,
    '',
    `Bookmark this thread 🧵👇`,
  ].join('\n'));
}

// Posts 2..N: Case cards
selected.forEach((item, idx) => {
  const num = idx + 1;
  const title = lang === 'zh' ? item.title_zh : item.title_en;
  const credit = item.author?.handle ? ` (via ${item.author.handle})` : '';
  const snippet = truncate(item.prompt, lang === 'zh' ? 130 : 155);
  const attachNote = item.inputImage
    ? `${item.inputImage} + ${item.outputImage}`
    : item.outputImage;

  if (lang === 'zh') {
    posts.push([
      `### Post ${num + 1} / ${selected.length + 2}（附预览图：\`${attachNote}\`）`,
      '',
      `${num}/ ${title}${credit}`,
      '',
      `Prompt 精华：`,
      `"${snippet}"`,
    ].join('\n'));
  } else {
    posts.push([
      `### Post ${num + 1} / ${selected.length + 2} (Attach: \`${attachNote}\`)`,
      '',
      `${num}/ ${title}${credit}`,
      '',
      `Prompt:`,
      `"${snippet}"`,
    ].join('\n'));
  }
});

// Final Post: Conversion closer with GitHub Repo + awesomenanobanana3.com
if (lang === 'zh') {
  posts.push([
    `### Post ${selected.length + 2} / ${selected.length + 2}（尾帖导流 — 集中放双链接）`,
    '',
    `以上全部完整 Prompt 和持续更新的 Nano Banana 3 案例库，我都开源整理好了：`,
    '',
    `⭐ GitHub 开源仓库（点 Star 持续追更）：`,
    repoUrl,
    '',
    `⚡ 不想配 API，一键在线做同款（支持 8K / 透明底 PNG）：`,
    `${baseUrl}/?ref=x&src=thread`,
  ].join('\n'));
} else {
  posts.push([
    `### Post ${selected.length + 2} / ${selected.length + 2} (Closer — GitHub Repo + Online Playground)`,
    '',
    `Every full prompt, before/after showcase, and daily Nano Banana 3 update is open-sourced here:`,
    '',
    `⭐ GitHub Repo (Star for daily drops):`,
    repoUrl,
    '',
    `⚡ Try & 1-click remix any prompt online (no API key needed):`,
    `${baseUrl}/?ref=x&src=thread`,
  ].join('\n'));
}

const output = posts.join('\n\n---\n\n') + '\n';

if (args.out) {
  const outPath = path.resolve(ROOT, args.out);
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, output, 'utf8');
  console.log(`Saved ${lang.toUpperCase()} X thread (${selected.length} cases) to ${args.out}`);
} else {
  process.stdout.write(output);
}
