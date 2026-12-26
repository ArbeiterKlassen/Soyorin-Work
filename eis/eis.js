/* Soyorin.Work · WHU EIS Academic & Resource Hub (Vanilla JS Hash SPA) */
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
    searchSelected: 0,
    readSet: loadReadSet(),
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

  function syncThemeUI() {
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    const icon = document.getElementById('eis-theme-icon');
    if (icon) icon.textContent = isDark ? '☀️' : '🌙';
    const frame = document.querySelector('iframe.giscus-frame');
    if (frame && frame.contentWindow) {
      frame.contentWindow.postMessage(
        { giscus: { setConfig: { theme: getGiscusTheme(isDark) } } },
        'https://giscus.app'
      );
    }
  }

  function toggleTheme() {
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    const nextMode = isDark ? '1' : '2';
    localStorage.setItem('soyorin-mode', nextMode);
    document.documentElement.setAttribute('data-theme', isDark ? 'light' : 'dark');
    syncThemeUI();
  }

  /* ---- Drawer ---- */
  function setDrawer(open) {
    const sb = document.getElementById('eis-sidebar');
    const bd = document.getElementById('drawer-backdrop');
    const btn = document.getElementById('drawer-toggle');
    if (!sb || !bd) return;
    sb.classList.toggle('open', open);
    bd.hidden = !open;
    if (btn) btn.setAttribute('aria-expanded', String(open));
  }

  /* ---- Modals ---- */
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

  /* ---- Search Index ---- */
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
    return idx;
  }

  let currentHits = [];

  function renderSearchHits(query) {
    const box = document.getElementById('global-search-results');
    const q = (query || '').trim().toLowerCase();
    if (!q) {
      currentHits = [];
      box.innerHTML = `<div class="search-empty">键入关键词实时检索全部 ${state.catalog.stats.courses} 门课、${state.catalog.stats.articles} 篇讲义、${state.catalog.stats.pdfs} 份 PDF 与 ${state.catalog.stats.labs} 个交互实验。</div>`;
      return;
    }
    const tokens = q.split(/\s+/).filter(Boolean);
    currentHits = state.searchIndex
      .filter(it => tokens.every(t => it.hay.includes(t)))
      .slice(0, 40);
    state.searchSelected = 0;

    if (!currentHits.length) {
      box.innerHTML = `<div class="search-empty">未找到匹配「${esc(query)}」的内容，换个短词试试。</div>`;
      return;
    }

    box.innerHTML = currentHits.map((h, i) => `
      <div class="search-hit ${i === 0 ? 'selected' : ''}" data-hit="${i}">
        <div class="search-hit-main">
          <div class="search-hit-title">${esc(h.title)}</div>
          <div class="search-hit-sub">${esc(h.sub)}</div>
        </div>
        <span class="pill ${h.kindClass}">${esc(h.kind)}</span>
      </div>
    `).join('');

    box.querySelectorAll('.search-hit').forEach(el => {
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

  /* ---- Sidebar ---- */
  function renderSidebar() {
    const { stats, semesters, courses } = state.catalog;
    document.getElementById('nav-count-courses').textContent = stats.courses;
    document.getElementById('nav-count-cheat').textContent = stats.cheatsheets;
    document.getElementById('nav-count-labs').textContent = stats.labs;

    const wrap = document.getElementById('sidebar-semesters');
    wrap.innerHTML = semesters.map(sem => {
      const list = courses.filter(c => c.semester === sem);
      if (!list.length) return '';
      const links = list.map(c => {
        const total = c.articles.length + c.cheatsheets.length + c.notesPdf.length + c.pastExams.length + c.labs.length;
        return `
          <a class="sidebar-link" href="#/course/${esc(c.id)}" data-route="course:${esc(c.id)}">
            <span class="sidebar-link-name">${esc(c.name)}</span>
            <span class="sidebar-count">${total}</span>
          </a>`;
      }).join('');
      return `
        <div class="sidebar-sem-group">
          <details open>
            <summary>${esc(sem)}</summary>
            <div class="sidebar-sem-items">${links}</div>
          </details>
        </div>`;
    }).join('');
  }

  function updateActiveNav(routeKey) {
    document.querySelectorAll('.sidebar-link').forEach(a => {
      a.classList.toggle('active', a.dataset.route === routeKey);
    });
    document.querySelectorAll('.top-link[data-nav]').forEach(a => {
      a.classList.toggle('active', a.dataset.nav === routeKey);
    });
  }

  /* ---- Views ---- */
  function renderHome() {
    updateActiveNav('home');
    const { stats, semesters, courses } = state.catalog;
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
      const cards = list.map(c => `
        <a class="course-card" href="#/course/${esc(c.id)}">
          <div class="course-card-top">
            <span class="pill ${typePillClass(c.type)}">${esc(c.type)}</span>
            <span class="course-credits">${c.credits > 0 ? `${c.credits} 学分` : '竞赛 / 工具'}</span>
          </div>
          <h3>${esc(c.name)}</h3>
          <div class="course-en">${esc(c.enName)}</div>
          <p class="course-desc">${esc(c.summary)}</p>
          <div class="course-badges">
            ${c.articles.length ? `<span class="mini-tag has-art">${c.articles.length} 篇讲义</span>` : ''}
            ${c.cheatsheets.length ? `<span class="mini-tag has-cheat">${c.cheatsheets.length} 份急救</span>` : ''}
            ${c.notesPdf.length ? `<span class="mini-tag">${c.notesPdf.length} 份 PDF</span>` : ''}
            ${c.pastExams.length ? `<span class="mini-tag">${c.pastExams.length} 份真题</span>` : ''}
            ${c.labs.length ? `<span class="mini-tag has-lab">${c.labs.length} 个实验/刷题</span>` : ''}
            ${!c.articles.length && !c.cheatsheets.length && !c.notesPdf.length && !c.pastExams.length && c.openTextbooks.length ? `<span class="mini-tag">${c.openTextbooks.length} 本开源书</span>` : ''}
          </div>
        </a>`).join('');
      const gridCls = list.length === 1 ? 'grid-1' : (list.length === 2 ? 'grid-2' : '');
      return `
        <section>
          <div class="semester-heading">
            <h2>${esc(sem)}</h2>
            <span>${list.length} 门课程</span>
          </div>
          <div class="course-grid ${gridCls}">${cards}</div>
        </section>`;
    }).join('');

    const main = document.getElementById('eis-main');
    main.innerHTML = `
      <section class="eis-hero">
        <div class="eis-eyebrow">WHU · Electronic Information School</div>
        <h1>电子信息本科学习与资料中枢</h1>
        <p>面向后来者的精排讲义、考前速查表、交互仿真实验室与脱敏真题库。全站支持温润纸白 / 深炭护眼双主题、本地阅读进度记录与 Cloudflare R2 边缘直出。</p>
        <div class="eis-stats-row">
          <div class="stat-card"><div class="stat-num">${stats.courses}</div><div class="stat-label">覆盖核心课程与专题</div></div>
          <div class="stat-card"><div class="stat-num">${stats.articles}</div><div class="stat-label">站内直读讲义（MathJax）</div></div>
          <div class="stat-card"><div class="stat-num">${stats.pdfs}</div><div class="stat-label">R2 精选 PDF 与真题</div></div>
          <div class="stat-card"><div class="stat-num">${stats.labs}</div><div class="stat-label">交互实验与章节自测</div></div>
        </div>
        <div class="eis-hero-actions">
          <a class="btn btn-primary" href="#/survival">考前核武器总览（${stats.cheatsheets} 份）</a>
          <a class="btn" href="#/labs">进入实验与自测馆</a>
          <button class="btn" type="button" id="hero-search-btn">快速检索（Ctrl K）</button>
        </div>
      </section>

      <div class="filter-bar">
        <div class="filter-group" aria-label="按学期筛选">
          ${semOptions.map(s => `<button class="filter-chip ${state.filterSemester === s ? 'active' : ''}" data-fsem="${esc(s)}">${esc(s)}</button>`).join('')}
        </div>
        <div class="filter-group" aria-label="按性质筛选">
          ${typeOptions.map(t => `<button class="filter-chip ${state.filterType === t ? 'active' : ''}" data-ftype="${esc(t)}">${esc(t)}</button>`).join('')}
        </div>
        <div class="filter-group" aria-label="按资源筛选">
          ${featOptions.map(f => `<button class="filter-chip ${state.filterFeature === f ? 'active' : ''}" data-ffeat="${esc(f)}">${esc(f)}</button>`).join('')}
        </div>
      </div>

      ${groupedHtml || '<div class="prose-card"><p>当前筛选条件下暂无课程，试试切回「全部」。</p></div>'}
    `;

    main.querySelector('#hero-search-btn')?.addEventListener('click', openSearch);
    main.querySelectorAll('[data-fsem]').forEach(b => b.addEventListener('click', () => { state.filterSemester = b.dataset.fsem; renderHome(); }));
    main.querySelectorAll('[data-ftype]').forEach(b => b.addEventListener('click', () => { state.filterType = b.dataset.ftype; renderHome(); }));
    main.querySelectorAll('[data-ffeat]').forEach(b => b.addEventListener('click', () => { state.filterFeature = b.dataset.ffeat; renderHome(); }));
  }

  function renderCourse(courseId, preferredTab) {
    const c = state.catalog.courses.find(x => x.id === courseId);
    if (!c) {
      document.getElementById('eis-main').innerHTML = `<div class="prose-card"><h2>未找到课程</h2><p>请从左侧导航选择课程或 <a href="#/">返回总览</a>。</p></div>`;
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
        <div class="chapter-list">
          ${c.articles.map(a => {
            const done = state.readSet.has(a.id);
            return `
              <div class="chapter-row ${done ? 'done' : ''}">
                <input class="chapter-check" type="checkbox" data-read-id="${esc(a.id)}" ${done ? 'checked' : ''} aria-label="标记已读：${esc(a.title)}">
                <div class="chapter-body">
                  <a class="chapter-title" href="${esc(a.url)}">${esc(a.title)}</a>
                  ${a.summary ? `<div class="chapter-sub">${esc(a.summary)}</div>` : ''}
                </div>
                <span class="chapter-id">#${esc(a.id)}</span>
                <a class="btn btn-sm" href="${esc(a.url)}">直读</a>
              </div>`;
          }).join('')}
        </div>`;
    } else if (activeTab === 'pdfs') {
      const renderPdfCards = (items, tagCls) => `
        <div class="asset-grid">
          ${items.map(it => `
            <div class="asset-card">
              <div>
                <div class="asset-card-head">
                  <span class="asset-tag ${tagCls}">${esc(it.tag)}</span>
                  <span class="asset-size">${esc(it.sizeText)}</span>
                </div>
                <h3>${esc(it.title)}</h3>
              </div>
              <div class="asset-actions">
                <button class="btn btn-sm btn-primary" type="button" data-pdf-url="${esc(it.url)}" data-pdf-title="${esc(it.title)}" data-pdf-size="${esc(it.sizeText)}">在线阅览</button>
                <a class="btn btn-sm" href="${esc(it.url)}" download>下载原件</a>
              </div>
            </div>`).join('')}
        </div>`;
      if (c.cheatsheets.length) {
        tabBody += `<div class="section-subhead">考前急救与题解（${c.cheatsheets.length}）</div>${renderPdfCards(c.cheatsheets, '')}`;
      }
      if (c.notesPdf.length) {
        tabBody += `<div class="section-subhead">LaTeX 讲义与参考册（${c.notesPdf.length}）</div>${renderPdfCards(c.notesPdf, 'notes')}`;
      }
    } else if (activeTab === 'labs') {
      tabBody = `
        <div class="asset-grid">
          ${c.labs.map(lab => `
            <div class="asset-card">
              <div>
                <div class="asset-card-head">
                  <span class="asset-tag lab">${esc(lab.kind)}</span>
                </div>
                <h3>${esc(lab.title)}</h3>
                <p class="asset-desc">${esc(lab.desc)}</p>
              </div>
              <div class="asset-actions">
                <a class="btn btn-sm btn-primary" href="${esc(lab.url)}" target="_blank" rel="noopener">启动实验 / 刷题 ↗</a>
              </div>
            </div>`).join('')}
        </div>`;
    } else if (activeTab === 'exams') {
      if (c.pastExams.length) {
        tabBody += `
          <div class="section-subhead">历年试卷与参考答案（${c.pastExams.length}）</div>
          <div class="file-list">
            ${c.pastExams.map(ex => `
              <div class="file-row">
                <div class="file-row-info">
                  <div class="file-row-title">
                    <span>${esc(ex.title)}</span>
                    <span class="asset-tag exam">${esc(ex.tag)}</span>
                  </div>
                  <div class="file-row-meta">PDF · ${esc(ex.sizeText)}</div>
                </div>
                <div class="asset-actions">
                  <button class="btn btn-sm btn-primary" type="button" data-pdf-url="${esc(ex.url)}" data-pdf-title="${esc(ex.title)}" data-pdf-size="${esc(ex.sizeText)}">在线阅览</button>
                  <a class="btn btn-sm" href="${esc(ex.url)}" download>下载</a>
                </div>
              </div>`).join('')}
          </div>`;
      }
      if (c.openTextbooks.length) {
        tabBody += `
          <div class="section-subhead">合法免费 / 官方开源教材（${c.openTextbooks.length}）</div>
          <div class="book-grid">
            ${c.openTextbooks.map(b => `
              <a class="book-card" href="${esc(b.url)}" target="_blank" rel="noopener">
                <strong>${esc(b.title)} ↗</strong>
                <span>${esc(b.author)}</span>
                <span>${esc(b.note)}</span>
              </a>`).join('')}
          </div>`;
      }
    } else if (activeTab === 'discuss') {
      tabBody = `
        <div class="giscus-wrap">
          <p class="giscus-tip">基于 GitHub Discussions 的课程避坑与勘误区（登录 GitHub 即可留言，深浅色主题自动同步）。</p>
          <div id="eis-giscus-mount"></div>
        </div>`;
    }

    const main = document.getElementById('eis-main');
    main.innerHTML = `
      <div class="breadcrumb">
        <a href="#/">全部课程</a><span>/</span><span>${esc(c.semester)}</span><span>/</span><span>${esc(c.name)}</span>
      </div>

      <section class="course-header">
        <div class="course-header-meta">
          <span class="pill ${typePillClass(c.type)}">${esc(c.type)}</span>
          <span class="pill pill-neutral">${esc(c.semester)}</span>
          ${c.credits > 0 ? `<span class="pill pill-neutral">${c.credits} 学分</span>` : ''}
        </div>
        <h1>${esc(c.name)}</h1>
        <div class="course-en-lg">${esc(c.enName)}</div>
        <p>${esc(c.summary)}</p>
        ${c.tips ? `<div class="tips-callout"><strong>前辈避坑与复习建议</strong>${esc(c.tips)}</div>` : ''}
        ${c.articles.length ? `
          <div class="progress-strip">
            <span>讲义已读 ${readCount} / ${c.articles.length}（${pct}%）</span>
            <div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>
          </div>` : ''}
      </section>

      <div class="eis-tabs" role="tablist">
        ${tabs.map(t => `
          <button class="eis-tab ${t.key === activeTab ? 'active' : ''}" type="button" role="tab" data-tab="${t.key}">
            ${esc(t.label)}${t.count !== null ? ` <span class="tab-cnt">${t.count}</span>` : ''}
          </button>`).join('')}
      </div>

      <div class="eis-tab-panel">${tabBody}</div>
    `;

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

  function renderSurvival() {
    updateActiveNav('survival');
    const items = [];
    for (const c of state.catalog.courses) {
      for (const cs of c.cheatsheets) {
        items.push({ course: c, item: cs });
      }
    }
    const main = document.getElementById('eis-main');
    main.innerHTML = `
      <section class="eis-hero">
        <div class="eis-eyebrow">Panic Mode · Pre-Exam Survival</div>
        <h1>考前核武器总览</h1>
        <p>把全站 ${items.length} 份考前速查表、浓缩讲义、考前默写、复习串讲与典型题解集中在一页，方便期末冲刺直接开读或一键打包下载。</p>
      </section>
      <div class="asset-grid">
        ${items.map(({ course, item }) => `
          <div class="asset-card">
            <div>
              <div class="asset-card-head">
                <span class="asset-tag">${esc(item.tag)}</span>
                <span class="asset-size">${esc(item.sizeText)}</span>
              </div>
              <h3>${esc(item.title)}</h3>
              <div class="asset-course-ref"><a href="#/course/${esc(course.id)}">${esc(course.name)}</a> · ${esc(course.semester)}</div>
            </div>
            <div class="asset-actions">
              <button class="btn btn-sm btn-primary" type="button" data-pdf-url="${esc(item.url)}" data-pdf-title="${esc(item.title)}" data-pdf-size="${esc(item.sizeText)}">在线阅览</button>
              <a class="btn btn-sm" href="${esc(item.url)}" download>下载原件</a>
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
      <section class="eis-hero">
        <div class="eis-eyebrow">Interactive Labs & Self-Checks</div>
        <h1>交互实验与自测馆</h1>
        <p>与其死盯静态公式，不如直接拖动参数感受复导数旋转、热杆耗散、圆膜驻波与博伊西河水库群 RK4 洪水演算，再顺手刷一组带 MathJax 解析的章节自测题。</p>
      </section>
      <div class="asset-grid">
        ${items.map(({ course, lab }) => `
          <div class="asset-card">
            <div>
              <div class="asset-card-head">
                <span class="asset-tag lab">${esc(lab.kind)}</span>
                <span class="asset-course-ref"><a href="#/course/${esc(course.id)}">${esc(course.name)}</a></span>
              </div>
              <h3>${esc(lab.title)}</h3>
              <p class="asset-desc">${esc(lab.desc)}</p>
            </div>
            <div class="asset-actions">
              <a class="btn btn-sm btn-primary" href="${esc(lab.url)}" target="_blank" rel="noopener">启动实验 / 刷题 ↗</a>
            </div>
          </div>`).join('')}
      </div>`;
  }

  function renderAbout() {
    updateActiveNav('about');
    const main = document.getElementById('eis-main');
    main.innerHTML = `
      <section class="eis-hero">
        <div class="eis-eyebrow">Colophon & Ecosystem</div>
        <h1>关于本中枢与合规说明</h1>
        <p>这里是 Soyorin.Work 为武汉大学电子信息学院学弟学妹沉淀的一处轻量学习角落——不追求做大而全的网盘，只把真正花过时间梳理过的讲义、速查表、交互实验和公开试卷收拾体面。</p>
      </section>

      <div class="prose-card">
        <h2>隐私脱敏与版权边界</h2>
        <ul>
          <li><strong>严格去个人信息</strong>：所有上架 PDF 与实验页面均在发布前经文本与字节级扫描，已自动剔除含个人学号或姓名的报告与讲义（共自动拦截 7 份含学号 PDF，待后续清理重编再补）。</li>
          <li><strong>尊重课件与教材版权</strong>：不托管教师授课 PPT、扫描版商业教材或盗版电子书；免费开源权威教材（Boyd、邱锡鹏、Goodfellow、Sutton 等）一律直连官方地址。</li>
          <li><strong>原创许可</strong>：站内自撰网页讲义与原创总结适用 MITNC-1.0；历年公开试卷版权归原出题单位所有，仅作课程复习交流索引。如有侵权或勘误，欢迎在对应课程「避坑讨论」或博客讨论页留言，立即处理。</li>
        </ul>
      </div>

      <div class="section-subhead">武大电信学习生态友链</div>
      <div class="eco-grid">
        ${state.catalog.ecosystem.map(e => `
          <a class="eco-card" href="${esc(e.url)}" target="_blank" rel="noopener">
            <span class="pill pill-elec" style="align-self:flex-start;">${esc(e.tag)}</span>
            <h3>${esc(e.name)} ↗</h3>
            <p>${esc(e.desc)}</p>
          </a>`).join('')}
      </div>`;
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
    setDrawer(false);
    const hash = location.hash || '#/';
    const mCourse = hash.match(/^#\/course\/([^/?#]+)/);
    if (mCourse) {
      renderCourse(decodeURIComponent(mCourse[1]), null);
    } else if (hash.startsWith('#/survival')) {
      renderSurvival();
    } else if (hash.startsWith('#/labs')) {
      renderLabs();
    } else if (hash.startsWith('#/about')) {
      renderAbout();
    } else {
      renderHome();
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  /* ---- Events ---- */
  function bindGlobalEvents() {
    document.getElementById('eis-theme-toggle')?.addEventListener('click', toggleTheme);
    document.getElementById('drawer-toggle')?.addEventListener('click', () => setDrawer(true));
    document.getElementById('drawer-close')?.addEventListener('click', () => setDrawer(false));
    document.getElementById('drawer-backdrop')?.addEventListener('click', () => setDrawer(false));
    document.getElementById('search-trigger')?.addEventListener('click', openSearch);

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
      document.querySelectorAll('#global-search-results .search-hit').forEach((el, i) => {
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
        else setDrawer(false);
      }
    });

    window.addEventListener('hashchange', route);
  }

  /* ---- Bootstrap ---- */
  syncThemeUI();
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
        <div class="prose-card">
          <h2>目录加载失败</h2>
          <p>请通过 HTTP 服务访问本页（例如部署后的 Cloudflare/GitHub Pages 或本地 static server）：${esc(err.message)}</p>
        </div>`;
    });
})();
