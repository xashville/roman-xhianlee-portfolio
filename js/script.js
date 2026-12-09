(() => {
  'use strict';

  const DATA_URL = 'data/portfolio.json'; // relative path: works on GitHub Pages subpaths

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

  /* Creates elements safely (textContent only, never innerHTML). */
  function el(tag, attrs = {}, children = []) {
    const node = document.createElement(tag);
    Object.entries(attrs).forEach(([key, value]) => {
      if (value === undefined || value === null) return;
      if (key === 'text') node.textContent = value;
      else if (key === 'class') node.className = value;
      else node.setAttribute(key, value);
    });
    children.forEach((child) => node.append(child));
    return node;
  }

  const chips = (items = []) => items.map((item) => el('li', { text: item }));

  /* ---------- 1. Fetch, check, parse ---------- */
  async function loadPortfolio() {
    const response = await fetch(DATA_URL);
    if (!response.ok) {
      throw new Error(`The file ${DATA_URL} could not be loaded (HTTP ${response.status}).`);
    }
    const data = await response.json();
    return data;
  }

  /* ---------- 2. Rendering (everything comes from the JSON object) ---------- */
  function renderHero(info) {
    $('#brand').textContent = info.siteTitle ?? 'Portfolio';
    $('#hero-eyebrow').textContent = info.eyebrow ?? '';
    $('#hero-name').textContent = info.headline ?? info.name;
    $('#hero-role').textContent = info.role ?? '';
    $('#hero-tagline').textContent = info.tagline ?? '';

    const cta = $('#hero-cta');
    cta.textContent = info.ctaText ?? 'View my profile';
    cta.href = info.ctaLink ?? '#about';

    const cta2 = $('#hero-cta2');
    cta2.textContent = info.secondaryCtaText ?? 'Email me';
    cta2.href = `mailto:${info.email ?? ''}`;

    const img = $('#hero-img');
    img.src = info.profileImage ?? '';
    img.alt = info.profileAlt ?? `Portrait of ${info.name}`;

    document.title = `${info.name} | ${info.siteTitle ?? 'Portfolio'}`;
  }

  function renderAbout(info) {
    const about = info.about ?? {};
    $('#about-intro').textContent = about.intro ?? '';
    $('#about-background').textContent = about.background ?? '';
    $('#about-goals').textContent = about.goals ?? '';

    $('#personal-info').replaceChildren(
      ...(info.details ?? []).map((detail) =>
        el('div', {}, [el('dt', { text: detail.label }), el('dd', { text: detail.value })]))
    );

    $('#interest-list').replaceChildren(...chips(about.interests));

    $('#hobby-list').replaceChildren(
      ...(about.hobbies ?? []).map((hobby) =>
        el('article', {}, [el('h4', { text: hobby.title }), el('p', { text: hobby.description })]))
    );
  }

  function renderSkills(skills = []) {
    $('#skills-list').replaceChildren(
      ...skills.map((group) =>
        el('article', { class: 'skill-group' }, [
          el('h3', { text: group.category }),
          el('ul', { class: 'chips' }, chips(group.items))
        ])
      )
    );
  }

  function renderProjects(projects = []) {
    $('#project-list').replaceChildren(
      ...projects.map((project) => {
        const technologies = project.technologies ?? [];
        const card = el('article', { class: 'project-card' }, [
          el('img', {
            src: project.image,
            alt: project.imageAlt ?? `Preview of ${project.title}`,
            width: '800',
            height: '500',
            loading: 'lazy'
          }),
          el('div', { class: 'card-body' }, [
            el('h3', { text: project.title }),
            el('p', { text: project.description }),
            el('ul', { class: 'chips' }, chips(technologies)),
            el('a', {
              href: project.link,
              target: '_blank',
              rel: 'noopener noreferrer',
              'aria-label': `View ${project.title} (opens in a new tab)`,
              text: 'View project'
            })
          ])
        ]);
        card.dataset.tech = JSON.stringify(technologies);
        return card;
      })
    );
    renderProjectFilters(projects);
  }

  /* Interaction: project filter built from the technologies in the JSON */
  function renderProjectFilters(projects) {
    const box = $('#project-filters');
    const count = $('#projects-count');
    const technologies = [...new Set(projects.flatMap((p) => p.technologies ?? []))]
      .sort((a, b) => a.localeCompare(b));

    const makeButton = (label, value) => el('button', {
      type: 'button',
      class: 'chip-btn',
      'data-filter': value,
      'aria-pressed': String(value === 'all'),
      text: label
    });

    box.replaceChildren(makeButton('All', 'all'), ...technologies.map((t) => makeButton(t, t)));
    count.textContent = `Showing ${projects.length} of ${projects.length} projects`;

    box.addEventListener('click', (event) => {
      const button = event.target.closest('button[data-filter]');
      if (!button) return;
      $$('button', box).forEach((b) => b.setAttribute('aria-pressed', String(b === button)));

      const filter = button.dataset.filter;
      let shown = 0;
      $$('.project-card').forEach((card) => {
        const visible = filter === 'all' || JSON.parse(card.dataset.tech).includes(filter);
        card.hidden = !visible;
        if (visible) shown += 1;
      });
      count.textContent = `Showing ${shown} of ${projects.length} projects`;
    });
  }

  function renderEducation(education = []) {
    $('#education-list').replaceChildren(
      ...education.map((record) => {
        const details = [
          el('strong', { text: record.program }),
          document.createTextNode(` — ${record.institution}`)
        ];
        if (record.description) details.push(el('p', { text: record.description }));
        return el('li', {}, [el('span', { class: 'years', text: record.years }), el('div', {}, details)]);
      })
    );
  }

  function renderContact(info, socialLinks = []) {
    $('#contact-message').textContent = info.contactMessage ?? '';

    const email = $('#contact-email');
    email.textContent = info.email ?? '';
    email.href = `mailto:${info.email ?? ''}`;

    $('#social-links').replaceChildren(
      ...socialLinks.map((link) =>
        el('li', {}, [
          el('a', {
            class: 'btn btn-ghost',
            href: link.url,
            target: '_blank',
            rel: 'noopener noreferrer',
            'aria-label': `${link.label} (opens in a new tab)`,
            text: link.label
          })
        ])
      )
    );
  }

  function renderFooter(info) {
    $('#footer-text').textContent =
      `© ${new Date().getFullYear()} ${info.footerName ?? info.name}. Built with HTML, CSS and JavaScript.`;
  }

  /* ---------- 3. Interactive features ---------- */

  /* Feature: dark / light mode (remembers the choice) */
  function setupTheme() {
    const button = $('#theme-toggle');
    const root = document.documentElement;

    const apply = (theme) => {
      root.dataset.theme = theme;
      button.setAttribute('aria-label', theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
    };

    let saved = null;
    try { saved = localStorage.getItem('theme'); } catch { /* storage unavailable */ }
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    apply(saved ?? (prefersDark ? 'dark' : 'light'));

    button.addEventListener('click', () => {
      const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
      apply(next);
      try { localStorage.setItem('theme', next); } catch { /* ignore */ }
    });
  }

  /* Feature: mobile menu */
  function setupMenu() {
    const button = $('#menu-toggle');
    const nav = $('#site-nav');
    const setOpen = (open) => {
      nav.classList.toggle('open', open);
      button.setAttribute('aria-expanded', String(open));
    };
    button.addEventListener('click', () => setOpen(button.getAttribute('aria-expanded') !== 'true'));
    nav.addEventListener('click', (event) => { if (event.target.closest('a')) setOpen(false); });
    document.addEventListener('keydown', (event) => { if (event.key === 'Escape') setOpen(false); });
  }

  /* Feature: scroll progress bar */
  function setupScrollProgress() {
    const bar = $('.scroll-progress');
    const update = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.transform = `scaleX(${max > 0 ? window.scrollY / max : 0})`;
    };
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    update();
  }

  /* Feature: cursor glow (mouse devices only, skipped for reduced motion) */
  function setupCursorGlow() {
    const glow = $('.cursor-glow');
    const fine = window.matchMedia('(pointer: fine)').matches;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!fine || reduce) return;

    window.addEventListener('pointermove', (event) => {
      glow.classList.add('on');
      glow.style.transform = `translate3d(${event.clientX}px, ${event.clientY}px, 0)`;
    }, { passive: true });
    document.addEventListener('pointerleave', () => glow.classList.remove('on'));
  }

  /* Feature: click ripple */
  function setupClickEffects() {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    document.addEventListener('click', (event) => {
      const ripple = el('span', { class: 'ripple', 'aria-hidden': 'true' });
      ripple.style.left = `${event.clientX}px`;
      ripple.style.top = `${event.clientY}px`;
      ripple.addEventListener('animationend', () => ripple.remove());
      document.body.append(ripple);
    });
  }

  /* Feature: bouncy background. The blobs follow the pointer with a spring
     (so they overshoot and wobble) and get pushed away when you click. */
  function setupBlobBounce() {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const strengths = [90, 170, 120]; // how far each blob follows the pointer (px)
    const blobs = $$('.bg span').map((node, i) => ({
      node, strength: strengths[i] ?? 100, x: 0, y: 0, vx: 0, vy: 0, tx: 0, ty: 0
    }));

    window.addEventListener('pointermove', (event) => {
      const nx = event.clientX / window.innerWidth - 0.5;
      const ny = event.clientY / window.innerHeight - 0.5;
      blobs.forEach((b) => { b.tx = nx * b.strength * 2; b.ty = ny * b.strength * 2; });
    }, { passive: true });

    document.addEventListener('click', (event) => {
      blobs.forEach((b) => {
        const rect = b.node.getBoundingClientRect();
        const dx = rect.left + rect.width / 2 - event.clientX;
        const dy = rect.top + rect.height / 2 - event.clientY;
        const length = Math.hypot(dx, dy) || 1;
        b.vx += (dx / length) * 22;
        b.vy += (dy / length) * 22;
      });
    });

    const STIFFNESS = 0.035;
    const DAMPING = 0.07;
    function tick() {
      if (!document.hidden) {
        blobs.forEach((b) => {
          b.vx += (b.tx - b.x) * STIFFNESS - b.vx * DAMPING;
          b.vy += (b.ty - b.y) * STIFFNESS - b.vy * DAMPING;
          b.x += b.vx;
          b.y += b.vy;
          b.node.style.transform = `translate3d(${b.x.toFixed(1)}px, ${b.y.toFixed(1)}px, 0)`;
        });
      }
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  /* Feature: highlight the nav link of the section in view */
  function setupActiveNav() {
    const links = $$('.site-nav a');
    const byId = new Map(links.map((a) => [a.getAttribute('href').slice(1), a]));
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        links.forEach((a) => a.removeAttribute('aria-current'));
        byId.get(entry.target.id)?.setAttribute('aria-current', 'true');
      });
    }, { rootMargin: '-40% 0px -55% 0px' });
    $$('main section[id]').forEach((section) => observer.observe(section));
  }

  /* ---------- 4. Start ---------- */
  async function init() {
    setupTheme();
    setupMenu();
    setupScrollProgress();
    setupCursorGlow();
    setupClickEffects();
    setupBlobBounce();

    const status = $('#status');
    const errorBox = $('#error');

    try {
      const data = await loadPortfolio();

      renderHero(data.personalInfo);
      renderAbout(data.personalInfo);
      renderSkills(data.skills);
      renderProjects(data.projects);
      renderEducation(data.education);
      renderContact(data.personalInfo, data.socialLinks);
      renderFooter(data.personalInfo);

      $('#content').hidden = false;
      setupActiveNav();
    } catch (error) {
      console.error(error);
      $('#error-message').textContent = error.message;
      errorBox.hidden = false;
    } finally {
      status.hidden = true;
    }
  }

  document.addEventListener('DOMContentLoaded', init);
})();