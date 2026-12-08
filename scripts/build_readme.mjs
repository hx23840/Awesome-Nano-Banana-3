import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const DATA_PATH = path.join(ROOT, 'data', 'cases.json');
const README_EN_PATH = path.join(ROOT, 'README.md');
const README_ZH_PATH = path.join(ROOT, 'README_zh.md');

const isCheckMode = process.argv.includes('--check');

function normalizeNewlines(str) {
  return str.replace(/\r\n/g, '\n');
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function renderCodeBlock(prompt) {
  const fence = prompt.includes('```') ? '~~~~' : '```';
  return `${fence}text\n${prompt.trim()}\n${fence}`;
}

function validateData(data) {
  const errors = [];
  if (!data || typeof data !== 'object') {
    throw new Error('data/cases.json must be a JSON object.');
  }
  if (!data.site?.baseUrl) errors.push('Missing site.baseUrl');
  if (!Array.isArray(data.categories) || data.categories.length === 0) {
    errors.push('categories must be a non-empty array');
  }
  if (!Array.isArray(data.cases) || data.cases.length === 0) {
    errors.push('cases must be a non-empty array');
  }

  const categoryIds = new Set((data.categories || []).map((c) => c.id));
  const seenSlugs = new Set();

  for (const [idx, item] of (data.cases || []).entries()) {
    const label = `cases[${idx}] (${item.slug || 'no-slug'})`;
    for (const field of ['slug', 'category', 'title_en', 'title_zh', 'prompt', 'outputImage']) {
      if (!item[field] || typeof item[field] !== 'string') {
        errors.push(`${label}: missing required string field "${field}"`);
      }
    }
    if (item.slug) {
      if (!/^[a-z0-9-]+$/.test(item.slug)) {
        errors.push(`${label}: slug must be lowercase kebab-case (a-z, 0-9, -)`);
      }
      if (seenSlugs.has(item.slug)) {
        errors.push(`${label}: duplicate slug "${item.slug}"`);
      }
      seenSlugs.add(item.slug);
    }
    if (item.category && !categoryIds.has(item.category)) {
      errors.push(`${label}: unknown category "${item.category}"`);
    }
    if (item.outputImage) {
      const outPath = path.join(ROOT, item.outputImage);
      if (!fs.existsSync(outPath)) {
        errors.push(`${label}: outputImage not found at "${item.outputImage}"`);
      }
    }
    if (item.inputImage) {
      const inPath = path.join(ROOT, item.inputImage);
      if (!fs.existsSync(inPath)) {
        errors.push(`${label}: inputImage not found at "${item.inputImage}"`);
      }
    }
    if (item.sourceUrl !== undefined && item.sourceUrl !== null) {
      if (typeof item.sourceUrl !== 'string' || !/^https?:\/\//.test(item.sourceUrl)) {
        errors.push(`${label}: sourceUrl must be null or a valid http(s) URL`);
      }
    }
  }

  if (errors.length > 0) {
    console.error('Validation failed for data/cases.json:\n- ' + errors.join('\n- '));
    process.exit(1);
  }
}

function renderCaseCard(item, index, lang, baseUrl) {
  const title = lang === 'zh' ? item.title_zh : item.title_en;
  const remixUrl = `${baseUrl}/remix/${item.slug}?ref=github&case=${item.slug}`;
  const hdUrl = `${baseUrl}/remix/${item.slug}?ref=github&case=${item.slug}&action=hd`;
  const tagsLine = (item.tags || []).map((t) => `\`${t}\``).join(' ');
  const authorLabel = item.author?.handle
    ? `${item.author.name || item.author.handle} (${item.author.handle})`
    : item.author?.name || 'Community';
  const authorHtml = item.author?.url ? `[${authorLabel}](${item.author.url})` : authorLabel;
  const sourcePart = item.sourceUrl
    ? lang === 'zh'
      ? ` ｜ **原帖**：[查看原帖](${item.sourceUrl})`
      : ` | **Source**: [Original Post](${item.sourceUrl})`
    : '';

  const metaLine =
    lang === 'zh'
      ? `> **模型**：${item.model || 'Nano Banana 3'} ｜ **标签**：${tagsLine} ｜ **作者**：${authorHtml}${sourcePart}`
      : `> **Model**: ${item.model || 'Nano Banana 3'} | **Tags**: ${tagsLine} | **Author**: ${authorHtml}${sourcePart}`;

  let mediaTable;
  if (item.inputImage) {
    const inputHeader = lang === 'zh' ? '输入参考图 (Input)' : 'Input / Reference';
    const outputHeader = lang === 'zh' ? '生成效果预览 (Output)' : 'Output Preview';
    mediaTable = [
      '<table>',
      '  <tr>',
      `    <th align="center">${inputHeader}</th>`,
      `    <th align="center">${outputHeader}</th>`,
      '  </tr>',
      '  <tr>',
      `    <td align="center"><img src="${escapeHtml(item.inputImage)}" alt="${escapeHtml(title)} input" width="360" /></td>`,
      `    <td align="center"><img src="${escapeHtml(item.outputImage)}" alt="${escapeHtml(title)} output" width="360" /></td>`,
      '  </tr>',
      '</table>',
    ].join('\n');
  } else {
    const outputHeader = lang === 'zh' ? '生成效果预览 (Output)' : 'Output Preview';
    mediaTable = [
      '<table>',
      '  <tr>',
      `    <th align="center">${outputHeader}</th>`,
      '  </tr>',
      '  <tr>',
      `    <td align="center"><img src="${escapeHtml(item.outputImage)}" alt="${escapeHtml(title)} output" width="520" /></td>`,
      '  </tr>',
      '</table>',
    ].join('\n');
  }

  const promptHeading = lang === 'zh' ? '**Prompt（完整可复制）：**' : '**Prompt (Copy & Paste):**';
  const ctaLine =
    lang === 'zh'
      ? `⚡ [一键在线做同款 (Remix)](${remixUrl}) &nbsp;｜&nbsp; 🔍 [查看 8K 原图 / 下载透明底 PNG](${hdUrl})`
      : `⚡ [1-Click Remix this prompt online](${remixUrl}) &nbsp;|&nbsp; 🔍 [View full 8K original / Transparent PNG](${hdUrl})`;

  return [
    `### ${index}. ${title}`,
    '',
    metaLine,
    '',
    mediaTable,
    '',
    promptHeading,
    '',
    renderCodeBlock(item.prompt),
    '',
    ctaLine,
    '',
  ].join('\n');
}

function buildReadme(data, lang) {
  const { site, categories, cases } = data;
  const baseUrl = site.baseUrl.replace(/\/$/, '');
  const totalCases = cases.length;

  const byCategory = new Map();
  for (const cat of categories) byCategory.set(cat.id, []);
  for (const item of cases) byCategory.get(item.category).push(item);

  const isZh = lang === 'zh';

  const hero = isZh
    ? [
        '<div align="center">',
        '',
        '# 🍌 Awesome Nano Banana 3',
        '',
        '**精选 Nano Banana 3 提示词、8K 超清与透明底 PNG 案例、人物一致性工作流 & 一键在线试玩**',
        '',
        '[English](README.md) · **简体中文**',
        '',
        `[![Cases](https://img.shields.io/badge/Cases-${totalCases}-facc15?style=for-the-badge&labelColor=111827)](#目录导航)`,
        `[![Online Playground](https://img.shields.io/badge/▶_Online_Playground-awesomenanobanana3.com-22c55e?style=for-the-badge&labelColor=111827)](${baseUrl}/?ref=github&src=badge)`,
        `[![8K & PNG Ready](https://img.shields.io/badge/8K_%26_Transparent_PNG-Ready-38bdf8?style=for-the-badge&labelColor=111827)](${baseUrl}/8k?ref=github&src=badge)`,
        `[![License: MIT](https://img.shields.io/badge/License-MIT-a855f7?style=for-the-badge&labelColor=111827)](LICENSE)`,
        '',
        '</div>',
      ].join('\n')
    : [
        '<div align="center">',
        '',
        '# 🍌 Awesome Nano Banana 3',
        '',
        '**Curated Nano Banana 3 prompts, 8K & transparent PNG showcases, character consistency workflows, and 1-click online playground.**',
        '',
        '**English** · [简体中文](README_zh.md)',
        '',
        `[![Cases](https://img.shields.io/badge/Cases-${totalCases}-facc15?style=for-the-badge&labelColor=111827)](#table-of-contents)`,
        `[![Online Playground](https://img.shields.io/badge/▶_Online_Playground-awesomenanobanana3.com-22c55e?style=for-the-badge&labelColor=111827)](${baseUrl}/?ref=github&src=badge)`,
        `[![8K & PNG Ready](https://img.shields.io/badge/8K_%26_Transparent_PNG-Ready-38bdf8?style=for-the-badge&labelColor=111827)](${baseUrl}/8k?ref=github&src=badge)`,
        `[![License: MIT](https://img.shields.io/badge/License-MIT-a855f7?style=for-the-badge&labelColor=111827)](LICENSE)`,
        '',
        '</div>',
      ].join('\n');

  const tracker = isZh
    ? [
        `> **🚀 Nano Banana 3 正式发布！（更新于 ${site.lastUpdated} · 官方模型 ID：\`gemini-nano-banana-3\`）**`,
        '> - **官方发布页**：[Google DeepMind — Nano Banana 3](https://deepmind.google/models/nano-banana/nano-banana-3/) ｜ [Google AI Studio 直达](https://aistudio.google.com/prompts/new_chat?model=gemini-nano-banana-3)',
        '> - **六大核心升级**：**原生 3–6 层图层拆分**（智能背景补全）、**可编辑活文字分层 SVG**（自适应光影/阴影/3D贴合，零加价）、**原生透明底 PNG**（0.930 分，2.17× NB 2.1）、**2K/4K/8K 超清**（$0.0336–$0.3402）、**多轮涂抹/蒙版精准编辑**（0.824）、**HEX 色值与字体品牌控制**。',
        '> - **DeepMind 官方跑分**：图层拆分 `1109 Elo`（vs GPT-Image-2.5 `997`）｜分层 SVG `1093 Elo`（vs `994`）｜透明通道 `0.930`（vs NB2.1 `0.429`）｜智能体思考 `0.601`（3× NB2.1）｜角色/商品一致性 `1053 Elo`。',
      ].join('\n')
    : [
        `> **🚀 Nano Banana 3 Officially Released! (Updated ${site.lastUpdated} · Official Model ID: \`gemini-nano-banana-3\`)**`,
        '> - **Official Release**: [Google DeepMind — Nano Banana 3](https://deepmind.google/models/nano-banana/nano-banana-3/) | [Try in Google AI Studio](https://aistudio.google.com/prompts/new_chat?model=gemini-nano-banana-3)',
        '> - **6 Headline Upgrades**: **Native 3–6 Layer Splitting** (smart background inpainting), **Layered SVG with Live Editable Text** (adaptive lighting, shadows & 3D wrapping, zero surcharge), **Native Transparent PNG** (`0.930` vs `0.429` NB 2.1), **2K/4K/8K Resolution** (`$0.0336`–`$0.3402`), **Multi-Turn Sketch/Mask Edits** (`0.824`), and **HEX Color & Font Brand Control**.',
        '> - **Official DeepMind Evaluations**: Layer Decomposition `1109 Elo` (vs GPT-Image-2.5 `997`) | Layered SVG `1093 Elo` (vs `994`) | Transparency `0.930` (2.17× NB 2.1) | Agentic Thinking `0.601` (3× NB 2.1) | Character & Product Lock `1053 Elo`.',
      ].join('\n');

  const quickStart = isZh
    ? [
        '## 🚀 快速开始（如何使用 Nano Banana 3）',
        '',
        '| 方式 | 适合人群 | 特点 | 入口 |',
        '| :--- | :--- | :--- | :--- |',
        '| **Google AI Studio / Vertex AI（官方）** | 开发者 / 已有 GCP 账号 | 官方原生 API 与控制台，需自行配置 Key 与配额 | [aistudio.google.com](https://aistudio.google.com/) |',
        `| **Awesome Nano Banana 3 在线工作台** | 设计师 / 创作者 / 免配置尝鲜 | 免配 API Key，内置本仓库全部 Prompt 模板一键运行，支持 8K 与透明底 PNG 导出 | [在线生图](${baseUrl}/generate?ref=github) · [在线修图](${baseUrl}/edit?ref=github) · [8K 专区](${baseUrl}/8k?ref=github) · [透明 PNG](${baseUrl}/transparent-png?ref=github) |`,
        '',
        '## 🆚 真机三方同 Prompt 横评（Nano Banana 2.1 vs Nano Banana 3 vs GPT Image 2.6）',
        '',
        '> 全部 10 组原始实测图与 Prompt 均开源存放在 [`benchmarks/`](benchmarks/) 目录。',
        '',
        '![TEST 01 Multilingual Typography](assets/benchmarks/compare-01-typography-poster.jpg)',
        '',
        '![TEST 02 8K Watch Macro](assets/benchmarks/compare-02-8k-watch-macro.jpg)',
        '',
        '![TEST 03 Native Transparent PNG](assets/benchmarks/compare-03-transparent-stickers.jpg)',
        '',
        '![TEST 04 E-Commerce Logo Lock](assets/benchmarks/compare-04-ecommerce-logo-lock.jpg)',
      ].join('\n')
    : [
        '## 🚀 Quick Start (How to Use Nano Banana 3)',
        '',
        '| Option | Best For | Highlights | Links |',
        '| :--- | :--- | :--- | :--- |',
        '| **Google AI Studio / Vertex AI (Official)** | Developers with GCP accounts | Official API & developer console; requires API key & quota setup | [aistudio.google.com](https://aistudio.google.com/) |',
        `| **Awesome Nano Banana 3 Playground** | Designers & creators (zero setup) | No API key needed, 1-click remix for every case in this repo, 8K & transparent PNG workflows | [Generate](${baseUrl}/generate?ref=github) · [Edit](${baseUrl}/edit?ref=github) · [8K Studio](${baseUrl}/8k?ref=github) · [Transparent PNG](${baseUrl}/transparent-png?ref=github) |`,
        '',
        '## 🆚 Live 3-Way Same-Prompt Benchmarks (Nano Banana 2.1 vs. Nano Banana 3 vs. GPT Image 2.6)',
        '',
        '> All 10 raw benchmark outputs and reproducible scripts are open-sourced in [`benchmarks/`](benchmarks/).',
        '',
        '![TEST 01 Multilingual Typography](assets/benchmarks/compare-01-typography-poster.jpg)',
        '',
        '![TEST 02 8K Watch Macro](assets/benchmarks/compare-02-8k-watch-macro.jpg)',
        '',
        '![TEST 03 Native Transparent PNG](assets/benchmarks/compare-03-transparent-stickers.jpg)',
        '',
        '![TEST 04 E-Commerce Logo Lock](assets/benchmarks/compare-04-ecommerce-logo-lock.jpg)',
      ].join('\n');

  const tocTitle = isZh ? '## 📚 目录导航' : '## 📚 Table of Contents';
  const tocLines = categories.map((cat) => {
    const count = byCategory.get(cat.id).length;
    const name = isZh ? cat.name_zh : cat.name_en;
    return `- ${cat.icon} [${name}](#${cat.id}) (${count})`;
  });

  const sections = [];
  let runningIdx = 1;
  for (const cat of categories) {
    const items = byCategory.get(cat.id);
    const name = isZh ? cat.name_zh : cat.name_en;
    const desc = isZh ? cat.desc_zh : cat.desc_en;
    sections.push(`<a id="${cat.id}"></a>\n## ${cat.icon} ${name}\n\n${desc}\n`);
    for (const item of items) {
      sections.push(renderCaseCard(item, runningIdx++, lang, baseUrl));
    }
  }

  const contributing = isZh
    ? [
        '## 🤝 投稿与创作者奖励',
        '',
        '欢迎提交你的 Nano Banana 3 优质 Prompt 与实测案例！',
        '',
        '1. **一键提交 Issue**：点击 [Submit a New Case](../../issues/new?template=submit_case.yml) 上传作品与 Prompt。',
        '2. **直接提 PR**：编辑 `data/cases.json`，压缩预览图（`< 250KB` WebP）放入 `assets/previews/`，运行 `npm run build:readme` 自动更新双语 README，详见 [CONTRIBUTING.md](CONTRIBUTING.md)。',
        `3. **创作者权益**：入选案例将永久署名并挂出你的 GitHub / X 主页，同时赠送 **[awesomenanobanana3.com](${baseUrl}/?ref=github&src=creator)** 免费创作者积分。`,
        '',
        '---',
        '',
        '## ⚠️ 免责声明',
        '',
        `本项目与配套网站 [awesomenanobanana3.com](${baseUrl}/?ref=github) 均为独立社区开源项目，与 Google 或 Google DeepMind 无官方隶属关系。所有 Prompt 均按 MIT 协议开放共享。`,
        '',
        '**署名与下架政策**：收录自 X (Twitter) 或社区的案例均保留原作者署名与原帖直链。如您是原作者并希望修改署名或移除案例，请随时提交 Issue，我们将在 **24 小时内** 处理。',
      ].join('\n')
    : [
        '## 🤝 Contributing & Creator Rewards',
        '',
        'We welcome high-craft Nano Banana 3 prompts, showcases, and benchmarks!',
        '',
        '1. **Submit via Issue**: Open a [New Case Submission](../../issues/new?template=submit_case.yml) with your prompt and preview images.',
        '2. **Open a Pull Request**: Add an entry to `data/cases.json`, place compressed WebP previews (`< 250KB`) in `assets/previews/`, and run `npm run build:readme`. See [CONTRIBUTING.md](CONTRIBUTING.md).',
        `3. **Creator Perks**: Featured contributors receive permanent credit linking to their GitHub/X profile plus free creator credits on **[awesomenanobanana3.com](${baseUrl}/?ref=github&src=creator)**.`,
        '',
        '---',
        '',
        '## ⚠️ Disclaimer',
        '',
        `This repository and its companion playground [awesomenanobanana3.com](${baseUrl}/?ref=github) are independent community projects and are not affiliated with, endorsed by, or sponsored by Google or Google DeepMind.`,
        '',
        '**Attribution & Removal Policy**: All showcases curated from X (Twitter) or the community credit the original creator with a direct link to the source post. If you are an original author and want your credit updated or your showcase removed, please open an Issue and we will process it within **24 hours**.',
      ].join('\n');

  return normalizeNewlines(
    [
      '<!-- AUTO-GENERATED FILE — DO NOT EDIT DIRECTLY. Edit data/cases.json and run `npm run build:readme`. -->',
      '',
      hero,
      '',
      tracker,
      '',
      quickStart,
      '',
      tocTitle,
      '',
      tocLines.join('\n'),
      '',
      '---',
      '',
      sections.join('\n'),
      '---',
      '',
      contributing,
      '',
    ].join('\n')
  );
}

const raw = fs.readFileSync(DATA_PATH, 'utf8');
const data = JSON.parse(raw);
validateData(data);

const enContent = buildReadme(data, 'en');
const zhContent = buildReadme(data, 'zh');

if (isCheckMode) {
  const diffs = [];
  for (const [filePath, expected] of [
    [README_EN_PATH, enContent],
    [README_ZH_PATH, zhContent],
  ]) {
    if (!fs.existsSync(filePath)) {
      diffs.push(`${path.basename(filePath)} is missing`);
    } else {
      const actual = normalizeNewlines(fs.readFileSync(filePath, 'utf8'));
      if (actual !== expected) {
        diffs.push(`${path.basename(filePath)} is out of sync with data/cases.json`);
      }
    }
  }
  if (diffs.length > 0) {
    console.error('README check failed:\n- ' + diffs.join('\n- '));
    console.error('Run `npm run build:readme` to regenerate.');
    process.exit(1);
  }
  console.log(`OK: data/cases.json (${data.cases.length} cases) and both README files are valid and up to date.`);
} else {
  fs.writeFileSync(README_EN_PATH, enContent, 'utf8');
  fs.writeFileSync(README_ZH_PATH, zhContent, 'utf8');
  console.log(`Generated README.md and README_zh.md from data/cases.json (${data.cases.length} cases).`);
}
