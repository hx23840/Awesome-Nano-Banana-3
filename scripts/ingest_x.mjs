import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const DATA_PATH = path.join(ROOT, 'data', 'cases.json');
const INBOX_PATH = path.join(ROOT, 'data', 'x_inbox.json');
const BUILD_SCRIPT = path.join(ROOT, 'scripts', 'build_readme.mjs');

function loadLocalEnv() {
  for (const name of ['.env.local', '.env']) {
    const filePath = path.join(ROOT, name);
    if (!fs.existsSync(filePath)) continue;
    const raw = fs.readFileSync(filePath, 'utf8');
    for (const line of raw.split('\n')) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const eq = trimmed.indexOf('=');
      if (eq <= 0) continue;
      const key = trimmed.slice(0, eq).trim();
      const value = trimmed.slice(eq + 1).trim().replace(/^['"]|['"]$/g, '');
      if (key && value && !process.env[key]) {
        process.env[key] = value;
      }
    }
  }
}

loadLocalEnv();

function printHelp() {
  console.log(`
Awesome Nano Banana 3 — X (Twitter) Curation CLI

Usage:
  1) Batch search via Official X API v2 (writes candidates to data/x_inbox.json):
     X_BEARER_TOKEN=<token> node scripts/ingest_x.mjs --search [--query "<query>"] [--max 20]

  2) Import a single X post into data/cases.json & rebuild bilingual READMEs:
     node scripts/ingest_x.mjs \\
       --url https://x.com/<user>/status/<id> \\
       --slug <kebab-case-slug> \\
       --category <new-in-v3|ecommerce|character-consistency|3d-stickers|editing|benchmarks> \\
       --title-en "<English Title>" \\
       --title-zh "<中文标题>" \\
       --output-image assets/previews/<file>.webp \\
       [--input-image assets/previews/<input>.webp] \\
       [--prompt "<Full prompt text>"] \\
       [--model "Nano Banana 3"] \\
       [--tags "8k,ecommerce"] \\
       [--author-name "<Name>"] \\
       [--author-handle "@handle"] \\
       [--offline] \\
       [--dry-run]

Flags:
  --search      Fetch recent Nano Banana 3 image posts via official X API v2
  --url         X / Twitter status URL to import
  --offline     Skip network fetch (oEmbed / X API v2) and use CLI flags only
  --dry-run     Validate and print the generated JSON entry without writing files
  --help        Show this help message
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

function parseXUrl(rawUrl) {
  const m = String(rawUrl || '').match(/^https?:\/\/(?:www\.)?(?:x\.com|twitter\.com)\/([A-Za-z0-9_]+)\/status\/(\d+)/i);
  if (!m) return null;
  const handle = m[1];
  const tweetId = m[2];
  return {
    handle: `@${handle}`,
    username: handle,
    tweetId,
    canonicalUrl: `https://x.com/${handle}/status/${tweetId}`,
    profileUrl: `https://x.com/${handle}`,
  };
}

function stripHtml(html) {
  return String(html || '')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .trim();
}

async function fetchXMetadata(parsed) {
  const token = process.env.X_BEARER_TOKEN;
  if (token) {
    const apiUrl = `https://api.x.com/2/tweets/${parsed.tweetId}?tweet.fields=created_at,public_metrics,text&expansions=author_id&user.fields=name,username`;
    const res = await fetch(apiUrl, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      const json = await res.json();
      const user = json.includes?.users?.[0];
      return {
        authorName: user?.name || parsed.username,
        authorHandle: user?.username ? `@${user.username}` : parsed.handle,
        text: json.data?.text || '',
        source: 'x-api-v2',
      };
    }
  }

  const oembedUrl = `https://publish.twitter.com/oembed?omit_script=true&url=${encodeURIComponent(parsed.canonicalUrl)}`;
  const res = await fetch(oembedUrl);
  if (res.ok) {
    const json = await res.json();
    const pMatch = String(json.html || '').match(/<p[^>]*>([\s\S]*?)<\/p>/i);
    return {
      authorName: json.author_name || parsed.username,
      authorHandle: parsed.handle,
      text: pMatch ? stripHtml(pMatch[1]) : '',
      source: 'oembed',
    };
  }

  return {
    authorName: parsed.username,
    authorHandle: parsed.handle,
    text: '',
    source: 'fallback',
  };
}

async function runSearch(args) {
  const token = process.env.X_BEARER_TOKEN;
  if (!token) {
    console.error('Error: X_BEARER_TOKEN environment variable is required for --search.');
    console.error('Get an official X API v2 Bearer Token from https://developer.x.com/ and run:');
    console.error('  X_BEARER_TOKEN=your_token npm run ingest:x -- --search');
    process.exit(1);
  }

  const query = args.query || '("Nano Banana 3" OR "nanobanana3" OR "gemini-nano-banana-3") has:media -is:retweet';
  const maxResults = Math.min(Math.max(Number(args.max || 50), 10), 100);
  const minLikes = Math.max(Number(args['min-likes'] || 0), 0);
  const sortOrder = args.sort === 'recency' ? 'recency' : 'relevancy';
  const url =
    `https://api.x.com/2/tweets/search/recent?query=${encodeURIComponent(query)}` +
    `&max_results=${maxResults}` +
    `&sort_order=${sortOrder}` +
    `&tweet.fields=created_at,public_metrics,text` +
    `&expansions=author_id,attachments.media_keys` +
    `&user.fields=name,username` +
    `&media.fields=url,preview_image_url,type`;

  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) {
    const errText = await res.text();
    console.error(`X API v2 search failed (HTTP ${res.status}): ${errText}`);
    process.exit(1);
  }

  const json = await res.json();
  const data = JSON.parse(fs.readFileSync(DATA_PATH, 'utf8'));
  const existingSources = new Set((data.cases || []).map((c) => c.sourceUrl).filter(Boolean));

  const usersById = new Map((json.includes?.users || []).map((u) => [u.id, u]));
  const mediaByKey = new Map((json.includes?.media || []).map((m) => [m.media_key, m]));

  const candidates = (json.data || [])
    .map((t) => {
      const user = usersById.get(t.author_id);
      const username = user?.username || 'unknown';
      const sourceUrl = `https://x.com/${username}/status/${t.id}`;
      const mediaKeys = t.attachments?.media_keys || [];
      const mediaTypes = mediaKeys
        .map((k) => mediaByKey.get(k)?.type)
        .filter(Boolean);
      const mediaUrls = mediaKeys
        .map((k) => mediaByKey.get(k))
        .filter(Boolean)
        .map((m) => m.url || m.preview_image_url)
        .filter(Boolean);
      return {
        tweetId: t.id,
        sourceUrl,
        alreadyImported: existingSources.has(sourceUrl),
        authorName: user?.name || username,
        authorHandle: `@${username}`,
        createdAt: t.created_at,
        likes: t.public_metrics?.like_count || 0,
        retweets: t.public_metrics?.retweet_count || 0,
        replies: t.public_metrics?.reply_count || 0,
        bookmarks: t.public_metrics?.bookmark_count || 0,
        views: t.public_metrics?.impression_count || 0,
        text: t.text,
        mediaTypes,
        mediaUrls,
      };
    })
    .filter((c) => !c.alreadyImported && c.likes >= minLikes)
    .sort((a, b) => (b.likes - a.likes) || (b.views - a.views) || (b.retweets - a.retweets));

  const payload = {
    fetchedAt: new Date().toISOString(),
    query,
    count: candidates.length,
    candidates,
  };
  fs.writeFileSync(INBOX_PATH, JSON.stringify(payload, null, 2) + '\n', 'utf8');
  console.log(`Saved ${candidates.length} new candidate posts to data/x_inbox.json (sorted by likes).`);
}

