/* SPDX-License-Identifier: AGPL-3.0-or-later
   Rumo · CARTOGRIM: caminho guiado do produtor ("Resolver meu CAR").
   Uma pendência por vez, correção só no trecho da divisa que entra no vizinho, antes e depois, arquivo para o SICAR.
   Usa as funções do app.js e precisa ser carregado depois dele. */

/* ---------------- regras de precisão ---------------- */
const GUIA_ACC_MAX = 15;      // leitura pior que isto não é gravada
const GUIA_LEITURA_S = 5;     // segundos parado em cada canto
const GUIA_PROF_RUIDO = 2;    // m: entrada menor que isto é diferença de desenho, não vira trecho
const GUIA_FIM_LONGE = 50;    // m: distância do ponto combinado que pede confirmação
// Margem de uma leitura. O dobro do erro informado pelo aparelho, com piso de 5 m no GPS do celular.
// A média de leituras seguidas não reduz a margem, porque o erro do GPS se repete de uma leitura para a outra.
const margemDe = (acc) => (acc < 1 ? Math.max(0.5, 2 * acc) : Math.max(5, 2 * acc));
const mTxt = (v) => (v >= 1000 ? `${fmt(v / 1000, 1)} km` : v < 1 ? `${Math.round(v * 100)} cm` : `${fmt(v, 0)} m`);

/* ---------------- geometria em metros, num plano local ---------------- */
function planoLocal(ll) {
  const kx = 111320 * Math.cos(ll[0] * Math.PI / 180), ky = 110574;
  return { xy: (p) => [(p[1] - ll[1]) * kx, (p[0] - ll[0]) * ky], ll: (q) => [ll[0] + q[1] / ky, ll[1] + q[0] / kx] };
}
function segmentosGeo(geo, pl) {
  const out = [];
  for (const pol of poligonosGeo(geo)) for (const r of pol) for (let i = 1; i < r.length; i++) {
    const a = pl.xy([r[i - 1][1], r[i - 1][0]]), b = pl.xy([r[i][1], r[i][0]]);
    if (a[0] !== b[0] || a[1] !== b[1]) out.push([a[0], a[1], b[0], b[1]]);
  }
  return out;
}
function dentroDe(p, segs) {
  let d = false;
  for (const s of segs) if ((s[1] > p[1]) !== (s[3] > p[1]) && p[0] < s[0] + (s[2] - s[0]) * (p[1] - s[1]) / (s[3] - s[1])) d = !d;
  return d;
}
function distSegs(p, segs) {
  let m = Infinity;
  for (const s of segs) {
    const dx = s[2] - s[0], dy = s[3] - s[1], q = dx * dx + dy * dy;
    const t = q ? Math.max(0, Math.min(1, ((p[0] - s[0]) * dx + (p[1] - s[1]) * dy) / q)) : 0;
    const d = Math.hypot(p[0] - s[0] - t * dx, p[1] - s[1] - t * dy); if (d < m) m = d;
  }
  return m;
}
const segsDaLinha = (pts) => pts.slice(1).map((p, i) => [pts[i][0], pts[i][1], p[0], p[1]]);
function amostras(pts, passo) { // pontos ao longo de uma linha, a cada "passo" metros, com os vértices
  const out = [pts[0]];
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1], b = pts[i], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / passo));
    for (let k = 1; k <= n; k++) out.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]);
  }
  return out;
}
const compr = (pts) => pts.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]), 0);

/* posição de cada vértice do anel, em metros a partir do primeiro */
function posicoes(q) {
  const s = [0]; for (let i = 0; i < q.length; i++) { const a = q[i], b = q[(i + 1) % q.length]; s.push(s[i] + Math.hypot(b[0] - a[0], b[1] - a[1])); }
  return s;
}
/* linha do anel entre as posições a e b, no sentido do desenho; b menor que a passa pelo começo */
function pedaco(q, s, a, b) {
  const L = s.at(-1), em = (d) => { d = ((d % L) + L) % L; let i = 0; while (i < q.length - 1 && s[i + 1] <= d) i++; const t = s[i + 1] > s[i] ? (d - s[i]) / (s[i + 1] - s[i]) : 0, u = q[i], v = q[(i + 1) % q.length]; return [u[0] + (v[0] - u[0]) * t, u[1] + (v[1] - u[1]) * t]; };
  const fim = b > a ? b : b + L, meio = [];
  for (const volta of [0, L]) for (let i = 0; i < q.length; i++) { const d = s[i] + volta; if (d > a + 0.01 && d < fim - 0.01) meio.push([d, q[i]]); }
  meio.sort((x, y) => x[0] - y[0]);
  return [em(a), ...meio.map((x) => x[1]), em(fim)];
}

/* Trechos do perímetro que passam por dentro do desenho do vizinho.
   Devolve { tipo: 'trechos' | 'tudo' | 'nenhum', trechos: [{ a, b, len, prof }] }: a e b em metros no anel, prof = quanto entra. */
function acharTrechos(anel, vizinhos) {
  const pl = planoLocal(anel[0]), q = anel.map(pl.xy), s = posicoes(q), L = s.at(-1), segs = segmentosGeo(vizinhos, pl);
  if (!segs.length || !(L > 0)) return { tipo: 'nenhum', trechos: [] };
  let pedacos = [];
  for (let i = 0; i < q.length; i++) {
    const a = q[i], b = q[(i + 1) % q.length], dx = b[0] - a[0], dy = b[1] - a[1], len = s[i + 1] - s[i]; if (!len) continue;
    const x0 = Math.min(a[0], b[0]), x1 = Math.max(a[0], b[0]), y0 = Math.min(a[1], b[1]), y1 = Math.max(a[1], b[1]), ts = [0, 1];
    for (const g of segs) {
      if (Math.max(g[0], g[2]) < x0 || Math.min(g[0], g[2]) > x1 || Math.max(g[1], g[3]) < y0 || Math.min(g[1], g[3]) > y1) continue;
      const ex = g[2] - g[0], ey = g[3] - g[1], den = dx * ey - dy * ex; if (!den) continue;
      const t = ((g[0] - a[0]) * ey - (g[1] - a[1]) * ex) / den, u = ((g[0] - a[0]) * dy - (g[1] - a[1]) * dx) / den;
      if (t > 0 && t < 1 && u >= 0 && u <= 1) ts.push(t);
    }
    ts.sort((m, n) => m - n);
    for (let k = 1; k < ts.length; k++) {
      if (ts[k] - ts[k - 1] < 1e-9) continue;
      const t = (ts[k] + ts[k - 1]) / 2;
      if (dentroDe([a[0] + dx * t, a[1] + dy * t], segs)) pedacos.push([s[i] + len * ts[k - 1], s[i] + len * ts[k]]);
    }
  }
  const junta = (l) => l.reduce((o, p) => { const u = o.at(-1); if (u && p[0] - u[1] < 0.05) u[1] = Math.max(u[1], p[1]); else o.push([...p]); return o; }, []);
  pedacos = junta(pedacos);
  if (pedacos.length > 1 && pedacos[0][0] < 0.05 && L - pedacos.at(-1)[1] < 0.05) { const u = pedacos.pop(); pedacos[0] = [u[0], pedacos[0][1]]; }
  if (pedacos.reduce((t, p) => t + (p[1] > p[0] ? p[1] - p[0] : p[1] - p[0] + L), 0) > L * 0.95) return { tipo: 'tudo', trechos: [] };
  // tira o ruído de divisas desenhadas quase juntas, depois une trechos vizinhos separados por menos de 15 m
  const mede = ([a, b]) => { const l = pedaco(q, s, a, b), len = compr(l); const prof = Math.max(0, ...amostras(l, Math.max(3, len / 120)).filter((p) => dentroDe(p, segs)).map((p) => distSegs(p, segs))); return { a, b, len, prof }; };
  const fortes = pedacos.map(mede).filter((t) => t.prof >= GUIA_PROF_RUIDO), unidos = [];
  for (const t of fortes) {
    const u = unidos.at(-1);
    if (u && u.b > u.a && t.a - u.b < 15 && t.a >= u.b) { u.b = t.b; u.len = compr(pedaco(q, s, u.a, u.b)); u.prof = Math.max(u.prof, t.prof); } else unidos.push(t);
  }
  return { tipo: unidos.length ? 'trechos' : 'nenhum', trechos: unidos };
}
const linhaDoTrecho = (anel, t) => { const pl = planoLocal(anel[0]), q = anel.map(pl.xy); return pedaco(q, posicoes(q), t.a, t.b).map(pl.ll); };

