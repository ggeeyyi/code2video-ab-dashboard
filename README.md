# Unified Nano Code2Video V3 Team Benchmark Portal

Live interactive portal: **https://ggeeyyi.github.io/code2video-ab-dashboard/**

Two integrated workspaces comparing baseline (`no-skill`) vs. **Nano Code2Video V3 (`code2video-skills-v3`)** across the team's benchmark tracks with live **Right-vs-Left Token & USD/CNY Cost Deltas**:

- **Team V3 Hub (`5` uploaded tracks · `97` experiment cases · `70` paired + Featured 4K Showcase)**
  - **Featured Showcase — Yuanmingyuan (圆明园, 60s)**: synced dual-video player with `1080p Web (Fast)` ↔ `4K Original (HF)` streaming switch and 3-way audio selector.
  - **`weian` (24 cases · Astra & Fable)**: 12 Astra + 12 Fable paired split-screen renders plus compilation reels (`Astra −58.8%` / `Fable −24.7%` code-token gmean, honest baseline-failure reporting).
  - **`st` (20 Metal cases · 10 Long + 10 Short)**: side-by-side renders with per-case Long deltas and transparent shared 10-clip Short session billing (`−31.7%` code-token gmean).
  - **`ys` (37 cases · `testset10` + `regen27`)**: dual synced 1080p Hugging Face streams for `testset10` (`−75.0%` code tokens / `−30.8%` cost, `10/10` verify & intent) plus `regen27` with explicit overfitting and baseline-pending disclosures.
  - **`gy` (6 tasks · 18 films, 6/6 complete LLM billing)**: live from `./data.json` (`$63.88 → $20.74`, `−67.5%` total / `−64.4%` gmean LLM cost, `0` timeouts).
  - **`tianhe` (10 Three.js 24s 1080p60 paired cases · GPT-6.3 Astra `xhigh`)**: dual synced local 720p30 web players with outbound 1080p60 Drive & source links (Code `−35.7%` / Session `−78.3%` / Est. API Cost `−55.3%` gmean; `$44.51 → $20.06`, `−54.9%` 10-case total; H100 render mean `498.7s → 65.2s`, `7.7×` faster; non-blind re-render spec check `10/10 → 10/10 PASS` with per-case render-check notes).
  - **`yukang`**: pending upload track placeholder linked to its evaluation notes.
- **`gy` 3-Way Deep Studio (Control `no-skill` vs. V2 `nano-code2video` vs. V3 `code2video-skills-v3`)**
  - Interactive 3-way 1080p video theater (**Dual Compare** & **3-Way Synced Trio**) with live Right-vs-Left Token & Cost deltas (`USD $ / CNY ¥`), 1080p keyframe wipe & side-by-side comparator, 3-way & 2-way contact sheets, full `n=6` token & H20 GPU cost ledger, multi-dimension quality audit (with clean rerun provenance note), and `R1–R8` root-cause resolution explorer.

## Media Note

For fast playback on GitHub Pages, local hosted videos under `./media/videos/` and `./media/team/` are web-optimized H.264 (`yuv420p`, AAC stereo, `-movflags +faststart`) streams accompanied by WebP keyframes (`./media/frames/`), WebP posters (`./media/team/posters/`), and JPEG overview contact sheets (`./media/sheets/`). External 4K/1080p streams (`yuanmingyuan` 4K original and `ys` cases) load directly from public Hugging Face datasets. All reported bitrates, file sizes, token counts, costs, and quality scores reflect the original benchmark measurements.
