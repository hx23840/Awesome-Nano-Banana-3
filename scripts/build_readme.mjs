import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const DATA_PATH = path.join(ROOT, 'data', 'cases.json');
const LLMS_TXT_PATH = path.join(ROOT, 'llms.txt');

const isCheckMode = process.argv.includes('--check');

const FLAGSHIP_SLUGS = [
  'x-gracepursuits-granular-controls',
  'x-amirmushich-branding-mockup',
  'x-fofr-transparent-game-sprites',
  'x-katedeyneka-candid-iphone-flash-realism',
  'x-fofrai-qr-underground-ad',
  'x-fofrai-blog-to-infographic-summary',
];

const LOCALES = [
  {
    code: 'en',
    file: 'README.md',
    label: 'English',
    badgeLabel: 'English',
    useZhTitle: false,
    tagline:
      'Post-Launch Verified **Nano Banana 3** (`gemini-nano-banana-3` / `GEMPIX 3`) Prompt Library — 100% real community outputs with X creator attribution, 3-way benchmarks, and 1-click online playground.',
    showcaseTitle: '🖼️ Visual Showcase (Post-Launch Verified Real Outputs)',
    showcaseDesc:
      'Every showcase below is a **real post-launch output** from official `gemini-nano-banana-3` (not pre-launch speculative templates), with original X creator credit and 1-click online remix.',
    capTitle: '⚡ 8 Core Nano Banana 3 Capabilities (`gemini-nano-banana-3` / `GEMPIX 3`)',
    sceneTitle: '🎯 Browse by Commercial Production Scene',
    quickStartTitle: '## 🚀 Quick Start (How to Use Nano Banana 3)',
    benchTitle:
      '## 🆚 Live 3-Way Same-Prompt Benchmarks (Nano Banana 2.1 vs. Nano Banana 3 vs. GPT Image 2.6)',
    tocTitle: '## 📚 Table of Contents',
    tocAnchor: '#table-of-contents',
    tryOnline: '1-Click Remix →',
    promptHeading: '**Prompt (Copy & Paste):**',
    contributingTitle: '## 🤝 Contributing & Creator Rewards',
    disclaimerTitle: '## ⚠️ Disclaimer',
  },
  {
    code: 'zh',
    file: 'README_zh.md',
    label: '简体中文',
    badgeLabel: '%E7%AE%80%E4%BD%93%E4%B8%AD%E6%96%87',
    useZhTitle: true,
    tagline:
      '发布后真实实测 **Nano Banana 3**（`gemini-nano-banana-3` / `GEMPIX 3`）精选提示词库 — 100% 真实社区出图与 X 原作者溯源、真机三方横评与一键在线工作台。',
    showcaseTitle: '🖼️ 精选实测橱窗（发布后 100% 真实出图）',
    showcaseDesc:
      '以下全部为官方 `gemini-nano-banana-3` **发布后真实实测案例**（非发布前假想模板），完整保留 X 原作者署名并支持一键在线做同款。',
    capTitle: '⚡ Nano Banana 3 八大原生核心能力（`gemini-nano-banana-3` / `GEMPIX 3`）',
    sceneTitle: '🎯 按商业生产场景浏览',
    quickStartTitle: '## 🚀 快速开始（如何使用 Nano Banana 3）',
    benchTitle: '## 🆚 真机三方同 Prompt 横评（Nano Banana 2.1 vs Nano Banana 3 vs GPT Image 2.6）',
    tocTitle: '## 📚 目录导航',
    tocAnchor: '#目录导航',
    tryOnline: '一键做同款 →',
    promptHeading: '**Prompt（完整可复制）：**',
    contributingTitle: '## 🤝 投稿与创作者奖励',
    disclaimerTitle: '## ⚠️ 免责声明',
  },
  {
    code: 'zh-TW',
    file: 'README_zh-TW.md',
    label: '繁體中文',
    badgeLabel: '%E7%B9%81%E9%AB%94%E4%B8%AD%E6%96%87',
    useZhTitle: true,
    tagline:
      '發布後真實實測 **Nano Banana 3**（`gemini-nano-banana-3` / `GEMPIX 3`）精選提示詞庫 — 100% 真實社群出圖與 X 原作者溯源、實機三方橫評與一鍵線上工作台。',
    showcaseTitle: '🖼️ 精選實測櫥窗（發布後 100% 真實出圖）',
    showcaseDesc:
      '以下全部為官方 `gemini-nano-banana-3` **發布後真實實測案例**，完整保留 X 原作者署名並支援一鍵線上做同款。',
    capTitle: '⚡ Nano Banana 3 八大原生核心能力（`gemini-nano-banana-3` / `GEMPIX 3`）',
    sceneTitle: '🎯 按商業生產場景瀏覽',
    quickStartTitle: '## 🚀 快速開始（如何使用 Nano Banana 3）',
    benchTitle: '## 🆚 實機三方同 Prompt 橫評（Nano Banana 2.1 vs Nano Banana 3 vs GPT Image 2.6）',
    tocTitle: '## 📚 目錄導覽',
    tocAnchor: '#目錄導覽',
    tryOnline: '一鍵做同款 →',
    promptHeading: '**Prompt（完整可複製）：**',
    contributingTitle: '## 🤝 投稿與創作者獎勵',
    disclaimerTitle: '## ⚠️ 免責聲明',
  },
  {
    code: 'ja-JP',
    file: 'README_ja-JP.md',
    label: '日本語',
    badgeLabel: '%E6%97%A5%E6%9C%AC%E8%AA%9E',
    useZhTitle: false,
    tagline:
      '公式リリース後の実測済み **Nano Banana 3**（`gemini-nano-banana-3` / `GEMPIX 3`）プロンプト集 — X クリエイター実作・3モデル比較ベンチマーク・ワンクリックオンラインスタジオ対応。',
    showcaseTitle: '🖼️ ビジュアルショーケース（リリース後実測出力）',
    showcaseDesc:
      '以下はすべて公式 `gemini-nano-banana-3` による**リリース後の実測作例**です。X 原作者クレジット付きでワンクリックリミックスが可能です。',
    capTitle: '⚡ Nano Banana 3 の8大コア機能（`gemini-nano-banana-3` / `GEMPIX 3`）',
    sceneTitle: '🎯 商用ワークフロー別に見る',
    quickStartTitle: '## 🚀 クイックスタート（Nano Banana 3 の使い方）',
    benchTitle: '## 🆚 3モデル同一プロンプト比較ベンチマーク（NB 2.1 vs NB 3 vs GPT Image 2.6）',
    tocTitle: '## 📚 目次',
    tocAnchor: '#目次',
    tryOnline: 'ワンクリック実行 →',
    promptHeading: '**Prompt (Copy & Paste):**',
    contributingTitle: '## 🤝 コントリビューション',
    disclaimerTitle: '## ⚠️ 免責事項',
  },
  {
    code: 'ko-KR',
    file: 'README_ko-KR.md',
    label: '한국어',
    badgeLabel: '%ED%95%9C%EA%B5%AD%EC%96%B4',
    useZhTitle: false,
    tagline:
      '정식 출시 후 실측 검증된 **Nano Banana 3** (`gemini-nano-banana-3` / `GEMPIX 3`) 프롬프트 라이브러리 — 실제 X 크리에이터 결과물, 3종 모델 벤치마크, 원클릭 온라인 스튜디오.',
    showcaseTitle: '🖼️ 비주얼 쇼케이스 (출시 후 실제 검증 결과물)',
    showcaseDesc:
      '아래 사례는 모두 공식 `gemini-nano-banana-3` 출시 이후 **실제로 생성된 검증 결과물**이며, X 원작자 출처와 원클릭 리믹스를 제공합니다.',
    capTitle: '⚡ Nano Banana 3 8대 핵심 기능 (`gemini-nano-banana-3` / `GEMPIX 3`)',
    sceneTitle: '🎯 상업 워크플로우별 탐색',
    quickStartTitle: '## 🚀 빠른 시작 (Nano Banana 3 사용법)',
    benchTitle: '## 🆚 3종 모델 동일 프롬프트 벤치마크 (NB 2.1 vs NB 3 vs GPT Image 2.6)',
    tocTitle: '## 📚 목차',
    tocAnchor: '#목차',
    tryOnline: '원클릭 리믹스 →',
    promptHeading: '**Prompt (Copy & Paste):**',
    contributingTitle: '## 🤝 기여 및 크리에이터 리워드',
    disclaimerTitle: '## ⚠️ 면책 조항',
  },
  {
    code: 'es-ES',
    file: 'README_es-ES.md',
    label: 'Español',
    badgeLabel: 'Espa%C3%B1ol',
    useZhTitle: false,
    tagline:
      'Biblioteca verificada de prompts de **Nano Banana 3** (`gemini-nano-banana-3` / `GEMPIX 3`) — resultados reales tras el lanzamiento, atribución a creadores de X, benchmarks y estudio online en 1 clic.',
    showcaseTitle: '🖼️ Galería Visual (Resultados Reales Verificados)',
    showcaseDesc:
      'Cada ejemplo es un **resultado real post-lanzamiento** de `gemini-nano-banana-3` con crédito al autor original en X y remix online en 1 clic.',
    capTitle: '⚡ 8 Capacidades Clave de Nano Banana 3 (`gemini-nano-banana-3` / `GEMPIX 3`)',
    sceneTitle: '🎯 Explorar por Escena Comercial',
    quickStartTitle: '## 🚀 Inicio Rápido (Cómo usar Nano Banana 3)',
    benchTitle: '## 🆚 Benchmarks Comparativos (Nano Banana 2.1 vs. Nano Banana 3 vs. GPT Image 2.6)',
    tocTitle: '## 📚 Tabla de Contenidos',
    tocAnchor: '#tabla-de-contenidos',
    tryOnline: 'Remix en 1 clic →',
    promptHeading: '**Prompt (Copy & Paste):**',
    contributingTitle: '## 🤝 Contribuir',
    disclaimerTitle: '## ⚠️ Aviso Legal',
  },
  {
    code: 'fr-FR',
    file: 'README_fr-FR.md',
    label: 'Français',
    badgeLabel: 'Fran%C3%A7ais',
    useZhTitle: false,
    tagline:
      'Bibliothèque vérifiée de prompts **Nano Banana 3** (`gemini-nano-banana-3` / `GEMPIX 3`) — rendus réels post-lancement, attribution X, benchmarks 3 modèles et studio en ligne en 1 clic.',
    showcaseTitle: '🖼️ Vitrine Visuelle (Rendus Réels Vérifiés)',
    showcaseDesc:
      'Chaque exemple ci-dessous est un **rendu réel post-lancement** de `gemini-nano-banana-3` avec crédit X et remix en ligne en 1 clic.',
    capTitle: '⚡ 8 Capacités Clés de Nano Banana 3 (`gemini-nano-banana-3` / `GEMPIX 3`)',
    sceneTitle: '🎯 Parcourir par Scène Commerciale',
    quickStartTitle: '## 🚀 Démarrage Rapide (Utiliser Nano Banana 3)',
    benchTitle: '## 🆚 Benchmarks Comparatifs (Nano Banana 2.1 vs. Nano Banana 3 vs. GPT Image 2.6)',
    tocTitle: '## 📚 Table des Matières',
    tocAnchor: '#table-des-matières',
    tryOnline: 'Remix en 1 clic →',
    promptHeading: '**Prompt (Copy & Paste):**',
    contributingTitle: '## 🤝 Contribuer',
    disclaimerTitle: '## ⚠️ Avertissement',
  },
  {
    code: 'de-DE',
    file: 'README_de-DE.md',
    label: 'Deutsch',
    badgeLabel: 'Deutsch',
    useZhTitle: false,
    tagline:
      'Verifizierte **Nano Banana 3** (`gemini-nano-banana-3` / `GEMPIX 3`) Prompt-Bibliothek — echte Post-Launch-Ergebnisse mit X-Quellenangabe, 3-Wege-Benchmarks und 1-Klick-Online-Studio.',
    showcaseTitle: '🖼️ Visuelle Galerie (Verifizierte Echte Ergebnisse)',
    showcaseDesc:
      'Jedes Beispiel ist ein **echtes Post-Launch-Ergebnis** von `gemini-nano-banana-3` mit X-Quellenangabe und 1-Klick-Online-Remix.',
    capTitle: '⚡ 8 Kernfunktionen von Nano Banana 3 (`gemini-nano-banana-3` / `GEMPIX 3`)',
    sceneTitle: '🎯 Nach kommerziellem Anwendungsfall durchsuchen',
    quickStartTitle: '## 🚀 Schnellstart (Nano Banana 3 nutzen)',
    benchTitle: '## 🆚 3-Wege-Benchmarks (Nano Banana 2.1 vs. Nano Banana 3 vs. GPT Image 2.6)',
    tocTitle: '## 📚 Inhaltsverzeichnis',
    tocAnchor: '#inhaltsverzeichnis',
    tryOnline: '1-Klick-Remix →',
    promptHeading: '**Prompt (Copy & Paste):**',
    contributingTitle: '## 🤝 Mitwirken',
    disclaimerTitle: '## ⚠️ Haftungsausschluss',
  },
];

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

