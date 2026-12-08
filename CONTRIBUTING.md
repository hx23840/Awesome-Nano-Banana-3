# Contributing to Awesome Nano Banana 3

We welcome high-craft Nano Banana 3 prompts, 8K / transparent PNG showcases, and v3 vs v2.1 benchmarks!

---

## Quick Ways to Contribute (参与贡献)

### 1. Submit via GitHub Issue (No Coding Needed / 零代码投稿)
Open a [New Case Submission](.github/ISSUE_TEMPLATE/submit_case.yml) with your prompt, preview images, and creator handle (or nominate a great X post with its original URL).

### 2. Submit via Pull Request (直接提 PR)
All cases live in `data/cases.json` (single source of truth). Never edit `README.md` or `README_zh.md` directly.

1. Compress your preview image(s) to **WebP (`< 250KB`)** and place them in `assets/previews/`.
2. Add your case entry to `data/cases.json` (or use `npm run ingest:x -- --url <x_url> ...` for X posts).
3. Regenerate both bilingual READMEs:
   ```bash
   npm run build:readme
   npm run check
   ```
4. Commit your changes and open a Pull Request.

---

## Creator Rewards (创作者激励)
- Featured contributors receive permanent credit linking to their GitHub / X profile.
- Original creators are eligible for free starter credits on [awesomenanobanana3.com](https://awesomenanobanana3.com/?ref=github&src=contributing).

## Attribution & Removal Policy (署名与下架政策)
Curated showcases from X (Twitter) or the community must include the original author's `@handle` and `sourceUrl`. If you are an original author and want your credit updated or your showcase removed, open an Issue and we will handle it within 24 hours.
