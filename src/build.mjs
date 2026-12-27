/**
 * Builds the pages of dev.bloomneo.com from the files beside this one.
 *
 *   node src/build.mjs
 *
 * Edit src/, never the built index.html files. `scripts/sync-docs.js` copies the
 * packages' own guides (llms.txt, AGENTS.md, MIGRATION-6.md).
 */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';

/* At 6.0.0: set VERSION to '6.0.0' and TAG to ''. The notes go away by themselves. */
const VERSION = '6.0.0-rc.5';
const TAG = '@next';
const RC = VERSION.includes('-');

const read = (f) => readFileSync(new URL(f, import.meta.url), 'utf8');
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const plain = (s) => s.replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();

/* ── the mosaic: the pattern every new Bloom app starts with ─────────────── */
const SHAPES = [
  'M0 0h5a5 5 0 0 1 5 5v5h-5a5 5 0 0 1-5-5z',
  'M0 0a10 10 0 0 1 10 10h-10z',
  'M2.5 2.5a2.5 2.5 0 0 1 5 0a2.5 2.5 0 0 1 0 5a2.5 2.5 0 0 1-5 0a2.5 2.5 0 0 1 0-5z',
  'M0 0a5 5 0 0 1 0 10z',
  'M5 0a5 5 0 0 1 0 10a5 5 0 0 1 0-10z',
];
const PAIRS = [['f1', 'fp'], ['fs', 'f1'], ['f2', 'fs'], ['fp', 'f3'], ['f5', 'f2'], ['f3', 'f4']];
const cell = (x, y, t, inner) => `<g transform="translate(${x * 10} ${y * 10})"><g class="tile" style="--t:${t}">${inner}</g></g>`;
const turned = (deg, path, fill) => `<g transform="rotate(${deg} 5 5)"><g class="turn"><rect width="10" height="10" fill="transparent"/><path class="${fill}" d="${SHAPES[path]}"/></g></g>`;

const mosaic = (cols, rows, cls = 'art', seed = 0) => {
  let out = '';
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    const a = x + seed, [tile, shape] = PAIRS[(a * 2 + y * 3 + ((a * y) % 2)) % 6];
    out += cell(x, y, x + y, `<rect width="10.05" height="10.05" class="${tile}"/>${turned(((a * 5 + y * 3) % 4) * 90, (a * 3 + y * 2 + ((a + y) % 3)) % 5, shape)}`);
  }
  return `<svg class="${cls}" aria-hidden="true" viewBox="0 0 ${cols * 10} ${rows * 10}" preserveAspectRatio="xMidYMid slice">${out}</svg>`;
};
/* Every column grows from the ground and ends in a flower. */
const garden = (heights) => {
  const max = Math.max(...heights), flowers = [[2, 'f1'], [4, 'f3'], [2, 'fw'], [0, 'f5']];
  const out = heights.flatMap((h, x) => Array.from({ length: h }, (_, up) => {
    const top = up === h - 1, [tile, leaf] = PAIRS[(x * 2 + up * 3) % 6], [flower, colour] = flowers[x % 4];
    return cell(x, max - 1 - up, up * 3 + x * 0.35, top ? turned(0, flower, colour)
      : `<rect width="10.05" height="10.05" class="${tile}"/>${turned(((x + up) % 4) * 90, (x + up * 2) % 5, leaf)}`);
  })).join('');
  return `<svg class="garden" aria-hidden="true" viewBox="0 0 ${heights.length * 10} ${max * 10}" preserveAspectRatio="xMaxYMax slice">${out}</svg>`;
};
const shape = (n, tile, fill, deg = 0) => `<svg aria-hidden="true" viewBox="0 0 10 10"><rect width="10" height="10" class="${tile}"/><path class="${fill}" transform="rotate(${deg} 5 5)" d="${SHAPES[n]}"/></svg>`;

