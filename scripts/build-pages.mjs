import fs from 'node:fs';
import path from 'node:path';

const distDir = path.resolve(import.meta.dirname, '..', 'dist');
const rootHtmlPath = path.join(distDir, 'index.html');

if (!fs.existsSync(rootHtmlPath)) {
  throw new Error('dist/index.html not found. Run vite build first.');
}

const rootHtml = fs.readFileSync(rootHtmlPath, 'utf8');

const pages = [
  {
    side: 'bhavya',
    folders: ['Bhavya', 'bhavya'],
    title: 'Bhavya &amp; Rajvi — Wedding Invitation',
    description:
      'With the blessings of our families, enter your name to open your personalized wedding invitation for Bhavya and Rajvi.',
  },
  {
    side: 'rajvi',
    folders: ['Rajvi', 'rajvi'],
    title: 'Rajvi &amp; Bhavya — Wedding Invitation',
    description:
      'With the blessings of our families, enter your name to open your personalized wedding invitation for Rajvi and Bhavya.',
  },
];

// Discover Vite-hashed WebP assets so direct subfolder links (/Bhavya/, /Rajvi/)
// start downloading every stationery frame & monogram straight from HTML <head>.
const distAssetsDir = path.join(distDir, 'assets');
const hashedPreloads = fs.existsSync(distAssetsDir)
  ? fs
      .readdirSync(distAssetsDir)
      .filter((name) => /\.(?:webp)$/i.test(name))
      .sort()
      .map((name) => {
        const high = /^(?:cover_arch|rb_monogram)-/i.test(name);
        return `  <link rel="preload" as="image" href="../assets/${name}"${high ? ' fetchpriority="high"' : ''} />`;
      })
  : [];

const publicCouplePreloads = [
  '1N5A1365_Large_e2cf0eb7.webp',
  '1N5A1188_Large_844122a0.webp',
]
  .filter((name) => fs.existsSync(path.join(distAssetsDir, 'aistudio', name)))
  .map((name) => `  <link rel="preload" as="image" href="../assets/aistudio/${name}" />`);

const subUrlPreloadBlock = [...hashedPreloads, ...publicCouplePreloads].join('\n');

for (const page of pages) {
  let html = rootHtml
    // Rewrite relative root asset URLs so subfolder pages resolve ../assets/... cleanly
    .replace(/(href|src)=("|')\.\/([^"']+)\2/g, '$1=$2../$3$2')
    .replace(/<title>[\s\S]*?<\/title>/i, `<title>${page.title}</title>`)
    .replace(
      /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i,
      `<meta name="description" content="${page.description}" />`
    )
    .replace(
      /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:title" content="${page.title}" />`
    )
    .replace(
      /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:description" content="${page.description}" />`
    )
    .replace(
      '</head>',
      `${subUrlPreloadBlock ? `${subUrlPreloadBlock}\n` : ''}  <script>window.__INVITE_SIDE__=${JSON.stringify(page.side)};</script>\n  </head>`
    );

  for (const folder of page.folders) {
    const outDir = path.join(distDir, folder);
    fs.mkdirSync(outDir, { recursive: true });
    fs.writeFileSync(path.join(outDir, 'index.html'), html, 'utf8');
  }
}

console.log('Generated subfolder pages: dist/Bhavya/index.html, dist/Rajvi/index.html (plus lowercase aliases).');