function renderLangBar(activeCode) {
  return LOCALES.map((loc) => {
    const color = loc.code === activeCode ? 'F5D033' : '334155';
    return `[![${loc.label}](https://img.shields.io/badge/${loc.badgeLabel}-${color}?style=flat-square)](${loc.file})`;
  }).join(' ');
}

function renderVisualShowcase(cases, locale, baseUrl) {
  const bySlug = new Map(cases.map((c) => [c.slug, c]));
  const picked = [];
  for (const slug of FLAGSHIP_SLUGS) {
    if (bySlug.has(slug)) picked.push(bySlug.get(slug));
  }
  for (const item of cases) {
    if (picked.length >= 6) break;
    if (!picked.includes(item)) picked.push(item);
  }

  const rows = [];
  for (let i = 0; i < picked.length; i += 2) {
    const pair = picked.slice(i, i + 2);
    const cells = pair.map((item) => {
      const title = locale.useZhTitle ? item.title_zh : item.title_en;
      const remixUrl = `${baseUrl}/remix/${item.slug}?ref=github&src=showcase`;
      const authorTag = item.author?.handle ? `by <code>${escapeHtml(item.author.handle)}</code> · ` : '';
      const primaryTag = (item.tags || [])[0] ? `<code>${escapeHtml(item.tags[0])}</code>` : '<code>NB3</code>';
      return [
        '    <td width="50%" valign="top">',
        `      <a href="${remixUrl}" target="_blank" rel="noopener noreferrer"><img src="${escapeHtml(item.outputImage)}" alt="${escapeHtml(title)}" width="100%" /></a><br />`,
        `      <strong>${escapeHtml(title)}</strong><br />`,
        `      ${primaryTag} · ${authorTag}<a href="${remixUrl}">${locale.tryOnline}</a>`,
        '    </td>',
      ].join('\n');
    });
    rows.push(`  <tr>\n${cells.join('\n')}\n  </tr>`);
  }

  return [
    `## ${locale.showcaseTitle}`,
    '',
    locale.showcaseDesc,
    '',
    '<table>',
    ...rows,
    '</table>',
  ].join('\n');
}