const PETAL = 'M0,0 C12,-18 12,-50 0,-66 C-12,-50 -12,-18 0,0';
const LOGO = `<svg viewBox="0 0 100 100" aria-hidden="true"><g transform="translate(50 76)" class="f1"><path d="${PETAL}" transform="rotate(-40) scale(.68)" fill-opacity=".72"/><path d="${PETAL}" transform="rotate(40) scale(.68)" fill-opacity=".72"/><path d="${PETAL}" transform="scale(.94)"/></g><circle cx="50" cy="86" r="5.5" fill="currentColor"/></svg>`;

/* ── code ────────────────────────────────────────────────────────────────── */
const KEYWORDS = /^(import|export|from|const|let|await|async|return|default|if|for|new|throw|type|function|null|true|false|instanceof|typeof|npm|npx|cd)$/;
const paint = (code, lang) => {
  const comment = lang === 'bash' || lang === 'yaml' ? /#[^\n]*/ : /\/\/[^\n]*|\/\*[\s\S]*?\*\//;
  const re = new RegExp(`(${comment.source})|('(?:[^'\\n\\\\]|\\\\.)*'|"(?:[^"\\n\\\\]|\\\\.)*"|\`[^\`]*\`)|(<\\/?[A-Za-z][\\w.]*|\\/?>(?=\\s|$|<))|([A-Za-z_$@-][\\w$-]*)(?=(\\()?)`, 'g');
  let out = '', at = 0, m;
  while ((m = re.exec(code))) {
    out += esc(code.slice(at, m.index));
    const cls = m[1] ? 'tc' : m[2] ? 'ts' : m[3] ? 'tn' : KEYWORDS.test(m[4]) && !/[./]/.test(code[m.index - 1] ?? '') ? 'tk' : m[5] ? 'tf' : lang === 'css' && m[4].startsWith('--') ? 'tn' : '';
    out += cls ? `<span class="${cls}">${esc(m[0])}</span>` : esc(m[0]);
    at = re.lastIndex;
  }
  return out + esc(code.slice(at));
};
const unesc = (s) => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&');

/* ── the frame of every page ─────────────────────────────────────────────── */
const PAGES = [['bloom', 'Bloom'], ['appkit', 'AppKit'], ['uikit', 'UIKit'], ['philosophy', 'Philosophy']];
const RC_NOTE = RC ? `Version 6 is a release candidate. Keep <code>${TAG}</code> in the commands: without it, npm installs the older stable version, which works differently.` : '';
const copyBox = (cmd, label = 'Copy') => `<button class="copy" type="button" data-copy="${esc(cmd).replace(/"/g, '&quot;')}"><span>${esc(cmd)}</span><b>${label}</b></button>`;

