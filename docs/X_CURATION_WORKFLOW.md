# X (Twitter) 双向增长与评测收录工作流 SOP

这套工作流将 **X (Twitter) 爆款评测发现 → GitHub 仓库收录 → X 二次整理发帖 → `awesomenanobanana3.com` SaaS 转化** 串成每天 20 分钟就能跑通的闭环。

---

## 一、从 X 发现高赞 Nano Banana 3 实测（Discovery）

### 方式 A：每天 5 分钟手动精准搜索（免费、最稳）
直接复制以下搜索指令到 X 搜索栏（按 **Top** 或 **Latest** 切换）：

```text
# 1. 高赞图文爆款
"Nano Banana 3" filter:images min_faves:50 -filter:retweets

# 2. 带 Prompt 的教学/玩法帖
"Nano Banana 3" (prompt OR prompts) filter:images min_faves:20 -filter:retweets

# 3. 新特性爆点（8K / 透明底 PNG / 横向对比）
"Nano Banana 3" (8K OR "transparent PNG" OR comparison OR vs) filter:images -filter:retweets

# 4. 前后对比修图 / 人物一致性
("Nano Banana 3" OR "nanobanana3") ("before" OR "after" OR "edit" OR "consistency") filter:images -filter:retweets
```

### 方式 B：官方 X API v2 批量拉取候选收件箱（可选）
如果你有官方 X Developer Bearer Token，可以一键拉取最新高赞图文到 `data/x_inbox.json` 人工筛查：

```bash
X_BEARER_TOKEN=你的官方Token npm run ingest:x -- --search --max 30
```

脚本会自动过滤掉已经入库过的 `sourceUrl`，并按点赞数降序排列。

---

## 二、预览图压缩规范（必须 `< 250KB` WebP）

把选中的案例图保存后，压成 `< 250KB` 的 WebP 放进 `assets/previews/`，确保 GitHub README 秒开：

```bash
# 使用 cwebp（推荐，brew install webp）
cwebp -q 80 -resize 1080 0 raw_output.png -o assets/previews/my-case.webp

# 或使用 ffmpeg
ffmpeg -i raw_output.png -vf "scale='min(1080,iw)':-1" -quality 80 assets/previews/my-case.webp
```

> 技巧：README 里只放轻量化预览图，完整 8K 原图 / 透明底 PNG 留给 `awesomenanobanana3.com/remix/<slug>?ref=github&action=hd` 承接转化。

---

## 三、一条命令入库 + 自动更新双语 README

```bash
npm run ingest:x -- \
  --url https://x.com/creator_handle/status/1234567890 \
  --slug 8k-neon-cyberpunk-portrait \
  --category new-in-v3 \
  --title-en "8K Neon Cyberpunk Portrait" \
  --title-zh "8K 霓虹赛博朋克人像" \
  --output-image assets/previews/my-case.webp \
  --tags "8k,portrait,x-curated"
```

- 自动通过 X 官方 oEmbed / API v2 提取作者名、Handle 与文案；
- 自动校验 `slug` 与 `sourceUrl` 不重复；
- 自动写入 `data/cases.json` 并触发 `scripts/build_readme.mjs` 同步更新 `README.md` 和 `README_zh.md`。

---

## 四、GitHub → X 二次整理发帖（Thread 流量放大）

每攒够 4~6 个新案例，立刻用内置脚本一键生成 **英文 + 中文** X 整理长帖草稿：

```bash
# 生成英文 Thread（冲欧美流量）
npm run draft:x -- --lang en --limit 5

# 生成中文 Thread（冲华语 AI 圈）
npm run draft:x -- --lang zh --limit 5

# 按单一专题生成（例如 8K / 透明 PNG 专场）
npm run draft:x -- --lang en --category new-in-v3 --limit 5
```

**发帖铁律（已内置进脚本模板）**：
1. **Post 1（主帖）绝对不放外链**：防 X 算法限流，配一张 4 宫格对比拼图，用强结果钩子吸引收藏。
2. **Post 2..N（案例帖）自动 `@原作者`**：创作者看到被精选提名并署名，极易点赞/转发，免费带你二次破圈。
3. **尾帖集中放双链接**：`GitHub 仓库链接`（冲 Star / Trending）+ `https://awesomenanobanana3.com/?ref=x&src=thread`（承接一键在线试用与付费）。

---

## 五、原作者评论区互动 & 版权礼仪

每收录一条 X 创作者的优质案例并推上 GitHub 后，去对方原帖下礼貌留一句评论：

```text
Incredible Nano Banana 3 result! Featured your showcase with full credit in our open-source Nano Banana 3 prompt collection: https://github.com/hx23840/Awesome-Nano-Banana-3 (let us know anytime if you'd like any edits or removal).
```

**合规底线**：
- 每条收录案例必须带 `author.handle` 与 `sourceUrl` 原帖直链；
- 若原作者提出修改署名或下架请求，24 小时内响应处理。
