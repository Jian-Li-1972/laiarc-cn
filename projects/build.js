#!/usr/bin/env node
/**
 * Static pre-renderer for LAIARC Projects Column (/projects/index.html).
 * Reads projects/projects.json and bakes every project card, pure-CSS 6-image
 * gallery switcher, and pure-HTML <details> blueprint viewer directly into HTML
 * so laiarc.com/projects renders 100% reliably inside Google Sites even when
 * iframe sandboxing or browser extensions block JavaScript.
 */
const fs = require('fs');
const path = require('path');

const dir = __dirname;
const data = JSON.parse(fs.readFileSync(path.join(dir, 'projects.json'), 'utf8'));
const SITE_ORIGIN = 'https://cn.laiarc.com';

function esc(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function toAbsUrl(rel) {
  if (!rel) return '';
  if (/^https?:\/\//i.test(rel)) return rel;
  return SITE_ORIGIN + '/' + rel.replace(/^(\.\.\/)+/, '');
}

// Generate pure-CSS radio rules for every project's gallery thumbnails
let galleryCss = '';
data.projects.forEach((p, pIdx) => {
  const g = p.gallery || [{ src: p.cover, label: p.title }];
  g.forEach((_, i) => {
    galleryCss += `
    #gal-${pIdx}-${i}:checked ~ .hero-stage .slide-${i} { opacity: 1; pointer-events: auto; position: relative; z-index: 2; }
    #gal-${pIdx}-${i}:checked ~ .thumb-strip label[for="gal-${pIdx}-${i}"] { border-color: var(--accent-gold); opacity: 1; }`;
  });
});

// Pre-render Category Filter Pills
const filterPillsHtml = data.categories.map((cat, idx) => {
  const count = cat.id === 'all'
    ? data.projects.length
    : data.projects.filter(p => p.category === cat.id).length;
  return `<button type="button" class="filter-pill ${idx === 0 ? 'active' : ''}" data-cat="${esc(cat.id)}" onclick="setCat('${esc(cat.id)}')">
    <span class="i18n-en">${esc(cat.en)}</span><span class="i18n-zh">${esc(cat.zh)}</span><span class="pill-count">(${count})</span>
  </button>`;
}).join('\n      ');

// Pre-render Project Cards (100% visible with zero JS!)
const projectCardsHtml = data.projects.map((p, pIdx) => {
  const gallery = p.gallery || [{ src: p.cover, label: p.title }];
  const radios = gallery.map((_, i) =>
    `<input type="radio" class="gal-radio" name="gal-${pIdx}" id="gal-${pIdx}-${i}" ${i === 0 ? 'checked' : ''} />`
  ).join('\n          ');

  const slides = gallery.map((item, i) => `
            <div class="hero-slide slide-${i}">
              <a href="${esc(toAbsUrl(item.src))}" target="_blank" rel="noopener noreferrer" title="Open full resolution image">
                <img src="${esc(item.src)}" alt="${esc(item.label.en)}" ${i > 0 ? 'loading="lazy"' : ''} />
              </a>
              <div class="stage-caption">
                <span><span class="i18n-en">${esc(item.label.en)}</span><span class="i18n-zh">${esc(item.label.zh)}</span></span>
                <span class="zoom-hint"><span class="i18n-en">Click image to zoom ↗</span><span class="i18n-zh">點擊圖片放大 ↗</span></span>
              </div>
            </div>`).join('');

  const thumbs = gallery.map((item, i) => `
            <label class="thumb-btn" for="gal-${pIdx}-${i}" title="${esc(item.label.en)}">
              <img src="${esc(item.src)}" alt="${esc(item.label.en)}" loading="lazy" />
            </label>`).join('');

  const specsHtml = (p.specs || []).map(s => `
            <div class="spec-box">
              <div class="spec-k"><span class="i18n-en">${esc(s.label.en)}</span><span class="i18n-zh">${esc(s.label.zh)}</span></div>
              <div class="spec-v"><span class="i18n-en">${esc(s.value.en)}</span><span class="i18n-zh">${esc(s.value.zh)}</span></div>
            </div>`).join('');

  const tagsEn = (p.tags?.en || []).map(tg => `<span class="tag">${esc(tg)}</span>`).join('');
  const tagsZh = (p.tags?.zh || []).map(tg => `<span class="tag">${esc(tg)}</span>`).join('');

  // Find floorplan/blueprint boards for native <details> viewer
  const planImages = (p.blueprints && p.blueprints.length)
    ? p.blueprints
    : gallery.filter(item => /floorplan/i.test(item.src));
  const fullInteractiveUrl = toAbsUrl(p.interactiveUrl);
  const fullInteractiveUrlZh = fullInteractiveUrl.replace('lang=en', 'lang=zh');
  const ctaEn = (p.ctaLabel && p.ctaLabel.en) ? p.ctaLabel.en : 'Open Interactive Floor Plan ↗';
  const ctaZh = (p.ctaLabel && p.ctaLabel.zh) ? p.ctaLabel.zh : '開啟互動式建築平面圖 ↗';
  const bpTitleEn = (p.blueprintTitle && p.blueprintTitle.en) ? p.blueprintTitle.en : '📐 Expand High-Resolution Architectural Floor Plans (1F & 2F Loft)';
  const bpTitleZh = (p.blueprintTitle && p.blueprintTitle.zh) ? p.blueprintTitle.zh : '📐 展開查看一層與二層觀星閣樓高清建築平面圖';

  return `
      <article class="project-card" data-category="${esc(p.category)}" id="project-${esc(p.id)}">
        <div class="project-top">
          <div class="media-col">
            ${radios}
            <div class="hero-stage">
              <span class="stage-badge">
                <span class="i18n-en">${p.featured ? 'FEATURED CASE STUDY' : esc(p.year)}</span>
                <span class="i18n-zh">${p.featured ? '精選項目案例' : esc(p.year)}</span>
              </span>
              ${slides}
            </div>
            <div class="thumb-strip">
              ${thumbs}
            </div>
          </div>

          <div class="info-col">
            <div>
              <div class="meta-line">
                <span><span class="i18n-en">${esc(p.location.en)}</span><span class="i18n-zh">${esc(p.location.zh)}</span></span>
                <span class="meta-dot">•</span>
                <span>${esc(p.year)}</span>
              </div>
              <h2 class="project-title">
                <span class="i18n-en">${esc(p.title.en)}</span>
                <span class="i18n-zh">${esc(p.title.zh)}</span>
              </h2>
              <div class="project-sub">
                <span class="i18n-en">${esc(p.subtitle.en)}</span>
                <span class="i18n-zh">${esc(p.subtitle.zh)}</span>
              </div>
              <p class="project-summary">
                <span class="i18n-en">${esc(p.summary.en)}</span>
                <span class="i18n-zh">${esc(p.summary.zh)}</span>
              </p>
            </div>

            <div class="specs-grid">
              ${specsHtml}
            </div>

            <div class="tags-wrap i18n-en">${tagsEn}</div>
            <div class="tags-wrap i18n-zh">${tagsZh}</div>

            <div class="cta-row">
              <a class="btn-primary i18n-en" href="${esc(fullInteractiveUrl)}" target="_blank" rel="noopener noreferrer">${esc(ctaEn)}</a>
              <a class="btn-primary i18n-zh" href="${esc(fullInteractiveUrlZh)}" target="_blank" rel="noopener noreferrer">${esc(ctaZh)}</a>
              <a class="btn-secondary" href="mailto:contact@laiarc.com?subject=${encodeURIComponent('Project Inquiry: ' + p.title.en)}">
                <span class="i18n-en">Inquire About This Design</span>
                <span class="i18n-zh">諮詢此設計方案</span>
              </a>
            </div>
          </div>
        </div>

        ${planImages.length ? `
        <details class="blueprint-details">
          <summary class="blueprint-summary">
            <span>
              <span class="i18n-en">${esc(bpTitleEn)}</span>
              <span class="i18n-zh">${esc(bpTitleZh)}</span>
            </span>
            <span class="summary-chevron">▼</span>
          </summary>
          <div class="blueprint-boards">
            ${planImages.map(pl => `
              <figure class="board-fig">
                <a href="${esc(toAbsUrl(pl.src))}" target="_blank" rel="noopener noreferrer">
                  <img src="${esc(pl.src)}" alt="${esc(pl.label.en)}" loading="lazy" />
                </a>
                <figcaption>
                  <span class="i18n-en">${esc(pl.label.en)} — Click to open full-resolution drawing ↗</span>
                  <span class="i18n-zh">${esc(pl.label.zh)} — 點擊查看高清原圖 ↗</span>
                </figcaption>
              </figure>
            `).join('')}
          </div>
        </details>` : ''}
      </article>`;
}).join('\n');

const finalHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="color-scheme" content="dark" />
  <title>Projects &amp; Architectural Case Studies | LAIARC</title>
  <meta name="description" content="LAIARC Architectural Portfolio & Case Studies — Modern Barndominiums, Passive Eco-Homes, Interactive CAD Floor Plans, and Photorealistic 3D Visualization." />
  <style>
    :root {
      --bg-dark: #0a0b0e;
      --surface: #11141c;
      --card-bg: #14171f;
      --card-border: #222634;
      --accent-gold: #eab308;
      --text-main: #f8fafc;
      --text-sub: #94a3b8;
    }

    * { box-sizing: border-box; margin: 0; padding: 0; }

    body {
      background-color: var(--bg-dark);
      color: var(--text-main);
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "PingFang SC", "Microsoft YaHei", sans-serif;
      line-height: 1.6;
      -webkit-font-smoothing: antialiased;
    }

    /* Bilingual toggle via body class (defaults to English with zero JS!) */
    .i18n-zh { display: none !important; }
    body.lang-zh .i18n-en { display: none !important; }
    body.lang-zh .i18n-zh { display: inline !important; }
    body.lang-zh .tags-wrap.i18n-zh { display: flex !important; }
    body.lang-zh .btn-primary.i18n-zh { display: inline-flex !important; }

    .wrap {
      max-width: 1320px;
      margin: 0 auto;
      padding: 24px 20px 48px;
    }

    /* Clean Studio Header (No duplicate navbar when embedded inside www.laiarc.com!) */
    .hub-header {
      display: flex;
      flex-wrap: wrap;
      align-items: flex-end;
      justify-content: space-between;
      gap: 16px;
      padding-bottom: 20px;
      margin-bottom: 22px;
      border-bottom: 1px solid var(--card-border);
    }
    .eyebrow {
      font-size: 12px;
      font-weight: 700;
      letter-spacing: 2px;
      text-transform: uppercase;
      color: var(--accent-gold);
      margin-bottom: 6px;
    }
    .hub-header h1 {
      font-size: clamp(22px, 3vw, 32px);
      font-weight: 800;
      color: #fff;
      line-height: 1.25;
    }
    .hub-desc {
      margin-top: 8px;
      font-size: 14px;
      color: var(--text-sub);
      max-width: 740px;
    }

    .toolbar-right {
      display: flex;
      align-items: center;
      gap: 10px;
      flex-wrap: wrap;
    }
    .seg-group {
      display: inline-flex;
      border: 1px solid var(--card-border);
      border-radius: 8px;
      overflow: hidden;
      background: var(--card-bg);
    }
    .seg-btn {
      border: none;
      background: transparent;
      color: var(--text-sub);
      padding: 7px 12px;
      font-size: 12.5px;
      font-weight: 600;
      cursor: pointer;
    }
    .seg-btn + .seg-btn { border-left: 1px solid var(--card-border); }
    .seg-btn.active { background: var(--accent-gold); color: #0a0b0e; }

    /* Category Filter Bar */
    .filter-bar {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 8px;
      margin-bottom: 22px;
    }
    .filter-pill {
      padding: 7px 14px;
      border-radius: 999px;
      border: 1px solid var(--card-border);
      background: var(--card-bg);
      color: var(--text-sub);
      font-size: 13px;
      font-weight: 500;
      cursor: pointer;
      transition: all 0.15s ease;
    }
    .filter-pill:hover { border-color: var(--accent-gold); color: #fff; }
    .filter-pill.active {
      background: var(--accent-gold);
      border-color: var(--accent-gold);
      color: #0a0b0e;
      font-weight: 700;
    }
    .pill-count { opacity: 0.78; font-size: 11.5px; margin-left: 4px; }

    /* Project Showcase Cards */
    .project-list {
      display: flex;
      flex-direction: column;
      gap: 28px;
    }
    .project-card {
      background: var(--card-bg);
      border: 1px solid var(--card-border);
      border-radius: 16px;
      overflow: hidden;
      box-shadow: 0 12px 32px rgba(0, 0, 0, 0.45);
    }
    .project-card.hidden-card { display: none; }

    .project-top {
      display: grid;
      grid-template-columns: minmax(0, 1.32fr) minmax(0, 1fr);
    }
    @media (max-width: 960px) {
      .project-top { grid-template-columns: 1fr; }
    }

    /* Pure-CSS Radio Gallery */
    .media-col {
      background: #0d0f14;
      display: flex;
      flex-direction: column;
      border-right: 1px solid var(--card-border);
    }
    @media (max-width: 960px) {
      .media-col { border-right: none; border-bottom: 1px solid var(--card-border); }
    }
    .gal-radio {
      position: absolute;
      opacity: 0;
      pointer-events: none;
    }
    .hero-stage {
      position: relative;
      width: 100%;
      aspect-ratio: 16 / 10;
      background: #08090c;
      overflow: hidden;
    }
    .hero-slide {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      opacity: 0;
      pointer-events: none;
      transition: opacity 0.22s ease;
    }
    .hero-slide a {
      display: block;
      width: 100%;
      height: 100%;
    }
    .hero-slide img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
    }
    .stage-badge {
      position: absolute;
      top: 14px;
      left: 14px;
      z-index: 5;
      background: rgba(10, 11, 14, 0.85);
      border: 1px solid rgba(234, 179, 8, 0.55);
      color: var(--accent-gold);
      font-size: 11.5px;
      font-weight: 700;
      letter-spacing: 0.8px;
      padding: 4px 10px;
      border-radius: 999px;
      pointer-events: none;
    }
    .stage-caption {
      position: absolute;
      bottom: 0;
      left: 0;
      right: 0;
      padding: 24px 14px 10px;
      background: linear-gradient(transparent, rgba(0, 0, 0, 0.84));
      color: #f1f5f9;
      font-size: 12.5px;
      font-weight: 500;
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 10px;
      pointer-events: none;
    }
    .zoom-hint { opacity: 0.82; font-size: 11.5px; }

    .thumb-strip {
      display: grid;
      grid-template-columns: repeat(6, minmax(0, 1fr));
      gap: 6px;
      padding: 10px;
      background: var(--surface);
      border-top: 1px solid var(--card-border);
    }
    @media (max-width: 600px) {
      .thumb-strip { grid-template-columns: repeat(3, minmax(0, 1fr)); }
    }
    .thumb-btn {
      display: block;
      border: 2px solid transparent;
      border-radius: 6px;
      overflow: hidden;
      background: #000;
      cursor: pointer;
      aspect-ratio: 16 / 10;
      opacity: 0.7;
      transition: all 0.15s ease;
    }
    .thumb-btn:hover { opacity: 1; }
    .thumb-btn img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
    }
    ${galleryCss}

    /* Info Column */
    .info-col {
      padding: 24px 24px 22px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: 16px;
    }
    .meta-line {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 8px;
      font-size: 12px;
      color: var(--accent-gold);
      font-weight: 600;
    }
    .meta-dot { color: #475569; }
    .project-title {
      font-size: clamp(19px, 2vw, 23px);
      font-weight: 800;
      color: #fff;
      line-height: 1.3;
      margin-top: 6px;
    }
    .project-sub { font-size: 13px; color: #cbd5e1; margin-top: 4px; }
    .project-summary {
      font-size: 13.5px;
      color: var(--text-sub);
      line-height: 1.66;
      margin-top: 10px;
    }

    .specs-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 8px;
    }
    .spec-box {
      background: var(--bg-dark);
      border: 1px solid var(--card-border);
      border-radius: 9px;
      padding: 9px 11px;
    }
    .spec-k { font-size: 11.5px; color: var(--text-sub); }
    .spec-v { font-size: 13px; font-weight: 700; color: #fff; margin-top: 2px; }

    .tags-wrap {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
    }
    .tag {
      font-size: 11.5px;
      color: #cbd5e1;
      background: #1b202c;
      border: 1px solid #2b3244;
      padding: 3px 9px;
      border-radius: 6px;
    }

    .cta-row {
      display: flex;
      flex-wrap: wrap;
      gap: 10px;
      padding-top: 4px;
    }
    .btn-primary {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      background: var(--accent-gold);
      color: #0a0b0e;
      border: 1px solid var(--accent-gold);
      border-radius: 8px;
      padding: 10px 16px;
      font-size: 13.5px;
      font-weight: 700;
      text-decoration: none;
      cursor: pointer;
    }
    .btn-primary:hover { filter: brightness(1.08); }
    .btn-secondary {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      background: var(--bg-dark);
      color: #fff;
      border: 1px solid #363e52;
      border-radius: 8px;
      padding: 10px 15px;
      font-size: 13.5px;
      font-weight: 600;
      text-decoration: none;
      cursor: pointer;
    }
    .btn-secondary:hover { border-color: var(--accent-gold); color: var(--accent-gold); }

    /* Native HTML <details> Blueprint Drawer (Zero JS required!) */
    .blueprint-details {
      border-top: 1px solid var(--card-border);
      background: var(--surface);
    }
    .blueprint-summary {
      list-style: none;
      cursor: pointer;
      padding: 13px 20px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 13.5px;
      font-weight: 700;
      color: var(--accent-gold);
      user-select: none;
    }
    .blueprint-summary::-webkit-details-marker { display: none; }
    .blueprint-summary:hover { background: #171b26; }
    .blueprint-details[open] .summary-chevron { transform: rotate(180deg); }
    .summary-chevron { transition: transform 0.2s ease; font-size: 12px; }

    .blueprint-boards {
      padding: 16px 20px 22px;
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(420px, 1fr));
      gap: 16px;
      border-top: 1px solid var(--card-border);
      background: #0c0e13;
    }
    @media (max-width: 520px) {
      .blueprint-boards { grid-template-columns: 1fr; }
    }
    .board-fig {
      background: var(--card-bg);
      border: 1px solid var(--card-border);
      border-radius: 10px;
      overflow: hidden;
    }
    .board-fig img {
      width: 100%;
      height: auto;
      display: block;
    }
    .board-fig figcaption {
      padding: 9px 12px;
      font-size: 12px;
      color: var(--text-sub);
    }

    .empty-state {
      display: none;
      background: var(--card-bg);
      border: 1px dashed var(--card-border);
      border-radius: 14px;
      padding: 40px 24px;
      text-align: center;
      color: var(--text-sub);
    }
    .empty-state.show { display: block; }
    .empty-state h3 { color: #fff; font-size: 16px; margin-bottom: 6px; }

    .studio-cta {
      margin-top: 28px;
      background: linear-gradient(135deg, #14171f 0%, #191d28 100%);
      border: 1px solid var(--card-border);
      border-radius: 14px;
      padding: 22px 24px;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
    }
    .studio-cta h3 { font-size: 16px; color: #fff; margin-bottom: 4px; }
    .studio-cta p { font-size: 13px; color: var(--text-sub); }
  </style>
</head>
<body>

  <main class="wrap">
    <section class="hub-header">
      <div>
        <div class="eyebrow">
          <span class="i18n-en">LAIARC DESIGN PORTFOLIO</span>
          <span class="i18n-zh">LAIARC 建築設計作品專欄</span>
        </div>
        <h1>
          <span class="i18n-en">Featured Architectural Projects</span>
          <span class="i18n-zh">精選建築設計項目與互動圖紙</span>
        </h1>
        <p class="hub-desc">
          <span class="i18n-en">Design-led residential architecture, boutique hospitality &amp; speakeasy interiors, modern barndominiums, passive eco-homes, technical CAD drawings, and photorealistic 3D visualization—continuously updated with new case studies.</span>
          <span class="i18n-zh">聚焦精品商業餐飲酒吧、現代住宅與谷倉農舍、被動式生態建築、工程級 CAD 圖紙與寫實 3D 視覺化，持續更新原創設計開發案例。</span>
        </p>
      </div>
      <div class="toolbar-right">
        <div class="seg-group" role="group" aria-label="Language Switch">
          <button type="button" id="lang-en" class="seg-btn active" onclick="setLang('en')">EN</button>
          <button type="button" id="lang-zh" class="seg-btn" onclick="setLang('zh')">中文</button>
        </div>
      </div>
    </section>

    <div id="filter-bar" class="filter-bar">
      ${filterPillsHtml}
    </div>

    <div id="project-list" class="project-list">
      ${projectCardsHtml}
      <div id="empty-state" class="empty-state">
        <h3>
          <span class="i18n-en">Upcoming Case Studies in Progress</span>
          <span class="i18n-zh">該分類項目即將上新</span>
        </h3>
        <p>
          <span class="i18n-en">New projects in this category will be published here soon. Select "All Projects" to explore our featured work.</span>
          <span class="i18n-zh">更多此分類建築案例正在整理發布中，請切換至「全部項目」瀏覽最新作品。</span>
        </p>
      </div>
    </div>

    <section class="studio-cta">
      <div>
        <h3>
          <span class="i18n-en">Have a residential, barndominium, or passive eco-home project?</span>
          <span class="i18n-zh">有住宅、谷倉農舍或被動式生態建築設計需求？</span>
        </h3>
        <p>
          <span class="i18n-en">More architectural case studies &amp; interactive floor plans are added regularly. Reach out for custom design + 3D visualization inquiries.</span>
          <span class="i18n-zh">本專欄將持續上新更多建築設計案例與互動圖紙；歡迎郵件聯繫定制室內外設計與寫實 3D 效果圖。</span>
        </p>
      </div>
      <a class="btn-primary" href="mailto:contact@laiarc.com?subject=Architectural%20Design%20Project%20Inquiry">
        <span class="i18n-en">Contact LAIARC Studio →</span>
        <span class="i18n-zh">聯絡 LAIARC 工作室 →</span>
      </a>
    </section>
  </main>

  <script>
    (function () {
      var params = new URLSearchParams(window.location.search);
      function applyLang(l) {
        var isZh = l === 'zh';
        document.body.classList.toggle('lang-zh', isZh);
        document.documentElement.lang = isZh ? 'zh-CN' : 'en';
        var enBtn = document.getElementById('lang-en');
        var zhBtn = document.getElementById('lang-zh');
        if (enBtn) enBtn.classList.toggle('active', !isZh);
        if (zhBtn) zhBtn.classList.toggle('active', isZh);
      }
      window.setLang = applyLang;
      window.setCat = function (cat) {
        var pills = document.querySelectorAll('.filter-pill');
        pills.forEach(function (p) { p.classList.toggle('active', p.getAttribute('data-cat') === cat); });
        var cards = document.querySelectorAll('.project-card');
        var visible = 0;
        cards.forEach(function (c) {
          var show = cat === 'all' || c.getAttribute('data-category') === cat;
          c.classList.toggle('hidden-card', !show);
          if (show) visible++;
        });
        var empty = document.getElementById('empty-state');
        if (empty) empty.classList.toggle('show', visible === 0);
      };
      if (params.get('lang') === 'zh') applyLang('zh');
    })();
  </script>
</body>
</html>
`;

fs.writeFileSync(path.join(dir, 'index.html'), finalHtml, 'utf8');
console.log('Built static projects/index.html:', Buffer.byteLength(finalHtml), 'bytes,', data.projects.length, 'project(s)');
