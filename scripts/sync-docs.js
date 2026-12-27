#!/usr/bin/env node
/**
 * Copies the guides of appkit, uikit and bloom into this site, so that people
 * and AI agents can read them at dev.bloomneo.com.
 *
 *   node scripts/sync-docs.js                 # the release named in REF below
 *   node scripts/sync-docs.js v6.0.0          # another git tag
 *
 * It reads a git tag, never the working folders: a package folder may be on a
 * branch with work that is not released. The repos are looked for beside this
 * one and in ~/vc/production; BLOOM_PACKAGES_DIR overrides that.
 */
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const REF = process.argv[2] || 'v6.0.0-rc.5';
// The GitHub branch that links to files not copied here should open.
const BRANCH = /-(rc|beta|alpha)\b/.test(REF) ? 'next' : 'main';
const ROOT = path.resolve(__dirname, '..');

const FILES = {
  appkit: ['llms.txt', 'AGENTS.md', 'MIGRATION-6.md'],
  uikit: ['llms.txt', 'AGENTS.md', 'MIGRATION-6.md',
    'skills/bloomneo-uikit/SKILL.md', 'skills/bloomneo-uikit/rules/theming.md'],
  bloom: ['llms.txt', 'AGENTS.md', 'MIGRATION-6.md'],
};

const candidates = [
  process.env.BLOOM_PACKAGES_DIR,
  path.resolve(ROOT, '..'),
  path.resolve(ROOT, '../../../production'),
].filter(Boolean);
const packages = candidates.find((dir) =>
  Object.keys(FILES).every((pkg) => fs.existsSync(path.join(dir, pkg))));
if (!packages) {
  console.error('Could not find the appkit, uikit and bloom repos. Looked in:');
  for (const dir of candidates) console.error(`  ${dir}`);
  console.error('Set BLOOM_PACKAGES_DIR to the folder that holds them.');
  process.exit(1);
}

/** A relative link to a file that is not copied here goes to GitHub instead. */
function fixLinks(text, pkg, file) {
  return text.replace(/\]\((?!https?:|mailto:|#)([^)\s]+)\)/g, (whole, target) => {
    const [link, hash] = target.split('#');
    const wanted = path.posix.normalize(path.posix.join(path.posix.dirname(file), link));
    if (FILES[pkg].includes(wanted)) return whole;
    return `](https://github.com/bloomneo/${pkg}/blob/${BRANCH}/${wanted}${hash ? `#${hash}` : ''})`;
  });
}

console.log(`Reading ${REF} from ${packages}`);
let changed = 0;
for (const [pkg, files] of Object.entries(FILES)) {
  for (const file of files) {
    // Throws, and stops here, when the tag or the file does not exist.
    const source = execFileSync('git', ['-C', path.join(packages, pkg), 'show', `${REF}:${file}`], { encoding: 'utf8' });
    const text = fixLinks(source, pkg, file);
    const target = path.join(ROOT, pkg, file);
    const same = fs.existsSync(target) && fs.readFileSync(target, 'utf8') === text;
    if (!same) {
      fs.mkdirSync(path.dirname(target), { recursive: true });
      fs.writeFileSync(target, text);
      changed++;
    }
    console.log(`${same ? 'same   ' : 'updated'}  ${pkg}/${file}`);
  }
}
console.log(`${changed} file(s) updated.`);