/* pontos medidos no sentido do desenho, qualquer que seja a ponta por onde a pessoa começou */
function noSentido(pts, linha) {
  const d = (p, q) => map.distance([p[0], p[1]], q), A = linha[0], B = linha.at(-1);
  return d(pts[0], A) + d(pts.at(-1), B) <= d(pts[0], B) + d(pts.at(-1), A) ? pts : pts.slice().reverse();
}
/* perímetro novo: troca só os trechos aceitos; o resto fica igual ao CAR */
function montarPerimetro(anel, trocas) { // trocas: [{ t, pts }]
  const pl = planoLocal(anel[0]), q = anel.map(pl.xy), s = posicoes(q), l = trocas.slice().sort((x, y) => x.t.a - y.t.a);
  if (!l.length) return anel.map((c) => [...c]);
  const out = [];
  l.forEach(({ t, pts }, i) => {
    const linha = pedaco(q, s, t.a, t.b).map(pl.ll), prox = l[(i + 1) % l.length].t;
    out.push(linha[0], ...noSentido(pts, linha).map((p) => [p[0], p[1]]));
    out.push(...pedaco(q, s, t.b, prox.a).map(pl.ll).slice(0, -1)); // de B até antes do próximo A
  });
  return out.filter((c, i) => i === 0 || map.distance(c, out[i - 1]) > 0.05);
}

/* O que a medição permite afirmar. margem = erro que o GPS pode ter tido nesta caminhada.
   incerto: a entrada no vizinho é menor que o erro. igual: a linha andada é a mesma do CAR, dentro do erro.
   parcial: a linha andada ainda entra no vizinho. corrige: a linha andada sai do vizinho, dentro do erro. */
function avaliarTrecho(anel, t, pts, vizinhos) {
  const pl = planoLocal(anel[0]), linha = linhaDoTrecho(anel, t), velha = linha.map(pl.xy);
  const novos = noSentido(pts, linha).map((p) => pl.xy(p)), segs = segmentosGeo(vizinhos, pl);
  const margem = Math.max(...pts.map((p) => margemDe(p[2])));
  const sNova = segsDaLinha([velha[0], ...novos, velha.at(-1)]);
  const desvio = Math.max(...amostras(velha, Math.max(3, t.len / 120)).map((p) => distSegs(p, sNova)));
  const am = amostras(novos, Math.max(3, compr(novos) / 200));
  const entra = Math.max(0, ...am.filter((p) => dentroDe(p, segs)).map((p) => distSegs(p, segs)));
  const ver = t.prof <= margem ? 'incerto' : desvio <= margem ? 'igual' : entra > margem ? 'parcial' : 'corrige';
  return { ver, margem, desvio, entra };
}

/* ---------------- textos ---------------- */
const GUIA_ITEM = {
  sobreposicao: { t: 'Seu desenho entra no do vizinho', ic: IC.poly, campo: true },
  embargo: { t: 'Tem área embargada', ic: IC.doc, quem: 'O órgão que embargou (IBAMA ou SEMAS) e um técnico ambiental.', leve: 'O termo de embargo, o recibo do CAR e o documento da terra.', nota: 'Corrigir o desenho não tira o embargo.' },
  desmatamento: { t: 'Tem desmatamento depois de 2008', ic: IC.toco, quem: 'Um técnico ambiental ou a assistência técnica rural. Eles dizem se é caso de recuperar a área ou de apresentar defesa.', leve: 'O recibo do CAR, fotos do lugar e a autorização de desmate, se houver.' },
  reserva_legal: { t: 'Confira a Reserva Legal', ic: IC.arvore, quem: 'A assistência técnica rural, o sindicato ou um técnico ambiental.', leve: 'O recibo do CAR e o que você souber sobre a mata que existia em julho de 2008.' },
  app: { t: 'Confira a largura do rio e a faixa de mata', ic: IC.agua, quem: 'A assistência técnica rural ou um técnico ambiental.', leve: 'O recibo do CAR, a largura do rio e fotos da margem.' },
  situacao: { t: 'O órgão marcou seu CAR como pendente', ic: IC.clip, quem: 'Um técnico ambiental, que entra no SICAR com o seu CPF e vê o que o órgão pediu. Se você recebeu uma notificação, ela já diz o que falta.', leve: 'O recibo do CAR, a notificação (se tiver) e o documento da terra.', nota: 'O que o órgão pediu não aparece nas bases públicas. Se tem a notificação, toque em "Recebi uma notificação do CAR" para separar as tarefas.' },
  areas_protegidas: { t: 'Encosta em área protegida ou assentamento', ic: IC.escudo, quem: 'O órgão que cuida da área (ICMBio, IDEFLOR-Bio, FUNAI ou INCRA) e um técnico.', leve: 'O recibo do CAR e o documento da terra.' },
};
const guiaItem = (it) => { // CAR suspenso ou cancelado não pode aparecer como "pendente"
  const sit = it.id === 'situacao' && situacaoGrave(it);
  return sit ? { ...GUIA_ITEM.situacao, t: `Seu CAR está ${sit}`, quem: 'Um técnico ambiental, que entra no SICAR com o seu CPF, vê o motivo e diz o que fazer.', nota: 'O motivo não aparece nas bases públicas. Se tem a notificação, toque em "Recebi uma notificação do CAR" para separar as tarefas.' } : GUIA_ITEM[it.id];
};
const GUIA_VER = {
  corrige: { cor: 'verde', t: 'A linha que você andou sai do desenho do vizinho', selo: 'Medido', txt: (r) => `A linha do CAR fica a até ${mTxt(r.desvio)} da que você andou, mais do que o erro do GPS. Com a linha nova, você não entra mais nele. Ainda pode sobrar uma diferença de até ${mTxt(r.margem)}, que é a margem desta medição.` },
  parcial: { cor: 'laranja', t: 'Ainda entra no desenho do vizinho', selo: 'Ainda entra', txt: (r) => `A linha que você andou ainda entra ${mTxt(r.entra)} no desenho do vizinho, mais do que o erro do GPS (${mTxt(r.margem)}). O erro pode estar no CAR do vizinho, ou os dois precisam combinar a divisa. Não diminua sua área só para encaixar.` },
  igual: { cor: 'laranja', t: 'Seu desenho já segue a divisa que você andou', selo: 'Sem mudança', txt: (r) => `A linha que você andou é a mesma do seu CAR, dentro do erro do GPS (${mTxt(r.margem)}). O erro pode estar no CAR do vizinho. Converse com ele e leve esta medição a um técnico.` },
  incerto: { cor: 'laranja', t: 'O celular não consegue decidir', selo: 'Precisa de técnico', txt: (r, t) => `Aqui a diferença entre os desenhos é de ${mTxt(t.prof)}, e esta medição pode errar ${mTxt(r.margem)}. Não dá para dizer quem está certo. Só um técnico com receptor de precisão resolve.` },
};

