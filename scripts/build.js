import ejs from 'ejs';
import { createHash } from 'crypto';
import { readFileSync, writeFileSync, copyFileSync, mkdirSync, existsSync, readdirSync, statSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, '..');

// 读取模板
const baseTpl = readFileSync(join(root, 'src/templates/base.ejs'), 'utf-8');
const articleTpl = readFileSync(join(root, 'src/templates/article.ejs'), 'utf-8');
const data = JSON.parse(readFileSync(join(root, 'src/data/articles.json'), 'utf-8'));

function ensureDir(p) {
  if (!existsSync(p)) mkdirSync(p, { recursive: true });
}

function copyDir(src, dest) {
  ensureDir(dest);
  for (const item of readdirSync(src)) {
    const s = join(src, item);
    const d = join(dest, item);
    const stat = statSync(s);
    if (stat.isDirectory()) {
      copyDir(s, d);
    } else {
      copyFileSync(s, d);
    }
  }
}

// 1. 复制新 CSS 到 css/ 目录（保留子目录如 hangingcat）
console.log('Copying CSS...');
const cssSrc = join(root, 'src/styles');
const cssDest = join(root, 'css');
for (const f of readdirSync(cssSrc)) {
  const s = join(cssSrc, f);
  const d = join(cssDest, f);
  const stat = statSync(s);
  if (stat.isDirectory()) {
    copyDir(s, d);
  } else {
    copyFileSync(s, d);
  }
}

// 写入 variables.css
const vars = readFileSync(join(root, 'src/styles/variables.css'), 'utf-8');
writeFileSync(join(cssDest, 'variables.css'), vars);

// Old service workers may serve an unversioned stylesheet alongside fresh HTML.
const versioned = new Map();
function assetUrl(path) {
  if (!versioned.has(path)) {
    const source = readFileSync(join(root, path), 'utf8').replace(/\r\n/g, '\n');
    const version = createHash('sha256').update(source).digest('hex').slice(0, 10);
    versioned.set(path, path + '?v=' + version);
  }
  return versioned.get(path);
}

// 2. 生成文章页
console.log('Generating articles...');
// Sort articles by number descending (newest first) for prev/next navigation
const sortedArticles = [...data.articles].sort((a, b) => b.number - a.number);
for (let idx = 0; idx < sortedArticles.length; idx++) {
  const art = sortedArticles[idx];
  const num = art.number;
  const filename = num.toString().padStart(6, '0') + '.html';
  const bodyPath = join(root, 'src/articles', filename);

  let content = '';
  if (existsSync(bodyPath)) {
    content = readFileSync(bodyPath, 'utf-8')
      .replace(/<img(?![^>]*\bloading=)/gi, '<img loading="lazy" decoding="async"');
  }

  // Prev (older) = next in sorted array, Next (newer) = prev in sorted array
  const prevArticle = idx < sortedArticles.length - 1 ? sortedArticles[idx + 1] : null;
  const nextArticle = idx > 0 ? sortedArticles[idx - 1] : null;

  const bodyHtml = ejs.render(articleTpl, {
    hasToc: art.hasToc,
    content,
    prev: prevArticle,
    next: nextArticle
  });
  
  const html = ejs.render(baseTpl, {
    assetUrl,
    title: art.name || art.title || 'Soyorin.Work',
    description: art.detail || 'Soyorin.Work - AKlassen\'s Blogs',
    keywords: 'Soyorin.Work, Blog',
    theme: 'light',
    basePath: '../',
    cssFiles: ['article-detail.css', 'code.css', 'github-markdown.css'],
    hasToc: true,
    isArticle: true,
    hasHeadpic: false,
    headpicTitle: '',
    headpicSubtitle: '',
    body: bodyHtml
  });
  
  writeFileSync(join(root, 'articles', filename), html);
  console.log(`  -> articles/${filename}`);
}

