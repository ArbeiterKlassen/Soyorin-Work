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
        title: c.name,
        sub: `${c.semester} · ${c.type} · ${c.enName}`,
        hay: `${c.name} ${c.enName} ${c.semester} ${c.type} ${c.summary}`.toLowerCase(),
        action: () => { location.hash = `#/course/${c.id}`; },
      });
      for (const a of c.articles) {
        idx.push({
          kind: '讲义',
          title: a.title,
          sub: `${c.name} · 站内直读`,
          hay: `${a.title} ${a.summary} ${c.name} ${c.enName}`.toLowerCase(),
          action: () => { location.href = a.url; },
        });
      }
      for (const cs of c.cheatsheets) {
        idx.push({
          kind: c.type === '竞赛' ? '备赛' : '速查',
          title: cs.title,
          sub: `${c.name} · ${cs.tag} · ${cs.sizeText}`,
          hay: `${cs.title} ${cs.tag} ${c.name} ${c.enName} cheat 考点 速查`.toLowerCase(),
          action: () => openPdfModal(cs.title, cs.url, cs.sizeText),
        });
      }
      for (const np of c.notesPdf) {
        idx.push({
          kind: 'PDF',
          title: np.title,
          sub: `${c.name} · ${np.tag} · ${np.sizeText}`,
          hay: `${np.title} ${np.tag} ${c.name} ${c.enName}`.toLowerCase(),
          action: () => openPdfModal(np.title, np.url, np.sizeText),
        });
      }
      for (const ex of c.pastExams) {
        idx.push({
          kind: c.type === '竞赛' ? '赛题' : '试卷',
          title: ex.title,
          sub: `${c.name} · ${ex.tag} · ${ex.sizeText}`,
          hay: `${ex.title} ${ex.tag} ${c.name} ${c.enName} ${c.type === '竞赛' ? '赛题' : '试卷 答案 真题'}`.toLowerCase(),
          action: () => openPdfModal(ex.title, ex.url, ex.sizeText),
        });
      }
      for (const lab of c.labs) {
        idx.push({
          kind: '实验',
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
      box.innerHTML = `<div class="eis-search-empty">试试「留数」「DSP」或「期末」。这里能查到 ${s.courses} 门课的笔记、试卷和实验。</div>`;
      return;
    }
    const tokens = q.split(/\s+/).filter(Boolean);
    currentHits = state.searchIndex.filter(it => tokens.every(t => it.hay.includes(t)));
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
        <span class="eis-pill">${esc(h.kind)}</span>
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

  const groups = new Map([['#/cross', '跨专选读'], ['#/contests', '进阶与竞赛']]);
  function chooseSemester(semester) {
    state.filterSemester = semester;
    const hash = [...groups].find(([, label]) => label === semester)?.[0] || '#/';
    history.replaceState(history.state, '', hash);
    renderHome();
    scrollToContentIfNeeded();
  }

  function renderSidebar() {
    const { semesters, courses } = state.catalog;
    const filters = document.getElementById('home-filters');
    const select = (label, key, choices) => `
      <label>${label}
        <select data-filter="${key}">
          ${['全部', ...choices].map(s => `<option>${esc(s)}</option>`).join('')}
        </select>
      </label>`;
    filters.innerHTML = `
      <h3>学期与专题</h3>
      <div class="eis-terms">
        ${['全部', ...semesters].map(sem => `
          <button type="button" data-fsem="${esc(sem)}">
            ${esc(sem)}<small>${courses.filter(c => sem === '全部' || c.semester === sem).length}</small>
          </button>`).join('')}
      </div>
      ${select('课程性质', 'filterType', new Set(courses.map(c => c.type)))}
      ${select('资料类型', 'filterFeature', ['在线讲义', '笔记与报告', '考前速查', '交互实验', '试卷与赛题'])}`;
    filters.querySelectorAll('[data-fsem]').forEach(button => {
      button.addEventListener('click', () => {
        chooseSemester(button.dataset.fsem);
      });
    });
    filters.querySelectorAll('select').forEach(input => {
      input.addEventListener('change', () => {
        state[input.dataset.filter] = input.value;
        renderHome();
        scrollToContentIfNeeded();
      });
    });

    document.getElementById('sidebar-semesters').innerHTML = semesters.map(sem => `
      <details class="eis-side-details" open>
        <summary>${esc(sem)}</summary>
        ${courses.filter(c => c.semester === sem).map(c => `
          <a class="eis-side-link" href="#/course/${esc(c.id)}" data-route="course:${esc(c.id)}">${esc(c.name)}</a>`).join('')}
      </details>`).join('');
  }

  function updateActiveNav(routeKey) {
    const home = routeKey === 'home';
    document.getElementById('home-filters').hidden = !home;
    document.getElementById('sidebar-semesters').hidden = home;
    document.getElementById('eis-mobile-nav-label').textContent = home ? '按学期和资料筛选' : '切换课程';
    document.querySelectorAll('.eis-side-link, .eis-sections a').forEach(a => {
      const current = a.dataset.route === routeKey || a.dataset.nav === routeKey;
      if (current) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
    const current = document.querySelector('.eis-side-link[aria-current="page"]');
    const side = document.getElementById('eis-sidebar');
    if (current && side.clientHeight) {
      current.closest('details').open = true;
      const item = current.getBoundingClientRect();
      const box = side.getBoundingClientRect();
      if (item.top < box.top || item.bottom > box.bottom) {
        side.scrollTop += item.top - box.top - (box.height - item.height) / 2;
      }
    } else if (home) side.scrollTop = 0;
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
      window.scrollTo({ top: targetY, behavior: reducedMotion.matches ? 'instant' : 'smooth' });
    }
  }

  /* ---- Views ---- */
  function renderHome() {
    updateActiveNav('home');
    const { semesters, courses } = state.catalog;
    const feature = { '在线讲义': 'articles', '笔记与报告': 'notesPdf', '考前速查': 'cheatsheets', '交互实验': 'labs', '试卷与赛题': 'pastExams' }[state.filterFeature];
    const filtered = courses.filter(c =>
      (state.filterSemester === '全部' || c.semester === state.filterSemester) &&
      (state.filterType === '全部' || c.type === state.filterType) &&
      (!feature || c[feature].length)
    );
    document.querySelectorAll('[data-fsem]').forEach(button => {
      button.setAttribute('aria-pressed', String(button.dataset.fsem === state.filterSemester));
    });
    document.querySelectorAll('[data-filter]').forEach(select => {
      select.value = state[select.dataset.filter];
    });

    function entry(c) {
      const href = '#/course/' + esc(c.id);
      const resources = [
        ['articles', '讲义', c.articles.length],
        ['pdfs', c.type === '竞赛' ? '备赛资料' : '复习资料', c.cheatsheets.length + c.notesPdf.length],
        ['exams', c.type === '竞赛' ? '赛题' : '试卷', c.pastExams.length],
        ['exams', '教材', c.openTextbooks.length],
        ['labs', '实验与自测', c.labs.length],
      ];
      return `<li class="eis-entry">
        <div>
          <h3><a href="${href}">${esc(c.name)}</a></h3>
          <p>${esc(c.type)}${c.credits > 0 ? ' · ' + esc(c.credits) + ' 学分' : ''}</p>
        </div>
        <div class="eis-sources">
          ${resources.filter(([, , n]) => n).map(([key, title, n]) =>
            `<a href="${href}/${key}" aria-label="${esc(c.name)}，${title} ${n}">${title} <small>${n}</small></a>`
          ).join('')}
        </div>
      </li>`;
    }

    const active = [state.filterSemester, state.filterType, state.filterFeature].filter(s => s !== '全部');
    const main = document.getElementById('eis-main');
    main.innerHTML = (active.length ? `
      <div class="eis-filter-summary">${esc(active.join(' · '))}，共 ${filtered.length} 门
        <button type="button" id="clear-filters">清除筛选</button>
      </div>` : '') + semesters.map(sem => {
      const list = filtered.filter(c => c.semester === sem);
      if (!list.length) return '';
      return `<section class="eis-term">
        <h2>${esc(sem)}</h2>
        ${sem === '跨专选读' ? '<p>按兴趣挑的几门课。能否计入跨专业学分，请以自己年级的培养方案为准。</p>' : ''}
        <ul>${list.map(entry).join('')}</ul>
      </section>`;
    }).join('');
    document.getElementById('clear-filters')?.addEventListener('click', () => {
      state.filterType = state.filterFeature = '全部';
      chooseSemester('全部');
    });
  }

  function renderCourse(courseId, preferredTab) {
    const c = state.catalog.courses.find(x => x.id === courseId);
    if (!c) {
      updateActiveNav('');
      document.getElementById('eis-main').innerHTML = `<div class="eis-panel-card"><h2>未找到课程</h2><p>请从目录选择课程，或<a href="#/">返回全部课程</a>。</p></div>`;
      return;
    }
    updateActiveNav('course:' + c.id);

    const tabs = [];
    if (c.articles.length) tabs.push({ key: 'articles', label: '在线讲义', count: c.articles.length });
    const contest = c.type === '竞赛';
    if (c.cheatsheets.length || c.notesPdf.length) tabs.push({ key: 'pdfs', label: contest ? '备赛资料' : '复习资料', count: c.cheatsheets.length + c.notesPdf.length });
    if (c.labs.length) tabs.push({ key: 'labs', label: '实验与刷题', count: c.labs.length });
    const examLabel = [c.pastExams.length && (contest ? '赛题' : '试卷'), c.openTextbooks.length && '开放教材'].filter(Boolean).join('与');
    if (examLabel) tabs.push({ key: 'exams', label: examLabel, count: c.pastExams.length + c.openTextbooks.length });
    tabs.push({ key: 'discuss', label: '讨论与勘误', count: null });

    const validKeys = new Set(tabs.map(t => t.key));
    const activeTab = (preferredTab && validKeys.has(preferredTab)) ? preferredTab : tabs[0].key;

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
                  <span class="eis-asset-size">${it.pages ? esc(it.pages) + ' 页 · ' : ''}${esc(it.sizeText)}</span>
                </div>
                <h3>${esc(it.title)}</h3>
              </div>
              <div class="eis-asset-actions">
                <button class="eis-btn eis-btn-sm eis-btn-primary" type="button" data-pdf-url="${esc(it.url)}" data-pdf-title="${esc(it.title)}" data-pdf-size="${esc(it.sizeText)}">在线阅览</button>
                <a class="eis-btn eis-btn-sm" href="${esc(it.url)}" download>下载 PDF</a>
              </div>
            </div>`).join('')}
        </div>`;
      if (c.cheatsheets.length) tabBody += `<div class="eis-subhead">${contest ? '备赛速查' : '复习提纲与题解'}（${c.cheatsheets.length}）</div>${renderPdfCards(c.cheatsheets, '')}`;
      if (c.notesPdf.length) tabBody += `<div class="eis-subhead">${contest ? '竞赛资料' : '笔记与练习'}（${c.notesPdf.length}）</div>${renderPdfCards(c.notesPdf, 'notes')}`;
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
          <div class="eis-subhead">${contest ? '赛题与附件' : '历年试卷与参考答案'}（${c.pastExams.length}）</div>
          <div class="eis-file-list">
            ${c.pastExams.map(ex => `
              <div class="eis-file-row">
                <div class="eis-file-info">
                  <div class="eis-file-title">
                    <span>${esc(ex.title)}</span>
                    <span class="eis-asset-tag exam">${esc(ex.tag)}</span>
                  </div>
                  <div class="eis-file-meta">PDF · ${ex.pages ? esc(ex.pages) + ' 页 · ' : ''}${esc(ex.sizeText)}</div>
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
          <p class="eis-giscus-tip">看见笔误，或有别的解法？登录 GitHub 后可以在这里留言。</p>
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
          <span class="eis-pill">${esc(c.type)}</span>
          ${c.credits > 0 ? `<span class="eis-pill">${c.credits} 学分</span>` : ''}
        </div>
        <h1>${esc(c.name)}</h1>
        <div class="eis-en-lg">${esc(c.enName)}</div>
        <p>${esc(c.summary)}</p>
        ${c.tips ? `<div class="eis-tips-box"><strong>${contest ? '备赛时' : '复习时留意'}</strong>${esc(c.tips)}</div>` : ''}
        ${c.articles.length ? `
          <div class="eis-progress-strip">
            <span>讲义已读 ${readCount} / ${c.articles.length}（${pct}%）</span>
            <div class="eis-progress-track"><div class="eis-progress-fill" style="width:${pct}%"></div></div>
          </div>` : ''}
      </section>

      <nav class="eis-tabs" aria-label="本课资料">
        ${tabs.map(t => `
          <a class="eis-tab ${t.key === activeTab ? 'active' : ''}" href="#/course/${esc(c.id)}/${t.key}" ${t.key === activeTab ? 'aria-current="page"' : ''} data-tab="${t.key}">
            ${esc(t.label)}${t.count !== null ? ` <span class="eis-tab-cnt">${t.count}</span>` : ''}
          </a>`).join('')}
      </nav>

      <div>${tabBody}</div>`;

    main.querySelectorAll('[data-read-id]').forEach(cb => {
      cb.addEventListener('change', () => {
        if (cb.checked) state.readSet.add(cb.dataset.readId);
        else state.readSet.delete(cb.dataset.readId);
        saveReadSet();
        cb.closest('.eis-chapter-row').classList.toggle('done', cb.checked);
        const done = c.articles.filter(a => state.readSet.has(a.id)).length;
        const percent = Math.round(done / c.articles.length * 100);
        main.querySelector('.eis-progress-strip span').textContent = `讲义已读 ${done} / ${c.articles.length}（${percent}%）`;
        main.querySelector('.eis-progress-fill').style.width = percent + '%';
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
        <a href="#/">全部课程</a><span>/</span><span>试卷排版</span>
      </div>

      <section class="eis-panel-card">
        <h1>用 LaTeX 整理试卷</h1>
        <p>这套模板用 XeLaTeX 编译。想看看排出来的样子，可以先翻样卷和参考解答。卷角的细线取自<a href="${esc(sp.referenceUrl)}" target="_blank" rel="noopener">武大标识</a>里的歇山顶，用 TikZ 重画。模板为个人整理，非校方标准。</p>
      </section>

      <div class="eis-sec-head">
        <h2>下载与样卷预览</h2>
        <span>${sp.items.length} 份文件</span>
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
        <h2>怎么用这套模板</h2>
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
            <button type="button" aria-pressed="${state.promptTab === 'prompt'}" data-ptab="prompt">排版提示词.md</button>
            <button type="button" aria-pressed="${state.promptTab === 'agents'}" data-ptab="agents">AGENTS.md</button>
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
        main.querySelector('[data-ptab][aria-pressed=true]').focus({ preventScroll: true });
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
      if (c.type === '竞赛') continue;
      for (const cs of c.cheatsheets) items.push({ course: c, item: cs });
    }
    const main = document.getElementById('eis-main');
    main.innerHTML = `
      <section class="eis-panel-card">
        <h1>考前速查</h1>
        <p>明早就考的话，先试着默写一遍公式，再对照下面的笔记补漏。</p>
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
              <a class="eis-btn eis-btn-sm" href="${esc(item.url)}" download>下载 PDF</a>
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
        <h1>实验与自测</h1>
        <p>复数乘法为什么会让向量转起来？圆膜振动时，哪些地方一直不动？拖动图里的参数试试。</p>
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
        <h1>关于这些笔记</h1>
        <p>给同样在武大电信上课的同学。各届的课程安排和考试范围会变，学期按我读书时的顺序排。讲义旁边的勾可以随手打，只记在你现在用的浏览器里。</p>
      </section>

      <div class="eis-panel-card">
        <h2>资料来源与使用</h2>
        <ul>
          <li>笔记、试卷和队伍作品按课程或竞赛归档。回忆题和重建题供练习用，可能与原卷有出入。</li>
          <li>我写的讲义和总结采用 MITNC-1.1 许可。团队作品、试卷、赛题和其他资料的权利归各自作者或单位所有。勘误和下架请求可在对应课程的「讨论与勘误」或主站讨论页留言。</li>
        </ul>
      </div>

      <div class="eis-sec-head">
        <h2>还可以去这些地方看看</h2>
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
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let pageFade;
  let routeVersion = 0;
  async function route() {
    if (!state.catalog) return;
    const main = document.getElementById('eis-main');
    const version = ++routeVersion;
    const opacity = getComputedStyle(main).opacity;
    pageFade?.cancel();
    const animate = state.hasRoutedOnce && !reducedMotion.matches && main.animate;
    if (animate) {
      pageFade = main.animate([{ opacity }, { opacity: 0 }], { duration: 80, easing: 'ease-in', fill: 'forwards' });
      await pageFade.finished.catch(() => {});
      if (version !== routeVersion) return;
      pageFade.cancel();
    }
    const focusTab = document.activeElement?.matches('.eis-tab');
    renderRoute();
    if (focusTab) main.querySelector('.eis-tab.active')?.focus({ preventScroll: true });
    if (animate && !reducedMotion.matches) {
      pageFade = main.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 145, easing: 'ease-out' });
    }
  }

  function renderRoute() {
    if (!state.catalog) return;
    setMobileNav(false);
    const hash = location.hash || '#/';
    const mCourse = hash.match(/^#\/course\/([^/?#]+)(?:\/([a-z]+))?/);
    if (mCourse) {
      let id = mCourse[1];
      try { id = decodeURIComponent(id); } catch { /* Treat malformed links as unknown courses. */ }
      renderCourse(id, mCourse[2]);
    } else if (hash.startsWith('#/specs')) {
      renderSpecs();
    } else if (hash.startsWith('#/survival')) {
      renderSurvival();
    } else if (hash.startsWith('#/labs')) {
      renderLabs();
    } else if (hash.startsWith('#/about')) {
      renderAbout();
    } else {
      state.filterSemester = groups.get(hash) || '全部';
      state.filterType = state.filterFeature = '全部';
      renderHome();
    }
    const tabs = mCourse && mCourse[2] && document.querySelector('#eis-main .eis-tabs');
    if (tabs) {
      state.hasRoutedOnce = true;
      tabs.scrollIntoView({ block: 'start', behavior: 'instant' });
      const active = tabs.querySelector('.active');
      if (active && tabs.scrollWidth > tabs.clientWidth) {
        tabs.scrollLeft += active.getBoundingClientRect().left - tabs.getBoundingClientRect().left
          - (tabs.clientWidth - active.offsetWidth) / 2;
      }
    } else {
      scrollToContentIfNeeded();
    }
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
      return route();
    })
    .catch(err => {
      document.getElementById('eis-main').innerHTML = `
        <div class="eis-panel-card">
          <h2>目录加载失败</h2>
          <p>请通过 HTTP 服务访问本页（部署后的站点或本地预览服务）：${esc(err.message)}</p>
        </div>`;
    });
})();