/* ---------------- estado (fica só no aparelho) ---------------- */
const G = { st: null, camada: L.featureGroup(), barra: null, k: null, pts: [], lendo: null, auto: false, etapa: null, fala: '' };
const chaveGuia = (car) => 'cc_guia_' + car;
function guiaSalvar() {
  try { localStorage.setItem(chaveGuia(G.st.car), JSON.stringify(G.st)); return true; } catch (e) { toast('A memória do celular está cheia. Se fechar o app, este caminho pode se perder.', 6000); return false; }
}
function guiaLer(car) { try { return JSON.parse(localStorage.getItem(chaveGuia(car)) || 'null'); } catch (e) { return null; } }
const consultaGuardada = () => { try { const c = JSON.parse(localStorage.getItem('cc_car_ult') || 'null'); return c?.imovel?.codigo === carUlt?.imovel?.codigo && c?.data === carUlt?.data; } catch (e) { return false; } };

function pendenciasCar(res) { // SIGEF não é pendência do CAR; a divisa vem primeiro porque é a que se resolve andando
  const l = (res.itens || []).filter((i) => i.status !== 'ok' && GUIA_ITEM[i.id]);
  return [...l.filter((i) => i.id === 'sobreposicao'), ...l.filter((i) => i.id !== 'sobreposicao')];
}
function guiaPreparar(res) {
  const car = res.imovel?.codigo || '', polys = poligonosGeo(res.geojson?.imovel);
  let maior = null, area = -1;
  for (const p of polys) { const c = p[0].map((x) => [x[1], x[0]]), a = measure(c, true).area; if (a > area) { area = a; maior = c; } }
  if (maior && maior.length > 3 && maior[0][0] === maior.at(-1)[0] && maior[0][1] === maior.at(-1)[1]) maior.pop();
  const velho = guiaLer(car), viz = res.conferencia?.vizinhos;
  const ach = maior && viz ? acharTrechos(maior, viz) : { tipo: res.conferencia ? 'nenhum' : 'semdados', trechos: [] };
  const st = velho || { car, proj: null, fid: null, med: {}, tec: {}, rasc: null };
  const igual = JSON.stringify([st.anel, st.trechos]) === JSON.stringify([maior, ach.trechos]);
  if (velho && !igual) { // a base mudou: as medições antigas não valem mais para estes trechos
    if (Object.keys(st.med).length || st.rasc) toast('O desenho na base do CAR mudou desde a última consulta. Meça os trechos de novo.', 7000);
    st.med = {}; st.rasc = null; st.sig = null;
  }
  Object.assign(st, { anel: maior, tipo: ach.tipo, trechos: ach.trechos, simples: polys.length === 1 && polys[0].length === 1, modulos: res.imovel?.modulos_fiscais ?? null });
  G.st = st; guiaSalvar();
}
const medido = (k) => G.st.med[k];
const usados = () => G.st.trechos.map((t, k) => ({ t, k, m: G.st.med[k] })).filter((x) => x.m?.usar);
const feicaoGuia = () => S.features.find((f) => f.id === G.st?.fid);

/* cada imóvel no seu trabalho: não mistura o CAR novo com coletas de outro */
async function guiaTrabalho(car) {
  const st = guiaLer(car);
  if (st?.proj && PJ.lista().some((p) => p.id === st.proj)) { if (st.proj !== PJ.atual()) await abrirTrabalho(st.proj); return PJ.atual() === st.proj; }
  const V = vist();
  if (S.features.length && (V.car || '').toUpperCase() !== car.toUpperCase()) {
    const p = { id: uid(), nome: `CAR ${car.slice(0, 10)}`, cliente: '', criado: Date.now(), usado: Date.now() };
    PJ.salvar([...PJ.lista(), p]); await abrirTrabalho(p.id);
    if (PJ.atual() !== p.id) { PJ.salvar(PJ.lista().filter((x) => x.id !== p.id)); return false; }
  }
  return true;
}

/* ---------------- peças de tela ---------------- */
const passos = (n) => `<ol class="gpassos" aria-label="Etapa ${n} de 3">${['Entender', 'Corrigir', 'Conferir'].map((t, i) => `<li class="${i + 1 < n ? 'ok' : i + 1 === n ? 'on' : ''}"${i + 1 === n ? ' aria-current="step"' : ''}>${t}</li>`).join('')}</ol>`;
function telaGuia(html, fala) {
  if ('speechSynthesis' in window) speechSynthesis.cancel();
  G.fala = fala || ''; toastFim();
  openSheet(html); document.body.classList.add('semnav');
  const b = $('#gOuvir'); if (b) b.onclick = () => falar(G.fala);
}
const ouvir = () => `<button class="gouvir" id="gOuvir">${IC_SOM}<span>Ouvir</span></button>`;
const selo = (cor, t) => `<span class="gselo" style="--c:${SIT[cor]}">${esc(t)}</span>`;
const liga = (m) => Object.entries(m).forEach(([id, fn]) => { const e = $('#' + id); if (e) e.onclick = fn; });

/* desenho simples, sem internet: vizinho, linha do CAR, trecho e linha medida */
function croqui({ foco, linhas, titulo }) {
  const pl = planoLocal(G.st.anel[0]), f = foco.map(pl.xy), xs = f.map((p) => p[0]), ys = f.map((p) => p[1]);
  let w = Math.max(...xs) - Math.min(...xs), h = Math.max(...ys) - Math.min(...ys); const cx = (Math.max(...xs) + Math.min(...xs)) / 2, cy = (Math.max(...ys) + Math.min(...ys)) / 2;
  w = Math.max(w * 1.35, h * 1.35 * 1.6, 60); h = w / 1.6;
  const X = (p) => ((p[0] - cx + w / 2) / w * 320).toFixed(1), Y = (p) => ((cy + h / 2 - p[1]) / h * 200).toFixed(1);
  const d = (pts, z) => 'M' + pts.map((p) => `${X(p)} ${Y(p)}`).join('L') + (z ? 'Z' : '');
  const viz = poligonosGeo(carUlt?.conferencia?.vizinhos).flatMap((pol) => pol.map((r) => d(r.map((c) => pl.xy([c[1], c[0]])), true))).join('');
  const esc0 = [5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000].filter((v) => v <= w / 3.2).at(-1) || 5, eb = esc0 / w * 320;
  return `<svg class="gcroqui" viewBox="0 0 320 200" role="img" aria-label="${esc(titulo)}"><path d="${viz}" fill="#d81b60" fill-opacity=".2" stroke="#d81b60" stroke-width="1.2" fill-rule="evenodd"/>
    ${linhas.map((l) => `<path d="${d(l.pts.map(pl.xy), l.fecha)}" fill="${l.fundo || 'none'}" stroke="${l.cor}" stroke-width="${l.w}" ${l.tr ? `stroke-dasharray="${l.tr}"` : ''} stroke-linejoin="round" stroke-linecap="round"/>`).join('')}
    <path d="M12 188h${eb.toFixed(1)}" stroke="#0e1f16" stroke-width="2.5"/><text x="12" y="182" font-size="11" fill="#0e1f16">${mTxt(esc0)}</text><text x="302" y="16" font-size="11" font-weight="700" fill="#0e1f16" text-anchor="middle">N</text><path d="M302 34v-13m-4 5 4-5 4 5" fill="none" stroke="#0e1f16" stroke-width="1.6"/></svg>`;
}
const legenda = (l) => `<div class="mclegs">${l.map(([c, t]) => `<span class="mcleg"><i style="background:${c}"></i>${t}</span>`).join('')}</div>`;
const L_VIZ = ['rgba(216,27,96,.45)', 'CAR do vizinho'], L_CAR = ['#b98900', 'Seu CAR hoje'], L_TRE = ['#e53935', 'Trecho a conferir'], L_NOVA = ['#0b6a1f', 'Linha que você andou'];

