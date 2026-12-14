// Gera docs/assets/hld.html (visão geral da arquitetura para o README) e renderiza hld-light.png e hld-dark.png.
// Uso: node docs/assets/build-hld.mjs   (precisa do Chrome instalado; CHROME=<caminho> para outro)
// Ícones de marca vêm do Simple Icons (cdn.simpleicons.org). Mover um bloco = redesenhar as setas em ARROWS.
import { writeFileSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const D = dirname(fileURLToPath(import.meta.url));
const W = 1200, H = 600;

// ---------- CONFIG ----------
const FRAME = { x: 330, y: 30, w: 770, h: 540, label: 'Docker Compose' };
// [cx, cy, slug do Simple Icons, cor, nome, posição do nome: below | above | right, linha extra]
const TILES = [
  [580, 150, 'nestjs', 'E0234E', 'finance-service', 'above'],
  [580, 450, 'nestjs', 'E0234E', 'users-service', 'below'],
  [580, 300, 'apachekafka', '231F20', 'Kafka', 'right', 'eventos + DLQ'],
  [840, 300, 'grafana', 'F46800', 'Observabilidade', 'right', 'OTel · Prometheus<br>Tempo · Loki · Grafana'],
  [1000, 150, 'postgresql', '4169E1', 'PostgreSQL finance', 'above'],
  [1000, 450, 'postgresql', '4169E1', 'PostgreSQL users', 'below'],
  [240, 470, 'googleplay', '414141', 'Google Play', 'below', 'assinatura + webhook'],
];
const ARROWS = [
  'M172 240 H420 V150 H526',   // app -> finance
  'M172 262 H420 V430 H526',   // app -> users
  'M580 398 V354',             // users -> Kafka
  'M580 248 V204',             // Kafka -> finance
  'M632 130 H946',             // finance -> Postgres
  'M632 470 H946',             // users -> Postgres
  'M632 185 H840 V246',        // finance -> observabilidade
  'M632 415 H840 V354',        // users -> observabilidade
];
const BOTH_WAYS = ['M526 475 H294']; // users <-> Google Play
// ---------- fim do CONFIG ----------

const tile = ([cx, cy, slug, color, name, pos, sub]) => {
  const s = 104;
  const label = `<div style="font-weight:700;font-size:17px">${name}</div>${sub ? `<div style="font-size:13px;color:var(--muted);margin-top:2px">${sub}</div>` : ''}`;
  const where = pos === 'right'
    ? `left:${cx + s / 2 + 14}px;top:${cy - 20}px;text-align:left;width:260px`
    : pos === 'above'
      ? `left:${cx - 120}px;bottom:${H - (cy - s / 2 - 12)}px;width:240px;text-align:center`
      : `left:${cx - 120}px;top:${cy + s / 2 + 12}px;width:240px;text-align:center`;
  return `<div class="t" style="left:${cx - s / 2}px;top:${cy - s / 2}px;background:color-mix(in srgb,#${color} 12%,var(--bg))">
<img src="https://cdn.simpleicons.org/${slug}/${color}" width="50" height="50" class="${color === '231F20' || color === '414141' ? 'inv' : ''}"></div>
<div class="nm" style="${where}">${label}</div>`;
};

const phone = `<svg width="70" height="124" viewBox="0 0 70 124"><rect x="2" y="2" width="66" height="120" rx="12" fill="var(--bezel)"/><rect x="7" y="7" width="56" height="110" rx="8" fill="var(--screen)"/>
<rect x="26" y="11" width="18" height="5" rx="2.5" fill="var(--bezel)"/><rect x="14" y="26" width="34" height="5" rx="1" fill="var(--bar)"/><rect x="14" y="36" width="42" height="4" rx="1" fill="var(--bar)"/><rect x="14" y="44" width="38" height="4" rx="1" fill="var(--bar)"/>
<rect x="24" y="62" width="32" height="14" rx="3" fill="#2F8A5B" opacity=".9"/><rect x="14" y="82" width="30" height="12" rx="3" fill="var(--bar)"/><rect x="26" y="108" width="18" height="3" rx="1.5" fill="var(--bar)"/></svg>`;

const html = `<!doctype html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Onest:wght@400;500;600;700;800&family=Oxanium:wght@600&display=swap" rel="stylesheet">
<script>if (location.search.includes("theme=dark")) document.documentElement.dataset.theme = "dark";</script>
<style>
:root{--bg:#FFFFFF;--line2:#CBD3DB;--ink:#1B2632;--muted:#4A5D72;--subtle:#677A8E;--arrow:#677A8E;--bezel:#1B2632;--screen:#E8EEF4;--bar:#CBD3DB}
[data-theme=dark]{--bg:#0D1117;--line2:#3D4752;--ink:#F0F3F6;--muted:#B6C1CC;--subtle:#8E9DAD;--arrow:#8E9DAD;--bezel:#4A5866}
[data-theme=dark] img.inv{filter:invert(1)}
*{box-sizing:border-box;margin:0}body{background:var(--bg);font-family:Onest,sans-serif;color:var(--ink)}
.eb{position:absolute;font-family:Oxanium;font-weight:600;font-size:13px;letter-spacing:.08em;text-transform:uppercase;color:var(--subtle)}
.t{position:absolute;width:104px;height:104px;border:1px solid var(--line2);border-radius:4px;display:flex;align-items:center;justify-content:center}
.nm{position:absolute;color:var(--ink);letter-spacing:-.01em;line-height:1.2}
</style></head><body>
<div style="width:${W}px;height:${H}px;position:relative;background:var(--bg)">
<div style="position:absolute;left:${FRAME.x}px;top:${FRAME.y}px;width:${FRAME.w}px;height:${FRAME.h}px;border:1px dashed var(--line2);border-radius:4px"></div>
<div class="eb" style="left:${FRAME.x + 18}px;top:${FRAME.y + 12}px">${FRAME.label}</div>
<svg style="position:absolute;left:0;top:0" width="${W}" height="${H}">
<defs><marker id="a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" style="fill:var(--arrow)"/></marker></defs>
<g fill="none" style="stroke:var(--arrow)" stroke-width="1.8">
${ARROWS.map(d => `<path d="${d}" marker-end="url(#a)"/>`).join('\n')}
${BOTH_WAYS.map(d => `<path d="${d}" marker-start="url(#a)" marker-end="url(#a)"/>`).join('\n')}
</g></svg>
<div style="position:absolute;left:101px;top:190px">${phone}</div>
<div class="nm" style="left:36px;top:326px;width:200px;text-align:center"><div style="font-weight:700;font-size:17px">App Android</div><div style="font-size:13px;color:var(--muted);margin-top:2px">React Native</div></div>
${TILES.map(tile).join('\n')}
</div></body></html>`;

writeFileSync(join(D, 'hld.html'), html);

const CHROME = process.env.CHROME || [
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
].find(existsSync);
for (const [theme, out] of [['light', 'hld-light.png'], ['dark', 'hld-dark.png']]) {
  execFileSync(CHROME, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=2',
    '--virtual-time-budget=6000', `--window-size=${W},${H}`, `--screenshot=${join(D, out)}`,
    `${pathToFileURL(join(D, 'hld.html')).href}?theme=${theme}`], { stdio: 'ignore' });
}
console.log('ok: hld-light.png e hld-dark.png. Abra os dois e confira.');
