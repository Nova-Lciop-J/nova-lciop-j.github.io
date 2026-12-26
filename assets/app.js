(() => {
  'use strict';
  // Use the same public list for the page, filters, citations and printable CV.
  const data = {
    ...homepage,
    papers: homepage.papers
      .filter(p => !p.tags.includes('review') &&
        (!p.tags.includes('preprint') || (p.venue === 'arXiv' && p.arxiv)))
      .sort((a, b) => Number(b.tags.includes('first')) - Number(a.tags.includes('first')))
  };
  const root = document.documentElement;
  const $ = selector => document.querySelector(selector);
  const dialog = $('#detail');
  const mobile = matchMedia('(max-width: 930px)');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const allowMotion = () => !root.hasAttribute('data-motion-paused') && !reducedMotion.matches;
  const ocean = $('#ocean');
  const readingProgress = $('#reading-progress');
  const params = new URLSearchParams(location.search);
  let lang = params.get('lang') === 'zh' ? 'zh' : 'en';
  const t = (en, zh) => lang === 'zh' ? zh : en;
  const local = value => typeof value === 'string' ? value : (value?.[lang] || value?.en || '');
  const escape = value => String(value).replace(/[&<>"']/g, c => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const tr = value => escape(local(value));
  const external = 'target="_blank" rel="noopener noreferrer"';
  const link = (url, html, cls = '') =>
    `<a class="${cls}" href="${escape(url)}" ${external}>${html}</a>`;
  const rich = value => tr(value)
    .replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, `<a href="$2" ${external}>$1</a>`)
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  const list = items => `<ul>${items.map(i => `<li>${rich(i)}</li>`).join('')}</ul>`;
  const paperUrl = p => p.url || (p.arxiv && `https://arxiv.org/abs/${p.arxiv}`);
  const pdfUrl = p => p.pdf || (p.arxiv && `https://arxiv.org/pdf/${p.arxiv}`);
  const paperTitle = p => paperUrl(p) ? link(paperUrl(p), tr(p.title)) : tr(p.title);
  const venue = p => [tr(p.venue), p.year].filter(Boolean).join(' ');
  const filters = {
    mode: 'any',
    expanded: false,
    topics: new Set(),
    years: new Set()
  };

  // All navigation and heading labels are generated from the same section list.
  const sections = () => [
    ['home', '', t('Homepage', '首页')],
    ['about', '👋', t('About Me', '关于我')],
    ['news', '🔥', t('News', '最新动态'), data.news.length],
    ['publications', '📝', pubTitle(), data.papers.length],
    ['applications', '💻', t('Projects', '项目'), data.applications.length],
    ['services', '📖', t('Services', '服务经历'), data.services.length],
    ['awards', '🎖️', t('Awards', '荣誉奖励'), data.awards.length]
  ].filter(s => s[3] !== 0);

  const paths = {
    email: '<rect x="1" y="4" width="22" height="16" rx="2"/><path d="m2 6 10 7L22 6" stroke="var(--panel)" stroke-width="1.7" fill="none"/>',
    scholar: '<path d="M0 10 12 1l12 9-4 3a9 9 0 0 0-16 0Z"/><circle cx="12" cy="16" r="7"/>',
    dblp: '<ellipse cx="12" cy="5" rx="9.5" ry="4"/><path d="M2.5 7.8c3 3.6 16 3.6 19 0v4.5c-3 4-16 4-19 0ZM2.5 14.2c3 3.6 16 3.6 19 0v4.6c-3 5.1-16 5.1-19 0Z"/>',
    github: '<path d="M12 .9a11.3 11.3 0 0 0-3.58 22c.56.1.78-.24.78-.54v-2.12c-3.16.68-3.83-1.34-3.83-1.34-.51-1.32-1.26-1.67-1.26-1.67-1.04-.71.08-.7.08-.7 1.15.08 1.75 1.18 1.75 1.18 1.02 1.74 2.67 1.24 3.32.95.1-.74.4-1.24.73-1.53-2.53-.28-5.19-1.26-5.19-5.62 0-1.24.45-2.26 1.18-3.06-.12-.29-.51-1.45.11-3.02 0 0 .96-.31 3.13 1.16a10.8 10.8 0 0 1 5.68 0c2.17-1.47 3.12-1.16 3.12-1.16.63 1.57.23 2.73.11 3.02.74.8 1.18 1.82 1.18 3.06 0 4.37-2.67 5.33-5.2 5.61.41.36.77 1.05.77 2.13v3.1c0 .3.2.65.78.54A11.3 11.3 0 0 0 12 .9Z"/>',
    openreview: '<path d="M3 2h12l4 4v4h-2V7h-4V4H5v16h6v2H3zM7 9h7v2H7zm0 4h4v2H7z"/><path fill-rule="evenodd" d="M10 17q7-11 14 0-7 11-14 0Zm4 0a3 3 0 1 0 6 0 3 3 0 1 0-6 0Z"/><circle cx="17" cy="17" r="1.6"/>',
    wechat: '<path d="M5 16C-4 10 2 2 9 2c4 0 8 2 9 6-7-1-12 4-10 9l-4 2Z"/><path d="M20 20c8-5 2-11-4-11s-10 7-4 11q3 2 6 1l3 2Z"/>',
    orcid: '<circle cx="12" cy="12" r="11"/><text x="4" y="16" font-size="12" fill="var(--panel)">iD</text>',
    linkedin: '<rect x="1" y="1" width="22" height="22" rx="3"/><text x="5" y="18" font-size="16" fill="var(--panel)">in</text>',
    xiaohongshu: '<path d="M1 3q6-1 10 2v17q-4-3-10-2Zm22 0q-6-1-10 2v17q4-3 10-2Z"/>',
    cv: '<text x="0" y="17.5" font-size="16" font-weight="800">CV</text>'
  };
  const icon = name => `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">${paths[name]}</svg>`;

  function renderProfile() {
    const contacts = [
      ['email', 'Email', data.email ? '#email' : ''],
      ['wechat', 'WeChat', data.wechat ? '#wechat' : ''],
      ['scholar', 'Google Scholar', data.scholar],
      ['dblp', 'DBLP', data.dblp],
      ['github', 'GitHub', data.github],
      ['openreview', 'OpenReview', data.openreview],
      ['linkedin', 'LinkedIn', data.linkedin],
      ['xiaohongshu', t('Xiaohongshu', '小红书'), data.xiaohongshu],
      ['orcid', 'ORCID', data.orcid],
      ['cv', t('CV', '简历'), data.cv || '#cv']
    ];
    const buttons = contacts.filter(([, , url]) => url).map(([key, label, url]) => {
      const html = icon(key) + `<span>${escape(label)}</span>`;
      if (url.startsWith('#')) return `<button type="button" class="contact" data-action="${key}">${html}</button>`;
      return link(url, html, 'contact ' + key);
    }).join('');
    $('#profile').innerHTML = `
      <a class="portrait" href="#home" aria-label="${t('Homepage', '首页')}">
        <img src="${escape(data.avatar)}" width="134" height="134" alt="${tr(data.name)}">
      </a>
      <div class="identity">
        <h1><a href="#home">${tr(data.name)}</a></h1>
        <div class="role">${tr(data.role)}</div>
        ${link(data.universityUrl, tr(data.university), 'school')}
      </div>
      <div class="contacts">${buttons}</div>`;
  }

  function updateTheme() {
    const dark = root.dataset.theme === 'dark';
    const button = $('#theme');
    const title = dark ? t('Use light theme', '切换到浅色') : t('Use dark theme', '切换到深色');
    button.setAttribute('aria-label', title);
    button.title = title;
    const symbol = dark
      ? '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19M5 19l1.4-1.4M17.6 6.4 19 5"/>'
      : '<path d="M20.8 13A9 9 0 0 1 11 3.2 9 9 0 1 0 20.8 13Z"/>';
    button.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${symbol}</svg>`;
  }

  let crossfade;
  let themeTimer;
  function switchTheme() {
    const theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    const apply = () => {
      root.dataset.theme = theme;
      try { localStorage.setItem('homepage-theme', theme); } catch {}
      updateTheme();
    };
    crossfade?.skipTransition();
    if (!allowMotion()) return apply();
    if (document.startViewTransition) {
      // Fade the whole page, including the canvas and gradient surfaces.
      crossfade = document.startViewTransition(apply);
    } else {
      root.classList.add('theme-fade');
      clearTimeout(themeTimer);
      apply();
      themeTimer = setTimeout(() => root.classList.remove('theme-fade'), 360);
    }
  }

  function renderNav() {
    const nav = $('#navigation');
    const shortLabels = {
      about: t('About', '关于我'),
      publications: t('Research', '论文')
    };
    nav.setAttribute('aria-label', t('Main navigation', '主导航'));
    nav.innerHTML = `
      <button type="button" id="menu" aria-controls="links" aria-expanded="false">
        <span aria-hidden="true">☰</span> ${t('Menu', '导航')}<small id="current-section" aria-hidden="true"></small>
      </button>
      <div id="links">
        ${sections().map(([id, , label]) => `<a href="#${id}">${shortLabels[id] || label}</a>`).join('')}
      </div>
      <div class="switches">
        <button id="theme" type="button"></button>
        <button type="button" id="language" lang="${t('zh-CN', 'en')}">${t('中文', 'English')}</button>
      </div>`;
    updateTheme();
  }

  function researchLinks() {
    const links = [];
    if (data.scholar) {
      const c = data.citations;
      const badge = c ? `<span class="stat" title="${t('As of ', '截至 ')}${escape(c.asOf)}">${icon('scholar')}Citations<b>${escape(c.total)}</b></span>` : '';
      links.push(link(data.scholar, 'Google Scholar' + badge));
    }
    if (data.github) {
      const badge = data.githubStars != null ? `<span class="stat">${icon('github')}Stars<b>${escape(data.githubStars)}</b></span>` : '';
      links.push(link(data.github, 'GitHub' + badge));
    }
    return links.length ? t(' For more information, see my ', '更多信息请见我的 ') +
      links.join(t(' and ', ' 和 ')) + t('.', '。') : '';
  }

  function formatDate(value, abbreviated = false) {
    const [year, month] = value.split('-');
    const months = (abbreviated
      ? 'Jan. Feb. Mar. Apr. May Jun. Jul. Aug. Sep. Oct. Nov. Dec.'
      : 'January February March April May June July August September October November December').split(' ');
    return month
      ? t(months[+month-1] + ' ' + year, year + ' 年 ' + Number(month) + ' 月')
      : t(year, year + ' 年');
  }

  function newsEntry(entry) {
    return `<li><time datetime="${escape(entry.date)}">[${formatDate(entry.date, true)}]</time> ${rich(entry)}</li>`;
  }

  function projectList() {
    return `<ul>${data.applications.map(project => {
      if (!project.number) return `<li>${rich(project)}</li>`;
      return `<li class="project">
        <strong class="project-title">${tr(project.title)}</strong>
        <div class="project-meta">
          <strong>${tr(project.role)}</strong>
          <span>${t('Project No.', '项目编号')} ${escape(project.number)}</span>
          <time datetime="${escape(project.date)}">${formatDate(project.date)}</time>
        </div>
        <div class="project-details">${rich(project)}</div>
      </li>`;
    }).join('')}</ul>`;
  }

  const pubTitle = () => t('Publications', '论文');
  const serviceList = () => data.services.map(s => `<h3>${tr(s.title)}</h3>${list(s.items)}`).join('');
  function renderContent() {
    const body = {
      about: () => `<p>${rich(data.about)}</p>
        <h3><span aria-hidden="true">🔍</span> ${t('Research Topics', '研究方向')}</h3>
        <p>${rich(data.research)}${researchLinks()}</p>`,
      news: () => `<div class="news-window" tabindex="0" role="region" aria-labelledby="news-title">
        <ul>${data.news.map(newsEntry).join('')}</ul></div>`,
      publications: renderPublicationSection,
      applications: projectList,
      services: serviceList,
      awards: () => list(data.awards)
    };
    const visits = data.visitors;
    $('#content').innerHTML = sections().slice(1).map(([id, emoji, label]) =>
      `<section id="${id}" aria-labelledby="${id}-title">
        <h2 id="${id}-title"><span aria-hidden="true">${emoji}</span> ${label}</h2>
        ${body[id]()}
      </section>`
    ).join('') + (visits?.image ? `<section id="visitors"><h2>👀 ${t('Visitors', '访客统计')}</h2>
        ${link(visits.url || visits.image, `<img loading="lazy" alt="${t('Visitor map', '访客地图')}" src="${escape(visits.image)}">`)}</section>` : '') +
      `<footer><span>© ${new Date().getFullYear()} ${tr(data.name)}</span>
        <a href="#home">${t('Back to top', '返回顶部')} ↑</a></footer>`;
    if (data.papers.length) applyFilters();
  }

  const tagLabel = key => tr(data.tags[key] || key);
  const tagButton = (type, key, label, count) => `
    <button type="button" class="chip" data-filter="${type}" data-value="${escape(key)}">
      ${label}${count == null ? '' : `<small>${count}</small>`}
    </button>`;

  function renderPublicationSection() {
    const all = data.papers.length;
    const counts = new Map();
    const years = new Map();
    for (const p of data.papers) {
      for (const tag of new Set(p.tags)) counts.set(tag, (counts.get(tag) || 0) + 1);
      if (p.year) years.set(p.year, (years.get(p.year) || 0) + 1);
    }
    const order = [...new Set([...Object.keys(data.tags), ...counts.keys()])];
    const topics = order.filter(key => counts.has(key)).map(key =>
      tagButton('topics', key, tagLabel(key), counts.get(key))).join('');
    const dates = [...years.keys()].sort((a,b) => b-a).map(y => tagButton('years', y, y, years.get(y))).join('');
    const quick = [
      ['', t('All', '全部'), all],
      ['first', t('First Author', '第一作者'), counts.get('first')],
      ['ccf-a', tagLabel('ccf-a'), counts.get('ccf-a')]
    ].filter(([, , count]) => count).map(([key, label, count]) =>
      tagButton('quick', key, label, count)).join('');
    const mode = t('Match', '组合方式');
    return `<div class="filters">
      <div class="filter-bar">
        <div class="chip-row quick-filters" role="group" aria-label="${t('Quick filters', '快捷筛选')}">${quick}</div>
        <div class="filter-tools">
          <span role="status" id="summary"></span>
          <button type="button" class="text-button" id="more-filters" aria-controls="advanced-filters"
            aria-expanded="${filters.expanded}">${t('More Filters', '更多筛选')}</button>
        </div>
      </div>
      <div id="advanced-filters" ${filters.expanded ? '' : 'hidden'}>
        <div class="chip-row modes" role="group" aria-label="${mode}">
          <strong>${mode}</strong>
          ${tagButton('mode', 'any', t('Any (Union)', '任一（并集）'))}
          ${tagButton('mode', 'all', t('All (Intersection)', '全部（交集）'))}
        </div>
        <p>${t('Choose Any to match at least one topic or year. Choose All to require every selected topic and, if specified, one of the selected years.', '选择并集时，匹配任一标签或年份即可。选择交集时，论文须符合全部已选标签和任一已选年份。')}</p>
        <h3 id="topics-label">${t('Filter by topic', '按标签筛选')}</h3>
        <div class="chip-row" role="group" aria-labelledby="topics-label">
          ${tagButton('topics', '', t('All Topics', '全部标签'), all)}${topics}
        </div>
        <h3 id="years-label">${t('Filter by year', '按年份筛选')}</h3>
        <div class="chip-row" role="group" aria-labelledby="years-label">
          ${tagButton('years', '', t('All Years', '全部年份'), all)}${dates}
        </div>
      </div>
    </div>
    <div class="papers" tabindex="0" role="region" aria-label="${pubTitle()}">
      ${data.papers.map(paperMarkup).join('')}
    </div>
    <p class="no-papers" hidden>${t('No papers match this combination. Try another topic or year.', '没有符合当前条件的论文，请更换标签或年份。')}</p>
    <div class="author-note"></div>`;
  }

  function authorLine(p) {
    const authors = local(p.authors);
    const chinese = /[\u4e00-\u9fff]/.test(authors);
    return authors.split(',').map(a => {
      const name = a.trim().replace(/[*#]+$/, '');
      const marks = a.trim().slice(name.length);
      const text = [data.name.en, data.name.zh].includes(name) ? `<strong>${escape(name)}</strong>` : escape(name);
      return text + (marks ? `<sup>${escape(marks)}</sup>` : '');
    }).join(chinese ? '、' : ', ');
  }

  function paperMarkup(p) {
    const details = [
      ['PDF', pdfUrl(p)], ['Code', p.code], ['BibTeX', '#bib'], ['Blog', p.blog], ['OpenReview', p.openreview]
    ].filter(([,url]) => url).map(([label,url]) => url === '#bib'
      ? `<button type="button" class="action" data-action="bib">BibTeX</button>`
      : link(url, label, 'action')).join('');
    const status = p.tags.includes('preprint') ? t('Preprint', '预印本') : t('Accepted', '已录用');
    return `<article class="paper" data-paper="${escape(p.id)}">
      ${p.image ? `<button class="figure" type="button" data-action="figure" aria-label="${t('Enlarge figure for ', '放大图片 ')}${tr(p.name)}">
        <img src="${escape(p.thumbnail || p.image)}" alt="${tr(p.imageAlt || p.name)}" loading="lazy">
        <span>${tr(p.venue)}</span></button>` : ''}
      <div class="paper-content">
        <h3>${paperTitle(p)}</h3>
        <div class="authors">${authorLine(p)}</div>
        <div class="conference">${tr(p.conference)}, ${p.year}.</div>
        <div class="paper-topics">${p.tags.map(key => tagButton('topics', key, tagLabel(key))).join('')}</div>
        <div class="paper-actions">${details}
          <span>${venue(p)} · ${status}</span>
        </div>
      </div>
    </article>`;
  }

  function matches(p) {
    const { topics, years, mode } = filters;
    const yearMatch = years.has(String(p.year));
    if (mode === 'all') {
      return (!years.size || yearMatch) && [...topics].every(tag => p.tags.includes(tag));
    }
    return (!topics.size && !years.size) || yearMatch || p.tags.some(tag => topics.has(tag));
  }

  function setFiltersExpanded(expanded) {
    filters.expanded = expanded;
    $('#more-filters').setAttribute('aria-expanded', String(expanded));
    $('#advanced-filters').hidden = !expanded;
    updateNav();
  }

  function applyFilters() {
    const visible = data.papers.filter(matches);
    const ids = new Set(visible.map(p => p.id));
    document.querySelectorAll('.paper').forEach(el => { el.hidden = !ids.has(el.dataset.paper); });
    // A quick filter is active only when it exactly describes the full selection.
    const { topics, years } = filters;
    document.querySelectorAll('.chip').forEach(el => {
      const {filter, value} = el.dataset;
      let active;
      if (filter === 'quick') {
        active = !years.size && (value ? topics.size === 1 && topics.has(value) : !topics.size);
      } else if (filter === 'mode') {
        active = filters.mode === value;
      } else {
        active = value ? filters[filter].has(value) : !filters[filter].size;
      }
      el.setAttribute('aria-pressed', String(active));
    });
    $('#more-filters').classList.toggle('custom', !$('.quick-filters [aria-pressed="true"]'));
    const all = data.papers.length;
    const n = visible.length;
    $('#summary').textContent = t(`Showing ${n} of ${all} papers`, `显示 ${n} 篇，共 ${all} 篇论文`);
    $('.no-papers').hidden = n !== 0;
    $('.papers').hidden = !n;
    $('.papers').scrollTop = 0;
    const authors = visible.map(p => local(p.authors)).join('');
    $('.author-note').textContent = [
      authors.includes('*') && t('* Equal contribution', '* 共同第一作者'),
      authors.includes('#') && t('# Corresponding author', '# 通讯作者')
    ].filter(Boolean).join('  ·  ');
  }

  function filterPapers(button) {
    const {filter, value} = button.dataset;
    if (filter === 'mode') filters.mode = value;
    else if (filter === 'quick') {
      filters.topics.clear();
      filters.years.clear();
      if (value) filters.topics.add(value);
    } else {
      const set = filters[filter];
      if (!value) set.clear();
      else if (set.has(value)) set.delete(value);
      else set.add(value);
    }
    applyFilters();
    if (button.closest('.paper')) {
      const matching = [...document.querySelectorAll('#advanced-filters [data-filter="topics"]')]
        .find(b => b.dataset.value === value);
      setFiltersExpanded(true);
      matching?.focus({preventScroll: true});
      $('.filters').scrollIntoView({block: 'start'});
    }
    updateNav();
  }

  function bibtex(p) {
    if (p.bibtex) return p.bibtex;
    const authors = local(p.authors).replace(/[*#]/g, '').split(/,\s*/).join(' and ');
    const preprint = p.tags.includes('preprint');
    const field = preprint ? 'journal' : 'booktitle';
    const venue = preprint ? `arXiv preprint arXiv:${p.arxiv}` : local(p.conference);
    return `@${preprint ? 'article' : 'inproceedings'}{${p.id}${p.year},
  title = {{${local(p.title)}}},
  author = {${authors}},
  ${field} = {${venue}},
  year = {${p.year}},
  url = {${paperUrl(p)}}
}`;
  }

  function cvContent() {
    return `<article class="cv-sheet">
      <h1>${tr(data.name)}</h1>
      <p>${tr(data.role)} · ${tr(data.university)}</p>
      <p class="cv-links">${[
        [data.email && 'mailto:' + data.email, data.email], [data.scholar, 'Google Scholar'],
        [data.dblp, 'DBLP'], [data.openreview, 'OpenReview'], [data.github, 'GitHub']
      ].filter(([url]) => url).map(([url,caption]) => link(url, escape(caption))).join(' · ')}</p>
      <h2>${t('Education', '教育经历')}</h2><p>${rich(data.education || data.about)}</p>
      <h2>${t('Research interests', '研究方向')}</h2><p>${rich(data.research)}</p>
      ${data.papers.length ? `<h2>${pubTitle()}</h2>
        <ol>${data.papers.map(p => `<li><span class="paper-title">${paperTitle(p)}</span>
          <em>[${venue(p)}]</em><br>${authorLine(p)}</li>`).join('')}</ol>` : ''}
      ${data.applications.length ? `<h2>${t('Projects', '项目')}</h2>${projectList()}` : ''}
      ${data.services.length === 1 ? `<h2>${tr(data.services[0].title)}</h2>${list(data.services[0].items)}` :
        data.services.length ? `<h2>${t('Services', '服务经历')}</h2>${serviceList()}` : ''}
      ${data.awards.length ? `<h2>${t('Awards', '荣誉奖励')}</h2>${list(data.awards)}` : ''}
    </article>`;
  }

  function showDialog(action, paper) {
    const isContact = action === 'email' || action === 'wechat';
    let heading, body;
    if (action === 'figure') {
      heading = tr(paper.name);
      body = `<img class="large-figure" src="${escape(paper.image)}" alt="${tr(paper.imageAlt || paper.title)}">
        <div class="figure-caption"><p>${paperTitle(paper)}</p>
          ${link(paper.image, t('Open full size ↗', '查看原图 ↗'), 'action')}</div>`;
    } else if (action === 'bib') {
      heading = `BibTeX · ${tr(paper.name)}`;
      const text = bibtex(paper);
      body = `<pre id="bibtext" data-copy-source tabindex="0">${escape(text)}</pre>
        <div class="dialog-controls"><button class="action" type="button" id="copy">${t('Copy BibTeX','复制 BibTeX')}</button>
        <a class="action" download="${escape(paper.id)}.bib" href="data:text/plain;charset=utf-8,${encodeURIComponent(text)}">${t('Download .bib','下载 .bib')}</a>
        <span id="copy-status" role="status"></span></div>`;
    } else if (action === 'cv') {
      heading = t('Curriculum Vitae', '学术简历');
      body = `<button type="button" id="print" class="action">${t('Print / Save PDF','打印 / 保存 PDF')}</button>${cvContent()}`;
    } else if (isContact) {
      const email = action === 'email';
      heading = email ? t('Email Address', '邮箱地址') : t('WeChat ID', '微信号');
      const copyLabel = email ? t('Copy Email', '复制邮箱') : t('Copy ID', '复制微信号');
      body = `<div class="dialog-controls">
        <span data-copy-source>${tr(data[action])}</span>
        <button class="action" type="button" id="copy">${copyLabel}</button>
      </div>
      <p id="copy-status" role="status"></p>`;
    } else return;
    dialog.className = action + '-dialog';
    if (isContact) dialog.classList.add('contact-dialog');
    dialog.innerHTML = `<div class="dialog-bar"><h2 id="dialog-title">${heading}</h2>
      <button type="button" class="close" autofocus aria-label="${t('Close', '关闭')}">×</button></div>${body}`;
    dialog.showModal();
    dialog.scrollTop = 0;
    $('.close').onclick = () => dialog.close();
    if ($('#print')) $('#print').onclick = () => window.print();
    if ($('#copy')) $('#copy').onclick = async () => {
      const source = dialog.querySelector('[data-copy-source]');
      const status = $('#copy-status');
      status.textContent = '';
      try {
        await navigator.clipboard.writeText(source.textContent);
      } catch {
        if (!dialog.open || !source.isConnected) return;
        const selection = window.getSelection();
        selection.selectAllChildren(source);
        let copied = false;
        try { copied = document.execCommand('copy'); } catch {}
        if (!copied) {
          status.textContent = t('Copy the selected text manually.', '请手动复制选中的内容。');
          return;
        }
        selection.removeAllRanges();
      }
      status.textContent = t('Copied!', '已复制');
    };
  }

  function setMenu(open) {
    $('#menu').setAttribute('aria-expanded', String(open));
    $('#navigation').classList.toggle('expanded', open);
  }
  // Each section enters once. Content stays visible if observation is unavailable.
  const seen = new Set();
  const entrances = new Set();
  const observer = 'IntersectionObserver' in window && new IntersectionObserver(entries => {
    for (const {target, isIntersecting} of entries) {
      if (!isIntersecting || !target.isConnected) continue;
      observer.unobserve(target);
      seen.add(target.id);
      if (!allowMotion() || !target.animate) continue;
      const animation = target.animate([
        { opacity: 0, transform: 'translateY(14px)' },
        { opacity: 1, transform: 'none' }
      ], { duration: 480, easing: 'cubic-bezier(.2,.7,.25,1)' });
      entrances.add(animation);
      animation.onfinish = animation.oncancel = () => entrances.delete(animation);
    }
  }, {rootMargin: '0px 0px 12px'});

  function watchSections() {
    if (!observer) return;
    observer.disconnect();
    for (const section of document.querySelectorAll('#content > section')) {
      if (section.getBoundingClientRect().top < innerHeight) seen.add(section.id);
      else if (!seen.has(section.id)) observer.observe(section);
    }
  }

  function stopTransitions() {
    if (allowMotion()) return;
    crossfade?.skipTransition();
    for (const animation of entrances) animation.cancel();
    root.classList.remove('theme-fade');
  }
  new MutationObserver(stopTransitions).observe(root, {attributes: true, attributeFilter: ['data-motion-paused']});
  reducedMotion.addEventListener('change', stopTransitions);

  let navFrame = 0;
  function scheduleNav() {
    if (!navFrame) navFrame = requestAnimationFrame(updateNav);
  }
  function updateNav() {
    navFrame = 0;
    const links = [...document.querySelectorAll('#links a')];
    const maxScroll = Math.max(0, root.scrollHeight - root.clientHeight);
    const progress = maxScroll ? Math.max(0, Math.min(1, scrollY / maxScroll)) : 0;
    readingProgress.style.transform = `scaleX(${progress})`;
    const percent = String(Math.round(progress * 100));
    if (readingProgress.getAttribute('aria-valuenow') !== percent) {
      readingProgress.setAttribute('aria-valuenow', percent);
    }
    const publications = $('#publications');
    if (publications) {
      // Use the real heading position, which varies with screen size and language.
      const distance = Math.max(1, publications.offsetTop - 90);
      const depth = Math.min(1, Math.max(0, scrollY / distance));
      const alpha = 1 - .73 * depth * depth * (3 - 2 * depth);
      const value = String(+alpha.toFixed(3));
      if (ocean.style.opacity !== value) ocean.style.opacity = value;
    }
    // Reserve a little scroll distance for each short section near the footer.
    const line = Math.max(94, Math.min(170, innerHeight * .21));
    const step = Math.min(148, innerHeight * .18, maxScroll / (links.length + 1));
    let active = links[0];
    if (scrollY > 8) {
      for (let i = 1; i < links.length; i++) {
        const sectionTop = $(links[i].hash).offsetTop;
        const latest = maxScroll - step * (links.length - 1 - i);
        if (scrollY + 1 >= Math.min(sectionTop - line, latest)) active = links[i];
      }
      // Several anchor links can land at the same scroll limit on a tall screen.
      const target = links.find(link => link.hash === location.hash);
      if (target) {
        const section = $(target.hash);
        const top = section.offsetTop - scrollY;
        const anchor = parseFloat(getComputedStyle(section).scrollMarginTop);
        if (Math.abs(top - anchor) < 2 || (maxScroll - scrollY < 2 && top >= 48)) active = target;
      }
    }
    // The desktop pill starts with About. The mobile menu also includes Home.
    if (!mobile.matches && active === links[0]) active = links[1];
    const previous = $('#links [aria-current]');
    if (previous !== active) {
      previous?.removeAttribute('aria-current');
      active.setAttribute('aria-current', 'location');
      $('#current-section').textContent = active === links[0] ? '' : active.textContent;
    }
    if (!mobile.matches) {
      const style = $('#links').style;
      const x = active.offsetLeft, w = active.offsetWidth;
      if (style.getPropertyValue('--nav-x') !== x + 'px') style.setProperty('--nav-x', x + 'px');
      if (style.getPropertyValue('--nav-width') !== w + 'px') style.setProperty('--nav-width', w + 'px');
    }
  }
  function render() {
    root.lang = t('en', 'zh-CN');
    document.title = local(data.name) + ' | ' + local(data.university);
    $('.skip').textContent = t('Skip to content', '跳至正文');
    readingProgress.setAttribute('aria-label', t('Reading progress', '阅读进度'));
    renderProfile();
    renderNav();
    renderContent();
    watchSections();
    updateNav();
  }
  function switchLanguage() {
    const active = scrollY <= 8 ? '#home' : $('#links [aria-current]').hash;
    const top = $(active).getBoundingClientRect().top;
    const newsScroll = $('.news-window')?.scrollTop;
    const paperScroll = $('.papers')?.scrollTop;
    lang = t('zh', 'en');
    const url = new URL(location.href);
    url.searchParams.set('lang', lang);
    try { history.replaceState(null, '', url); } catch { /* Local files may restrict history. */ }
    render();
    if ($('.news-window')) $('.news-window').scrollTop = newsScroll;
    if ($('.papers')) $('.papers').scrollTop = paperScroll;
    if (active !== '#home') window.scrollBy({top: $(active).getBoundingClientRect().top - top, behavior: 'instant'});
    $('#language').focus({preventScroll: true});
  }

  document.addEventListener('click', event => {
    const btn = event.target.closest('button');
    if (btn?.id === 'menu') {
      setMenu(btn.getAttribute('aria-expanded') !== 'true');
      return;
    }
    setMenu(false);
    if (btn?.id === 'theme') switchTheme();
    else if (btn?.id === 'language') switchLanguage();
    else if (btn?.id === 'more-filters') setFiltersExpanded(!filters.expanded);
    else if (btn?.dataset.filter) filterPapers(btn);
    else if (btn?.dataset.action) {
      const id = btn.closest('.paper')?.dataset.paper;
      showDialog(btn.dataset.action, data.papers.find(p => p.id === id));
    }
    if (event.target === dialog) {
      const rect = dialog.getBoundingClientRect();
      if (event.clientX < rect.left || event.clientX > rect.right ||
          event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
    }
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && $('#navigation').classList.contains('expanded')) {
      setMenu(false);
      $('#menu').focus();
    }
  });
  mobile.addEventListener('change', () => setMenu(false));
  window.addEventListener('hashchange', scheduleNav);
  window.addEventListener('resize', scheduleNav);
  window.addEventListener('scroll', scheduleNav, {passive:true});
  render();
  if ('ResizeObserver' in window) new ResizeObserver(scheduleNav).observe($('.layout'));
  document.fonts?.ready.then(scheduleNav);
  window.addEventListener('load', () => {
    const target = document.getElementById(location.hash.slice(1));
    if (target) target.scrollIntoView({behavior: 'instant'});
    updateNav();
  });
})();