function guiaTecnico() {
  const im = carUlt?.imovel || {}, st = G.st, pend = pendenciasCar(carUlt || {});
  let t = `Olá! Preciso de ajuda com o meu CAR.\nCAR: ${im.codigo || ''}\nMunicípio: ${im.municipio || ''}\nPontos para conferir: ${pend.map((p) => guiaItem(p).t.toLowerCase()).join('; ') || 'nenhum'}`;
  st.trechos.forEach((x, k) => {
    const A = linhaDoTrecho(st.anel, x)[0], m = medido(k);
    t += `\n\nTrecho ${k + 1} da divisa: ${mTxt(x.len)}, entra até ${mTxt(x.prof)} no CAR do vizinho.\nhttps://maps.google.com/?q=${A[0].toFixed(6)},${A[1].toFixed(6)}`;
    if (m) t += `\nMedi no local com o celular (margem de ${mTxt(m.margem)}): ${GUIA_VER[m.ver].t.toLowerCase()}.`;
  });
  t += '\n\nEnviado pelo app Rumo. Pré-análise com dados públicos.';
  window.open(`https://wa.me/?text=${encodeURIComponent(t)}`, '_blank');
}

/* ---------------- 1. entender ---------------- */
function guiaInicio() {
  if (S.mode === 'guia') return;
  const cod = carUlt?.imovel?.codigo || '', num = vist().car || cod;
  telaGuia(`<h2>Resolver meu CAR</h2>
    <p>O Rumo mostra um ponto por vez e leva você só ao pedaço da divisa que precisa conferir.</p>${ouvir()}
    ${modoSimples() ? '' : linha('id="gNot"', IC.clip, '', dosLer() ? 'Continuar minha notificação' : 'Recebi uma notificação do CAR')}
    ${cod ? `<button class="btn" id="gCont">Continuar com o CAR ${esc(cod.slice(0, 10))}…</button>` : ''}
    <label class="lbl" for="gNum">Número do CAR</label>
    <input type="text" id="gNum" value="${cod ? '' : esc(num)}" placeholder="PA-1500000-XXXXXXXX…" autocomplete="off" autocapitalize="characters" spellcheck="false">
    <p class="s">Está no recibo do CAR. Por enquanto, só imóveis do Pará.</p>
    <button class="btn ${cod ? 'alt' : ''}" id="gIr">Ver o que conferir</button>
    <p class="s">A consulta precisa de internet e pode levar até 1 minuto. Depois dela, o resto funciona sem sinal.</p>`,
  'Resolver meu CAR. Digite o número do CAR, que está no recibo. O Rumo mostra um ponto por vez e leva você só ao pedaço da divisa que precisa conferir. A consulta precisa de internet. Depois, o resto funciona sem sinal.');
  const ir = () => consultarCar($('#gNum').value, guiaAbrir);
  liga({ gIr: ir, gCont: () => guiaAbrir(carUlt), gNot: dosInicio });
  $('#gNum').onkeydown = (e) => { if (e.key === 'Enter') ir(); };
}
async function guiaAbrir(res) {
  const car = res?.imovel?.codigo; if (!car) return toast('Não consegui ler esta consulta. Tente de novo.');
  if (!(await guiaTrabalho(car))) return;
  const V = vist(); if (V.car !== car) { V.car = car; saveVist(V); }
  guiaPreparar(res);
  if (!G.st.proj) { G.st.proj = PJ.atual(); guiaSalvar(); }
  if (G.st.fid && !feicaoGuia()) { G.st.fid = null; G.st.sig = null; for (const m of Object.values(G.st.med)) m.usar = false; guiaSalvar(); }
  carDesenhar(res); carZoom(['imovel']);
  if (G.st.rasc?.pts?.length && G.st.trechos[G.st.rasc.k]) {
    if (await ask(`Você parou no meio do trecho ${G.st.rasc.k + 1}, com ${G.st.rasc.pts.length} ponto(s) marcado(s). Continuar de onde parou?`)) return guiaAndar(G.st.rasc.k, true);
    G.st.rasc = null; guiaSalvar();
  }
  guiaResumo();
}
function situacaoPend(id) { // [cor, texto do selo]
  if (id === 'sobreposicao') {
    const n = G.st.trechos.length, f = G.st.trechos.filter((_, k) => medido(k)).length;
    if (n && f === n) return G.st.trechos.every((_, k) => medido(k).ver === 'corrige' && medido(k).usar) ? ['verde', 'Medido, falta enviar'] : ['laranja', 'Medido, falta decidir'];
    if (f) return ['laranja', `${f} de ${n} trechos`];
    if (n) return ['azul', 'Você confere andando'];
  }
  return G.st.tec[id] ? ['verde', 'Encaminhado'] : ['cinza', 'Precisa de técnico'];
}
function guiaResumo() {
  const res = carUlt, im = res.imovel || {}, l = pendenciasCar(res), n = l.length;
  const tit = n ? (n === 1 ? 'Seu CAR tem 1 ponto para conferir' : `Seu CAR tem ${n} pontos para conferir`) : 'Nada encontrado nas bases públicas';
  const nv = res.nao_verificado?.length ? `Não deu para verificar: ${res.nao_verificado.join(', ')}.` : '';
  telaGuia(`${passos(1)}<h2>${tit}</h2>
    <div class="s">${esc(im.municipio || '')}${im.area_ha ? ` · ${haTxt(im.area_ha)}` : ''} · CAR ${esc((im.codigo || '').slice(0, 10))}…</div>${ouvir()}
    ${l.map((p) => { const s = situacaoPend(p.id), g = guiaItem(p); return `<button class="opt go ios et2" data-gp="${p.id}">${icSit(s[0], g.ic)}<div><b>${g.t}</b><small>${selo(s[0], s[1])}</small></div></button>`; }).join('')}
    ${n ? '<button class="btn" id="gPrim">Ver um por vez</button>' : '<p>As bases públicas não mostram problema neste imóvel. Isso não quer dizer que o órgão já aprovou o CAR.</p>'}
    ${nv ? `<p class="s">${esc(nv)}</p>` : ''}
    <div class="s">${basesDe(res)}</div>
    <p class="s">Se você recebeu uma notificação do órgão, siga o que está nela: pode haver pendência que não aparece aqui.</p>
    ${linha('id="gNot"', IC.clip, 'vermelho', dosLer() ? 'Voltar à minha notificação' : 'Recebi uma notificação do CAR')}
    ${consultaGuardada() ? '' : '<div class="warn">Não consegui guardar esta consulta no celular. Se fechar o app, vai precisar de internet para abrir de novo.</div>'}
    ${linha('id="gOutro"', IC.doc, 'cinza', 'Consultar outro CAR')}`,
  `${tit}. ${l.map((p, i) => `${i + 1}: ${guiaItem(p).t}. ${situacaoPend(p.id)[1]}.`).join(' ')} ${n ? 'Toque em ver um por vez.' : 'Isso não quer dizer que o órgão já aprovou o CAR.'} ${nv}`);
  document.querySelectorAll('[data-gp]').forEach((b) => b.onclick = () => guiaPendencia(b.dataset.gp));
  liga({ gPrim: () => guiaPendencia((l.find((p) => situacaoPend(p.id)[0] !== 'verde') || l[0]).id), gNot: dosInicio, gOutro: () => { const c = carUlt; carUlt = null; guiaInicio(); carUlt = c; } });
}
function guiaPendencia(id) {
  const l = pendenciasCar(carUlt), i = l.findIndex((p) => p.id === id), it = l[i], st = G.st;
  if (!it) return guiaResumo();
  const g = guiaItem(it);
  const num = numeroDoItem(carUlt, id), exp = explicaItem(carUlt, it), camadas = (CAR_CAMADA_DO_ITEM[id] || []).filter((k) => carUlt.geojson?.[k]);
  let corpo = '', fala = '', prim = '';
  if (g.campo) {
    if (st.trechos.length) {
      const txt = st.trechos.length === 1 ? `Só um trecho de ${mTxt(st.trechos[0].len)} precisa ser conferido. O resto da divisa fica como está.` : `São ${st.trechos.length} trechos para conferir, um de cada vez. O resto da divisa fica como está.`;
      corpo = croqui({ foco: st.anel, titulo: 'Desenho do imóvel, do vizinho e dos trechos a conferir', linhas: [{ pts: st.anel, fecha: true, cor: '#b98900', w: 2, tr: '6 4', fundo: 'rgba(255,214,10,.14)' }, ...st.trechos.map((t) => ({ pts: linhaDoTrecho(st.anel, t), cor: '#e53935', w: 4 }))] })
        + legenda([L_CAR, L_VIZ, L_TRE]) + `<p><b>${txt}</b></p>`
        + st.trechos.map((t, k) => `<button class="opt go ios et2" data-gt="${k}">${icSit(medido(k) ? GUIA_VER[medido(k).ver].cor : 'azul', IC.poly)}<div><b>Trecho ${k + 1}: ${mTxt(t.len)}</b><small>${medido(k) ? esc(GUIA_VER[medido(k).ver].t) : `Entra até ${mTxt(t.prof)} no vizinho`}</small></div></button>`).join('');
      fala = txt;
      const falta = st.trechos.findIndex((_, k) => !medido(k));
      prim = falta >= 0 ? `<button class="btn" id="gTre" data-k="${falta}">Conferir ${st.trechos.length > 1 ? `o trecho ${falta + 1}` : 'este trecho'}</button>` : '';
    } else {
      fala = { tudo: 'Quase todo o seu desenho está dentro de outro CAR. Pode ser cadastro repetido ou terra com dois cadastros. Isso não se resolve andando na divisa. Procure um técnico ou o órgão ambiental.', semdados: 'Esta consulta não trouxe o desenho dos vizinhos, então não dá para achar o trecho certo. Consulte de novo quando tiver internet ou procure um técnico.' }[st.tipo] || 'O problema não está na sua linha de divisa: pode haver outro CAR no meio do seu imóvel, ou uma diferença pequena demais para medir. Procure um técnico ou o órgão ambiental.';
      corpo = `<p><b>${fala}</b></p>`;
    }
  } else {
    fala = `Quem resolve: ${g.quem} O que levar: ${g.leve} ${g.nota || ''}`;
    corpo = `<h3>Quem resolve</h3><p>${g.quem}</p><h3>O que levar</h3><p>${g.leve}</p>${g.nota ? `<p><b>${g.nota}</b></p>` : ''}`;
  }
  const tecnico = !g.campo || !st.trechos.length, ult = i === l.length - 1;
  telaGuia(`${passos(1)}<div class="s">Ponto ${i + 1} de ${l.length}</div><h2>${g.t}</h2>${ouvir()}
    <p>${esc(exp)}</p>${num ? `<p>${esc(num)}</p>` : ''}${corpo}${prim}
    ${tecnico ? `<button class="btn" id="gTec">Enviar a um técnico de confiança</button><button class="btn alt" id="gEnc" aria-pressed="${!!st.tec[id]}">${st.tec[id] ? '✓ Já encaminhei' : 'Marcar como encaminhado'}</button>` : ''}
    <button class="btn alt" id="gProx">${ult ? 'Ir para a conferência' : 'Próximo ponto'}</button>
    ${camadas.length ? linha('id="gMapa"', IC.map, 'azul', 'Ver no mapa') : ''}${linha('id="gRes"', IC.doc, 'cinza', 'Todos os pontos')}`,
  `Ponto ${i + 1} de ${l.length}. ${g.t}. ${exp} ${num} ${fala}`);
  document.querySelectorAll('[data-gt]').forEach((b) => b.onclick = () => (medido(+b.dataset.gt) ? guiaResultado(+b.dataset.gt) : guiaTrecho(+b.dataset.gt)));
  liga({
    gTre: () => guiaTrecho(+$('#gTre').dataset.k), gTec: guiaTecnico, gRes: guiaResumo,
    gEnc: () => { st.tec[id] = !st.tec[id]; guiaSalvar(); guiaPendencia(id); },
    gProx: () => (ult ? guiaFinal() : guiaPendencia(l[i + 1].id)),
    gMapa: () => { closeSheet(); verNoMapa(); carZoom(camadas); },
  });
}