async function runImport(args) {
  const parsed = parseXUrl(args.url);
  if (!parsed) {
    console.error('Error: --url must be a valid X/Twitter status URL (e.g. https://x.com/user/status/123456).');
    process.exit(1);
  }

  const data = JSON.parse(fs.readFileSync(DATA_PATH, 'utf8'));
  const validCategories = new Set((data.categories || []).map((c) => c.id));

  const slug = args.slug || `x-${parsed.username.toLowerCase()}-${parsed.tweetId.slice(-6)}`;
  if (!/^[a-z0-9-]+$/.test(slug)) {
    console.error(`Error: --slug "${slug}" must be lowercase kebab-case (a-z, 0-9, -).`);
    process.exit(1);
  }

  const category = args.category || 'new-in-v3';
  if (!validCategories.has(category)) {
    console.error(`Error: --category "${category}" is invalid. Valid categories: ${[...validCategories].join(', ')}`);
    process.exit(1);
  }

  if (data.cases.some((c) => c.slug === slug)) {
    console.error(`Error: Duplicate slug "${slug}" already exists in data/cases.json.`);
    process.exit(1);
  }
  if (data.cases.some((c) => c.sourceUrl === parsed.canonicalUrl)) {
    console.error(`Error: Duplicate sourceUrl "${parsed.canonicalUrl}" already exists in data/cases.json.`);
    process.exit(1);
  }

  const outputImage = args['output-image'];
  if (!outputImage) {
    console.error('Error: --output-image is required (e.g. assets/previews/my-case.webp).');
    process.exit(1);
  }
  if (!fs.existsSync(path.join(ROOT, outputImage))) {
    console.error(`Error: output image not found at "${outputImage}".`);
    process.exit(1);
  }

  const inputImage = args['input-image'] || null;
  if (inputImage && !fs.existsSync(path.join(ROOT, inputImage))) {
    console.error(`Error: input image not found at "${inputImage}".`);
    process.exit(1);
  }

  let fetched = { authorName: parsed.username, authorHandle: parsed.handle, text: '', source: 'offline' };
  if (!args.offline) {
    try {
      fetched = await fetchXMetadata(parsed);
    } catch (err) {
      console.warn(`Warning: Failed to fetch X metadata (${err.message}); falling back to CLI flags.`);
    }
  }

  const prompt = (args.prompt || fetched.text || '').trim();
  if (!prompt) {
    console.error('Error: Could not extract prompt from X post. Please pass --prompt "<prompt text>".');
    process.exit(1);
  }

  const authorHandle = args['author-handle']
    ? args['author-handle'].startsWith('@')
      ? args['author-handle']
      : `@${args['author-handle']}`
    : fetched.authorHandle;

  const entry = {
    slug,
    category,
    title_en: args['title-en'] || `Nano Banana 3 Showcase by ${authorHandle}`,
    title_zh: args['title-zh'] || `${authorHandle} 的 Nano Banana 3 实测案例`,
    model: args.model || 'Nano Banana 3',
    tags: args.tags
      ? String(args.tags)
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean)
      : ['x-curated', 'nano-banana-3'],
    featured: false,
    inputImage,
    outputImage,
    prompt,
    curatedFrom: 'x',
    sourceUrl: parsed.canonicalUrl,
    author: {
      name: args['author-name'] || fetched.authorName,
      handle: authorHandle,
      url: parsed.profileUrl,
    },
  };

  if (args['dry-run']) {
    console.log('Dry-run OK (no files modified). Generated entry:');
    console.log(JSON.stringify(entry, null, 2));
    return;
  }

  data.cases.push(entry);
  data.site.lastUpdated = new Date().toISOString().slice(0, 10);
  fs.writeFileSync(DATA_PATH, JSON.stringify(data, null, 2) + '\n', 'utf8');
  console.log(`Added "${entry.slug}" from ${parsed.canonicalUrl} to data/cases.json.`);

  execFileSync(process.execPath, [BUILD_SCRIPT], { stdio: 'inherit' });
}

const args = parseArgs(process.argv.slice(2));
if (args.help || Object.keys(args).length === 0) {
  printHelp();
  process.exit(0);
}

if (args.search) {
  await runSearch(args);
} else if (args.url) {
  await runImport(args);
} else {
  console.error('Error: Specify either --search or --url. Run with --help for usage.');
  process.exit(1);
}