function frame({ slug, title, description, body, ld = [] }) {
  const up = slug === '404' ? '/' : slug ? '../' : '';
  const home = up || './';
  const url = `https://dev.bloomneo.com/${slug && slug !== '404' ? `${slug}/` : ''}`;
  return `<!DOCTYPE html>
<!-- Built by src/build.mjs. Edit src/, then run it. -->
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<meta name="description" content="${description}">
${slug === '404' ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${url}">`}
<meta property="og:type" content="website">
<meta property="og:site_name" content="Bloomneo Framework">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${description}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="https://dev.bloomneo.com/assets/og-image.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Bloomneo: designed for AI to write, built for you to control">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${up}favicon.svg" type="image/svg+xml">
<link rel="preload" href="${up}assets/fonts/bricolage-grotesque-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${up}assets/site.css">
<script>try{var t=localStorage.getItem('bloom-theme');if(t==='dark')document.documentElement.dataset.theme=t;var h=sessionStorage.getItem('bloom-hue');if(h){var s=document.documentElement.style;s.setProperty('--brand-h',+h);s.setProperty('--brand-c',h==='272'?.2:.165)}}catch(e){}</script>
<script src="${up}assets/site.js" defer></script>
${ld.map((x) => `<script type="application/ld+json">${JSON.stringify(x).replace(/</g, '\\u003c')}</script>`).join('\n')}
</head>
<body>
<a class="skip" href="#main">Skip to the page</a>
<header class="bar"><div class="bar-in">
<a class="brand" href="${home}">${LOGO}<span>Bloomneo <i>Framework</i></span></a>
<nav aria-label="Pages">${PAGES.map(([s, n]) => `<a href="${up}${s}/"${s === slug ? ' aria-current="page"' : ''}>${n}</a>`).join('')}<a href="https://github.com/bloomneo">GitHub</a></nav>
<button class="icon-btn" id="mode" type="button" aria-label="Switch between light and dark"><svg class="moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.800 9.800z"/></svg><svg class="sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.900 4.900l1.400 1.400M17.700 17.700l1.400 1.400M2 12h2M20 12h2M4.900 19.100l1.400-1.400M17.700 6.300l1.400-1.400"/></svg></button>
<button class="icon-btn menu-btn" id="menu" type="button" aria-label="Menu" aria-expanded="false"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 8h16M4 16h16"/></svg></button>
</div></header>
<main id="main">
${body}
</main>
${slug === '404' ? '' : `<footer>
<div class="foot">
<div><h2>Start with something that holds</h2><div class="row">${copyBox(`npx @bloomneo/bloom${TAG} create my-app`)}</div></div>
<div><h3>Build</h3><ul><li><a href="${up}bloom/">Bloom</a></li><li><a href="${up}appkit/">AppKit</a></li><li><a href="${up}uikit/">UIKit</a></li><li><a href="${up}bloom/#upgrade">Upgrade to 6</a></li></ul></div>
<div><h3>For AI agents</h3><ul><li><a href="${up}llms.txt">llms.txt</a></li><li><a href="${up}bloom/AGENTS.md">Bloom rules</a></li><li><a href="${up}appkit/AGENTS.md">AppKit rules</a></li><li><a href="${up}uikit/skills/bloomneo-uikit/SKILL.md">UIKit rulebook</a></li></ul></div>
<div><h3>Bloomneo</h3><ul><li><a href="${up}philosophy/">Philosophy</a></li><li><a href="https://github.com/bloomneo">GitHub</a></li><li><a href="https://www.npmjs.com/org/bloomneo">npm</a></li><li>MIT licence</li></ul></div>
</div>
${garden([1, 2, 1, 1, 2, 1, 3, 2, 1, 2, 1, 1, 2, 3, 2, 1, 2, 1, 1, 2, 1, 2, 3, 2, 1, 2, 1, 1])}
</footer>`}
</body>
</html>
`;
}

/* ── questions ───────────────────────────────────────────────────────────── */
const faqLd = (html) => {
  const q = [...html.matchAll(/<summary>([\s\S]*?)<\/summary>\s*<div(?: class="[^"]*")?>([\s\S]*?)<\/div>/g)];
  return { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: q.map(([, a, b]) => ({ '@type': 'Question', name: plain(a), acceptedAnswer: { '@type': 'Answer', text: plain(b) } })) };
};

/* ── {{pieces}} the pages use ────────────────────────────────────────────── */
const LAYERS = [
  ['', 'The base', 'Website and API in one project, pages from files', 0, 'f1', 'fs'],
  ['auth', 'Sign-in', 'Passwords, authenticator codes, Google, Microsoft, Apple', 2, 'f2', 'f3'],
  ['admin', 'Admin console', 'Overview, users, demo clients, audit log, settings', 4, 'f1', 'f4'],
  ['assistant', 'Claude and ChatGPT', 'People use the app from their own assistant', 1, 'f5', 'f2'],
  ['desktop', 'Desktop', 'An app for Mac, Windows and Linux', 3, 'f3', 'f4'],
  ['mobile', 'Phone', 'An app for iPhone and Android', 0, 'fp', 'f3'],
];
const BELIEF = 'AI can write an app in an afternoon. Keeping it safe, consistent and easy to change for the next ten years is the framework’s job.';
const make = (up) => ({
  belief: `<p class="display belief">${BELIEF.split(' ').map((w, i) => `<span style="--w:${i}">${w}</span>`).join(' ')}</p>`,
  VERSION, TAG,
  rc: RC_NOTE,
  heroGarden: garden([1, 1, 2, 1, 2, 1, 1, 2, 3, 2, 1, 2, 3, 2, 4, 3, 5, 4, 3, 5, 6, 4, 6, 7]),
  shape: (n, a, b, d) => shape(+n, a, b, +d || 0),
  mosaic: (c, r, s) => mosaic(+c, +r, 'art', +s || 0),
  copy: (...cmd) => copyBox(cmd.join(' ')),
  shot: (name, ...alt) => `<img ${name.startsWith('p-') ? 'width="640" height="1313"' : 'class="shot" width="1600" height="1000"'} loading="lazy" decoding="async" data-base="${up}assets/shots/" data-shot="${name}" src="${up}assets/shots/${name}-41-light.webp" alt="${alt.join(' ')}">`,
  compose: `<div class="compose">