// 3. 处理首页 index.html（根目录）
console.log('Processing index.html...');
const indexHtml = readFileSync(join(root, 'index.html'), 'utf-8');
// 保留现有 index.html，但做关键替换：
// - 删除 IE 条件注释
// - 删除 X-UA-Compatible
// - unescape -> decodeURIComponent
let newIndex = indexHtml
  .replace(/<!--\[if lt IE 9\]>.*?<!\[endif\]-->/gs, '')
  .replace(/<meta http-equiv="X-UA-Compatible"[^>]*>/gi, '')
  .replace(/unescape\(/g, 'decodeURIComponent(');
writeFileSync(join(root, 'index.html'), newIndex);

// 4. 从 EJS 生成 templates/ 下的页面
console.log('Generating template pages from EJS...');

const pageConfigs = [
  {
    file: 'index.html',
    ejs: 'index.ejs',
    title: 'Soyorin.Work - 首页',
    headpicTitle: '<div style="color:rgb(0, 102, 255);display: inline;">S</div>oyorin.Work',
    headpicSubtitle: '<div style="color:rgb(0, 102, 255);display: inline;">A</div> Web Designed for Various Thoughts & Records',
    cssFiles: ['index.css', 'sign.css', 'archive.css'],
    extraHead: ''
  },
  {
    file: 'about.html',
    ejs: 'about.ejs',
    title: 'SOYORIN__关于',
    headpicTitle: '<div style="color:rgb(0,102,255);display: inline;">关</div>于Soyorin.Work和我',
    headpicSubtitle: '<div style="color:rgb(0,102,255);display: inline;">&Uuml;</div>ber diese Website und mir',
    cssFiles: ['about.css', 'calendar.css', 'link.css', 'index.css', 'sign.css'],
    extraHead: ''
  },
  {
    file: 'category.html',
    ejs: 'category.ejs',
    title: 'SOYORIN__分类',
    headpicTitle: '<div style="color:rgb(0,102,255);display: inline;">文</div>章分类',
    headpicSubtitle: '<div style="color:rgb(0,102,255);display: inline;">A</div>rtikel-Kategorien',
    cssFiles: ['index.css', 'sign.css', 'archive.css'],
    extraHead: '<style>.search {width: 100%;position: relative;display: flex;}.searchTerm {width: 100%;border: 1px solid var(--border-light);border-right: none;padding: 8px 12px;height: 36px;border-radius: 5px 0 0 5px;outline: none;color: var(--text-primary);background: var(--bg-secondary);}.searchTerm:focus{color: var(--text-primary);border-color: var(--text-link);}.searchButton {width: 40px;height: 36px;border: 1px solid var(--text-link);background: var(--text-link);text-align: center;color: #fff;border-radius: 0 5px 5px 0;cursor: pointer;font-size: 20px;}details {transition: height 0.5s ease;overflow: hidden;}summary {cursor: pointer;color: var(--text-primary);}details:not([open]) > div {height: 0;}</style>'
  },
  {
    file: 'categories.html',
    ejs: 'categories.ejs',
    title: 'Soyorin.Work - AKlassen\'s Blogs',
    headpicTitle: '<div style="color:red;display: inline;">分</div>类于"<script>document.write((typeof translate !== "undefined" && translate[cate-1]) ? translate[cate-1] : "全部")</script>"的文章',
    headpicSubtitle: '<div style="color:red;display: inline;">A</div>rtikel-Kategorien',
    cssFiles: ['index.css', 'sign.css', 'archive.css'],
    extraHead: '<script type="text/javascript" src="../js/comcode/com_artmenu.js"></script><script>var cate = parseInt(getParams("cate"), 10); if (isNaN(cate) || cate < 1) cate = 1; var _authorParam = getParams("author"); var author = _authorParam !== null ? parseInt(_authorParam, 10) : -1; if (isNaN(author)) author = -1;</script>'
  },
  {
    file: 'link.html',
    ejs: 'link.ejs',
    title: 'SOYORIN__友情链接',
    headpicTitle: '<div style="color:rgb(0,102,255);display: inline;">友</div>情链接',
    headpicSubtitle: '<div style="color:rgb(0,102,255);display: inline;">L</div>inks',
    cssFiles: ['link.css', 'about.css', 'index.css', 'sign.css'],
    extraHead: ''
  },
  {
    file: 'manifest.html',
    ejs: 'manifest.ejs',
    title: 'SOYORIN__清单',
    headpicTitle: '<div id="manifest-title"><div style="color:rgb(0,102,255);display: inline;">清</div>单</div>',
    headpicSubtitle: '<div style="color:rgb(0,102,255);display: inline;">L</div>iste',
    cssFiles: ['manifest.css', 'index.css', 'sign.css'],
    extraHead: ''
  },
  {
    file: 'issue.html',
    ejs: 'issue.ejs',
    title: 'SOYORIN__评论',
    headpicTitle: '<div style="color:rgb(0,102,255);display: inline;">讨</div>论|提案|建议|开发',
    headpicSubtitle: '<div style="color:rgb(0,102,255);display: inline;">D</div>iskussion|Vorlage|Vorschlag|Entwicklung',
    cssFiles: ['index.css', 'github-markdown.css'],
    extraHead: '<link rel="shortcut icon" href="../img/builder.jpeg">'
  },
  {
    file: 'web.sign.html',
    ejs: 'web.sign.ejs',
    title: 'SOYORIN__公告',
    headpicTitle: '<div style="color:rgb(0,102,255);display: inline;">公</div>告',
    headpicSubtitle: '<div style="color:rgb(0,102,255);display: inline;">A</div>nk&uuml;ndigung',
    cssFiles: ['sign.css', 'index.css', 'archive.css'],
    extraHead: ''
  }
];

for (const cfg of pageConfigs) {
  const pageTplPath = join(root, 'src/templates/pages', cfg.ejs);
  if (!existsSync(pageTplPath)) {
    console.log(`  SKIP templates/${cfg.file} (no EJS source)`);
    continue;
  }
  const pageTpl = readFileSync(pageTplPath, 'utf-8');
  const bodyHtml = ejs.render(pageTpl, {});
  
  const html = ejs.render(baseTpl, {
    assetUrl,
    title: cfg.title,
    description: 'Soyorin.Work - AKlassen\'s Blogs',
    keywords: 'Soyorin.Work, Blog',
    theme: 'light',
    basePath: '../',
    cssFiles: cfg.cssFiles,
    hasToc: false,
    isArticle: false,
    hasHeadpic: true,
    headpicTitle: cfg.headpicTitle,
    headpicSubtitle: cfg.headpicSubtitle,
    extraHead: cfg.extraHead || '',
    body: bodyHtml
  });
  
  const outPath = join(root, 'templates', cfg.file);
  writeFileSync(outPath, html);
  console.log(`  -> templates/${cfg.file}`);
}

// 4b. 从 EJS 生成独立的 eis/index.html（复用主站统一外壳与主题体系）
const eisTplPath = join(root, 'src/templates/pages/eis.ejs');
if (existsSync(eisTplPath)) {
  // Keep the new HTML paired with the right assets even under an older service worker.
  const eisVersion = createHash('sha256')
    .update(readFileSync(join(cssDest, 'eis.css')))
    .update(readFileSync(join(root, 'eis/eis.js')))
    .digest('hex').slice(0, 10);
  const eisBody = ejs.render(readFileSync(eisTplPath, 'utf-8'), { eisVersion });
  const eisHtml = ejs.render(baseTpl, {
    assetUrl,
    title: 'SOYORIN__武大电信课笔记',
    description: '我在武汉大学电子信息学院读通信工程时整理的课程笔记、历年试卷、交互实验与 LaTeX 排版模板。',
    keywords: 'Soyorin.Work, WHU, EIS, 电子信息, 课程笔记, 试卷排版, LaTeX',
    theme: 'light',
    basePath: '../',
    cssFiles: ['index.css', 'sign.css', 'eis.css'],
    hasToc: false,
    isArticle: false,
    hasHeadpic: true,
    headpicTitle: '<div style="color:rgb(0,102,255);display: inline;">W</div>HU · EIS',
    headpicSubtitle: '<div style="color:rgb(0,102,255);display: inline;">N</div>otizen aus dem Studium · 武汉大学电子信息学院',
    extraHead: '',
    body: eisBody
  });
  ensureDir(join(root, 'eis'));
  writeFileSync(join(root, 'eis/index.html'), eisHtml);
  console.log('  -> eis/index.html');
}

// 5. 创建新的 main.js 替换 global_header.js 和 footer.js 的动态加载
// 5. 创建新的 main.js 替换全局逻辑
console.log('Creating new main.js...');
const mainJs = `
// Soyorin.Work - Refactored Main JS
(function() {
  const saved = localStorage.getItem('soyorin-mode');
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  const isDark = saved ? saved === '2' : prefersDark;
  document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light');
})();

function pagereload(colormode) {
  localStorage.setItem('soyorin-mode', colormode);
  document.documentElement.setAttribute('data-theme', colormode === 2 ? 'dark' : 'light');
}

function getParams(key) {
  const reg = new RegExp("(^|&)" + key + "=([^&]*)(&|$)");
  const r = window.location.search.substr(1).match(reg);
  if (r != null) return decodeURIComponent(r[2]);
  return null;
}

function hasadmission() {
  return localStorage.getItem('soyorin-admission') !== null;
}

function sleep(ms) { return new Promise(resolve => setTimeout(resolve, ms)); }

document.querySelectorAll('.year').forEach(el => el.textContent = new Date().getFullYear());

document.body.oncopy = function() {
  if (typeof layer !== 'undefined') {
    layer.msg("复制成功。本站原创内容适用 MITNC-1.1，转载及另署许可的内容请遵循原声明。");
  }
};
`;
writeFileSync(join(root, 'js/main.js'), mainJs);

// 5b. 自动从 src/data/articles.json 同步 js/comcode/com_artmenu.js（保留历史 type/subtype 与非文章 arc 条目）
console.log('Syncing js/comcode/com_artmenu.js...');
const artmenuPath = join(root, 'js/comcode/com_artmenu.js');
if (existsSync(artmenuPath)) {
  const artmenuSrc = readFileSync(artmenuPath, 'utf-8');
  const startMarker = 'var artmenu = [';
  const startIdx = artmenuSrc.indexOf(startMarker);
  const specialIdx = artmenuSrc.indexOf('\nvar specialartmenu = [', startIdx);
  if (startIdx === -1 || specialIdx === -1) {
    throw new Error('Could not locate var artmenu = [...] block in js/comcode/com_artmenu.js');
  }
  const endBracketIdx = artmenuSrc.lastIndexOf(']', specialIdx);
  if (endBracketIdx === -1 || endBracketIdx <= startIdx) {
    throw new Error('Could not locate closing ] for artmenu in js/comcode/com_artmenu.js');
  }
  const existingArrSrc = artmenuSrc.slice(startIdx + 'var artmenu = '.length, endBracketIdx + 1);
  const existingEntries = new Function('return ' + existingArrSrc)();
  const legacyMeta = new Map();
  const nonArtEntries = [];
  for (const item of existingEntries) {
    if (item && item.type === 'art' && typeof item.number === 'number') {
      legacyMeta.set(item.number, {
        type: item.type,
        subtype: item.subtype || 'normal',
      });
    } else if (item && item.type !== 'art') {
      nonArtEntries.push(item);
    }
  }
  const serializeEntry = (obj) => {
    const keys = Object.keys(obj);
    const parts = keys.map((k) => {
      const v = obj[k];
      return `${k}:${typeof v === 'string' ? JSON.stringify(v) : String(v)}`;
    });
    return `    {${parts.join(',')}},`;
  };
  const syncedLines = sortedArticles.map((art) => {
    const meta = legacyMeta.get(art.number) || { type: 'art', subtype: 'normal' };
    return serializeEntry({
      number: art.number,
      type: meta.type,
      class: art.class || 'oth',
      subtype: meta.subtype,
      links: art.links || `../articles/${art.number.toString().padStart(6, '0')}.html`,
      time: art.time || '',
      author: art.author || 'AKlassen',
      name: art.name || art.title || '',
      headpic: art.headpic || '',
      detail: art.detail || '',
    });
  });
  for (const arc of nonArtEntries) {
    syncedLines.push(serializeEntry(arc));
  }
  const eol = artmenuSrc.includes('\r\n') ? '\r\n' : '\n';
  const rebuiltBlock = `${startMarker}${eol}${syncedLines.join(eol)}${eol}]`;
  const nextArtmenuSrc = artmenuSrc.slice(0, startIdx) + rebuiltBlock + artmenuSrc.slice(endBracketIdx + 1);
  writeFileSync(artmenuPath, nextArtmenuSrc, 'utf-8');
  console.log(`  -> Synced ${sortedArticles.length} articles + ${nonArtEntries.length} non-art entries`);
}

// 6. 生成带内容哈希版本的 Service Worker (sw.js)
const hash = createHash('md5');
for (const cssFile of readdirSync(cssDest)) {
  const full = join(cssDest, cssFile);
  if (statSync(full).isFile()) hash.update(readFileSync(full));
}
for (const jsFile of ['base.js', 'article-detail.js', 'comcode/com_artmenu.js']) {
  const full = join(root, 'js', jsFile);
  if (existsSync(full)) hash.update(readFileSync(full));
}
for (const eisFile of ['src/styles/eis.css', 'src/templates/pages/eis.ejs', 'eis/index.html', 'eis/eis.js', 'eis/data/catalog.json', 'eis/data/specs.json', 'eis/data/r2-assets.json', 'src/data/articles.json']) {
  const full = join(root, eisFile);
  if (existsSync(full)) hash.update(readFileSync(full));
}
hash.update(baseTpl);
hash.update(articleTpl);
const buildVer = hash.digest('hex').slice(0, 8);

const swCode = `// Auto-generated by scripts/build.js
const CACHE_NAME = 'soyorin-cache-${buildVer}';
const IMMUTABLE_CACHE = 'soyorin-assets-v1';

self.addEventListener('install', function (event) {
  self.skipWaiting();
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(
        keys
          .filter(function (k) { return k.startsWith('soyorin-cache-') && k !== CACHE_NAME; })
          .map(function (k) { return caches.delete(k); })
      );
    }).then(function () { return self.clients.claim(); })
  );
});

function isImmutableAsset(url) {
  if (url.origin === self.location.origin) {
    return /^\\/(fonts|img|essays_img|docs_img)\\//i.test(url.pathname);
  }
  if (url.hostname === 'img.soyorin.work') {
    return /\\.(webp|png|jpe?g|gif|svg|avif)$/i.test(url.pathname);
  }
  if (url.hostname === 'cdnjs.cloudflare.com' && url.pathname.indexOf('/ajax/libs/mathjax/') === 0) return true;
  return false;
}

function isDynamicDocumentOrData(req, url) {
  if (url.origin !== self.location.origin) return false;
  if (req.mode === 'navigate') return true;
  if (url.pathname === '/' || /\\/$/i.test(url.pathname)) return true;
  if (/\\/js\\/comcode\\/com_artmenu\\.js$/i.test(url.pathname)) return true;
  return /\\.(html?|json)$/i.test(url.pathname);
}

function isSameOriginStaticCode(url) {
  if (url.origin !== self.location.origin) return false;
  return /\\.(css|js)$/i.test(url.pathname);
}

self.addEventListener('fetch', function (event) {
  var req = event.request;
  if (req.method !== 'GET') return;
  var url;
  try { url = new URL(req.url); } catch (e) { return; }
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return;

  // 1. Immutable assets (fonts, images, R2 images, MathJax): Cache-First
  if (isImmutableAsset(url)) {
    event.respondWith(
      caches.open(IMMUTABLE_CACHE).then(function (cache) {
        return cache.match(req).then(function (cached) {
          if (cached) return cached;
          return fetch(req).then(function (res) {
            if (res && (res.ok || res.type === 'opaque')) {
              cache.put(req, res.clone());
            }
            return res;
          });
        });
      })
    );
    return;
  }

  // 2. HTML pages & JSON data (articles, EIS catalog): Network-First for instant freshness
  if (isDynamicDocumentOrData(req, url)) {
    event.respondWith(
      caches.open(CACHE_NAME).then(function (cache) {
        return fetch(req, { cache: 'no-cache' }).then(function (res) {
          if (res && res.ok) cache.put(req, res.clone());
          return res;
        }).catch(function () {
          return cache.match(req);
        });
      })
    );
    return;
  }

  // 3. Same-origin CSS/JS: Stale-While-Revalidate (instant paint, refreshed on buildVer bump)
  if (isSameOriginStaticCode(url)) {
    event.respondWith(
      caches.open(CACHE_NAME).then(function (cache) {
        return cache.match(req).then(function (cached) {
          var fetched = fetch(req).then(function (res) {
            if (res && res.ok) cache.put(req, res.clone());
            return res;
          }).catch(function () { return cached; });
          return cached || fetched;
        });
      })
    );
  }
});
`;
writeFileSync(join(root, 'sw.js'), swCode);
console.log('Generated sw.js (' + buildVer + ')');

console.log('Build complete!');