/* ---------------- 2. corrigir andando ---------------- */
function guiaTrecho(k) {
  const st = G.st, t = st.trechos[k], lin = linhaDoTrecho(st.anel, t), curto = t.prof <= margemDe(3);
  const aviso = `Aqui a diferença entre os desenhos é de só ${mTxt(t.prof)}. O GPS do celular pode errar mais do que isso, então a medição não vai dizer quem está certo. O melhor é chamar um técnico com receptor de precisão.`;
  const dicas = 'Ande pela divisa de verdade: a cerca, o rio ou os marcos. Se puder, vá com o vizinho. Pare 5 segundos em cada canto. Não entre na terra do outro sem combinar.';
  telaGuia(`${passos(2)}<h2>Trecho ${k + 1}${st.trechos.length > 1 ? ` de ${st.trechos.length}` : ''}</h2>${ouvir()}
    ${croqui({ foco: lin, titulo: 'Trecho da divisa a conferir', linhas: [{ pts: st.anel, fecha: true, cor: '#b98900', w: 2, tr: '6 4', fundo: 'rgba(255,214,10,.14)' }, { pts: lin, cor: '#e53935', w: 4 }] })}${legenda([L_CAR, L_VIZ, L_TRE])}
    <p>São <b>${mTxt(t.len)}</b> de divisa. Neste trecho, seu desenho entra até <b>${mTxt(t.prof)}</b> no do vizinho.</p>
    ${curto ? `<div class="warn">${aviso}</div><div style="height:10px"></div><button class="btn" id="gTec">Enviar a um técnico de confiança</button>` : `<p>${dicas}</p>`}
    <button class="btn ${curto ? 'alt' : ''}" id="gVai">${curto ? 'Medir mesmo assim' : 'Ir até o trecho'}</button>
    ${linha('id="gOff"', IC.down, 'azul', 'Guardar o mapa para usar sem sinal')}${linha('id="gVolta"', IC.doc, 'cinza', 'Voltar')}`,
  `Trecho ${k + 1}. São ${mTxt(t.len)} de divisa. Seu desenho entra até ${mTxt(t.prof)} no do vizinho. ${curto ? aviso : dicas}`);
  liga({
    gTec: guiaTecnico, gVolta: () => guiaPendencia('sobreposicao'), gVai: () => { pedirBussola(); guiaAndar(k); },
    gOff: () => { S.follow = false; map.fitBounds(L.latLngBounds(lin), { padding: [50, 50], maxZoom: 16, animate: false }); downloadArea(); },
  });
}
async function guiaAndar(k, retoma) {
  await setMode('guia'); if (S.mode !== 'guia') return;
  closeSheet(); document.body.classList.add('guiando'); requestWakeLock();
  G.k = k; G.pts = retoma ? G.st.rasc.pts : []; G.auto = false; G.lendo = null; G.etapa = G.pts.length ? 'andar' : 'ir'; S.follow = false;
  carLayer.clearLayers(); G.camada.addTo(map); guiaDesenhar();
  const lin = linhaDoTrecho(G.st.anel, G.st.trechos[k]), b = L.latLngBounds(lin); if (S.gps && map.distance([S.gps.lat, S.gps.lng], b.getCenter()) < 20000) b.extend([S.gps.lat, S.gps.lng]);
  map.fitBounds(b, { paddingTopLeft: [40, 100], paddingBottomRight: [40, 250], maxZoom: 18 });
  guiaBarra();
}
function guiaDesenhar() {
  const st = G.st, lin = linhaDoTrecho(st.anel, st.trechos[G.k]), pin = (p, t) => L.circleMarker(p, { radius: 9, color: '#fff', weight: 3, fillColor: '#e53935', fillOpacity: 1, interactive: false }).bindTooltip(t, { permanent: true, direction: 'top', className: 'vlabel', offset: [0, -8] }).addTo(G.camada);
  G.camada.clearLayers();
  const viz = carUlt?.conferencia?.vizinhos; if (viz) L.geoJSON(viz, { interactive: false, style: { color: '#ff5c9a', weight: 1.5, fillColor: '#d81b60', fillOpacity: 0.18 } }).addTo(G.camada);
  L.polygon(st.anel, { color: '#ffd60a', weight: 2, dashArray: '8 5', fill: false, interactive: false }).addTo(G.camada);
  L.polyline(lin, { color: '#e53935', weight: 5, interactive: false }).addTo(G.camada);
  pin(lin[0], 'Ponta 1'); pin(lin.at(-1), 'Ponta 2');
  if (G.pts.length > 1) L.polyline(G.pts.map((p) => [p[0], p[1]]), { color: '#3ddc75', weight: 5, interactive: false }).addTo(G.camada);
  if (G.pts.length <= 80) G.pts.forEach((p) => L.circleMarker([p[0], p[1]], { radius: 6, color: '#fff', weight: 2, fillColor: '#0b6a1f', fillOpacity: 1, interactive: false }).addTo(G.camada));
}
/* para onde ir: antes de começar, a ponta mais perto; depois, a outra ponta */
function guiaAlvo() {
  const lin = linhaDoTrecho(G.st.anel, G.st.trechos[G.k]), P = [lin[0], lin.at(-1)], d = (p, i) => map.distance([p[0], p[1]], P[i]);
  if (G.pts.length) { const c = d(G.pts[0], 0) <= d(G.pts[0], 1) ? 1 : 0; return { p: P[c], n: c + 1 }; }
  if (!S.gps) return { p: P[0], n: 1 };
  const c = d([S.gps.lat, S.gps.lng], 0) <= d([S.gps.lat, S.gps.lng], 1) ? 0 : 1; return { p: P[c], n: c + 1 };
}
function guiaBarra() {
  G.barra?.remove(); const b = G.barra = document.createElement('div'); b.className = 'gbarra';
  b.innerHTML = `<div class="ghead"><div class="arrow" id="gSeta"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2 19 21 12 17 5 21z"/></svg></div><div class="gtx"><b id="gDist" role="status"></b><small id="gInfo"></small></div><button class="aexit" id="gSair">Sair</button></div>
    ${G.etapa === 'ir' ? '<button class="btn" id="gCome">Começar a marcar daqui</button>'
    : `<button class="btn gmarca" id="gMarca">Marcar este canto</button>
      <div class="row"><button class="btn alt" id="gDesf">Desfazer</button><button class="btn alt" id="gAuto" aria-pressed="${G.auto}">${G.auto ? 'Parar gravação' : 'Gravar andando'}</button></div>
      <button class="btn alt" id="gFim">Terminei o trecho</button>`}`;
  document.body.appendChild(b);
  liga({
    gCome: () => { G.etapa = 'andar'; guiaBarra(); toast('Marque o primeiro canto aqui. Depois siga pela divisa.', 4000); },
    gMarca: guiaMarcar, gFim: guiaTerminar,
    gDesf: () => { if (G.lendo) return; G.pts.pop(); guiaRascunho(); },
    gAuto: () => { if (G.lendo) return; G.auto = !G.auto; guiaBarra(); toast(G.auto ? 'Gravando enquanto você anda. Bom para rio e divisa com curva. Deixe a tela ligada.' : 'Gravação parada.', 5000); if (G.auto) guiaPos(true); },
    gSair: async () => { if (G.pts.length && !(await ask(`Sair agora? Os ${G.pts.length} ponto(s) ficam guardados para continuar depois.`))) return; const k = G.k; guiaSairMapa(); guiaTrecho(k); },
  });
  guiaPos();
}
function guiaRascunho() { G.st.rasc = G.pts.length ? { k: G.k, pts: G.pts } : null; guiaSalvar(); guiaDesenhar(); guiaPos(); }
function guiaPos(forcar) { // chamada a cada leitura do GPS e da bússola
  if (S.mode !== 'guia' || !G.barra) return;
  const g = S.gps, alvo = guiaAlvo();
  if (g && G.lendo) G.lendo.push({ lat: g.lat, lng: g.lng, acc: g.acc });
  if (g && G.auto && !G.lendo && g.acc <= GUIA_ACC_MAX && !gpsPerdido()) {
    const u = G.pts.at(-1);
    if (!u || (forcar === true ? 1 : Math.max(5, g.acc)) <= map.distance([u[0], u[1]], [g.lat, g.lng])) { G.pts.push([g.lat, g.lng, g.acc]); G.st.rasc = { k: G.k, pts: G.pts }; guiaSalvar(); guiaDesenhar(); }
  }
  const dist = $('#gDist'), info = $('#gInfo'), seta = $('#gSeta'); if (!dist) return;
  const txt = (e, v) => { if (e.textContent !== v) e.textContent = v; };
  if (!g || gpsPerdido()) { txt(dist, 'Sem sinal de GPS'); txt(info, 'Vá para um lugar aberto e espere.'); return; }
  const aqui = [g.lat, g.lng], d = map.distance(aqui, alvo.p), az = bearing(aqui, alvo.p);
  seta.style.transform = `rotate(${S.heading != null ? az - S.heading : az}deg)`;
  const cheg = d <= Math.max(10, g.acc), ruim = g.acc > GUIA_ACC_MAX ? '. Espere o GPS melhorar' : '';
  txt(dist, cheg ? `Você está na ponta ${alvo.n}` : `Ponta ${alvo.n} a ${mTxt(d)}, para ${RUMOS[Math.round(az / 45) % 8]}`);
  txt(info, `${G.etapa === 'andar' ? `${G.pts.length} ${G.pts.length === 1 ? 'canto marcado' : 'cantos marcados'} · ` : ''}GPS com erro de ±${accTxt(g.acc)}${ruim}`);
  if (G.etapa === 'ir') $('#gCome').textContent = cheg ? 'Cheguei, começar a marcar' : 'Começar a marcar daqui';
}
const gpsPerdido = () => !!S.gpsErro && (!S.gps || S.gpsErro > S.gpsVisto);
function guiaMarcar() {
  if (G.lendo) return;
  if (!S.gps || gpsPerdido()) return toast('Sem sinal de GPS. Vá para um lugar aberto e espere.', 4000);
  const bt = $('#gMarca'), k = G.k, leituras = G.lendo = []; let s = GUIA_LEITURA_S;
  bt.disabled = true; bt.textContent = `Fique parado… ${s}`;
  // parado, alguns aparelhos deixam de avisar a posição: pede uma leitura nova em vez de reaproveitar a antiga
  navigator.geolocation?.getCurrentPosition((p) => { if (G.lendo === leituras) leituras.push({ lat: p.coords.latitude, lng: p.coords.longitude, acc: p.coords.accuracy }); }, () => {}, { enableHighAccuracy: true, maximumAge: 0, timeout: GUIA_LEITURA_S * 1000 });
  const iv = setInterval(() => {
    if (G.lendo !== leituras || G.k !== k) return clearInterval(iv);
    if (--s > 0) { bt.textContent = `Fique parado… ${s}`; return; }
    clearInterval(iv); G.lendo = null; bt.disabled = false; bt.textContent = 'Marcar este canto';
    // aparelho parado pode não repetir a posição: vale a última, se for recente e o sinal não caiu
    if (!leituras.length && S.gps && !gpsPerdido() && Date.now() - S.gpsVisto < 15000) leituras.push({ lat: S.gps.lat, lng: S.gps.lng, acc: S.gps.acc });
    const boas = leituras.filter((x) => x.acc <= GUIA_ACC_MAX);
    if (!leituras.length) return toast('O GPS não respondeu. Tente de novo em lugar aberto.', 5000);
    if (!boas.length) return toast(`O GPS está com erro de ±${accTxt(Math.min(...leituras.map((x) => x.acc)))}. Espere baixar de ${GUIA_ACC_MAX} m e marque de novo.`, 6000);
    const w = boas.map((x) => 1 / Math.max(x.acc, 0.01) ** 2), W = w.reduce((a, c) => a + c, 0), acc = boas.map((x) => x.acc).sort((a, c) => a - c)[Math.floor(boas.length / 2)];
    const p = [boas.reduce((a, x, i) => a + x.lat * w[i], 0) / W, boas.reduce((a, x, i) => a + x.lng * w[i], 0) / W, acc], u = G.pts.at(-1);
    if (u && map.distance([u[0], u[1]], [p[0], p[1]]) < 1) return toast('Este canto já está marcado. Ande até o próximo.', 4000);
    G.pts.push(p); guiaRascunho(); try { navigator.vibrate?.(200); } catch (e) {}
    toast(`Canto ${G.pts.length} marcado, com erro de ±${accTxt(acc)}`, 3000);
  }, 1000);
}
function guiaSairMapa() {
  G.lendo = null; G.auto = false; G.barra?.remove(); G.barra = null; G.camada.clearLayers(); G.camada.remove(); releaseWakeLock();
  document.body.classList.remove('guiando'); S.mode = 'nav'; setTab('btnMapa'); renderAction(); if (carUlt) carDesenhar(carUlt);
}
async function guiaTerminar() {
  if (G.lendo) return;
  if (G.pts.length < 2) return toast('Marque pelo menos 2 cantos: um em cada ponta do trecho.', 4500);
  const lin = linhaDoTrecho(G.st.anel, G.st.trechos[G.k]), pts = noSentido(G.pts, lin);
  const longe = [map.distance([pts[0][0], pts[0][1]], lin[0]), map.distance([pts.at(-1)[0], pts.at(-1)[1]], lin.at(-1))], i = longe[0] > longe[1] ? 0 : 1;
  if (longe[i] > GUIA_FIM_LONGE && !(await ask(`Sua linha ficou a ${mTxt(longe[i])} da ponta ${i + 1}. O app vai ligar esse pedaço com uma reta, sem medir. Terminar assim mesmo?`))) return;
  const k = G.k, st = G.st, r = avaliarTrecho(st.anel, st.trechos[k], G.pts, carUlt.conferencia.vizinhos);
  st.med[k] = { pts: G.pts, quando: Date.now(), usar: false, reta: longe[i] > GUIA_FIM_LONGE ? longe[i] : 0, ...r }; st.rasc = null; guiaSalvar();
  guiaSairMapa(); await guiaAplicar(); guiaResultado(k);
}
function perimetroCom(k) { // como ficaria o desenho usando também o trecho k
  return montarPerimetro(G.st.anel, G.st.trechos.map((t, i) => ({ t, i, m: G.st.med[i] })).filter((x) => x.m && (x.m.usar || x.i === k)).map((x) => ({ t: x.t, pts: x.m.pts })));
}
function guiaResultado(k) {
  const st = G.st, t = st.trechos[k], m = medido(k), v = GUIA_VER[m.ver], lin = linhaDoTrecho(st.anel, t), n = st.trechos.length;
  const novo = perimetroCom(k), cruza = cruzamentos(novo) > cruzamentos(st.anel), dif = (measure(novo, true).area - measure(perimetroSem(k), true).area) / 10000;
  const ok = m.ver === 'corrige' || m.ver === 'parcial', pts = noSentido(m.pts, lin).map((p) => [p[0], p[1]]);
  const area = Math.abs(dif) < 0.005 ? 'Sua área não muda.' : `Com esta linha, sua área ${dif < 0 ? 'diminui' : 'aumenta'} ${haTxt(Math.abs(dif))}. Só use se tiver certeza de que esta é a divisa.`;
  const extra = cruza ? 'A linha que você andou cruza outra parte do seu desenho. Assim o SICAR recusa. Meça o trecho de novo.' : m.reta ? `Um pedaço de ${mTxt(m.reta)} não foi medido e ficou como reta.` : '';
  telaGuia(`${passos(2)}<div class="s">Trecho ${k + 1}${n > 1 ? ` de ${n}` : ''}</div><h2>${v.t}</h2>${ouvir()}
    ${croqui({ foco: [...lin, ...pts], titulo: 'Linha do CAR e linha medida no terreno', linhas: [{ pts: st.anel, fecha: true, cor: '#b98900', w: 2, tr: '6 4', fundo: 'rgba(255,214,10,.14)' }, { pts: [lin[0], ...pts, lin.at(-1)], cor: '#0b6a1f', w: 4 }] })}${legenda([L_CAR, L_VIZ, L_NOVA])}
    <div class="mcres"><span class="mcdot" style="background:${COR[v.cor]}"></span><b>${v.selo}</b></div>
    <p>${esc(v.txt(m, t))}</p>${ok ? `<p><b>${area}</b></p>` : ''}${extra ? `<div class="warn">${extra}</div><div style="height:10px"></div>` : ''}
    ${m.usar ? '<p><b>✓ Esta linha já está no seu desenho.</b></p>' : ''}
    ${ok ? (m.usar || cruza ? '' : '<button class="btn" id="gUsa">Usar esta linha no meu desenho</button>') : '<button class="btn" id="gTec">Enviar a um técnico de confiança</button>'}
    ${m.usar ? '<button class="btn" id="gSeg">Continuar</button><button class="btn alt" id="gTira">Voltar ao desenho do CAR</button>' : `<button class="btn ${cruza ? '' : 'alt'}" id="gDeNovo">Medir de novo</button><button class="btn alt" id="gSeg">Manter o desenho do CAR</button>`}
    ${m.ver === 'parcial' ? linha('id="gTec"', IC.chat, 'whats', 'Enviar a um técnico de confiança') : ''}
    ${linha('id="gVolta"', IC.doc, 'cinza', 'Todos os pontos')}`,
  `${v.t}. ${v.txt(m, t)} ${ok ? area : ''} ${extra}`);
  const segue = () => { const f = st.trechos.findIndex((_, i) => !medido(i)); if (f >= 0) guiaTrecho(f); else { const l = pendenciasCar(carUlt); if (l[1]) guiaPendencia(l[1].id); else guiaFinal(); } };
  liga({
    gTec: guiaTecnico, gVolta: guiaResumo, gDeNovo: () => guiaTrecho(k), gSeg: segue,
    gUsa: async () => { m.usar = true; if (await guiaAplicar()) guiaResultado(k); else { m.usar = false; guiaSalvar(); } },
    gTira: async () => { m.usar = false; if (await guiaAplicar()) guiaResultado(k); else { m.usar = true; guiaSalvar(); } },
  });
}
function perimetroSem(k) { return montarPerimetro(G.st.anel, usados().filter((x) => x.k !== k).map((x) => ({ t: x.t, pts: x.m.pts }))); }