function renderCapabilitiesTable(locale, baseUrl) {
  const isZh = locale.useZhTitle;
  const header = isZh
    ? '| # | 核心能力 | 关键指标 / 特性 | 在线体验 |'
    : '| # | Core Capability | Benchmark / Spec | Live Tool |';
  const rows = isZh
    ? [
        `| 01 | **原生 4 通道透明底 PNG** | 透明度评分 \`0.930\`（NB 2.1 为 \`0.429\`，提升 2.17×），零抠图直出游戏素材与贴纸 | [Transparent PNG](${baseUrl}/transparent-png?ref=github) |`,
        `| 02 | **原生 3–6 层图层拆分** | DeepMind 图层拆解 \`1109 Elo\`（vs GPT-Image-2.5 \`997\`），自动智能补全被遮挡背景 | [OpenBananaFlow](${baseUrl}/OpenBananaFlow/?ref=github) · [Live2D Studio](${baseUrl}/live2d-studio?ref=github) |`,
        `| 03 | **可编辑活文字分层 SVG** | 分层 SVG \`1093 Elo\`（vs \`994\`），自适应光影与 3D 贴合，文字节点可直接修改 | [Live SVG Studio](${baseUrl}/svg-studio?ref=github) |`,
        `| 04 | **精确 HEX 配色与字体锁定** | 精确还原品牌 HEX 色值（如 \`#FFE629\`、\`#FF4D00\`）与指定字体排版 | [Prompt Library](${baseUrl}/prompts?ref=github) |`,
        `| 05 | **原生 2K / 4K / 8K 超清** | 原生 8K 商业微距与无幻觉超分，保留真实皮肤毛孔、拉丝金属与印刷纸纹 | [8K Studio](${baseUrl}/8k?ref=github) |`,
        `| 06 | **多轮局部蒙版与精细控制** | 多轮编辑 \`0.824\`，支持局部框选、材质重绘、长虹玻璃特效与影棚级重新布光 | [Image Editor](${baseUrl}/edit?ref=github) |`,
        `| 07 | **2D 游戏精灵图与骨骼动画** | 3×3 / 4×1 透明底动作序列帧与骨骼草图转像素动画，直导 Godot / Unity | [Sprite Studio](${baseUrl}/sprite-studio?ref=github) · [Sprite Sheet](${baseUrl}/sprite-sheet?ref=github) |`,
        `| 08 | **360° 全景世界、视觉感知与 4K 信息图** | 支持 360° 全景/深度/法线图、可扫码二维码广告与博客转 4K 信息图 | [360° World](${baseUrl}/360-world?ref=github) · [QR Ads](${baseUrl}/qr-code?ref=github) · [Infographic](${baseUrl}/infographic?ref=github) |`,
      ]
    : [
        `| 01 | **Native 4-Channel Transparent PNG** | \`0.930\` alpha accuracy (2.17× vs NB 2.1 \`0.429\`) — zero post-processing cutouts | [Transparent PNG](${baseUrl}/transparent-png?ref=github) |`,
        `| 02 | **Native 3–6 Layer Decomposition** | \`1109 Elo\` (vs GPT-Image-2.5 \`997\`) with automatic smart background inpainting | [OpenBananaFlow](${baseUrl}/OpenBananaFlow/?ref=github) · [Live2D Studio](${baseUrl}/live2d-studio?ref=github) |`,
        `| 03 | **Layered Editable SVG** | \`1093 Elo\` (vs \`994\`) with live editable text nodes, adaptive lighting & 3D wrapping | [Live SVG Studio](${baseUrl}/svg-studio?ref=github) |`,
        `| 04 | **Exact HEX Color & Font Lock** | Pixel-accurate brand HEX matching (\`#FFE629\`, \`#FF4D00\`) and named font rendering | [Prompt Library](${baseUrl}/prompts?ref=github) |`,
        `| 05 | **Native 2K / 4K / 8K Ultra-HD** | True 8K macro detail & lossless upscaling preserving skin pores, metal grain & paper fibers | [8K Studio](${baseUrl}/8k?ref=github) |`,
        `| 06 | **Precision Mask & Multi-Turn Edits** | \`0.824\` multi-turn consistency for local isolation, restyling, glass refraction & relighting | [Image Editor](${baseUrl}/edit?ref=github) |`,
        `| 07 | **2D Game Sprite Sheets & Pixel Rigs** | 3×3 / 4×1 transparent animation strips & skeleton-rig-to-pixel workflows for Godot / Unity | [Sprite Studio](${baseUrl}/sprite-studio?ref=github) · [Sprite Sheet](${baseUrl}/sprite-sheet?ref=github) |`,
        `| 08 | **360° Worlds, Visual Perception & 4K Infographics** | 360° panoramas with Depth/Normal maps, scannable QR posters & blog-to-4K infographics | [360° World](${baseUrl}/360-world?ref=github) · [QR Ads](${baseUrl}/qr-code?ref=github) · [Infographic](${baseUrl}/infographic?ref=github) |`,
      ];

  return [`## ${locale.capTitle}`, '', header, '| :---: | :--- | :--- | :--- |', ...rows].join('\n');
}

