/* Everything here is an extra: each page reads in full without it. */
{
  const root = document.documentElement;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  /* ── theme, hue, and the screens that follow both ── */
  const HUES = { 41: 'orange', 68: 'amber', 155: 'green', 195: 'teal', 272: 'indigo', 350: 'pink' };
  let hue = 41;
  const shots = () => {
    const mode = root.dataset.theme === 'dark' ? 'dark' : 'light';
    for (const img of $$('[data-shot]')) img.src = `${img.dataset.base}${img.dataset.shot}-${hue}-${mode}.webp`;
  };
  shots();
  $('#mode').addEventListener('click', () => {
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    root.dataset.theme = next;
    try { localStorage.setItem('bloom-theme', next); } catch {}
    shots();
  });
  const paint = (h) => {
    hue = h;
    root.style.setProperty('--brand-h', hue);
    root.style.setProperty('--brand-c', hue === 272 ? 0.2 : 0.165);
    for (const o of $$('.swatches button')) o.setAttribute('aria-pressed', +o.dataset.hue === hue);
    const out = $('.hue output');
    if (out) out.textContent = `--brand-h: ${hue};  /* ${HUES[hue]} */`;
    shots();
  };
  for (const b of $$('.swatches button')) b.addEventListener('click', () => {
    paint(+b.dataset.hue);
    try { sessionStorage.setItem('bloom-hue', hue); } catch { /* private window */ }
  });
  /* The colour you picked comes along to the other pages, for this visit. */
  try { const h = +sessionStorage.getItem('bloom-hue'); if (h in HUES && h !== hue) paint(h); } catch { /* private window */ }

  /* ── menu ── */
  const menu = $('#menu'), nav = $('.bar nav');
  const setMenu = (open) => { nav.classList.toggle('open', open); menu.setAttribute('aria-expanded', open); };
  menu.addEventListener('click', (e) => { e.stopPropagation(); setMenu(!nav.classList.contains('open')); });
  document.addEventListener('click', () => setMenu(false));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });

  /* ── copy ── */
  const copy = async (text, label) => {
    const was = label.dataset.was ??= label.textContent;
    try { await navigator.clipboard.writeText(text); label.textContent = 'Copied'; } catch { label.textContent = 'Select it'; }
    setTimeout(() => { label.textContent = was; }, 1600);
  };
  for (const b of $$('.copy')) b.addEventListener('click', () => copy(b.dataset.copy, $('b', b)));
  for (const b of $$('.codebox button')) b.addEventListener('click', () => copy($('code', b.parentElement).textContent, b));

  /* ── the garden turns by itself now and then, while it is on screen ── */
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const garden = $('.hero .garden, .hero .art');
  if (garden && !calm) {
    let seen = true;
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; });
    io.observe(garden);
    const turns = $$('.turn', garden);
    setInterval(() => {
      if (!seen || document.hidden) return;
      const t = turns[Math.floor(Math.random() * turns.length)];
      t.classList.add('on');
      setTimeout(() => t.classList.remove('on'), 1400);
    }, 650);
  }

  /* ── three mistakes ── */
  const no = $('.no');
  if (no) {
    const tabs = $$('[role=tab]', no), panels = $$('[role=tabpanel]', no);
    const pick = (i, focus) => {
      tabs.forEach((t, k) => { t.setAttribute('aria-selected', k === i); t.tabIndex = k === i ? 0 : -1; });
      panels.forEach((p, k) => { p.hidden = k !== i; });
      if (focus) tabs[i].focus();
    };
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => pick(i));
      t.addEventListener('keydown', (e) => {
        const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
        if (d) { e.preventDefault(); pick((i + d + tabs.length) % tabs.length, true); }
      });
    });
    for (const p of panels) {
      const b = $('button', p);
      b.addEventListener('click', () => {
        const fix = b.dataset.fixed !== 'yes';
        b.dataset.fixed = fix ? 'yes' : '';
        b.textContent = fix ? 'Break it again' : 'Fix it';
        for (const el of $$('[data-when]', p)) el.hidden = (el.dataset.when === 'fixed') !== fix;
      });
    }
  }

  /* ── the composer ── */
  const compose = $('.compose');
  if (compose) {
    const box = (n) => $(`input[value=${n}]`, compose), out = $('pre', compose);
    const draw = (e) => {
      const on = (n) => box(n).checked;
      /* The admin and assistant layers bring sign-in with them. */
      if (e?.target.value === 'auth' && !on('auth')) box('admin').checked = box('assistant').checked = false;
      if (on('admin') || on('assistant')) box('auth').checked = true;
      const flags = ['auth', 'admin', 'assistant', 'desktop', 'mobile'].filter(on)
        .filter((f) => f !== 'auth' || !(on('admin') || on('assistant'))).map((f) => ` --${f}`).join('');
      const lines = [`npx @bloomneo/bloom@next create my-app${flags}`, 'cd my-app'];
      if (on('auth')) lines.push('npx prisma db push', 'npm run db:seed');
      if (on('admin')) lines.push('npm run db:seed:admin');
      lines.push(on('desktop') ? 'npm run dev:desktop' : 'npm run dev');
      if (on('mobile')) lines.push('npm run mobile:ios');
      out.textContent = lines.join('\n');
    };
    compose.addEventListener('change', draw);
    draw();
    const b = $('.term button', compose);
    b.addEventListener('click', () => copy(out.textContent, b));
  }

  /* ── one query, three people ── */
  const ten = $('.tenants');
  if (ten) for (const b of $$('.who button', ten)) b.addEventListener('click', () => {
    for (const o of $$('.who button', ten)) o.setAttribute('aria-pressed', o === b);
    for (const r of $$('[data-rows]', ten)) r.hidden = r.dataset.rows !== b.dataset.who;
  });

  /* ── the uikit settings ── */
  const play = $('.play');
  if (play) {
    const f = (n) => $(`[name=${n}]`, play), s = $('.sample', play);
    const FONTS = { 'Bricolage Grotesque': 'var(--display)', Inter: 'var(--sans)', Georgia: 'Georgia, serif', 'JetBrains Mono': 'var(--mono)' };
    const draw = () => {
      const h = f('hue').value, r = f('corner').value, b = f('size').value, font = f('font').value;
      for (const [k, v] of [['h', h], ['r', `${r}px`], ['b', `${b}px`], ['font', FONTS[font]]]) s.style.setProperty(`--p-${k}`, v);
      $('pre', play).textContent = `:root {\n  --color-primary: oklch(0.512 0.165 ${h});\n  --radius-md: ${r}px;\n  --spacing-button: ${b}px;\n  --heading-font: '${font}';\n}`;
    };
    play.addEventListener('input', draw);
    $('form', play).addEventListener('submit', (e) => e.preventDefault());
    draw();
  }

  /* ── where you are on a package page ── */
  const toc = $('.toc');
  if (toc) {
    const links = $$('a', toc), at = new Map(links.map((a) => [a.hash.slice(1), a]));
    const spy = new IntersectionObserver((es) => {
      const e = es.find((x) => x.isIntersecting);
      if (!e) return;
      for (const a of links) a.classList.remove('on');
      const a = at.get(e.target.id);
      a.classList.add('on');
      if (toc.scrollWidth > toc.clientWidth) toc.scrollTo({ left: a.offsetLeft - 20 });
    }, { rootMargin: '-25% 0px -70% 0px' });
    addEventListener('scroll', () => { if (scrollY < 200) { for (const a of links) a.classList.remove('on'); toc.scrollLeft = 0; } }, { passive: true });
    for (const id of at.keys()) spy.observe(document.getElementById(id));
  }
}
