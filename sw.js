/* Service worker do Rumo · CARTOGRIM: app offline + cache das imagens de satélite */
const VERSION = 'cc-v84';
const SHELL = [
  './icons/rumo-180-v2.png', './icons/rumo-192-v2.png', './icons/rumo-512-v2.png',
  './icons/icon-maskable-192.png',
  './icons/icon-maskable-512.png',
  './fonts/archivo-latin-wdth-normal.woff2',
  './lib/leaflet-rotate.js',
  './', 'index.html', 'privacidade.html', 'style.css?v=cc-v84', 'app.js?v=cc-v84', 'guia.js?v=cc-v84', 'dossie.js?v=cc-v84', 'manifest.webmanifest',
  'icons/icon.svg', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png',
  'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css',
  'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js',
  'https://cdnjs.cloudflare.com/ajax/libs/proj4js/2.9.0/proj4.js',
  'https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js',
  'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js',
  'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js',
  'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js',
];
const TILE_HOSTS = ['server.arcgisonline.com', 'tile.openstreetmap.org'];
const FONT_HOSTS = ['fonts.googleapis.com', 'fonts.gstatic.com'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== VERSION && k !== 'cc-tiles' && k !== 'cc-fonts').map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const req = e.request; if (req.method !== 'GET') return;
  const url = new URL(req.url);

  // Data da imagem de satélite: só rede
  if (url.pathname.endsWith('/identify')) return;

  // Imagens de mapa: cache primeiro, guarda o que for vendo
  if (TILE_HOSTS.some((h) => url.hostname.endsWith(h))) {
    e.respondWith(caches.open('cc-tiles').then(async (c) => {
      // o parâmetro blankTile não entra na chave: as imagens guardadas pelas versões anteriores continuam valendo
      const chave = req.url.replace('?blankTile=false', '');
      let hit = await c.match(chave);
      // versões anteriores guardavam também o quadro cinza "Map data not yet available" (sempre 2521 bytes)
      if (hit && chave !== req.url && +url.pathname.split('/tile/')[1]?.split('/')[0] > 12 && (await hit.clone().blob()).size === 2521) { c.delete(chave); hit = null; }
      // pedido com CORS (minimapa da foto) não pode receber cópia "opaca": busca de novo na rede
      if (hit && !(req.mode === 'cors' && hit.type === 'opaque')) return hit;
      try {
        const r = await fetch(req);
        if (r.ok || r.type === 'opaque') c.put(chave, r.clone());
        return r;
      } catch (err) { return new Response('', { status: 504 }); }
    }));
    return;
  }
  // Fontes: cache primeiro (funcionam sem internet depois da 1ª vez)
  if (FONT_HOSTS.some((h) => url.hostname.endsWith(h))) {
    e.respondWith(caches.open('cc-fonts').then(async (c) => {
      const hit = await c.match(req); if (hit) return hit;
      try { const r = await fetch(req); if (r.ok || r.type === 'opaque') c.put(req, r.clone()); return r; } catch (err) { return new Response('', { status: 504 }); }
    }));
    return;
  }
  // Busca de endereço e WMS: só rede
  if (url.hostname.includes('nominatim') || url.hostname.includes('incra')) return;

  // App: rede primeiro (pega sempre a versão nova); sem sinal, usa a cópia guardada
  e.respondWith(caches.open(VERSION).then(async (c) => {
    const guardado = await c.match(req, { ignoreSearch: true }) || (req.mode === 'navigate' ? await c.match('index.html') : null);
    const rede = fetch(req, { cache: 'no-cache' }).then((r) => { if (r.ok) c.put(req, r.clone()); return r; });
    if (!guardado) { // primeira vez: só a rede resolve
      try { return await rede; } catch (err) { return new Response('Sem conexão. Abra o Rumo uma vez com internet.', { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } }); }
    }
    // com cópia guardada: tenta a rede por até 3 s (sinal fraco no campo); se não vier, abre a cópia
    const espera = new Promise((res) => setTimeout(() => res(null), 3000));
    try {
      const r = await Promise.race([rede, espera]);
      if (r && r.ok) return r;
    } catch (err) { /* sem rede */ }
    rede.catch(() => {}); // se chegar depois, atualiza a cópia para a próxima abertura
    return guardado;
  }));
});