/* leva os trechos aceitos para o perímetro guardado nas coletas; devolve false se a pessoa desistir */
const assina = (c) => `${c.length}|${measure(c, true).area.toFixed(1)}|${measure(c, true).per.toFixed(1)}`;
async function guiaAplicar() {
  const st = G.st, us = usados(); let f = feicaoGuia();
  if (!f && !us.length) return true;
  if (f && st.sig && assina(f.coords) !== st.sig && !(await ask('Você ajustou este desenho à mão depois da última medição. Trocar pelo desenho do caminho guiado?'))) return false;
  const coords = montarPerimetro(st.anel, us.map((x) => ({ t: x.t, pts: x.m.pts })));
  const guia = { car: st.car, medidas: us.map((x) => ({ trecho: x.k + 1, ver: x.m.ver, margem: x.m.margem, entra: x.m.entra, desvio: x.m.desvio })) };
  if (f) { f.coords = coords; f.guia = guia; f.conf = []; await DB.put('features', f); drawFeatures(); } else {
    f = { id: uid(), type: 'polygon', name: `CAR ${st.car.slice(0, 10)}`, coords, photos: [], note: `Desenho do CAR ${st.car} (SICAR), com a divisa conferida no terreno pelo caminho guiado.`, origem: 'CAR (SICAR) + GPS', classe: 'imovel', created: Date.now(), proj: PJ.atual(), guia };
    st.fid = f.id; await addFeature(f);
  }
  st.sig = assina(coords); guiaSalvar(); return true;
}

