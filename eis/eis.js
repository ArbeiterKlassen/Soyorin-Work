/* Soyorin.Work · WHU EIS Academic & Resource Hub (Unified Main-Site Shell) */
(function () {
  'use strict';

  const READ_KEY = 'soyorin-eis-read-v1';
  const state = {
    catalog: null,
    searchIndex: [],
    filterSemester: '全部',
    filterType: '全部',
    filterFeature: '全部',
    activeTab: null,
    promptTab: 'prompt',
    searchSelected: 0,
    readSet: loadReadSet(),
    hasRoutedOnce: false,
  };

  function loadReadSet() {
    try {
      const arr = JSON.parse(localStorage.getItem(READ_KEY) || '[]');
      return new Set(Array.isArray(arr) ? arr : []);
    } catch {
      return new Set();
    }
  }

  function saveReadSet() {
    try {
      localStorage.setItem(READ_KEY, JSON.stringify([...state.readSet]));
    } catch {}
  }

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function typePillClass(type) {
    if (type === '专必') return 'pill-req';
    if (type === '专选') return 'pill-elec';
    if (type === '竞赛') return 'pill-comp';
    return 'pill-pub';
  }

  function getGiscusTheme(isDark) {
    return 'https://soyorin.work/css/giscus-' + (isDark ? 'dark' : 'light') + '.css';
  }

  function syncGiscus() {
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    const frame = document.querySelector('iframe.giscus-frame');
    if (frame && frame.contentWindow) {
      frame.contentWindow.postMessage(
        { giscus: { setConfig: { theme: getGiscusTheme(isDark) } } },
        'https://giscus.app'
      );
    }
  }

  /* Hook main site's floating-dock theme toggle to keep Giscus synced */
  function hookThemeToggle() {
    const orig = window.pagereload;
    if (typeof orig === 'function' && !orig.__eisHooked) {
      const wrapped = function (m) {
        orig(m);
        syncGiscus();
      };
      wrapped.__eisHooked = true;
      window.pagereload = wrapped;
    }
  }

  /* Mobile sidebar collapse */
  function setMobileNav(open) {
    const sb = document.getElementById('eis-sidebar');
    const btn = document.getElementById('eis-mobile-nav-btn');
    const arrow = document.getElementById('eis-mobile-nav-arrow');
    if (!sb) return;
    sb.classList.toggle('open', open);
    if (btn) btn.setAttribute('aria-expanded', String(open));
    if (arrow) arrow.textContent = open ? '▴' : '▾';
  }

  /* Modals */
  function openModal(id) {
    const m = document.getElementById(id);
    if (!m) return;
    m.hidden = false;
    document.body.style.overflow = 'hidden';
  }

  function closeModal(id) {
    const m = document.getElementById(id);
    if (!m) return;
    m.hidden = true;
    if (id === 'pdf-modal') {
      const f = document.getElementById('pdf-modal-frame');
      if (f) f.src = 'about:blank';
    }
    if ([...document.querySelectorAll('.eis-modal')].every(el => el.hidden)) {
      document.body.style.overflow = '';
    }
  }

  function openPdfModal(title, url, sizeText) {
    document.getElementById('pdf-modal-title').textContent = title;
    document.getElementById('pdf-modal-size').textContent = sizeText || '';
    document.getElementById('pdf-modal-newtab').href = url;
    document.getElementById('pdf-modal-download').href = url;
    document.getElementById('pdf-modal-frame').src = url;
    openModal('pdf-modal');
  }

  function buildSearchIndex(catalog) {
    const idx = [];
    for (const c of catalog.courses) {
      idx.push({
        kind: '课程',
        kindClass: typePillClass(c.type),
        title: c.name,
        sub: `${c.semester} · ${c.type} · ${c.enName}`,
        hay: `${c.name} ${c.enName} ${c.semester} ${c.type} ${c.summary}`.toLowerCase(),
        action: () => { location.hash = `#/course/${c.id}`; },
      });
      for (const a of c.articles) {
        idx.push({
          kind: '讲义',
          kindClass: 'pill-req',
          title: a.title,
          sub: `${c.name} · 站内直读`,
          hay: `${a.title} ${a.summary} ${c.name} ${c.enName}`.toLowerCase(),
          action: () => { location.href = a.url; },
        });
      }
      for (const cs of c.cheatsheets) {
        idx.push({
          kind: '急救',
          kindClass: 'pill-comp',
          title: cs.title,
          sub: `${c.name} · ${cs.tag} · ${cs.sizeText}`,
          hay: `${cs.title} ${cs.tag} ${c.name} ${c.enName} cheat 考点 速查`.toLowerCase(),
          action: () => openPdfModal(cs.title, cs.url, cs.sizeText),
        });
      }
      for (const np of c.notesPdf) {
        idx.push({
          kind: 'PDF',
          kindClass: 'pill-req',
          title: np.title,
          sub: `${c.name} · ${np.tag} · ${np.sizeText}`,
          hay: `${np.title} ${np.tag} ${c.name} ${c.enName}`.toLowerCase(),
          action: () => openPdfModal(np.title, np.url, np.sizeText),
        });
      }
      for (const ex of c.pastExams) {
        idx.push({
          kind: '真题',
          kindClass: 'pill-pub',
          title: ex.title,
          sub: `${c.name} · ${ex.tag} · ${ex.sizeText}`,
          hay: `${ex.title} ${ex.tag} ${c.name} ${c.enName} 试卷 答案 真题`.toLowerCase(),
          action: () => openPdfModal(ex.title, ex.url, ex.sizeText),
        });
      }
      for (const lab of c.labs) {
        idx.push({
          kind: '实验',
          kindClass: 'pill-elec',
          title: lab.title,
          sub: `${c.name} · ${lab.kind}`,
          hay: `${lab.title} ${lab.desc} ${lab.kind} ${c.name}`.toLowerCase(),
          action: () => { window.open(lab.url, '_blank', 'noopener'); },
        });
      }
    }

    if (catalog.specs && catalog.specs.items) {
      for (const sp of catalog.specs.items) {
        idx.push({
          kind: '规范',
          kindClass: 'pill-req',
          title: sp.title,
          sub: `WHU-EIS 排版规范 · ${sp.tag} · ${sp.sizeText}`,
          hay: `${sp.title} ${sp.fileName} ${sp.tag} ${sp.desc} whueis latex 样卷 排版 提示词 agent 规范`.toLowerCase(),
          action: sp.previewable
            ? () => openPdfModal(sp.title, sp.url, sp.sizeText)
            : () => { location.hash = '#/specs'; },
        });
      }
      idx.push({
        kind: '提示词',
        kindClass: 'pill-elec',
        title: 'WHU-EIS 试卷照片 AI 排版提示词（一键复制）',
        sub: '排版提示词.md & AGENTS.md',
        hay: '排版提示词 agents.md 卷子 whueis latex xelatex 样卷 试卷整理'.toLowerCase(),
        action: () => { location.hash = '#/specs'; },
      });
    }
    return idx;
  }

  let currentHits = [];

  function renderSearchHits(query) {
    const box = document.getElementById('global-search-results');
    const q = (query || '').trim().toLowerCase();
    if (!q) {
      currentHits = [];
      const s = state.catalog.stats;
      box.innerHTML = `<div class="eis-search-empty">键入关键词实时检索全部 ${s.courses} 门课、${s.articles} 篇讲义、${s.pdfs} 份 PDF、${s.labs} 个实验与 ${s.specs || 0} 份规范套件。</div>`;
      return;
    }
    const tokens = q.split(/\s+/).filter(Boolean);
    currentHits = state.searchIndex
      .filter(it => tokens.every(t => it.hay.includes(t)))
      .slice(0, 40);
    state.searchSelected = 0;

    if (!currentHits.length) {
      box.innerHTML = `<div class="eis-search-empty">未找到匹配「${esc(query)}」的内容，换个短词试试。</div>`;
      return;
    }

    box.innerHTML = currentHits.map((h, i) => `
      <div class="eis-search-hit ${i === 0 ? 'selected' : ''}" data-hit="${i}">
        <div class="eis-search-hit-main">
          <div class="eis-search-hit-title">${esc(h.title)}</div>
          <div class="eis-search-hit-sub">${esc(h.sub)}</div>
        </div>
        <span class="eis-pill ${h.kindClass}">${esc(h.kind)}</span>
      </div>`).join('');

    box.querySelectorAll('.eis-search-hit').forEach(el => {
      el.addEventListener('click', () => {
        const hit = currentHits[parseInt(el.dataset.hit, 10)];
        if (hit) {
          closeModal('search-modal');
          hit.action();
        }
      });
    });
  }

  function openSearch() {
    openModal('search-modal');
    const inp = document.getElementById('global-search-input');
    if (inp) {
      inp.focus();
      inp.select();
      renderSearchHits(inp.value);
    }
  }

  function renderSidebar() {
    const { stats, semesters, courses } = state.catalog;
    document.getElementById('stat-courses').textContent = stats.courses;
    document.getElementById('stat-articles').textContent = stats.articles;
    document.getElementById('stat-pdfs').textContent = stats.pdfs;
    document.getElementById('stat-labs').textContent = stats.labs;
    document.getElementById('stat-specs').textContent = stats.specs || 0;

    document.getElementById('nav-count-courses').textContent = stats.courses;
    document.getElementById('nav-count-cheat').textContent = stats.cheatsheets;
    document.getElementById('nav-count-labs').textContent = stats.labs;
    document.getElementById('nav-count-specs').textContent = stats.specs || 0;

    const wrap = document.getElementById('sidebar-semesters');
    wrap.innerHTML = semesters.map(sem => {
      const list = courses.filter(c => c.semester === sem);
      if (!list.length) return '';
      const links = list.map(c => {
        const total = c.articles.length + c.cheatsheets.length + c.notesPdf.length + c.pastExams.length + c.labs.length;
        return `
          <li><a class="eis-side-link" href="#/course/${esc(c.id)}" data-route="course:${esc(c.id)}">
            <span class="eis-side-name">${esc(c.name)}</span>
            <span class="eis-side-cnt">${total}</span>
          </a></li>`;
      }).join('');
      return `
        <ul class="column_box eis-col-box">
          <li>
            <details class="eis-side-details" open>
              <summary>${esc(sem)}</summary>
              <ul>${links}</ul>
            </details>
          </li>
        </ul>`;
    }).join('');
  }

  function updateActiveNav(routeKey) {
    document.querySelectorAll('.eis-side-link').forEach(a => {
      a.classList.toggle('active', a.dataset.route === routeKey);
    });
    document.querySelectorAll('.eis-view-pill[data-nav]').forEach(a => {
      a.classList.toggle('active', a.dataset.nav === routeKey);
    });
  }

  function scrollToContentIfNeeded() {
    if (!state.hasRoutedOnce) {
      state.hasRoutedOnce = true;
      return;
    }
    const box = document.querySelector('.eis-big-container');
    if (!box) return;
    const rect = box.getBoundingClientRect();
    if (rect.top < 0 || rect.top > 180) {
      const targetY = Math.max(0, window.scrollY + rect.top - 58);
      window.scrollTo({ top: targetY, behavior: 'smooth' });
    }
  }

  /* ---- Views ---- */
  function renderHome() {
    updateActiveNav('home');
    const { semesters, courses, specs } = state.catalog;
    const filtered = courses.filter(c => {
      if (state.filterSemester !== '全部' && c.semester !== state.filterSemester) return false;
      if (state.filterType !== '全部' && c.type !== state.filterType) return false;
      if (state.filterFeature === '含在线讲义' && c.articles.length === 0) return false;
      if (state.filterFeature === '含考前急救' && c.cheatsheets.length === 0) return false;
      if (state.filterFeature === '含交互实验' && c.labs.length === 0) return false;
      if (state.filterFeature === '含历年真题' && c.pastExams.length === 0) return false;
      return true;
    });

    const semOptions = ['全部', ...semesters];
    const typeOptions = ['全部', '专必', '专选', '公必', '竞赛'];
    const featOptions = ['全部', '含在线讲义', '含考前急救', '含交互实验', '含历年真题'];

    const groupedHtml = semesters.map(sem => {
      const list = filtered.filter(c => c.semester === sem);
      if (!list.length) return '';
      const gridCls = list.length === 1 ? 'grid-1' : (list.length === 2 ? 'grid-2' : '');
      const cards = list.map(c => `
        <a class="eis-course-card" href="#/course/${esc(c.id)}">
          <div class="eis-card-top">
            <span class="eis-pill ${typePillClass(c.type)}">${esc(c.type)}</span>
            <span class="eis-card-credits">${c.credits > 0 ? `${c.credits} 学分` : '竞赛 / 工具'}</span>
          </div>
          <h3>${esc(c.name)}</h3>
          <div class="eis-card-en">${esc(c.enName)}</div>
          <p class="eis-card-desc">${esc(c.summary)}</p>
          <div class="eis-card-tags">
            ${c.articles.length ? `<span class="eis-mini-tag art">${c.articles.length} 篇讲义</span>` : ''}
            ${c.cheatsheets.length ? `<span class="eis-mini-tag cheat">${c.cheatsheets.length} 份急救</span>` : ''}
            ${c.notesPdf.length ? `<span class="eis-mini-tag">${c.notesPdf.length} 份 PDF</span>` : ''}
            ${c.pastExams.length ? `<span class="eis-mini-tag">${c.pastExams.length} 份真题</span>` : ''}
            ${c.labs.length ? `<span class="eis-mini-tag lab">${c.labs.length} 个实验/刷题</span>` : ''}
            ${!c.articles.length && !c.cheatsheets.length && !c.notesPdf.length && !c.pastExams.length && c.openTextbooks.length ? `<span class="eis-mini-tag">${c.openTextbooks.length} 本开源书</span>` : ''}
          </div>
        </a>`).join('');
      return `
        <section>
          <div class="eis-sec-head">
            <h2>${esc(sem)}</h2>
            <span>${list.length} 门课程</span>
          </div>
          <div class="eis-course-grid ${gridCls}">${cards}</div>
        </section>`;
    }).join('');

    const spotlight = specs ? `
      <div class="eis-spotlight">
        <div class="eis-spotlight-body">
          <strong>新增：WHU-EIS 试卷 LaTeX 排版规范与 AI 整理套件（4 份）</strong>
          <span>含黑白珞珈歇山纹样卷 PDF、参考解答 PDF、Pure LaTeX 源码包与可一键复制的 Agent 排版提示词。</span>
        </div>
        <a class="eis-btn eis-btn-primary eis-btn-sm" href="#/specs">查看规范与下载 →</a>
      </div>` : '';

    const main = document.getElementById('eis-main');
    main.innerHTML = `
      ${spotlight}
      <div class="eis-filter-bar">
        <div class="eis-filter-group" aria-label="按学期筛选">
          ${semOptions.map(s => `<button class="eis-filter-chip ${state.filterSemester === s ? 'active' : ''}" data-fsem="${esc(s)}">${esc(s)}</button>`).join('')}
        </div>
        <div class="eis-filter-group" aria-label="按性质筛选">
          ${typeOptions.map(t => `<button class="eis-filter-chip ${state.filterType === t ? 'active' : ''}" data-ftype="${esc(t)}">${esc(t)}</button>`).join('')}
        </div>
        <div class="eis-filter-group" aria-label="按资源筛选">
          ${featOptions.map(f => `<button class="eis-filter-chip ${state.filterFeature === f ? 'active' : ''}" data-ffeat="${esc(f)}">${esc(f)}</button>`).join('')}
        </div>
      </div>
      ${groupedHtml || '<div class="eis-panel-card"><p>当前筛选条件下暂无课程，试试切回「全部」。</p></div>'}
    `;

    main.querySelectorAll('[data-fsem]').forEach(b => b.addEventListener('click', () => { state.filterSemester = b.dataset.fsem; renderHome(); }));
    main.querySelectorAll('[data-ftype]').forEach(b => b.addEventListener('click', () => { state.filterType = b.dataset.ftype; renderHome(); }));
    main.querySelectorAll('[data-ffeat]').forEach(b => b.addEventListener('click', () => { state.filterFeature = b.dataset.ffeat; renderHome(); }));
  }

  function renderCourse(courseId, preferredTab) {
    const c = state.catalog.courses.find(x => x.id === courseId);
    if (!c) {
      document.getElementById('eis-main').innerHTML = `<div class="eis-panel-card"><h2>未找到课程</h2><p>请从左侧导航选择课程或 <a href="#/">返回总览</a>。</p></div>`;
      return;
    }
    updateActiveNav('course:' + c.id);

    const tabs = [];
    if (c.articles.length) tabs.push({ key: 'articles', label: '在线讲义', count: c.articles.length });
    if (c.cheatsheets.length || c.notesPdf.length) tabs.push({ key: 'pdfs', label: '急救与 PDF', count: c.cheatsheets.length + c.notesPdf.length });
    if (c.labs.length) tabs.push({ key: 'labs', label: '实验与刷题', count: c.labs.length });
    if (c.pastExams.length || c.openTextbooks.length) tabs.push({ key: 'exams', label: '真题与开源书', count: c.pastExams.length + c.openTextbooks.length });
    tabs.push({ key: 'discuss', label: '避坑讨论', count: null });

    const validKeys = new Set(tabs.map(t => t.key));
    const activeTab = (preferredTab && validKeys.has(preferredTab)) ? preferredTab : tabs[0].key;
    state.activeTab = activeTab;

    const readCount = c.articles.filter(a => state.readSet.has(a.id)).length;
    const pct = c.articles.length ? Math.round((readCount / c.articles.length) * 100) : 0;

    let tabBody = '';
    if (activeTab === 'articles') {
      tabBody = `
        <div class="eis-chapter-list">
          ${c.articles.map(a => {
            const done = state.readSet.has(a.id);
            return `
              <div class="eis-chapter-row ${done ? 'done' : ''}">
                <input class="eis-chapter-check" type="checkbox" data-read-id="${esc(a.id)}" ${done ? 'checked' : ''} aria-label="标记已读：${esc(a.title)}">
                <div class="eis-chapter-body">
                  <a class="eis-chapter-title" href="${esc(a.url)}">${esc(a.title)}</a>
                  ${a.summary ? `<div class="eis-chapter-sub">${esc(a.summary)}</div>` : ''}
                </div>
                <span class="eis-chapter-id">#${esc(a.id)}</span>
                <a class="eis-btn eis-btn-sm" href="${esc(a.url)}">直读</a>
              </div>`;
          }).join('')}
        </div>`;
    } else if (activeTab === 'pdfs') {
      const renderPdfCards = (items, tagCls) => `
        <div class="eis-asset-grid">
          ${items.map(it => `
            <div class="eis-asset-card">
              <div>
                <div class="eis-asset-head">
                  <span class="eis-asset-tag ${tagCls}">${esc(it.tag)}</span>
                  <span class="eis-asset-size">${esc(it.sizeText)}</span>
                </div>
                <h3>${esc(it.title)}</h3>
              </div>
              <div class="eis-asset-actions">
                <button class="eis-btn eis-btn-sm eis-btn-primary" type="button" data-pdf-url="${esc(it.url)}" data-pdf-title="${esc(it.title)}" data-pdf-size="${esc(it.sizeText)}">在线阅览</button>
                <a class="eis-btn eis-btn-sm" href="${esc(it.url)}" download>下载原件</a>
              </div>
            </div>`).join('')}
        </div>`;
      if (c.cheatsheets.length) tabBody += `<div class="eis-subhead">考前急救与题解（${c.cheatsheets.length}）</div>${renderPdfCards(c.cheatsheets, '')}`;
      if (c.notesPdf.length) tabBody += `<div class="eis-subhead">LaTeX 讲义与参考册（${c.notesPdf.length}）</div>${renderPdfCards(c.notesPdf, 'notes')}`;
    } else if (activeTab === 'labs') {
      tabBody = `
        <div class="eis-asset-grid">
          ${c.labs.map(lab => `
            <div class="eis-asset-card">
              <div>
                <div class="eis-asset-head"><span class="eis-asset-tag lab">${esc(lab.kind)}</span></div>
                <h3>${esc(lab.title)}</h3>
                <p class="eis-asset-desc">${esc(lab.desc)}</p>
              </div>
              <div class="eis-asset-actions">
                <a class="eis-btn eis-btn-sm eis-btn-primary" href="${esc(lab.url)}" target="_blank" rel="noopener">启动实验 / 刷题 ↗</a>
              </div>
            </div>`).join('')}
        </div>`;
    } else if (activeTab === 'exams') {
      if (c.pastExams.length) {
        tabBody += `
          <div class="eis-subhead">历年试卷与参考答案（${c.pastExams.length}）</div>
          <div class="eis-file-list">
            ${c.pastExams.map(ex => `
              <div class="eis-file-row">
                <div class="eis-file-info">
                  <div class="eis-file-title">
                    <span>${esc(ex.title)}</span>
                    <span class="eis-asset-tag exam">${esc(ex.tag)}</span>
                  </div>
                  <div class="eis-file-meta">PDF · ${esc(ex.sizeText)}</div>
                </div>
                <div class="eis-asset-actions">
                  <button class="eis-btn eis-btn-sm eis-btn-primary" type="button" data-pdf-url="${esc(ex.url)}" data-pdf-title="${esc(ex.title)}" data-pdf-size="${esc(ex.sizeText)}">在线阅览</button>
                  <a class="eis-btn eis-btn-sm" href="${esc(ex.url)}" download>下载</a>
                </div>
              </div>`).join('')}
          </div>`;
      }
      if (c.openTextbooks.length) {
        tabBody += `
          <div class="eis-subhead">合法免费 / 官方开源教材（${c.openTextbooks.length}）</div>
          <div class="eis-book-grid">
            ${c.openTextbooks.map(b => `
              <a class="eis-book-card" href="${esc(b.url)}" target="_blank" rel="noopener">
                <strong>${esc(b.title)} ↗</strong>
                <span>${esc(b.author)}</span>
                <span>${esc(b.note)}</span>
              </a>`).join('')}
          </div>`;
      }
    } else if (activeTab === 'discuss') {
      tabBody = `
        <div class="eis-giscus-wrap">
          <p class="eis-giscus-tip">基于 GitHub Discussions 的课程避坑与勘误区（登录 GitHub 即可留言，深浅色主题自动同步）。</p>
          <div id="eis-giscus-mount"></div>
        </div>`;
    }

    const main = document.getElementById('eis-main');
    main.innerHTML = `
      <div class="eis-breadcrumb">
        <a href="#/">全部课程</a><span>/</span><span>${esc(c.semester)}</span><span>/</span><span>${esc(c.name)}</span>
      </div>

      <section class="eis-panel-card">
        <div class="eis-meta-row">
          <span class="eis-pill ${typePillClass(c.type)}">${esc(c.type)}</span>
          <span class="eis-pill pill-neutral">${esc(c.semester)}</span>
          ${c.credits > 0 ? `<span class="eis-pill pill-neutral">${c.credits} 学分</span>` : ''}
        </div>
        <h1>${esc(c.name)}</h1>
        <div class="eis-en-lg">${esc(c.enName)}</div>
        <p>${esc(c.summary)}</p>
        ${c.tips ? `<div class="eis-tips-box"><strong>前辈避坑与复习建议</strong>${esc(c.tips)}</div>` : ''}
        ${c.articles.length ? `
          <div class="eis-progress-strip">
            <span>讲义已读 ${readCount} / ${c.articles.length}（${pct}%）</span>
            <div class="eis-progress-track"><div class="eis-progress-fill" style="width:${pct}%"></div></div>
          </div>` : ''}
      </section>

      <div class="eis-tabs" role="tablist">
        ${tabs.map(t => `
          <button class="eis-tab ${t.key === activeTab ? 'active' : ''}" type="button" role="tab" data-tab="${t.key}">
            ${esc(t.label)}${t.count !== null ? ` <span class="eis-tab-cnt">${t.count}</span>` : ''}
          </button>`).join('')}
      </div>

      <div>${tabBody}</div>`;

    main.querySelectorAll('[data-tab]').forEach(btn => {
      btn.addEventListener('click', () => renderCourse(c.id, btn.dataset.tab));
    });
    main.querySelectorAll('[data-read-id]').forEach(cb => {
      cb.addEventListener('change', () => {
        if (cb.checked) state.readSet.add(cb.dataset.readId);
        else state.readSet.delete(cb.dataset.readId);
        saveReadSet();
        renderCourse(c.id, 'articles');
      });
    });
    bindPdfButtons(main);
    if (activeTab === 'discuss') mountGiscus('eis-course-' + c.id);
  }

  function renderSpecs() {
    updateActiveNav('specs');
    const sp = state.catalog.specs;
    if (!sp) {
      document.getElementById('eis-main').innerHTML = `<div class="eis-panel-card"><h2>暂无规范数据</h2></div>`;
      return;
    }

    const activePromptText = state.promptTab === 'agents' ? sp.agentsMd : sp.promptMd;
    const activePromptName = state.promptTab === 'agents' ? 'AGENTS.md' : '排版提示词.md';

    const main = document.getElementById('eis-main');
    main.innerHTML = `
      <div class="eis-breadcrumb">
        <a href="#/">全部课程</a><span>/</span><span>试卷排版规范与 AI 整理套件</span>
      </div>

      <section class="eis-panel-card">
        <div class="eis-meta-row">
          <span class="eis-pill pill-req">民间整理标准</span>
          <span class="eis-pill pill-neutral">XeLaTeX + whueis.cls</span>
          <span class="eis-pill pill-neutral">4 份资源</span>
        </div>
        <h1>${esc(sp.title)}</h1>
        <div class="eis-en-lg">${esc(sp.subtitle)}</div>
        <p>把试卷照片、扫描件或 PDF 整理为<strong>可编辑、可打印、可重新编译</strong>的中文 LaTeX 试卷规范。四角细条纹取意武大珞珈展翼歇山纹（TikZ 重绘，非校方标准标识）。<a href="${esc(sp.referenceUrl)}" target="_blank" rel="noopener">参考武大标识 ↗</a></p>
      </section>

      <div class="eis-sec-head">
        <h2>下载与样卷预览</h2>
        <span>Cloudflare R2 直出</span>
      </div>
      <div class="eis-asset-grid" style="margin-bottom:18px;">
        ${sp.items.map(it => `
          <div class="eis-asset-card">
            <div>
              <div class="eis-asset-head">
                <span class="eis-asset-tag ${it.previewable ? 'notes' : 'lab'}">${esc(it.tag)}</span>
                <span class="eis-asset-size">${esc(it.sizeText)}</span>
              </div>
              <h3>${esc(it.title)}</h3>
              <p class="eis-asset-desc">${esc(it.desc)}</p>
              <div class="eis-asset-ref">${esc(it.fileName)}</div>
            </div>
            <div class="eis-asset-actions">
              ${it.previewable
                ? `<button class="eis-btn eis-btn-sm eis-btn-primary" type="button" data-pdf-url="${esc(it.url)}" data-pdf-title="${esc(it.title)}" data-pdf-size="${esc(it.sizeText)}">在线阅览</button>`
                : `<a class="eis-btn eis-btn-sm eis-btn-primary" href="${esc(it.url)}" download="${esc(it.fileName)}">下载 ${esc(it.fileName.endsWith('.zip') ? 'ZIP' : '文件')}</a>`}
              ${it.previewable ? `<a class="eis-btn eis-btn-sm" href="${esc(it.url)}" download="${esc(it.fileName)}">下载 PDF</a>` : ''}
            </div>
          </div>`).join('')}
      </div>

      <div class="eis-sec-head">
        <h2>快速上手流程</h2>
        <span>3 步出卷</span>
      </div>
      <div class="eis-spec-steps">
        <div class="eis-step-card">
          <b>STEP 01</b>
          <h4>丢照片给 Agent</h4>
          <p>在解压后的 Agent 套件目录发 <code>[卷子]</code> 并附照片或 PDF，分批上传时最后发「传完了」，需要答案加「另出参考解答」。</p>
        </div>
        <div class="eis-step-card">
          <b>STEP 02</b>
          <h4>双版本同源编译</h4>
          <p>试题版用 XeLaTeX 编译 <code>main.tex</code> 两次；题解版编译 <code>key.tex</code> 两次（Windows 可直接双击 <code>build.cmd</code>）。</p>
        </div>
        <div class="eis-step-card">
          <b>STEP 03</b>
          <h4>核验与脱敏交付</h4>
          <p>排除个人学号与批改笔迹，保留原始题号跳号与 <code>\Uncertain{…}</code> 待核标记，逐页核对分值与 TikZ 图形。</p>
        </div>
      </div>

      <div class="eis-sec-head">
        <h2>样卷按页示例索引</h2>
        <span>6 页 · 26 小题</span>
      </div>
      <div class="eis-spec-table-wrap">
        <table class="eis-spec-table">
          <thead><tr><th>页码</th><th>题号</th><th>源码片段</th><th>可直接复用的排版示例</th></tr></thead>
          <tbody>
            ${sp.exampleMap.map(r => `
              <tr>
                <td>${esc(r.page)}</td>
                <td>${esc(r.questions)}</td>
                <td><code>${esc(r.file)}</code></td>
                <td>${esc(r.desc)}</td>
              </tr>`).join('')}
          </tbody>
        </table>
      </div>

      <div class="eis-sec-head">
        <h2>提示词与 Agent 规范全文</h2>
        <span>一键复制直用</span>
      </div>
      <div class="eis-prompt-box">
        <div class="eis-prompt-head">
          <div class="eis-prompt-tabs">
            <button type="button" class="eis-filter-chip ${state.promptTab === 'prompt' ? 'active' : ''}" data-ptab="prompt">排版提示词.md</button>
            <button type="button" class="eis-filter-chip ${state.promptTab === 'agents' ? 'active' : ''}" data-ptab="agents">AGENTS.md</button>
          </div>
          <button type="button" class="eis-btn eis-btn-sm eis-btn-primary" id="copy-prompt-btn">一键复制 ${esc(activePromptName)}</button>
        </div>
        <pre class="eis-prompt-pre" id="spec-prompt-pre">${esc(activePromptText)}</pre>
      </div>
    `;

    bindPdfButtons(main);
    main.querySelectorAll('[data-ptab]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.promptTab = btn.dataset.ptab;
        renderSpecs();
      });
    });
    const copyBtn = main.querySelector('#copy-prompt-btn');
    copyBtn?.addEventListener('click', () => {
      const text = state.promptTab === 'agents' ? sp.agentsMd : sp.promptMd;
      let finished = false;
      const done = (ok) => {
        if (finished) return;
        finished = true;
        const old = copyBtn.dataset.origText || copyBtn.textContent;
        copyBtn.dataset.origText = old;
        copyBtn.textContent = ok === false ? '已选中文本' : '已复制 ✓';
        setTimeout(() => { copyBtn.textContent = old; }, 1800);
      };
      if (window.isSecureContext && navigator.clipboard && navigator.clipboard.writeText) {
        const timer = setTimeout(() => fallbackCopy(text, done), 250);
        navigator.clipboard.writeText(text)
          .then(() => { clearTimeout(timer); done(true); })
          .catch(() => { clearTimeout(timer); fallbackCopy(text, done); });
      } else {
        fallbackCopy(text, done);
      }
    });
  }

  function fallbackCopy(text, cb) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.top = '-9999px';
    ta.style.left = '-9999px';
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch {}
    document.body.removeChild(ta);
    if (!ok) {
      const pre = document.getElementById('spec-prompt-pre');
      if (pre && window.getSelection) {
        const range = document.createRange();
        range.selectNodeContents(pre);
        const sel = window.getSelection();
        sel.removeAllRanges();
        sel.addRange(range);
      }
    }
    cb(ok);
  }

  function renderSurvival() {
    updateActiveNav('survival');
    const items = [];
    for (const c of state.catalog.courses) {
      for (const cs of c.cheatsheets) items.push({ course: c, item: cs });
    }
    const main = document.getElementById('eis-main');
    main.innerHTML = `
      <section class="eis-panel-card">
        <div class="eis-meta-row"><span class="eis-pill pill-comp">Pre-Exam Survival</span></div>
        <h1>考前核武器总览</h1>
        <p>集中收纳全站 ${items.length} 份考前速查表、浓缩讲义、考前默写、复习串讲与典型题解，期末冲刺一站直达。</p>
      </section>
      <div class="eis-asset-grid">
        ${items.map(({ course, item }) => `
          <div class="eis-asset-card">
            <div>
              <div class="eis-asset-head">
                <span class="eis-asset-tag">${esc(item.tag)}</span>
                <span class="eis-asset-size">${esc(item.sizeText)}</span>
              </div>
              <h3>${esc(item.title)}</h3>
              <div class="eis-asset-ref"><a href="#/course/${esc(course.id)}">${esc(course.name)}</a> · ${esc(course.semester)}</div>
            </div>
            <div class="eis-asset-actions">
              <button class="eis-btn eis-btn-sm eis-btn-primary" type="button" data-pdf-url="${esc(item.url)}" data-pdf-title="${esc(item.title)}" data-pdf-size="${esc(item.sizeText)}">在线阅览</button>
              <a class="eis-btn eis-btn-sm" href="${esc(item.url)}" download>下载原件</a>
            </div>
          </div>`).join('')}
      </div>`;
    bindPdfButtons(main);
  }

  function renderLabs() {
    updateActiveNav('labs');
    const items = [];
    for (const c of state.catalog.courses) {
      for (const lab of c.labs) items.push({ course: c, lab });
    }
    const main = document.getElementById('eis-main');
    main.innerHTML = `
      <section class="eis-panel-card">
        <div class="eis-meta-row"><span class="eis-pill pill-elec">Interactive Labs</span></div>
        <h1>交互实验与自测馆</h1>
        <p>拖动参数感受复导数旋转、热杆耗散、圆膜驻波与博伊西河水库群 RK4 洪水演算，配合带 MathJax 解析的章节自测题。</p>
      </section>
      <div class="eis-asset-grid">
        ${items.map(({ course, lab }) => `
          <div class="eis-asset-card">
            <div>
              <div class="eis-asset-head">
                <span class="eis-asset-tag lab">${esc(lab.kind)}</span>
                <span class="eis-asset-ref"><a href="#/course/${esc(course.id)}">${esc(course.name)}</a></span>
              </div>
              <h3>${esc(lab.title)}</h3>
              <p class="eis-asset-desc">${esc(lab.desc)}</p>
            </div>
            <div class="eis-asset-actions">
              <a class="eis-btn eis-btn-sm eis-btn-primary" href="${esc(lab.url)}" target="_blank" rel="noopener">启动实验 / 刷题 ↗</a>
            </div>
          </div>`).join('')}
      </div>`;
  }

  function renderAbout() {
    updateActiveNav('about');
    const main = document.getElementById('eis-main');
    main.innerHTML = `
      <section class="eis-panel-card">
        <div class="eis-meta-row"><span class="eis-pill pill-req">Colophon & Ecosystem</span></div>
        <h1>关于本中枢与合规说明</h1>
        <p>这里是 Soyorin.Work 为武汉大学电子信息学院学弟学妹沉淀的一处轻量学习角落——不追求做大而全的网盘，只把真正花过时间梳理过的讲义、速查表、交互实验、试卷排版规范和公开试卷收拾体面。</p>
      </section>

      <div class="eis-panel-card">
        <h2>隐私脱敏与版权边界</h2>
        <ul>
          <li><strong>严格去个人信息</strong>：所有上架 PDF、规范套件与实验页均在发布前经文本与字节级扫描，已自动拦截含学号/姓名的 7 份 PDF（待后续清理重编再补）。</li>
          <li><strong>尊重课件与教材版权</strong>：不托管教师授课 PPT、扫描版商业教材或盗版电子书；免费开源权威教材（Boyd、邱锡鹏、Goodfellow、Sutton 等）一律直连官方地址。</li>
          <li><strong>原创许可</strong>：站内自撰网页讲义与原创总结适用 MITNC-1.1；历年公开试卷版权归原出题单位所有，仅作复习交流索引。如有勘误或侵权，欢迎在对应课程「避坑讨论」或主站讨论页留言。</li>
        </ul>
      </div>

      <div class="eis-sec-head">
        <h2>武大电信学习生态友链</h2>
        <span>互补互链</span>
      </div>
      <div class="eis-eco-grid">
        ${state.catalog.ecosystem.map(e => `
          <a class="eis-eco-card" href="${esc(e.url)}" target="_blank" rel="noopener">
            <span class="eis-pill pill-elec" style="align-self:flex-start;">${esc(e.tag)}</span>
            <h3>${esc(e.name)} ↗</h3>
            <p>${esc(e.desc)}</p>
          </a>`).join('')}
      </div>`;
  }

  function mountGiscus(term) {
    const mount = document.getElementById('eis-giscus-mount');
    if (!mount) return;
    mount.innerHTML = '';
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    const s = document.createElement('script');
    s.src = 'https://giscus.app/client.js';
    s.setAttribute('data-repo', 'ArbeiterKlassen/Soyorin-Work');
    s.setAttribute('data-repo-id', 'R_kgDONCtfaw');
    s.setAttribute('data-category', 'General');
    s.setAttribute('data-category-id', 'DIC_kwDONCtfa84DMwdJ');
    s.setAttribute('data-mapping', 'specific');
    s.setAttribute('data-term', term);
    s.setAttribute('data-strict', '0');
    s.setAttribute('data-reactions-enabled', '1');
    s.setAttribute('data-emit-metadata', '0');
    s.setAttribute('data-input-position', 'bottom');
    s.setAttribute('data-theme', getGiscusTheme(isDark));
    s.setAttribute('data-lang', 'zh-CN');
    s.crossOrigin = 'anonymous';
    s.async = true;
    mount.appendChild(s);
  }

  function bindPdfButtons(root) {
    root.querySelectorAll('[data-pdf-url]').forEach(btn => {
      btn.addEventListener('click', () => {
        openPdfModal(btn.dataset.pdfTitle, btn.dataset.pdfUrl, btn.dataset.pdfSize);
      });
    });
  }

  /* ---- Router ---- */
  function route() {
    if (!state.catalog) return;
    setMobileNav(false);
    const hash = location.hash || '#/';
    const mCourse = hash.match(/^#\/course\/([^/?#]+)/);
    if (mCourse) {
      renderCourse(decodeURIComponent(mCourse[1]), null);
    } else if (hash.startsWith('#/specs')) {
      renderSpecs();
    } else if (hash.startsWith('#/survival')) {
      renderSurvival();
    } else if (hash.startsWith('#/labs')) {
      renderLabs();
    } else if (hash.startsWith('#/about')) {
      renderAbout();
    } else {
      renderHome();
    }
    scrollToContentIfNeeded();
  }

  function bindGlobalEvents() {
    document.getElementById('search-trigger')?.addEventListener('click', openSearch);
    document.getElementById('eis-mobile-nav-btn')?.addEventListener('click', () => {
      const sb = document.getElementById('eis-sidebar');
      setMobileNav(!(sb && sb.classList.contains('open')));
    });

    document.querySelectorAll('[data-close]').forEach(el => {
      el.addEventListener('click', () => closeModal(el.dataset.close));
    });

    const inp = document.getElementById('global-search-input');
    inp?.addEventListener('input', () => renderSearchHits(inp.value));
    inp?.addEventListener('keydown', e => {
      if (!currentHits.length) return;
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        state.searchSelected = (state.searchSelected + 1) % currentHits.length;
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        state.searchSelected = (state.searchSelected - 1 + currentHits.length) % currentHits.length;
      } else if (e.key === 'Enter') {
        e.preventDefault();
        const hit = currentHits[state.searchSelected];
        if (hit) {
          closeModal('search-modal');
          hit.action();
        }
        return;
      } else {
        return;
      }
      document.querySelectorAll('#global-search-results .eis-search-hit').forEach((el, i) => {
        el.classList.toggle('selected', i === state.searchSelected);
        if (i === state.searchSelected) el.scrollIntoView({ block: 'nearest' });
      });
    });

    document.addEventListener('keydown', e => {
      const tag = (e.target && e.target.tagName) || '';
      const inInput = tag === 'INPUT' || tag === 'TEXTAREA' || (e.target && e.target.isContentEditable);
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        openSearch();
      } else if (e.key === '/' && !inInput && document.getElementById('search-modal').hidden && document.getElementById('pdf-modal').hidden) {
        e.preventDefault();
        openSearch();
      } else if (e.key === 'Escape') {
        if (!document.getElementById('pdf-modal').hidden) closeModal('pdf-modal');
        else if (!document.getElementById('search-modal').hidden) closeModal('search-modal');
        else setMobileNav(false);
      }
    });

    window.addEventListener('hashchange', route);
  }

  hookThemeToggle();
  bindGlobalEvents();
  fetch('./data/catalog.json', { cache: 'no-cache' })
    .then(r => {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.json();
    })
    .then(data => {
      state.catalog = data;
      state.searchIndex = buildSearchIndex(data);
      renderSidebar();
      route();
    })
    .catch(err => {
      document.getElementById('eis-main').innerHTML = `
        <div class="eis-panel-card">
          <h2>目录加载失败</h2>
          <p>请通过 HTTP 服务访问本页（部署后的站点或本地预览服务）：${esc(err.message)}</p>
        </div>`;
    });
})();