function renderScenesTable(categories, byCategory, locale, baseUrl) {
  const isZh = locale.useZhTitle;
  const header = isZh
    ? '| 商业场景 | 案例数 | 适用工作流 | 快速直达 |'
    : '| Commercial Scene | Verified Cases | Best For | Launch |';
  const rows = categories.map((cat) => {
    const count = byCategory.get(cat.id).length;
    const name = isZh ? cat.name_zh : cat.name_en;
    const desc = isZh ? cat.desc_zh : cat.desc_en;
    const jumpLabel = isZh ? '查看案例' : 'Browse Cases';
    const studioLabel = isZh ? '在线生成 →' : 'Open Studio →';
    return `| ${cat.icon} [**${name}**](#${cat.id}) | **${count}** | ${desc} | [${jumpLabel}](#${cat.id}) · [${studioLabel}](${baseUrl}/generate?ref=github&cat=${cat.id}) |`;
  });

  return [`## ${locale.sceneTitle}`, '', header, '| :--- | :---: | :--- | :--- |', ...rows].join('\n');
}

function renderCaseCard(item, index, locale, baseUrl) {
  const isZh = locale.useZhTitle;
  const title = isZh ? item.title_zh : item.title_en;
  const remixUrl = `${baseUrl}/remix/${item.slug}?ref=github&case=${item.slug}`;
  const hdUrl = `${baseUrl}/remix/${item.slug}?ref=github&case=${item.slug}&action=hd`;
  const tagsLine = (item.tags || []).map((t) => `\`${t}\``).join(' ');
  const authorLabel = item.author?.handle
    ? `${item.author.name || item.author.handle} (${item.author.handle})`
    : item.author?.name || 'Community';
  const authorHtml = item.author?.url ? `[${authorLabel}](${item.author.url})` : authorLabel;
  const sourcePart = item.sourceUrl
    ? isZh
      ? ` ｜ **原帖**：[查看原帖](${item.sourceUrl})`
      : ` | **Source**: [Original Post](${item.sourceUrl})`
    : '';

  const metaLine = isZh
    ? `> **模型**：${item.model || 'Nano Banana 3'} ｜ **标签**：${tagsLine} ｜ **作者**：${authorHtml}${sourcePart}`
    : `> **Model**: ${item.model || 'Nano Banana 3'} | **Tags**: ${tagsLine} | **Author**: ${authorHtml}${sourcePart}`;

  let mediaTable;
  if (item.inputImage) {
    const inputHeader = isZh ? '输入参考图 (Input)' : 'Input / Reference';
    const outputHeader = isZh ? '生成效果预览 (Output)' : 'Output Preview';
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
    const outputHeader = isZh ? '生成效果预览 (Output)' : 'Output Preview';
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

  const ctaLine = isZh
    ? `⚡ [一键在线做同款 (Remix)](${remixUrl}) &nbsp;｜&nbsp; 🔍 [查看 8K 原图 / 下载透明底 PNG](${hdUrl})`
    : `⚡ [1-Click Remix this prompt online](${remixUrl}) &nbsp;|&nbsp; 🔍 [View full 8K original / Transparent PNG](${hdUrl})`;

  return [
    `### ${index}. ${title}`,
    '',
    metaLine,
    '',
    mediaTable,
    '',
    locale.promptHeading,
    '',
    renderCodeBlock(item.prompt),
    '',
    ctaLine,
    '',
  ].join('\n');
}

function buildReadme(data, locale) {
  const { site, categories, cases } = data;
  const baseUrl = site.baseUrl.replace(/\/$/, '');
  const totalCases = cases.length;
  const isZh = locale.useZhTitle;

  const byCategory = new Map();
  for (const cat of categories) byCategory.set(cat.id, []);
  for (const item of cases) byCategory.get(item.category).push(item);

  const hero = [
    '<div align="center">',
    '',
    `<a href="${baseUrl}/?ref=github&src=cover" target="_blank" rel="noopener noreferrer"><img src="assets/og-cover.webp" alt="Awesome Nano Banana 3 Prompts — 8K AI Image Studio & Open Prompt Hub" width="100%" /></a>`,
    '',
    '# 🍌 Awesome Nano Banana 3 Prompts',
    '',
    locale.tagline,
    '',
    `[![Awesome](https://awesome.re/badge.svg)](https://awesome.re) [![GitHub stars](https://img.shields.io/github/stars/hx23840/Awesome-Nano-Banana-3?style=flat&logo=github&color=F5D033)](https://github.com/hx23840/Awesome-Nano-Banana-3/stargazers) [![Verified Cases](https://img.shields.io/badge/Verified_Cases-${totalCases}-facc15?style=flat&labelColor=111827)](${locale.tocAnchor}) [![Online Playground](https://img.shields.io/badge/▶_Playground-awesomenanobanana3.com-22c55e?style=flat&labelColor=111827)](${baseUrl}/?ref=github&src=badge) [![llms.txt](https://img.shields.io/badge/GEO-llms.txt-38bdf8?style=flat&labelColor=111827)](llms.txt) [![License: MIT](https://img.shields.io/badge/License-MIT-a855f7?style=flat&labelColor=111827)](LICENSE)`,
    '',
    renderLangBar(locale.code),
    '',
    isZh
      ? `**[🎭 Live2D 工坊](${baseUrl}/live2d-studio?ref=github)** &nbsp;•&nbsp; **[✏️ 可编辑 SVG](${baseUrl}/svg-studio?ref=github)** &nbsp;•&nbsp; **[🎮 精灵工坊](${baseUrl}/sprite-studio?ref=github)** &nbsp;•&nbsp; **[🌐 360° 全景世界](${baseUrl}/360-world?ref=github)** &nbsp;•&nbsp; **[🧩 OpenBananaFlow 拆层](${baseUrl}/OpenBananaFlow/?ref=github)** &nbsp;•&nbsp; **[📚 提示词库](${baseUrl}/prompts?ref=github)**`
      : `**[🎭 Live2D Studio](${baseUrl}/live2d-studio?ref=github)** &nbsp;•&nbsp; **[✏️ Live SVG Studio](${baseUrl}/svg-studio?ref=github)** &nbsp;•&nbsp; **[🎮 Sprite Studio](${baseUrl}/sprite-studio?ref=github)** &nbsp;•&nbsp; **[🌐 360° World](${baseUrl}/360-world?ref=github)** &nbsp;•&nbsp; **[🧩 OpenBananaFlow](${baseUrl}/OpenBananaFlow/?ref=github)** &nbsp;•&nbsp; **[📚 Prompts](${baseUrl}/prompts?ref=github)**`,
    '',
    isZh
      ? `**${totalCases}** 个发布后真实实测案例（100% 附 X 原帖溯源） · **8** 大原生能力 · **8** 种语言 · 同步提供 [\`llms.txt\`](llms.txt) · 更新于 \`${site.lastUpdated}\``
      : `**${totalCases}** Post-Launch Verified Real Cases (100% Source-Attributed) · **8** Core Capabilities · **8** Languages · AI-Ready [\`llms.txt\`](llms.txt) · Updated \`${site.lastUpdated}\``,
    '',
    '</div>',
  ].join('\n');

  const tracker = isZh
    ? [
        `> **🚀 Nano Banana 3 正式发布！（更新于 ${site.lastUpdated} · 官方模型 ID：\`gemini-nano-banana-3\` / \`GEMPIX 3\`）**`,
        '> - **官方发布页**：[Google DeepMind — Nano Banana 3](https://deepmind.google/models/nano-banana/nano-banana-3/) ｜ [Google AI Studio 直达](https://aistudio.google.com/prompts/new_chat?model=gemini-nano-banana-3)',
        '> - **六大核心升级**：**原生 3–6 层图层拆分**（智能背景补全）、**可编辑活文字分层 SVG**（自适应光影/阴影/3D贴合，零加价）、**原生透明底 PNG**（`0.930` 分，2.17× NB 2.1）、**2K/4K/8K 超清**（`$0.0336`–`$0.3402`）、**多轮涂抹/蒙版精准编辑**（`0.824`）、**HEX 色值与字体品牌控制**。',
        '> - **DeepMind 官方跑分**：图层拆分 `1109 Elo`（vs GPT-Image-2.5 `997`）｜分层 SVG `1093 Elo`（vs `994`）｜透明通道 `0.930`（vs NB2.1 `0.429`）｜智能体思考 `0.601`（3× NB2.1）｜角色/商品一致性 `1053 Elo`。',
      ].join('\n')
    : [
        `> **🚀 Nano Banana 3 Officially Released! (Updated ${site.lastUpdated} · Official Model ID: \`gemini-nano-banana-3\` / \`GEMPIX 3\`)**`,
        '> - **Official Release**: [Google DeepMind — Nano Banana 3](https://deepmind.google/models/nano-banana/nano-banana-3/) | [Try in Google AI Studio](https://aistudio.google.com/prompts/new_chat?model=gemini-nano-banana-3)',
        '> - **6 Headline Upgrades**: **Native 3–6 Layer Splitting** (smart background inpainting), **Layered SVG with Live Editable Text** (adaptive lighting, shadows & 3D wrapping, zero surcharge), **Native Transparent PNG** (`0.930` vs `0.429` NB 2.1), **2K/4K/8K Resolution** (`$0.0336`–`$0.3402`), **Multi-Turn Sketch/Mask Edits** (`0.824`), and **HEX Color & Font Brand Control**.',
        '> - **Official DeepMind Evaluations**: Layer Decomposition `1109 Elo` (vs GPT-Image-2.5 `997`) | Layered SVG `1093 Elo` (vs `994`) | Transparency `0.930` (2.17× NB 2.1) | Agentic Thinking `0.601` (3× NB 2.1) | Character & Product Lock `1053 Elo`.',
      ].join('\n');

  const visualShowcase = renderVisualShowcase(cases, locale, baseUrl);
  const capabilitiesTable = renderCapabilitiesTable(locale, baseUrl);
  const scenesTable = renderScenesTable(categories, byCategory, locale, baseUrl);

  const quickStart = isZh
    ? [
        locale.quickStartTitle,
        '',
        '| 方式 | 适合人群 | 特点 | 入口 |',
        '| :--- | :--- | :--- | :--- |',
        '| **Google AI Studio / Vertex AI（官方）** | 开发者 / 已有 GCP 账号 | 官方原生 API 与控制台，需自行配置 Key 与配额 | [aistudio.google.com](https://aistudio.google.com/) |',
        `| **Awesome Nano Banana 3 在线工作台** | 设计师 / 创作者 / 免配置尝鲜 | 免配 API Key，内置本仓库全部 Prompt 模板一键运行，支持 Live2D、SVG、360° 全景、8K 与透明底 PNG 导出 | [Live2D](${baseUrl}/live2d-studio?ref=github) · [SVG](${baseUrl}/svg-studio?ref=github) · [Sprite](${baseUrl}/sprite-studio?ref=github) · [360°](${baseUrl}/360-world?ref=github) · [8K](${baseUrl}/8k?ref=github) |`,
        '',
        '## 🧩 开源生态与在线工坊（Open-Source Ecosystem & Interactive Studios）',
        '',
        '| 项目 / 工具 | 类别 | 核心亮点 | 链接 |',
        '| :--- | :--- | :--- | :--- |',
        `| **Live2D Avatar Studio** | 在线工坊 | 单图两阶段锚点拆 6 层原生 RGBA，60fps 眼神/头发物理预览 + 导出分层 \`.PSD\` | [awesomenanobanana3.com/live2d-studio](${baseUrl}/live2d-studio?ref=github) |`,
        `| **Live SVG Studio** | 在线工坊 | Hybrid 可编辑文字海报 & 纯矢量 SVG，直接导出 Figma/Illustrator 可用 \`.SVG\` | [awesomenanobanana3.com/svg-studio](${baseUrl}/svg-studio?ref=github) |`,
        `| **OpenBananaFlow** | 在线拆层编辑器 | 整图拆图层 + 局部拖拽/旋转/字体编辑 + 导出 \`.PSD\` | [awesomenanobanana3.com/OpenBananaFlow/](${baseUrl}/OpenBananaFlow/?ref=github) |`,
        `| **360° World Studio** | 在线工坊 | 一句话生成 360° 全景球面 + Relit / Depth / Normal 贴图与独立 HTML 导出 | [awesomenanobanana3.com/360-world](${baseUrl}/360-world?ref=github) |`,
        '| **world360** (`@RyanSael` · Google 官方点名) | 开源 Skill | `npx skills add rsael/world360`，一条 Prompt 生成 8K 360° VR 多遍渲染包 | [x.com/RyanSael](https://x.com/RyanSael/status/2131299932535509147) |',
        '| **banana3-25d-parallax** (`@maobao_ai`) | 开源 Skill | 单图 → 原生 RGBA 分层 + 深度图 → 60fps 零闪烁 2.5D 视差短视频 | [github.com/maobao-ai/banana3-25d-parallax](https://github.com/maobao-ai/banana3-25d-parallax) |',
        '| **koma-rig** (`@makeryinc` 精选) | 开源 Live2D | 基于 NB3 透明分层的开源 Live2D 自动绑定工具 | [github.com/haskaomni/koma-rig](https://github.com/haskaomni/koma-rig) |',
        '| **ai-studio-skill** (`@lucass0x`) | 开源 Skill | NB3 + Claude 网页设计工作流（替代 Figma/Webflow） | [github.com/scrolltide/ai-studio-skill](https://github.com/scrolltide/ai-studio-skill) |',
        '| **TerraBanana / Tidal Marsh** (`@gokayfem`) | WebGL Demo | 草图 → NB3 深度图+法线图 → 浏览器交互式 3D 地形引擎 | [gokayfem.github.io/tidal-marsh](https://gokayfem.github.io/tidal-marsh/) |',
        '| **Google Flow SVG & Layer Tools** (`@FlowbyGoogle`) | 官方桌面工具 | Google 官方发布 SVG Editor 与图层提取桌面工具 | [x.com/FlowbyGoogle](https://x.com/FlowbyGoogle/status/2131146909243031880) |',
        '| **ComfyUI Nano Banana 3 Nodes** | 社区工作流 | 原生 Alpha 透明通道、1K–8K 超清与最多 14 图多参考节点支持 | [comfy.org](https://www.comfy.org/) |',
        '',
        locale.benchTitle,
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
        locale.quickStartTitle,
        '',
        '| Option | Best For | Highlights | Links |',
        '| :--- | :--- | :--- | :--- |',
        '| **Google AI Studio / Vertex AI (Official)** | Developers with GCP accounts | Official API & developer console; requires API key & quota setup | [aistudio.google.com](https://aistudio.google.com/) |',
        `| **Awesome Nano Banana 3 Playground** | Designers & creators (zero setup) | No API key needed, 1-click remix for every case in this repo, Live2D, SVG, 360° Worlds, 8K & transparent PNG | [Live2D](${baseUrl}/live2d-studio?ref=github) · [SVG](${baseUrl}/svg-studio?ref=github) · [Sprite](${baseUrl}/sprite-studio?ref=github) · [360°](${baseUrl}/360-world?ref=github) · [8K](${baseUrl}/8k?ref=github) |`,
        '',
        '## 🧩 Open-Source Ecosystem & Interactive Studios',
        '',
        '| Project / Tool | Category | Highlights | Link |',
        '| :--- | :--- | :--- | :--- |',
        `| **Live2D Avatar Studio** | Interactive Studio | Single portrait → 2-phase anchored 6-layer RGBA split, 60fps preview & layered \`.PSD\` export | [awesomenanobanana3.com/live2d-studio](${baseUrl}/live2d-studio?ref=github) |`,
        `| **Live SVG Studio** | Interactive Studio | Hybrid editable posters & pure vector SVGs ready for Figma / Illustrator | [awesomenanobanana3.com/svg-studio](${baseUrl}/svg-studio?ref=github) |`,
        `| **OpenBananaFlow** | Layer Editor | Interactive layer decomposition, drag/rotate/font editing & \`.PSD\` export | [awesomenanobanana3.com/OpenBananaFlow/](${baseUrl}/OpenBananaFlow/?ref=github) |`,
        `| **360° World Studio** | Interactive Studio | Text → 360° equirectangular WebGL sphere + Relit, Depth & Normal maps + HTML export | [awesomenanobanana3.com/360-world](${baseUrl}/360-world?ref=github) |`,
        '| **world360** (`@RyanSael` · `@Google` spotlight) | Open-Source Skill | `npx skills add rsael/world360` — 8K 360° VR multi-pass world pack from one prompt | [x.com/RyanSael](https://x.com/RyanSael/status/2131299932535509147) |',
        '| **banana3-25d-parallax** (`@maobao_ai`) | Open-Source Skill | Single image → RGBA layers + depth map → 60fps zero-flicker 2.5D parallax video | [github.com/maobao-ai/banana3-25d-parallax](https://github.com/maobao-ai/banana3-25d-parallax) |',
        '| **koma-rig** (`@makeryinc` pick) | Open-Source Live2D | Open-source Live2D auto-rigging powered by NB3 transparent layers | [github.com/haskaomni/koma-rig](https://github.com/haskaomni/koma-rig) |',
        '| **ai-studio-skill** (`@lucass0x`) | Open-Source Skill | NB3 + Claude web design workflow replacing Figma/Webflow mockups | [github.com/scrolltide/ai-studio-skill](https://github.com/scrolltide/ai-studio-skill) |',
        '| **TerraBanana / Tidal Marsh** (`@gokayfem`) | WebGL Demo | Sketch → NB3 depth + normal maps → interactive browser 3D terrain | [gokayfem.github.io/tidal-marsh](https://gokayfem.github.io/tidal-marsh/) |',
        '| **Google Flow SVG & Layer Tools** (`@FlowbyGoogle`) | Official Tool | Official Google Flow SVG Editor & Image/Layer Extraction tools | [x.com/FlowbyGoogle](https://x.com/FlowbyGoogle/status/2131146909243031880) |',
        '| **ComfyUI Nano Banana 3 Nodes** | Community Nodes | Native alpha transparency, 1K–8K presets & up to 14 reference images | [comfy.org](https://www.comfy.org/) |',
        '',
        locale.benchTitle,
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
      sections.push(renderCaseCard(item, runningIdx++, locale, baseUrl));
    }
  }

  const contributing = isZh
    ? [
        locale.contributingTitle,
        '',
        '欢迎提交你的 Nano Banana 3 优质 Prompt 与实测案例！',
        '',
        '1. **一键提交 Issue**：点击 [Submit a New Case](../../issues/new?template=submit_case.yml) 上传作品与 Prompt。',
        '2. **直接提 PR**：编辑 `data/cases.json`，压缩预览图（`< 250KB` WebP）放入 `assets/previews/`，运行 `npm run build:readme` 自动更新 8 国语言 README 与 `llms.txt`，详见 [CONTRIBUTING.md](CONTRIBUTING.md)。',
        `3. **创作者权益**：入选案例将永久署名并挂出你的 GitHub / X 主页，同时赠送 **[awesomenanobanana3.com](${baseUrl}/?ref=github&src=creator)** 免费创作者积分。`,
        '',
        '---',
        '',
        locale.disclaimerTitle,
        '',
        `本项目与配套网站 [awesomenanobanana3.com](${baseUrl}/?ref=github) 均为独立社区开源项目，与 Google 或 Google DeepMind 无官方隶属关系。所有 Prompt 均按 MIT 协议开放共享。`,
        '',
        '**署名与下架政策**：收录自 X (Twitter) 或社区的案例均保留原作者署名与原帖直链。如您是原作者并希望修改署名或移除案例，请随时提交 Issue，我们将在 **24 小时内** 处理。',
      ].join('\n')
    : [
        locale.contributingTitle,
        '',
        'We welcome high-craft Nano Banana 3 prompts, showcases, and benchmarks!',
        '',
        '1. **Submit via Issue**: Open a [New Case Submission](../../issues/new?template=submit_case.yml) with your prompt and preview images.',
        '2. **Open a Pull Request**: Add an entry to `data/cases.json`, place compressed WebP previews (`< 250KB`) in `assets/previews/`, and run `npm run build:readme` to auto-generate all 8 localized READMEs and `llms.txt`. See [CONTRIBUTING.md](CONTRIBUTING.md).',
        `3. **Creator Perks**: Featured contributors receive permanent credit linking to their GitHub/X profile plus free creator credits on **[awesomenanobanana3.com](${baseUrl}/?ref=github&src=creator)**.`,
        '',
        '---',
        '',
        locale.disclaimerTitle,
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
      visualShowcase,
      '',
      capabilitiesTable,
      '',
      scenesTable,
      '',
      quickStart,
      '',
      locale.tocTitle,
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

function buildLlmsTxt(data) {
  const { site, categories, cases } = data;
  const baseUrl = site.baseUrl.replace(/\/$/, '');
  const repoBase = 'https://github.com/hx23840/Awesome-Nano-Banana-3';

  const lines = [
    '# Awesome Nano Banana 3',
    '',
    `> Curated open-source prompt library and real post-launch showcase archive for Google's Nano Banana 3 (\`gemini-nano-banana-3\` / \`GEMPIX 3\`). Contains ${cases.length} verified community cases with original X creator attribution, reproducible 3-way benchmarks (NB 2.1 vs NB 3 vs GPT Image 2.6), and 1-click online workflows at ${baseUrl}. Updated ${site.lastUpdated}.`,
    '',
    '## Key Facts & DeepMind Benchmarks',
    '- Official Model ID: `gemini-nano-banana-3` (also referenced as Nano Banana 3 / GEMPIX 3)',
    '- Native Transparent PNG: 0.930 alpha accuracy (2.17x vs Nano Banana 2.1 0.429)',
    '- Native 3-6 Layer Splitting: 1109 Elo (vs GPT-Image-2.5 997) with smart background inpainting',
    '- Layered Editable SVG: 1093 Elo (vs 994) with live editable text nodes',
    '- Multi-Turn Sketch & Mask Editing: 0.824 consistency',
    '- Character & Product Lock: 1053 Elo',
    '- Native Resolutions: 2K, 4K, and 8K ($0.0336-$0.3402)',
    '',
    '## Live Online Tools (awesomenanobanana3.com)',
    `- [AI Image Studio](${baseUrl}/generate): Run Nano Banana 3, NB 2.1, Flash, Pro & GPT Image 2.6 online`,
    `- [Image Editor](${baseUrl}/edit): Multi-turn mask & brand-lock photo editing`,
    `- [8K Studio](${baseUrl}/8k): Native 8K macro & commercial product generation`,
    `- [Transparent PNG Generator](${baseUrl}/transparent-png): Native 4-channel RGBA cutouts`,
    `- [2D Sprite Sheet Generator](${baseUrl}/sprite-sheet): Transparent 3x3 & 4x1 game animation strips`,
    `- [Prompt Guide](${baseUrl}/prompt-guide): Official Nano Banana 3 prompting best practices`,
    `- [QR Code Ad Generator](${baseUrl}/qr-code): Scannable artistic QR code posters`,
    `- [Visual Perception Lab](${baseUrl}/visual-perception): Segmentation masks & visual reasoning`,
    `- [4K Infographic Maker](${baseUrl}/infographic): Blog & notes to 4K editorial infographics`,
    `- [Comic Strip Generator](${baseUrl}/comic-generator): Multi-panel character-consistent comics`,
    `- [Curated Prompt Library](${baseUrl}/prompts): Browse and 1-click remix all verified prompts`,
    '',
    '## Repository Files & Translations',
    `- [Structured JSON Dataset](${repoBase}/blob/main/data/cases.json): Machine-readable source of truth (${cases.length} cases)`,
    `- [3-Way Benchmarks](${repoBase}/tree/main/benchmarks): Raw outputs & reproducible comparison scripts`,
    ...LOCALES.map((loc) => `- [${loc.label} README](${repoBase}/blob/main/${loc.file})`),
    '',
    '## Categories',
    ...categories.map((cat) => {
      const count = cases.filter((c) => c.category === cat.id).length;
      return `- ${cat.name_en} (\`${cat.id}\`, ${count} cases): ${cat.desc_en}`;
    }),
    '',
    `## All Verified Cases (${cases.length})`,
    '',
  ];

  for (const [idx, item] of cases.entries()) {
    const remixUrl = `${baseUrl}/remix/${item.slug}`;
    const author = item.author?.handle || item.author?.name || 'Community';
    const tags = (item.tags || []).join(', ');
    const compactPrompt = item.prompt.replace(/\s+/g, ' ').trim();
    lines.push(
      `### ${idx + 1}. ${item.title_en}`,
      `- Slug: \`${item.slug}\` | Category: \`${item.category}\` | Model: ${item.model || 'Nano Banana 3'}`,
      `- Author: ${author}${item.sourceUrl ? ` | Source: ${item.sourceUrl}` : ''}`,
      `- Tags: ${tags}`,
      `- Remix URL: ${remixUrl}`,
      `- Prompt: ${compactPrompt}`,
      ''
    );
  }

  return normalizeNewlines(lines.join('\n'));
}

const raw = fs.readFileSync(DATA_PATH, 'utf8');
const data = JSON.parse(raw);
validateData(data);

const outputs = [
  ...LOCALES.map((loc) => [path.join(ROOT, loc.file), buildReadme(data, loc)]),
  [LLMS_TXT_PATH, buildLlmsTxt(data)],
];

if (isCheckMode) {
  const diffs = [];
  for (const [filePath, expected] of outputs) {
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
    console.error('README / llms.txt check failed:\n- ' + diffs.join('\n- '));
    console.error('Run `npm run build:readme` to regenerate.');
    process.exit(1);
  }
  console.log(
    `OK: data/cases.json (${data.cases.length} cases), ${LOCALES.length} localized READMEs, and llms.txt are valid and up to date.`
  );
} else {
  for (const [filePath, content] of outputs) {
    fs.writeFileSync(filePath, content, 'utf8');
  }
  console.log(
    `Generated ${LOCALES.length} localized READMEs and llms.txt from data/cases.json (${data.cases.length} cases).`
  );
}