/* ---------------- 3. conferir e gerar o arquivo ---------------- */
function guiaFinal() {
  const st = G.st, l = pendenciasCar(carUlt), us = usados(), f = feicaoGuia(), antes = { type: 'polygon', coords: st.anel || [] }, mudou = us.length && f;
  const falta = [];
  st.trechos.forEach((t, k) => { const m = medido(k); if (!m) falta.push(`Conferir o trecho ${k + 1} da divisa no terreno.`); else if (m.ver !== 'corrige') falta.push(`Trecho ${k + 1} da divisa: ${GUIA_VER[m.ver].t.toLowerCase()}. Leve a um técnico.`); else if (!m.usar) falta.push(`Decidir se usa a linha medida no trecho ${k + 1}.`); });
  l.forEach((p) => { if ((p.id !== 'sobreposicao' || !st.trechos.length)) falta.push(`${guiaItem(p).t}: ${st.tec[p.id] ? 'encaminhado, aguarde a resposta do técnico ou do órgão.' : 'procurar um técnico.'}`); });
  if (mudou) falta.push('Enviar a retificação no SICAR. O Rumo gera o arquivo, mas não envia.');
  const emb = carUlt.geojson?.embargo ? 'Imóvel com área embargada não pode ser retificado direto no sistema: é preciso pedir a liberação na aba Retificação da Central do Proprietário/Possuidor.' : '';
  let comp = '', fala = '';
  if (mudou) {
    const a = measure(st.anel, true).area / 10000, b = measure(f.coords, true).area / 10000, sa = situacaoCar(antes).sobreposicao, sb = situacaoCar(f).sobreposicao, mg = Math.max(...us.map((x) => x.m.margem));
    const lim = (v) => (v < 0.005 ? 'nada' : haTxt(v));
    const foco = us.flatMap((x) => [...linhaDoTrecho(st.anel, x.t), ...x.m.pts]);
    comp = `${croqui({ foco: us.length === 1 ? foco : [...st.anel, ...f.coords], titulo: 'Antes e depois do perímetro', linhas: [{ pts: st.anel, fecha: true, cor: '#b98900', w: 2, tr: '6 4' }, { pts: f.coords, fecha: true, cor: '#0b6a1f', w: 3, fundo: 'rgba(11,106,31,.10)' }] })}${legenda([['#b98900', 'Antes'], ['#0b6a1f', 'Depois'], L_VIZ])}
      <table class="gtab"><thead><tr><th></th><th scope="col">Antes</th><th scope="col">Depois</th></tr></thead><tbody>
      <tr><th scope="row">Área do imóvel</th><td>${haTxt(a)}</td><td>${haTxt(b)}</td></tr>
      <tr><th scope="row">Entra no vizinho</th><td>${lim(sa)}</td><td>${lim(sb)}</td></tr></tbody></table>
      <p class="s">A linha nova foi medida com margem de ±${mTxt(mg)}, então os números de "Depois" são aproximados.</p>`;
    fala = `Antes, o imóvel tinha ${haTxt(a)} e entrava ${lim(sa)} no vizinho. Depois, tem ${haTxt(b)} e entra ${lim(sb)}. A margem da medição é de ${mTxt(mg)}.`;
  } else { fala = 'Seu desenho não mudou, então não há arquivo para gerar.'; comp = `<p>${fala}</p>`; }
  const partes = mudou && !st.simples;
  telaGuia(`${passos(3)}<h2>${mudou ? 'Antes e depois' : 'Conferência'}</h2>${ouvir()}${comp}
    <h3>O que ainda falta</h3>${falta.length ? `<ul class="gfalta">${falta.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : '<p>Nada nas bases que consultamos.</p>'}
    ${emb ? `<div class="warn">${emb}</div><div style="height:10px"></div>` : ''}
    ${partes ? '<div class="warn">Seu CAR tem mais de uma parte ou um vazio no meio. O arquivo do app levaria só uma parte e apagaria o resto. Leve a medição a um técnico.</div><div style="height:10px"></div>' : ''}
    ${mudou && !partes ? '<button class="btn" id="gArq">Conferir e gerar o arquivo para o SICAR</button>' : ''}
    <button class="btn ${mudou && !partes ? 'alt' : ''}" id="gTec">Enviar resumo a um técnico</button>
    ${linha('id="gRes"', IC.doc, 'cinza', 'Todos os pontos')}${linha('id="gZera"', IC.trash, 'cinza', 'Recomeçar este caminho')}`,
  `${fala} O que ainda falta: ${falta.join(' ') || 'nada nas bases que consultamos.'} ${emb}`);
  liga({
    gArq: () => mostrarConferencia(f), gTec: guiaTecnico, gRes: guiaResumo,
    gZera: async () => {
      if (!(await ask('Apagar as medições deste caminho e voltar ao desenho do CAR?'))) return;
      if (f) { await DB.del('features', f.id); for (const p of f.photos) await DB.del('photos', p); S.features = S.features.filter((x) => x.id !== f.id); drawFeatures(); }
      Object.assign(st, { med: {}, tec: {}, rasc: null, fid: null, sig: null }); guiaSalvar(); guiaResumo();
    },
  });
}

/* itens da conferência final para um perímetro que veio do caminho guiado */
function conferenciaGuia(f, add) {
  for (const m of f.guia?.medidas || []) add(m.ver === 'corrige' && m.margem < 1 ? 'ok' : 'atencao', `Divisa medida no terreno (trecho ${m.trecho})`,
    m.ver === 'corrige' ? `Medida com margem de ±${mTxt(m.margem)}. Se o vizinho ou o órgão questionar, confirme com receptor de precisão.` : `${GUIA_VER[m.ver].t}. Fale com um técnico antes de enviar.`);
}

$('#btnGuia').onclick = () => (G.st && carUlt?.imovel?.codigo === G.st.car ? guiaResumo() : guiaInicio());