<div class="layers">${LAYERS.map(([v, n, d, sh, a, b]) => `<label>${v ? `<input type="checkbox" value="${v}"${v === 'auth' || v === 'admin' ? ' checked' : ''}>` : '<input type="checkbox" checked disabled>'}${shape(sh, a, b)}<strong>${n}</strong><small>${d}</small></label>`).join('')}</div>
<div class="term"><pre aria-live="polite">npx @bloomneo/bloom${TAG} create my-app --admin</pre><button type="button">Copy the commands</button></div>
</div>`,
});
const fill = (html, up) => {
  const p = make(up);
  return html.replace(/\{\{(\w+)(?: ([^}]*))?\}\}/g, (_, k, args) => {
    if (!(k in p)) throw new Error(`No piece called ${k}`);
    return typeof p[k] === 'function' ? p[k](...(args ?? '').split(' ')) : p[k];
  });
};
/* <pre><code class="language-x"> becomes coloured, copyable code. */
const code = (html) => html
  .replace(/<pre><code class="language-(\w+)">([\s\S]*?)<\/code><\/pre>/g, (_, l, c) => `<div class="codebox" tabindex="-1"><pre tabindex="0"><code>${paint(unesc(c), l)}</code></pre><button type="button">Copy</button></div>`)
  .replace(/<pre class="line"( data-when="\w+")?( hidden)?>([\s\S]*?)<\/pre>/g, (_, w = '', h = '', c) => `<pre${w}${h} tabindex="0">${unesc(c).trim().split('\n').map((l) => (/^[-+] /.test(l) ? `<span class="${l[0] === '-' ? 'ln-bad' : 'ln-good'}">${paint(l.slice(2), 'ts')}</span>` : paint(l.replace(/^ {2}/, ''), 'ts'))).join('\n')}</pre>`)
  .replace(/<summary>([\s\S]*?)<\/summary>/g, '<summary><span>$1</span></summary>')
  /* Short names in code stay on one line: `--auth` never breaks after the dashes. */
  .replace(/<code>([^<\s]{1,26})<\/code>/g, '<code class="nb">$1</code>')
  .replace(/<table>/g, '<div class="table"><table>').replace(/<\/table>/g, '</table></div>');

const save = (slug, page) => {
  const file = slug === '404' ? '../404.html' : slug ? `../${slug}/index.html` : '../index.html';
  if (slug && slug !== '404') mkdirSync(new URL(`../${slug}/`, import.meta.url), { recursive: true });
  writeFileSync(new URL(file, import.meta.url), frame({ slug, ...page }));
  console.log(file.slice(3));
};

/* ── pages ───────────────────────────────────────────────────────────────── */
const org = { '@type': 'Organization', name: 'Bloomneo', url: 'https://dev.bloomneo.com/', logo: 'https://dev.bloomneo.com/favicon.svg', sameAs: ['https://github.com/bloomneo'] };

const home = code(fill(read('home.html'), ''));
save('', {
  title: 'Bloomneo: designed for AI to write, built for you to control',
  description: 'An open framework for business apps on web, desktop and phone, from one codebase. AI writes freely, and the rules that matter are checked by the compiler, the database and one command.',
  body: home,
  ld: [{ '@context': 'https://schema.org', ...org }, faqLd(home)],
});
save('philosophy', {
  title: 'Philosophy: why Bloomneo says no',
  description: 'AI writes more code than anyone can read. What Bloomneo promises, who it is for, how we decide what goes in, and who should use something else.',
  body: code(fill(read('philosophy.html'), '../')),
});
save('404', { title: 'Page not found: Bloomneo', description: 'This page does not exist.', body: fill(read('404.html'), '/') });

const DOCS = {
  bloom: {
    title: 'Bloom: one codebase for web, desktop and phone',
    description: 'Creates business apps for web, desktop and phone from one codebase, and checks that they stay safe: every route says who may call it, and every customer’s data stays apart.',
    h1: 'Build it once.<br>Ship it to web, desktop and phone.', art: 1, on: 'on-pine',
    p: 'Bloom creates a business app on AppKit and UIKit, then keeps it honest. One command fails when a route has no auth decision or a customer’s table is not protected.',
    cmd: `npx @bloomneo/bloom${TAG} create my-app`, agent: 'bloom/llms.txt',
  },
  appkit: {
    title: 'AppKit: the building blocks of every business app',
    description: 'Sign-in, keeping customers apart, errors, logs, jobs, email and files for a Node.js business app. AI writes the app; AppKit keeps these the same in every one.',
    h1: 'The building blocks of every business app', art: 4, on: 'on-c4',
    p: 'AI writes the app. AppKit keeps the parts that have to be right the same in every one: sign-in, keeping customers apart, errors, logs, jobs, email and files.',
    cmd: `npm install @bloomneo/appkit${TAG}`, agent: 'appkit/llms.txt',
  },
  uikit: {
    title: 'UIKit: let AI design freely, keep every page consistent',
    description: 'Design settings, a check that fails on a stray colour, and accessible React controls. AI designs each app its own way; UIKit keeps every page of it consistent. For Laravel, Next.js, and React with Vite.',
    h1: 'Design freely. Stay consistent.', art: 8, on: 'on-c5',
    p: 'An AI agent can design a good page. It can’t make the fortieth page match the first, keep dark mode working, or make a dialog work with a keyboard. UIKit does those three and leaves the design to you.',
    cmd: `npx @bloomneo/uikit${TAG}`, agent: 'uikit/skills/bloomneo-uikit/SKILL.md',
  },
};
for (const [slug, d] of Object.entries(DOCS)) {
  const html = code(fill(read(`${slug}.html`), '../'));
  const nav = [...html.matchAll(/<section id="([^"]+)" data-nav="([^"]+)">/g)];
  const agent = `Read https://dev.bloomneo.com/${d.agent} before you write any code with @bloomneo/${slug}, and follow it.`;
  save(slug, {
    title: d.title, description: d.description,
    ld: [{ '@context': 'https://schema.org', '@type': 'SoftwareSourceCode', name: `@bloomneo/${slug}`, version: VERSION, description: d.description, url: `https://dev.bloomneo.com/${slug}/`, codeRepository: `https://github.com/bloomneo/${slug}`, programmingLanguage: 'TypeScript', license: 'https://opensource.org/licenses/MIT', author: org }, faqLd(html)],
    body: `<div class="hero hero-doc ${d.on}">
<div class="hero-text"><p class="pkg">@bloomneo/${slug} <b>${VERSION}</b></p><h1>${d.h1}</h1><p>${d.p}</p>
<div class="row">${copyBox(d.cmd)}<button class="copy agent" type="button" data-copy="${agent}"><span>Building with an AI agent?</span><b>Copy its prompt</b></button></div></div>
<div class="art-box">${mosaic(5, 6, 'art', d.art)}</div>
</div>
<div class="wrap doc">
<nav class="toc" aria-label="On this page">${nav.map(([, id, n]) => `<a href="#${id}">${n}</a>`).join('')}</nav>
<div class="docs">${RC ? `<div class="rc"><p>${RC_NOTE}</p></div>` : ''}${html}</div>
</div>`,
  });
}
