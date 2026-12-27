/* SPDX-License-Identifier: AGPL-3.0-or-later
   Rumo · CARTOGRIM: a notificação do CAR vira tarefas de campo e sai um dossiê, do produtor para o técnico responsável.
   Usa as funções do app.js e do guia.js e precisa ser carregado depois deles.
   O dossiê não é laudo nem resposta ao órgão: junta o que o produtor consegue mostrar e diz o que falta. */

/* ---------------- regras ---------------- */
const DOS_ACC_PONTO = 15;     // ponto com leitura pior que isto não é gravado
const DOS_ACC_FOTO = 100;     // acima disto a posição não serve e a foto fica sem coordenada
const DOS_LONGE = 150;        // m: distância do lugar citado na notificação que gera aviso (somada ao erro do GPS)
const DOS_LARGURAS = [10, 50, 200, 600]; // m: larguras em que a faixa de APP muda (Lei 12.651/2012, art. 4º, I)

/* ---------------- pendências, tarefas e provas ----------------
   tipos de prova: foto (com coordenada), doc (papel ou foto antiga, sem carimbo), ponto (GPS parado),
   opcao (escolha), texto, largura (três medidas) e guia (divisa andada no caminho guiado). opc = ajuda, mas não é cobrada. */
const DOS_TIPOS = {
  documentos: {
    t: 'Documentos e ART', s: 'Documentos', ic: IC.doc, cor: 'azul', casa: true,
    ex: 'O órgão pediu papel que não está no cadastro, está vencido ou não dá para ler.',
    tar: [
      { t: 'Fotografar os documentos', pq: 'O técnico vê logo o que você já tem e o que ainda falta buscar.', pr: [
        { id: 'terra', k: 'doc', t: 'Documento da terra', d: 'Escritura, título, contrato ou declaração de posse. Todas as páginas.', min: 1 },
        { id: 'dono', k: 'doc', t: 'Documento do dono ou de quem tem a posse', min: 1 },
        { id: 'recibo', k: 'doc', t: 'Recibo do CAR', min: 1 }] },
      { t: 'Emitir a ART', tec: 'A ART é o papel em que o técnico assume a responsabilidade pelo serviço. Só ele pode emitir.' }],
    lim: 'Fotos de documentos servem para conferência. O técnico deve ver os originais.',
  },
  acesso: {
    t: 'Como chegar ao imóvel', s: 'Acesso', ic: IC.nav, cor: 'laranja',
    ex: 'O cadastro não explica bem o caminho até o imóvel.',
    tar: [{ t: 'Mostrar a entrada e o caminho', pq: 'A foto com coordenada mostra onde fica a entrada. Assim ninguém precisa voltar só para isso.', pr: [
      { id: 'entrada', k: 'foto', t: 'Entrada ou porteira', d: 'Fique na entrada e fotografe de frente.', min: 1 },
      { id: 'estrada', k: 'foto', t: 'Estrada, ramal ou porto que leva até lá', min: 1 },
      { id: 'caminho', k: 'texto', t: 'O caminho, saindo da cidade', d: 'Ex.: saindo da cidade, 12 km pela PA até o ramal, depois 3 km de terra.' }] }],
    lim: 'O caminho escrito é informação do produtor.',
  },
  vegetacao: {
    t: 'Mata que não está no cadastro', s: 'Mata', ic: IC.leaf, cor: 'verde', local: true,
    ex: 'A imagem de satélite mostra mata nativa que não foi desenhada no seu CAR.',
    tar: [{ t: 'Mostrar a mata', pq: 'O técnico precisa saber se é mata mesmo e até onde ela vai, para desenhar no cadastro.', pr: [
      { id: 'mata', k: 'foto', t: 'A mata, de dois lugares diferentes', d: 'Fique na beirada e pegue o chão e a copa das árvores.', min: 2 },
      { id: 'como', k: 'opcao', t: 'Como é a mata hoje?', op: ['Mata fechada', 'Capoeira, mata voltando', 'Campo ou cerrado natural', 'Não é mata', 'Não sei'] },
      { id: 'beira', k: 'ponto', t: 'Pontos na beirada da mata', d: 'Pare em pelo menos 3 pontos da beirada, um em cada canto.', min: 3 }] }],
    lim: 'Os pontos mostram por onde a beirada passa, com erro de alguns metros. Não são o contorno medido da mata.',
  },
  aberta: {
    t: 'Área aberta depois de 2008', s: 'Área aberta', ic: IC.toco, cor: 'vermelho', local: true, sens: true,
    ex: 'O órgão viu uma área aberta que pode ter sido aberta depois de 22 de julho de 2008, ou que está marcada no cadastro como outra coisa.',
    tar: [
      { t: 'Mostrar como está o lugar hoje', pq: 'Pode ser erro de classe no desenho. A foto ajuda o técnico a ver o que existe ali.', pr: [
        { id: 'hoje', k: 'foto', t: 'O lugar hoje, de dois lados', min: 2 },
        { id: 'uso', k: 'opcao', t: 'O que tem lá hoje?', op: ['Roça', 'Pasto', 'Casa, curral ou açude', 'Mata voltando', 'Mata', 'Não sei'] }] },
      { t: 'Juntar provas da época', pq: 'A foto de hoje não prova como era em 2008. O que ajuda é papel ou foto antiga com data.', pr: [
        { id: 'antigo', k: 'doc', t: 'Foto antiga ou papel com data', d: 'Nota de venda, contrato, financiamento, vacina do gado.', min: 1 },
        { id: 'autoriza', k: 'doc', t: 'Autorização para abrir a área, se tiver', min: 1, opc: true }] }],
    lim: 'As fotos mostram a situação no dia em que foram tiradas. Não provam como era a área em 22/07/2008.',
  },
  agua: {
    t: 'Rio, igarapé ou nascente', s: 'Água', ic: IC.agua, cor: 'teal', local: true,
    ex: 'Falta desenhar um rio, igarapé ou nascente, ou a largura que está no cadastro não bate.',
    tar: [
      { t: 'Mostrar a água e as margens', pq: 'O técnico confere se a água existe mesmo e por onde ela passa.', pr: [
        { id: 'margens', k: 'foto', t: 'A água e as duas margens', d: 'De um lugar seguro, sem entrar na água.', min: 2 },
        { id: 'beira', k: 'ponto', t: 'Pontos na beira da água', d: 'Pare em pelo menos 2 pontos da mesma margem. Na nascente, marque bem ao lado.', min: 2 }] },
      { t: 'Medir a largura', pq: 'A faixa de mata que precisa ficar na beira muda conforme a largura.', pr: [
        { id: 'largura', k: 'largura', t: 'Largura em 3 lugares', d: 'De barranco a barranco, fora do tempo de cheia. Se for nascente ou não der para medir com segurança, toque em "Não consegui".' }] }],
    lim: 'A largura foi informada pelo produtor. Para APP, a orientação da SEMAS fala em laudo técnico.',
  },
  rl: {
    t: 'Reserva Legal de imóvel pequeno', s: 'Reserva Legal', ic: IC.arvore, cor: 'verde', sens: true,
    ex: 'Imóvel que tinha até 4 módulos fiscais em 22 de julho de 2008 pode ficar com a mata que tinha nessa data como Reserva Legal. É a regra do artigo 67. O técnico precisa mostrar que ela vale para você.',
    tar: [
      { t: 'Mostrar a mata que existe hoje', pq: 'O técnico compara a mata de hoje com a imagem de 2008.', pr: [
        { id: 'mata', k: 'foto', t: 'A mata que existe hoje no imóvel', min: 2 }] },
      { t: 'Juntar provas de 2008', pq: 'Para a regra valer, conta o tamanho do imóvel e a mata que havia em 2008.', pr: [
        { id: 'tamanho', k: 'doc', t: 'Papel com o tamanho do imóvel naquela época', d: 'Escritura, contrato, ITR ou cadastro do INCRA.', min: 1 },
        { id: 'existia', k: 'opcao', t: 'A mata de hoje já existia em 2008?', op: ['Sim, toda', 'Só uma parte', 'Não', 'Não sei'] }] }],
    lim: 'A foto de hoje não prova a mata de 2008. Essa conferência depende de imagem de satélite da época e do técnico.',
  },
  divisa: {
    t: 'Divisa com o vizinho', s: 'Divisa', ic: IC.poly, cor: 'roxo',
    ex: 'O desenho do seu CAR entra no de outro imóvel.',
    tar: [{ t: 'Andar no trecho da divisa', pq: 'O app mostra só o pedaço que entra no vizinho e compara com a linha que você andar.', pr: [
      { id: 'linha', k: 'guia', t: 'Divisa andada no local' }] }],
    lim: 'A linha foi medida com GPS de celular. A margem está escrita em cada trecho.',
  },
  outra: {
    t: 'Outro pedido', s: 'Outro pedido', ic: IC.clip, cor: 'cinza',
    ex: 'A notificação pede algo que o app não reconhece. Mostre ao técnico o papel original.',
    tar: [{ t: 'Explicar e mostrar', pq: 'Assim o técnico não deixa este pedido passar.', pr: [
      { id: 'pedido', k: 'texto', t: 'O que a notificação pede', d: 'Copie do papel, com as mesmas palavras.' },
      { id: 'foto', k: 'foto', t: 'Foto do lugar, se for o caso', min: 1, opc: true },
      { id: 'papel', k: 'doc', t: 'Papel que ajude a explicar, se tiver', min: 1, opc: true }] }],
    lim: 'O app não reconhece este tipo de pedido. Confira na notificação original.',
  },
};
/* tarefas da pendência, ajustadas ao que a notificação pediu */
function tarDe(id) {
  const p = DOS.st && pendDe(id), tar = DOS_TIPOS[id].tar;
  if (id === 'documentos' && p?.docs?.length) return [{ ...tar[0], pr: p.docs.map((t, i) => ({ id: 'd' + i, k: 'doc', t: esc(t), min: 1 })) }, tar[1]];
  if (id === 'agua' && p?.largo) return tar.map((x) => ({ ...x, t: x.t === 'Medir a largura' ? 'Conferir a largura com o técnico' : x.t, pr: x.pr.map((y) => (y.k === 'largura' ? { ...y, opc: true, d: 'A notificação fala em rio largo. Não tente medir de uma margem à outra. O técnico mede pela imagem. Anote aqui só se for um igarapé estreito.' } : y)) }));
  return tar;
}
const provasDe = (id) => tarDe(id).flatMap((x) => x.pr || []);
const DOS_RESP = { sim: 'É isso mesmo', nao: 'Não concordo', duvida: 'Não sei' };
const DOS_COMO = ['Trena', 'Corda medida', 'Passos', 'No olho'];

/* ---------------- estado: um dossiê por trabalho, só no aparelho ---------------- */
const DOS = { st: null, volta: null, alvo: null, blob: null, lendo: false };
const chaveDos = (pj = PJ.atual()) => 'cc_dos_' + pj;
const dosLer = (pj) => { try { return JSON.parse(localStorage.getItem(chaveDos(pj)) || 'null'); } catch (e) { return null; } };
function dosSalvar() {
  try { localStorage.setItem(chaveDos(), JSON.stringify(DOS.st)); return true; } catch (e) { toast('A memória do celular está cheia. Se fechar o app, parte do dossiê pode se perder.', 6000); return false; }
}
function dosHist(t, p) { DOS.st.hist.push({ q: Date.now(), t, p: p || null }); dosSalvar(); }
const dosPends = () => DOS.st.pend.filter((p) => !p.fora);
const pendDe = (id) => DOS.st.pend.find((p) => p.id === id);
/* as provas com coordenada são coletas comuns, marcadas com f.dos; se a pessoa apagar em Coletas, somem daqui também */
const coletasDe = (p, pr) => S.features.filter((f) => f.dos === `${p.id}.${pr.id}`).sort((a, b) => a.created - b.created);
const fotosDe = (p, pr) => [...coletasDe(p, pr).flatMap((f) => f.photos.map((id) => ({ id, f }))), ...(p.soltas[pr.id] || []).map((id) => ({ id, f: null }))];

/* apaga o que o dossiê guarda fora das coletas (usado também ao excluir o trabalho) */
async function dosLimpar(pj) {
  const st = dosLer(pj); if (!st) return;
  for (const p of st.pend) for (const l of Object.values(p.soltas)) for (const id of l) await DB.del('photos', id);
  localStorage.removeItem(chaveDos(pj)); if (pj === PJ.atual()) { DOS.st = null; DOS.volta = null; DOS.blob = null; }
}

function medidasGuia() {
  const g = DOS.st.car ? guiaLer(DOS.st.car) : null; if (!g?.trechos?.length) return null;
  return { n: g.trechos.length, l: g.trechos.map((t, k) => ({ t, k, m: g.med[k] })).filter((x) => x.m) };
}
/* situação de uma prova: ok, parte, nao (a pessoa disse que não conseguiu) ou nv (não verificado) */
function provaSit(p, pr) {
  let n = 0, min = pr.min || 1;
  if (pr.k === 'foto' || pr.k === 'doc') n = fotosDe(p, pr).length;
  else if (pr.k === 'ponto') n = coletasDe(p, pr).length;
  else if (pr.k === 'guia') { const g = medidasGuia(); if (g) { n = g.l.length; min = g.n; } }
  else if (pr.k === 'largura') { n = p.r[pr.id]?.m?.length || 0; min = 3; }
  else n = p.r[pr.id] ? 1 : 0;
  const e = n >= min ? 'ok' : p.nao[pr.id] != null ? 'nao' : n ? 'parte' : 'nv';
  return { e, n, min };
}
const SIT_TXT = { ok: ['verde', 'Feito'], parte: ['laranja', 'Falta completar'], nao: ['laranja', 'Não consegui'], nv: ['cinza', 'Não verificado'] };
function pendSit(p) {
  const l = provasDe(p.id).filter((x) => !x.opc).map((x) => provaSit(p, x).e), f = l.filter((e) => e === 'ok').length, nao = l.filter((e) => e === 'nao').length;
  if (f + nao === l.length) return nao ? { cor: 'laranja', t: `Revisado, faltam ${nao} ${nao === 1 ? 'prova' : 'provas'}`, fim: true } : { cor: 'verde', t: 'Pronto para o técnico', fim: true };
  if (l.every((e) => e === 'nv')) return { cor: 'cinza', t: 'Não verificado', fim: false };
  return { cor: 'laranja', t: `Em andamento, ${f + nao} de ${l.length}`, fim: false };
}

/* ---------------- ler a notificação ---------------- */
const semAcento = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const JUNTO = '\u2060'; // segura a abreviação ("art. 67") na mesma frase
function frasesDe(txt) {
  return txt.replace(/\s+/g, ' ').replace(/\b(arts?|n|nº|no|inc|par|fls?|sra?|dra?|exmo|lat|long)\.\s/gi, `$1.${JUNTO}`)
    .split(/(?<=[.;:])\s+(?=[A-ZÀ-Ú0-9"“(•\-])|\s(?=\d{1,2}(?:\.\d{1,2})*[.)]\s+[A-ZÀ-Ú])|\s*[•▪●]\s*/)
    .map((f) => f.replaceAll(JUNTO, ' ').replace(/^\s*\d{1,2}(?:\.\d{1,2})*[.)]?\s+(?=\D)/, '').trim()).filter((f) => f.length >= 15);
}
function tiposDaFrase(f) {
  const s = semAcento(f), out = [], tem = (re) => re.test(s);
  if (tem(/\bdocument(?:o|os|acao)\b|matricula do imovel|responsabilidade tecnica|\bprocuracao\b|comprovante|escritura/) || /\bART\b(?!\.?\s*\d)/.test(f)) out.push('documentos');
  if (tem(/(?:acesso|chegar|estrada|vicinal|ramal|roteiro|croqui).{0,40}(?:imovel|propriedade)|(?:imovel|propriedade).{0,40}(?:via|estrada|roteiro|croqui) de acesso/)) out.push('acesso');
  if (tem(/desmat|supressao|(?:apos|posterior\w*|depois de|pos)\W{0,3}(?:a |ao |o )?(?:dia |marco |\d{1,2}[/. ]|de |julho |\d{2}[/. ])*2008|areas? (?:antropizadas? )?(?:nao )?consolidadas?|regeneracao|cobertura do solo|uso (?:alternativo )?do solo|antropiz/)) out.push('aberta');
  if (tem(/reserva legal|\bart(?:igo)?\.? ?67\b/)) out.push('rl');
  if (tem(/curso.{0,3}d.?agua|hidrograf|igarape|nascente|olho.{0,3}d.?agua|corrego|preservacao permanente|\bapps?\b|(?:margem|margens|largura|leito).{0,30}\brios?\b/)) out.push('agua');
  if (tem(/vegetacao nativa|remanescente|floresta nativa/) && (!out.some((x) => x === 'aberta' || x === 'rl' || x === 'agua') || tem(/nao (?:foi |foram |esta |estao )?(?:declarad|informad|desenhad|vetorizad|cadastrad)/))) out.push('vegetacao');
  if (tem(/sobrepos|sobrepoe|confrontan|divisa|limites? do imovel/) && !FORA_DA_DIVISA.test(s)) out.push('divisa');
  // "apresente a documentação pertinente" dentro de outro assunto é prova daquele assunto, não um pedido à parte
  return out.length > 1 && !/\bART\b(?!\.?\s*\d)/.test(f) && !tem(/matricula do imovel|responsabilidade tecnica|\bprocuracao\b|escritura/) ? out.filter((x) => x !== 'documentos') : out;
}
/* embargo e área protegida não se resolvem andando na divisa: vão para "Outro pedido", com o texto do papel */
const FORA_DA_DIVISA = /embarg|terras? indigena|unidades? de conservacao|assentamento|quilombo|area protegida/;
/* coordenadas em graus decimais ou em graus, minutos e segundos; só aceita o que cai no Pará e perto */
function coordsDaFrase(f) {
  const out = [], poe = (lat, lng) => { if (lat > -10.2 && lat < 2.9 && lng > -59.2 && lng < -45.8 && !out.some((o) => Math.abs(o.lat - lat) + Math.abs(o.lng - lng) < 1e-5)) out.push({ lat, lng }); };
  for (const m of f.matchAll(/([-−–]?)(\d{1,2}[.,]\d{4,})\s*[°º]?\s*([SN]?)[\s,;/e]*(?:long\w*\.?:?\s*)?([-−–]?)(\d{2}[.,]\d{4,})/gi)) {
    const a = Number(m[2].replace(',', '.')), b = Number(m[5].replace(',', '.'));
    poe(m[3].toUpperCase() === 'N' ? a : m[1] || m[3] || !m[4] ? -a : a, -b);
  }
  // centroide em X (longitude) e Y (latitude), em qualquer ordem
  for (const m of f.matchAll(/centr[oó]ide\s*([XY])\s*:?\s*([-−–]?\d{1,2}[.,]\d{3,})\s*[,;]?\s*centr[oó]ide\s*([XY])\s*:?\s*([-−–]?\d{1,2}[.,]\d{3,})/gi)) {
    const v = [m[2], m[4]].map((x) => Number(x.replace(/[−–]/, '-').replace(',', '.'))), x = m[1].toUpperCase() === 'X' ? 0 : 1; if (m[1].toUpperCase() !== m[3].toUpperCase()) poe(v[1 - x], v[x]);
  }
  const g = /(\d{1,2})\s*[°º]\s*(\d{1,2})\s*['’′]\s*(\d{1,2}(?:[.,]\d+)?)\s*(?:"|”|″|'')\s*([SNOWL])/gi, l = [...f.matchAll(g)].map((m) => ({ v: Number(m[1]) + Number(m[2]) / 60 + Number(m[3].replace(',', '.')) / 3600, h: m[4].toUpperCase() }));
  for (let i = 1; i < l.length; i++) if ('SN'.includes(l[i - 1].h) && 'OW'.includes(l[i].h)) poe(l[i - 1].h === 'S' ? -l[i - 1].v : l[i - 1].v, -l[i].v);
  return out;
}
/* Formato em campos do SICAR ("Inconsistência:", "Detalhamento:", "Recomendação:"...). Separa cada inconsistência com
   seus campos e devolve o que sobrou como texto corrido. Sem esses campos, tudo volta como texto corrido. */
const DOS_CAMPOS = /(?:^|\s)(Campos\s+Inconsistentes|Detalhamento|Recomenda[çc][ãa]o|Atendimento|Observa[çc][ãa]o|Justificativa(?: de n[ãa]o aprova[çc][ãa]o)?|Anexo)\s*:/gi;
function separaNotificacao(txt) {
  // cabeçalho e rodapé repetidos em cada página, títulos de seção e linhas com dados da pessoa não são pedidos
  let l = txt.split(/\s*\n\s*|\s{2,}/).map((x) => x.replace(/CAR\s*[-–]\s*(?:NOTIFICA[ÇC][ÃA]O|Cadastro Ambiental Rural)|P[áa]gina\s*\d+\s*\/\s*\d+|CAR:\s*[A-Z]{2}-\d{7}-[0-9A-F.]{32,40}|Protocolo:\s*\S+|Data de Emiss[ãa]o:\s*[\d/]+/gi, ' ').trim()).filter(Boolean);
  const docs = [], di = l.findIndex((x) => /^documentos solicitados:?$/i.test(x));
  if (di >= 0) { let i = di + 1; for (; i < l.length && docs.length < 15 && l[i].length <= 120 && !/^(?:identifica[çc][ãa]o d|inconsist|observa|cobertura d)|[.:]$/i.test(l[i]); i++) docs.push(l[i]); l.splice(di, i - di); }
  l = l.filter((x, i) => !/^(?:nome|cpf|cnpj|rg|endere[çc]o|telefone|e-?mail)\b[^:]{0,40}:/i.test(x)).map((x, i, a) => (/^inconsist[êe]ncias em /i.test(x) || /^inconsist[êe]ncias em /i.test(a[i + 1] || '') && !/[.:;]$/.test(x) || /^(?:observa[çc][ãa]o|documentos|anexos:?|imagem \d+)$/i.test(x) ? '\n' : x));
  const blocos = [], solto = [];
  l.join(' ').split(/(?=(?:^|\s)Inconsist[êe]ncia\s*:)/).forEach((parte) => {
    if (!/^\s*Inconsist[êe]ncia\s*:/.test(parte)) return solto.push(parte);
    const fim = parte.match(/Adicionado em \d{2}\/\d{2}\/\d{4}(?: [àa]s \d{1,2}:\d{2})?/i), corpo = fim ? parte.slice(0, fim.index) : parte; if (fim) solto.push(parte.slice(fim.index + fim[0].length));
    const m = [...corpo.matchAll(DOS_CAMPOS)], limpo = (x) => x.replace(/\s+/g, ' ').trim(), c = { titulo: limpo(corpo.slice(0, m[0]?.index ?? corpo.length).replace(/^\s*Inconsist[êe]ncia\s*:/, '')), campos: '', det: '', rec: '', obs: '', anexo: '' };
    m.forEach((x, i) => { const k = semAcento(x[1]), v = limpo(corpo.slice(x.index + x[0].length, m[i + 1]?.index ?? corpo.length)), n = k.startsWith('campos') ? 'campos' : k.startsWith('det') ? 'det' : k.startsWith('rec') ? 'rec' : k.startsWith('anexo') ? 'anexo' : k.startsWith('atend') ? '' : 'obs'; if (n) c[n] = `${c[n]} ${v}`.trim(); });
    blocos.push(c);
  });
  return { blocos, docs, solto: solto.join('\n').split('\n').filter((x) => x.trim()) };
}
const docNome = (t) => t.replace(/\s*d[oae]\(?s?\)?\s+(?:propriet[áa]ri|possuidor).*$/i, ' do dono ou de quem tem a posse');
const haBR = (v) => fmt(Number(v.replace(',', '.')), 2);
function lerNotificacao(txt) {
  const r = { ach: {}, resto: [], car: '', prazo: null, num: '', emitida: '' }, curta = (s) => (s.length > 600 ? s.slice(0, 597) + '…' : s);
  const ach = (id) => (r.ach[id] ||= { txt: [], loc: [], info: [] });
  const poe = (id, f, max = 14) => { const a = ach(id), t = curta(f.trim()); if (!t || a.txt.includes(t)) return; if (/relat[óo]rio fotogr[áa]fico/i.test(t)) { a.txt.unshift(t); a.foto = true; } else if (a.txt.length < max) a.txt.push(t); else a.cortou = true; };
  const { blocos, docs, solto } = separaNotificacao(txt);
  for (const b of blocos) {
    const semDoc = (t) => tiposDaFrase(t).filter((x) => x !== 'documentos');
    let ids = semDoc(`${b.titulo}. ${b.det} ${b.campos}`); if (tiposDaFrase(b.rec).includes('rl') && !ids.includes('rl')) ids.push('rl'); if (!ids.length) ids = semDoc(b.rec); if (!ids.length) ids = tiposDaFrase(`${b.titulo}. ${b.det} ${b.rec}`);
    const todo = `${b.titulo}. ${b.det} ${b.rec}`.trim(); if (!ids.length || FORA_DA_DIVISA.test(semAcento(todo))) r.resto.push(curta(todo));
    if (FORA_DA_DIVISA.test(semAcento(todo))) ids = ids.filter((x) => x !== 'divisa'); if (!ids.length) continue;
    const areas = [...b.campos.matchAll(/[ÁA]rea\s*(?:\(ha\))?\s*:\s*(\d+(?:[.,]\d+)?)/gi)].map((m) => m[1]).filter((v) => Number(v.replace(',', '.')) >= 0.005), locs = coordsDaFrase(b.campos);
    if (locs.length && locs.length === areas.length) locs.forEach((c, i) => { c.ha = Number(areas[i].replace(',', '.')); });
    for (const id of ids) {
      const a = ach(id); [b.det || b.titulo, b.rec, b.obs].forEach((t) => t && poe(id, t, 60)); // cada inconsistência é um pedido: nenhuma pode sumir
      if (areas.length) a.info.push(`${areas.length === 1 ? 'Área citada' : 'Áreas citadas'}: ${areas.map((v) => `${haBR(v)} ha`).join(', ')}${b.anexo ? ` (${b.anexo.replace(/^imagem/i, 'veja a Imagem')} no papel)` : ''}.`); else if (b.anexo) a.info.push(`${b.anexo.replace(/^imagem/i, 'Veja a Imagem')} no papel.`);
      if (DOS_TIPOS[id].local) for (const c of locs) if (a.loc.length < 12) a.loc.push({ ...c });
      if (id === 'agua' && [...b.campos.matchAll(/(\d+) a (\d+) metros/gi)].some((m) => +m[2] >= 50)) a.largo = true;
    }
  }
  for (const a of Object.values(r.ach)) a.info = [...new Set(a.info)];
  if (docs.length) { const a = ach('documentos'); a.docs = [...new Set(docs.filter((d) => !/\bART\b|responsabilidade t[ée]cnica/i.test(d)).map(docNome))]; poe('documentos', `Documentos solicitados: ${docs.join('; ')}.`); }
  for (const bl of solto) for (const f of frasesDe(bl)) {
    if (f.endsWith(':')) continue;
    const l = tiposDaFrase(f);
    for (const id of l) { poe(id, f); if (DOS_TIPOS[id].local) for (const c of coordsDaFrase(f)) if (ach(id).loc.length < 12) ach(id).loc.push(c); }
    if (r.resto.length < 8 && (FORA_DA_DIVISA.test(semAcento(f)) || !l.length && /\b(?:apresent|corrig|corrij|retific|justific|comprov|esclare|inform|adequ|regulariz)(?:ar|ir|a|e|ue|er|cer|ca)\b/.test(semAcento(f)))) r.resto.push(curta(f));
  }
  const s = semAcento(txt).replace(/\s+/g, ' '), pz = s.match(/prazo.{0,60}?(\d{1,3}) ?(?:\([^)]{3,40}\) ?)?dias/) || s.match(/(\d{1,3}) ?(?:\([^)]{3,40}\) ?)?dias.{0,40}prazo/), def = s.match(/reserva legal excedente ?\/ ?passivo ?: ?[-−–] ?(\d+(?:[.,]\d+)?) ?ha/);
  if (def) poe('rl', `Reserva legal excedente/passivo: -${def[1]} ha`), ach('rl').info.push(`Pela conta da notificação, faltam ${haBR(def[1])} ha de Reserva Legal. Pergunte ao técnico se vai ser preciso recompor mata.`);
  // o número citado depois de "sobreposição com" ou "confrontante" é o do vizinho, não o da pessoa
  const doVizinho = (m) => /sobrep|confront|vizinh/.test(semAcento(txt.slice(Math.max(0, m.index - 90), m.index)).split(/[.;\n]\s/).at(-1));
  r.car = ([...txt.matchAll(/\bPA-\d{7}-[0-9A-F.]{32,40}/gi)].find((m) => !doVizinho(m))?.[0] || '').replace(/\.$/, '').toUpperCase();
  if (pz && +pz[1] > 0 && +pz[1] <= 365) r.prazo = +pz[1];
  r.num = txt.match(/protocolo\s*:\s*([A-Z0-9][\w./-]{4,30}\d)/i)?.[1] || txt.match(/notifica[çc][ãa]o\s*(?:n[º°o.]*\s*)?[:\s]*(\d[\d./-]{2,20}\d)/i)?.[1] || '';
  r.emitida = txt.match(/data de emiss[ãa]o\s*:\s*(\d{2}\/\d{2}\/\d{4})/i)?.[1] || '';
  return r;
}

/* ---------------- telas ---------------- */
const dosTela = (volta, html, fala) => { DOS.volta = null; DOS.tela = volta; telaGuia((DOS.st?.exemplo ? '<div class="dfic">Exemplo fictício para teste</div>' : '') + html, fala); };
const dosMapa = () => { DOS.volta = DOS.tela; closeSheet(); if (modoSimples()) { document.body.classList.add('vermapa'); inicioMede(); } }; // sai para o mapa e o botão verde traz de volta para a mesma tela
const dtDos = (d) => d.toLocaleDateString('pt-BR');
const dosPlural = (n, a, b) => `${n} ${n === 1 ? a : b}`;

function dosInicio() {
  if (S.mode === 'guia') return;
  DOS.st = dosLer(); DOS.blob = null;
  if (DOS.st) dosResumo(); else if (dosOutras().length) dosEscolhe(); else dosNova();
}
/* consultar um CAR abre outro trabalho; a notificação continua guardada no trabalho dela */
const dosOutras = () => PJ.lista().filter((p) => p.id !== PJ.atual() && dosLer(p.id)).sort((a, b) => (b.usado || b.criado) - (a.usado || a.criado));
const dosTem = () => !!dosLer() || dosOutras().length > 0;
function dosEscolhe() {
  const l = dosOutras(), fala = l.length === 1 ? 'Você já tem uma notificação guardada neste celular. Quer continuar ou começar outra?' : `Você já tem ${l.length} notificações guardadas neste celular. Escolha uma ou comece outra.`;
  dosTela(dosEscolhe, `<h2>Minhas notificações</h2><p>${fala}</p>${ouvir()}
    ${l.map((p) => `<button class="opt go ios et2" data-dn="${p.id}">${icSit('azul', IC.clip)}<div><b>${esc(p.nome)}</b><small>Continuar esta notificação</small></div></button>`).join('')}
    <button class="btn alt" id="dOutra">Recebi outra notificação</button>`, `Minhas notificações. ${fala}`);
  document.querySelectorAll('[data-dn]').forEach((b) => b.onclick = async () => {
    const id = b.dataset.dn, L2 = PJ.lista(), p = L2.find((x) => x.id === id); if (p) { p.usado = Date.now(); PJ.salvar(L2); }
    await abrirTrabalho(id); if (PJ.atual() === id) dosInicio();
  });
  liga({ dOutra: dosNova });
}
function dosNova() {
  const fala = 'O Rumo transforma a notificação em tarefas simples. Você tira as fotos e junta os papéis. No fim, sai um dossiê para o seu técnico. Quem responde ao órgão é ele.';
  dosTela(dosNova, `<h2>Recebi uma notificação</h2><p>${fala}</p>${ouvir()}
    <button class="btn" id="dPdf">Abrir o PDF da notificação</button>
    <button class="btn alt" id="dCola">Colar o texto</button>
    <button class="btn alt" id="dMao">Marcar com o papel na mão</button>
    <p class="s">A leitura acontece neste celular. A notificação não é enviada para ninguém.</p>
    ${linha('id="dEx"', IC.on, 'roxo', 'Testar com um exemplo fictício')}`, `Recebi uma notificação. ${fala}`);
  liga({ dPdf: () => $('#dosPdf').click(), dCola: dosColar, dMao: () => dosConfere({ origem: 'manual', ach: {}, resto: [], car: '', prazo: null, num: '' }), dEx: dosExemplo });
}
function dosColar() {
  dosTela(dosColar, `<h2>Colar o texto</h2><p>Copie o texto da notificação no site, no e-mail ou no WhatsApp e cole aqui.</p>
    <label class="lbl" for="dTxt">Texto da notificação</label><textarea id="dTxt" style="min-height:180px"></textarea>
    <div style="height:10px"></div><button class="btn" id="dLe">Ler o texto</button><button class="btn alt" id="dVolta">Voltar</button>`, '');
  liga({ dVolta: dosNova, dLe: () => { const t = $('#dTxt').value.trim(); if (t.length < 30) return toast('Cole o texto da notificação primeiro.'); dosConfere({ origem: 'texto', ...lerNotificacao(t) }); } });
}
$('#dosPdf').onchange = async (ev) => {
  const file = ev.target.files[0]; ev.target.value = ''; if (!file) return;
  toast('Lendo a notificação…', 60000);
  try {
    const { txt, paginas, lidas } = await pdfTexto(file); toastFim();
    if (txt.replace(/\s/g, '').length < 80) { dosConfere({ origem: 'manual', ach: {}, resto: [], car: '', prazo: null, num: '', aviso: 'Este PDF é uma foto do papel, e o app não consegue ler. Marque abaixo o que ele pede.' }); return; }
    dosConfere({ origem: 'PDF', ...lerNotificacao(txt), aviso: paginas > lidas ? `O app leu só as primeiras ${lidas} de ${paginas} páginas. Confira o resto no papel.` : '' });
  } catch (e) { console.error(e); toast(navigator.onLine ? 'Não consegui abrir este PDF. Você pode colar o texto ou marcar com o papel na mão.' : 'Sem internet para abrir PDF pela primeira vez. Marque com o papel na mão.', 7000); }
};

/* a pessoa confere o que o app achou; nada vira tarefa sem ela confirmar */
const velha = (r) => { if (!r.emitida) return false; const [d, m, a] = r.emitida.split('/').map(Number); return Date.now() - new Date(a, m - 1, d) > ((r.prazo || 30) + 30) * 864e5; };
function dosConfere(r) {
  const novo = !DOS.st, base = DOS.st, sel = new Set(novo ? Object.keys(r.ach) : dosPends().map((p) => p.id));
  if (novo && r.resto.length) { r.ach.outra = { txt: r.resto, loc: [] }; sel.add('outra'); }
  const ordem = Object.keys(DOS_TIPOS), achados = ordem.filter((id) => sel.has(id)), outros = ordem.filter((id) => !sel.has(id));
  const txtDe = (id) => (novo ? r.ach[id]?.txt : pendDe(id)?.txt) || [];
  const item = (id) => `<button class="dsel" data-sel="${id}" aria-pressed="${sel.has(id)}"><i aria-hidden="true"></i><span><b>${DOS_TIPOS[id].t}</b>${txtDe(id).length ? txtDe(id).slice(0, 2).map((t) => `<small>“${esc(t.length > 170 ? t.slice(0, 167) + '…' : t)}”</small>`).join('') + (txtDe(id).length > 2 ? `<small>E mais ${dosPlural(txtDe(id).length - 2, 'trecho', 'trechos')}.</small>` : '') : `<small>${DOS_TIPOS[id].ex}</small>`}</span></button>`;
  const lido = novo && r.origem !== 'manual';
  const fala = lido ? (achados.length ? `O app encontrou ${dosPlural(achados.length, 'assunto', 'assuntos')} na notificação. Ele procura palavras e pode errar. Confira com o papel e desmarque o que não for.` : 'O app não reconheceu nenhum pedido neste texto. Marque abaixo o que o papel pede.') : 'Marque tudo o que o papel pede.';
  dosTela(() => dosConfere(r), `<h2>${novo ? 'O que a notificação pede' : 'Mudar as pendências'}</h2>${r.aviso ? `<div class="warn">${esc(r.aviso)}</div>` : ''}${novo && velha(r) ? `<div class="warn">Esta notificação é de ${r.emitida}. Confirme com o técnico se ela ainda vale ou se já foi respondida.</div>` : ''}<p>${fala}</p>${ouvir()}
    ${achados.length ? `<h3>${lido ? 'Encontrado no texto' : 'Marcado'}</h3>${achados.map(item).join('')}` : ''}
    <h3>${achados.length ? 'Pede mais alguma coisa?' : 'Assuntos'}</h3>${outros.map(item).join('')}
    <label class="lbl" for="dCar">Número do CAR (se tiver à mão)</label><input type="text" id="dCar" value="${esc(novo ? r.car || vist().car || '' : base.car)}" placeholder="PA-1500000-XXXXXXXX…" autocomplete="off" autocapitalize="characters" spellcheck="false" ${novo ? '' : 'readonly'}>
    <label class="lbl" for="dDia">Dia em que recebeu a notificação</label><input type="date" id="dDia" class="ddata" value="${novo ? '' : base.recebida || ''}">
    <label class="lbl" for="dPz">Prazo em dias, como está no papel</label><input type="text" inputmode="numeric" id="dPz" value="${(novo ? r.prazo : base.prazo) || ''}" placeholder="Ex.: 30">
    <div style="height:14px"></div><button class="btn" id="dOk">${novo ? 'Criar minhas tarefas' : 'Salvar'}</button><button class="btn alt" id="dVolta">Voltar</button>`, fala);
  document.querySelectorAll('[data-sel]').forEach((b) => b.onclick = () => { const id = b.dataset.sel; if (sel.has(id)) sel.delete(id); else sel.add(id); b.setAttribute('aria-pressed', sel.has(id)); });
  liga({
    dVolta: () => (novo ? dosNova() : dosResumo()),
    dOk: async () => {
      if (!sel.size) return toast('Marque pelo menos um assunto.');
      const pz = parseInt($('#dPz').value, 10), dados = { recebida: $('#dDia').value || '', prazo: pz > 0 && pz <= 365 ? pz : null };
      if (novo) {
        const car = $('#dCar').value.trim().toUpperCase();
        // cada imóvel no seu trabalho; o exemplo nunca se mistura com coletas de verdade
        if (r.exemplo) { const p = { id: uid(), nome: 'Exemplo fictício', cliente: '', criado: Date.now(), usado: Date.now() }; PJ.salvar([...PJ.lista(), p]); await abrirTrabalho(p.id); if (PJ.atual() !== p.id) return PJ.salvar(PJ.lista().filter((x) => x.id !== p.id)); } else if (car && !(await guiaTrabalho(car))) return;
        if (dosLer() && !(await ask('Este imóvel já tem uma notificação no app. Começar outra apaga as respostas e as fotos de documentos da anterior. Continuar?'))) return;
        await dosLimpar(PJ.atual());
        if (car) { const V = vist(); V.car = car; saveVist(V); }
        DOS.st = { v: 1, criado: Date.now(), exemplo: !!r.exemplo, anel: r.anel || null, car, num: r.num, emitida: r.emitida || '', origem: r.origem, ...dados, pend: [], hist: [] };
      } else Object.assign(base, dados);
      for (const id of ordem) {
        const p = pendDe(id);
        if (sel.has(id) && !p) DOS.st.pend.push({ id, txt: r.ach[id]?.txt || [], loc: r.ach[id]?.loc || [], info: r.ach[id]?.info || [], docs: r.ach[id]?.docs || null, largo: !!r.ach[id]?.largo, foto: !!r.ach[id]?.foto, cortou: !!r.ach[id]?.cortou, resp: null, fala: '', r: id === 'outra' && r.ach.outra ? { pedido: r.ach.outra.txt.join('\n') } : {}, nao: {}, soltas: {} });
        else if (p) p.fora = !sel.has(id);
      }
      dosHist(novo ? `Notificação registrada (${{ PDF: 'lida do PDF', texto: 'texto colado', manual: 'marcada à mão', exemplo: 'exemplo fictício' }[r.origem]}), com ${dosPlural(dosPends().length, 'pendência', 'pendências')}.` : `Lista de pendências alterada: ${dosPends().length} agora.`);
      dosResumo();
    },
  });
}

/* exemplo montado em volta da pessoa, para poder andar de verdade; passa pela mesma leitura de texto */
function dosExemplo() {
  const c = S.gps && !gpsPerdido() ? [S.gps.lat, S.gps.lng] : [map.getCenter().lat, map.getCenter().lng], pl = planoLocal(c), em = (x, y) => pl.ll([x, y]), co = (x, y) => em(x, y).map((v) => v.toFixed(6)).join(', ');
  const txt = `NOTIFICAÇÃO FICTÍCIA, criada só para teste do aplicativo. Fica o responsável pelo cadastro ciente das pendências abaixo, com prazo de 30 (trinta) dias para atendimento.
    1. Apresentar documento que comprove a propriedade ou a posse do imóvel e a ART do responsável técnico.
    2. Descrever o acesso ao imóvel a partir da sede do município.
    3. Foi identificado remanescente de vegetação nativa não declarado no cadastro, próximo às coordenadas ${co(80, 60)}.
    4. Esclarecer a classificação de área aberta após 22 de julho de 2008, próximo às coordenadas ${co(-70, 40)}.
    5. Corrigir a hidrografia: há curso d'água com largura diferente da declarada, próximo às coordenadas ${co(30, -90)}.
    6. Comprovar o enquadramento da Reserva Legal nos termos do art. 67 da Lei nº 12.651/2012.`;
  const r = lerNotificacao(txt); DOS.st = null;
  dosConfere({ ...r, origem: 'exemplo', exemplo: true, resto: [], anel: [em(-150, -130), em(140, -120), em(155, 115), em(-20, 135), em(-145, 100)], aviso: 'Tudo aqui é inventado. O imóvel do exemplo foi montado em volta de onde você está, para você poder testar andando.' });
}

function dosPrazo() {
  const { recebida, prazo } = DOS.st; if (!recebida || !prazo) return prazo ? `Prazo no papel: ${prazo} dias.` : '';
  const [a, m, d] = recebida.split('-').map(Number), fim = new Date(a, m - 1, d + prazo), hoje = new Date(); hoje.setHours(0, 0, 0, 0);
  const n = Math.round((fim - hoje) / 864e5);
  return `${n < 0 ? `Pela conta em dias corridos, o prazo acabou em ${dtDos(fim)}.` : `Pela conta em dias corridos, o prazo vai até ${dtDos(fim)}${n === 0 ? ', que é hoje' : `, daqui a ${dosPlural(n, 'dia', 'dias')}`}.`} Confirme a data certa com o técnico.`;
}
function dosResumo() {
  const l = dosPends(), prox = l.find((p) => !pendSit(p).fim && !DOS_TIPOS[p.id].casa) || l.find((p) => !pendSit(p).fim), pz = dosPrazo(), fim = l.filter((p) => pendSit(p).fim).length;
  const grupo = (t, x) => (x.length ? `<h3>${t}</h3>${x.map((p) => { const T = DOS_TIPOS[p.id], s = pendSit(p); return `<button class="opt go ios et2" data-dp="${p.id}">${icSit(s.cor, T.ic)}<div><b>${T.t}</b><small>${selo(s.cor, s.t)}</small></div></button>`; }).join('')}` : '');
  const fala = `${prox ? `Você revisou ${fim} de ${l.length} pendências. A próxima é: ${DOS_TIPOS[prox.id].t}.` : 'Você passou por todas as pendências. Agora monte o dossiê para o técnico.'}`;
  dosTela(dosResumo, `<h2>Minha notificação</h2><p>${fala}</p>${pz ? `<div class="warn">${pz}</div>` : ''}${ouvir()}
    ${prox ? `<button class="btn" id="dProx">Continuar: ${DOS_TIPOS[prox.id].t.toLowerCase().replace('art', 'ART').replace('reserva legal', 'Reserva Legal')}</button>` : ''}<button class="btn ${prox ? 'alt' : ''}" id="dMonta">Montar o dossiê</button>
    ${grupo('No terreno', l.filter((p) => !DOS_TIPOS[p.id].casa))}${grupo('Em casa', l.filter((p) => DOS_TIPOS[p.id].casa))}
    <h3>Mais</h3>${linha('id="dMapa"', IC.map, 'azul', 'Ver no mapa')}${linha('id="dHist"', IC.clip, 'cinza', 'Histórico')}${linha('id="dMuda"', IC.pen, 'cinza', 'Mudar pendências e prazo')}${linha('id="dApaga"', IC.trash, 'cinza', 'Apagar esta notificação')}`, `Minha notificação. ${fala} ${pz}`);
  document.querySelectorAll('[data-dp]').forEach((b) => b.onclick = () => dosPend(b.dataset.dp));
  liga({
    dProx: () => dosPend(prox.id), dMonta: dosAntes, dHist: dosHistorico,
    dMuda: () => dosConfere({ ach: {}, resto: [] }),
    dMapa: () => { const ps = [...S.features.filter((f) => f.dos).flatMap((f) => f.coords), ...l.flatMap((p) => p.loc.map((c) => [c.lat, c.lng])), ...(DOS.st.anel || [])]; if (!ps.length) return toast('Ainda não há nada marcado no mapa.'); dosMapa(); dosDesenhar(); S.follow = false; map.fitBounds(L.latLngBounds(ps), { paddingTopLeft: [60, 90], paddingBottomRight: [60, 60 + alturaInicio()], maxZoom: 18 }); },
    dApaga: async () => {
      if (!(await ask('Apagar esta notificação, as respostas e as fotos dos documentos? As fotos e os pontos do terreno continuam em Coletas.'))) return;
      await dosLimpar(PJ.atual()); dosCamada.remove(); for (const f of S.features.filter((x) => x.dos)) { delete f.dos; await DB.put('features', f); } dosNova();
    },
  });
}
function dosHistorico() {
  dosTela(dosHistorico, `<h2>Histórico</h2><p class="s">Data e hora do celular.</p>${DOS.st.hist.slice().reverse().map((h) => `<div class="vrow"><span>${esc(h.t)}</span><span>${nowStr(new Date(h.q))}</span></div>`).join('')}<div style="height:14px"></div><button class="btn alt" id="dVolta">Voltar</button>`, '');
  liga({ dVolta: dosResumo });
}
/* lugares citados na notificação e desenho do exemplo */
const dosCamada = L.featureGroup();
function dosDesenhar() {
  dosCamada.clearLayers().addTo(map);
  if (DOS.st.anel) L.polygon(DOS.st.anel, { color: '#ffd60a', weight: 2, dashArray: '8 5', fill: false, interactive: false }).addTo(dosCamada);
  for (const p of dosPends()) p.loc.forEach((c, i) => L.circleMarker([c.lat, c.lng], { radius: 9, color: '#fff', weight: 3, fillColor: COR[DOS_TIPOS[p.id].cor], fillOpacity: 1, interactive: false }).bindTooltip(`${DOS_TIPOS[p.id].s}: lugar citado${p.loc.length > 1 ? ` ${i + 1}` : ''}`, { permanent: true, direction: 'top', className: 'vlabel', offset: [0, -8] }).addTo(dosCamada));
}

/* distância até o lugar citado mais perto */
const lugarPerto = (p, lat, lng) => p.loc.map((c, i) => ({ i, d: map.distance([lat, lng], [c.lat, c.lng]) })).sort((a, b) => a.d - b.d)[0] || null;
const lugarTxt = (l, acc) => (l.d <= 2 * (acc || 0) ? 'no lugar citado, dentro da margem do GPS' : `a ${mTxt(l.d)} do lugar citado`);
// a coordenada citada costuma ser o meio da área: área maior aceita foto mais longe do meio
const raioLugar = (c) => Math.max(DOS_LONGE, c.ha ? 1.5 * Math.sqrt(c.ha * 1e4) : 0);
const longeDoLugar = (p, c) => (p.loc.length && !p.loc.some((l) => map.distance([c.lat, c.lng], [l.lat, l.lng]) <= raioLugar(l) + (c.acc || 0)) ? lugarPerto(p, c.lat, c.lng) : null);
/* lugares citados que ainda não têm foto por perto; cada foto conta para o lugar mais próximo */
function lugaresSemFoto(p) {
  if (p.loc.length < 2) return [];
  const tem = new Set(provasDe(p.id).filter((x) => x.k === 'foto').flatMap((x) => coletasDe(p, x)).filter((f) => !longeDoLugar(p, { lat: f.coords[0][0], lng: f.coords[0][1], acc: f.acc })).map((f) => lugarPerto(p, ...f.coords[0]).i));
  return p.loc.map((_, i) => i).filter((i) => !tem.has(i));
}
const lugaresTxt = (l) => (l.length === 1 ? `do lugar ${l[0] + 1}` : `dos lugares ${l.map((i) => i + 1).join(', ').replace(/, (\d+)$/, ' e $1')}`);
const provaDe = (p, id) => provasDe(p.id).find((x) => x.id === id);

async function dosPend(id) {
  const p = pendDe(id), T = DOS_TIPOS[id], l = dosPends(), i = l.indexOf(p); if (i < 0) return dosResumo();
  const s = pendSit(p);
  const bloco = async (pr) => {
    const e = provaSit(p, pr), [cor, st] = SIT_TXT[e.e], tit = `<div class="dpt"><b>${pr.t}</b>${pr.opc && e.e === 'nv' ? '<span class="gselo" style="--c:#c4c8c6">Se tiver</span>' : selo(cor, st + (e.e === 'parte' ? `, ${e.n} de ${e.min}` : ''))}</div>${pr.d ? `<small>${pr.d}</small>` : ''}`;
    let c = '';
    if (pr.k === 'foto' || pr.k === 'doc') {
      const fs = await Promise.all(fotosDe(p, pr).map(async (x) => ({ ...x, u: await photoURL(x.id), ph: await DB.get('photos', x.id) })));
      const longe = pr.k === 'foto' && p.loc.length && fs.filter((x) => x.f && longeDoLugar(p, x.ph)).length, sem = pr.k === 'foto' ? fs.filter((x) => !x.f).length : 0;
      c = `${fs.length ? `<div class="thumbs">${fs.map((x, k) => `<button class="dth" data-foto="${x.id}" data-pr="${pr.id}" aria-label="Abrir foto ${k + 1} de ${esc(pr.t)}"><img src="${x.u}" alt=""></button>`).join('')}</div>` : ''}
        ${longe ? `<div class="warn">${longe === 1 ? 'Uma foto foi tirada' : `${longe} fotos foram tiradas`} longe do lugar citado na notificação. Veja se é o lugar certo.</div>` : ''}${sem ? `<div class="warn">${sem === 1 ? 'Uma foto ficou' : `${sem} fotos ficaram`} sem coordenada, porque o GPS não respondeu. Se puder, tire de novo em lugar aberto.</div>` : ''}
        <button class="btn ${e.e === 'ok' ? 'alt' : ''}" data-tira="${pr.id}">${pr.k === 'foto' ? (fs.length ? 'Tirar outra foto' : 'Tirar foto') : fs.length ? 'Pôr outra página' : 'Fotografar ou escolher'}</button>`;
    } else if (pr.k === 'ponto') {
      const cs = coletasDe(p, pr);
      c = `${cs.map((f, k) => `<div class="vrow"><span>Ponto ${k + 1}, precisão de ±${accTxt(f.acc)}</span><button class="mini" data-delp="${f.id}" aria-label="Apagar o ponto ${k + 1}">Apagar</button></div>`).join('')}<button class="btn ${e.e === 'ok' ? 'alt' : ''}" data-ponto="${pr.id}">Marcar onde estou</button>`;
    } else if (pr.k === 'opcao') c = `<div class="chips" role="group" aria-label="${esc(pr.t)}">${pr.op.map((o) => `<button class="chipo ${p.r[pr.id] === o ? 'on' : ''}" data-op="${esc(o)}" data-pr="${pr.id}" aria-pressed="${p.r[pr.id] === o}">${o}</button>`).join('')}</div>`;
    else if (pr.k === 'texto') c = `<textarea data-tx="${pr.id}" aria-label="${esc(pr.t)}">${esc(p.r[pr.id] || '')}</textarea>`;
    else if (pr.k === 'largura') {
      const v = p.r[pr.id] || {};
      c = `<div class="row">${[0, 1, 2].map((k) => `<input type="text" inputmode="decimal" data-lg="${k}" value="${v.m?.[k] != null ? String(v.m[k]).replace('.', ',') : ''}" placeholder="metros" aria-label="Largura ${k + 1}, em metros">`).join('')}</div>
        <div class="chips" role="group" aria-label="Como mediu" style="margin-top:8px">${DOS_COMO.map((o) => `<button class="chipo ${v.como === o ? 'on' : ''}" data-como="${o}" aria-pressed="${v.como === o}">${o}</button>`).join('')}</div>${v.m?.length ? larguraAviso(v).map((a) => `<div class="warn">${a}</div>`).join('') : ''}<button class="btn ${e.e === 'ok' ? 'alt' : ''}" id="dLarg">Salvar medidas</button>`;
    } else if (pr.k === 'guia') { const g = medidasGuia(); c = `${g ? `<p class="s">${g.l.length} de ${dosPlural(g.n, 'trecho medido', 'trechos medidos')}.</p>` : ''}<button class="btn ${e.e === 'ok' ? 'alt' : ''}" id="dGuia">${g?.l.length ? 'Abrir a divisa' : 'Ver o trecho da divisa'}</button>`; }
    const nao = p.nao[pr.id];
    if (!pr.opc && e.e !== 'ok') c += nao != null ? `<p class="s">Você disse que não conseguiu${nao ? `: ${esc(nao)}` : ''}.</p><button class="dlink" data-volta="${pr.id}">Desfazer</button>` : `<button class="dlink" data-nao="${pr.id}">Não consegui</button>`;
    return `<div class="dprova">${tit}${c}</div>`;
  };
  const tarefas = [];
  for (const x of tarDe(id)) tarefas.push(`<h3 class="dtar">${x.t}</h3><p>${x.tec || x.pq}</p>${x.tec ? '<div class="dprova"><div class="dpt"><b>Quem faz: o técnico</b></div></div>' : (await Promise.all(x.pr.map(bloco))).join('')}`);
  const semFoto = lugaresSemFoto(p), avisoS = T.sens ? 'Cuidado: o que você contar aqui pode mostrar uma irregularidade. Fica só no seu celular até você mandar. Se tiver dúvida, deixe em branco e fale antes com o técnico.' : '';
  const fala = `Pendência ${i + 1} de ${l.length}. ${T.t}. ${T.ex} ${avisoS} ${tarDe(id).map((x) => `${x.t}. ${x.tec || x.pq} ${(x.pr || []).map((y) => y.t).join('. ')}`).join('. ')}`;
  dosTela(() => dosPend(id), `<div class="s">Pendência ${i + 1} de ${l.length}</div><h2>${T.t}</h2>${selo(s.cor, s.t)}<br>${ouvir()}
    <p>${T.ex}</p>${p.txt.length ? `<details class="dtxt"><summary>O que está escrito na notificação</summary>${p.txt.map((t) => `<p>“${esc(t)}”</p>`).join('')}</details>` : ''}
    ${p.loc.map((c, k) => linha(`data-ir="${k}"`, IC.nav, 'azul', `Ir até o lugar${p.loc.length > 1 ? ` ${k + 1}` : ''}${c.ha ? ` (${fmt(c.ha, 1)} ha)` : ''}`, S.gps ? mTxt(map.distance([S.gps.lat, S.gps.lng], [c.lat, c.lng])) : '')).join('')}
    ${semFoto.length ? `<p class="s">Ainda falta foto perto ${lugaresTxt(semFoto)}.</p>` : ''}${(p.info || []).map((t) => `<p class="s">${esc(t)}</p>`).join('')}${p.foto ? '<div class="warn">Esta notificação fala em relatório com fotos. Leia com o técnico em que caso ele é aceito e o que precisa ir junto.</div>' : ''}
    ${avisoS ? `<div class="warn">${avisoS}</div>` : ''}
    <h3 class="dtar">A notificação está certa?</h3><div class="chips" role="group" aria-label="A notificação está certa?">${Object.entries(DOS_RESP).map(([k, t]) => `<button class="chipo ${p.resp === k ? 'on' : ''}" data-resp="${k}" aria-pressed="${p.resp === k}">${t}</button>`).join('')}</div>
    <label class="lbl" for="dFala">Quer explicar? (se quiser)</label><textarea id="dFala" placeholder="Ex.: aqui sempre foi capim, desde o tempo do meu pai.">${esc(p.fala)}</textarea>
    ${tarefas.join('')}
    <div style="height:8px"></div><button class="btn" id="dSeg">${i < l.length - 1 ? 'Próxima pendência' : 'Ir para o dossiê'}</button><button class="btn alt" id="dVolta">Todas as pendências</button>`, fala);
  const sheet = $('#sheet'), refaz = async () => { const y = sheet.scrollTop; await dosPend(id); sheet.scrollTop = y; };
  const todos = (sel, fn) => document.querySelectorAll(sel).forEach((b) => b.onclick = () => fn(b.dataset, b));
  $('#dFala').onchange = (e) => { p.fala = e.target.value.trim(); dosSalvar(); };
  document.querySelectorAll('[data-tx]').forEach((t) => t.onchange = () => { const k = t.dataset.tx; p.r[k] = t.value.trim(); if (p.r[k]) delete p.nao[k]; dosHist(`${T.t}: texto "${provaDe(p, k).t}" ${p.r[k] ? 'escrito' : 'apagado'}.`, id); });
  todos('[data-ir]', (d) => { const c = p.loc[d.ir]; dosMapa(); dosDesenhar(); startGoto(c.lat, c.lng, T.t); S.target.volta = () => { setMode('nav'); dosPend(id); }; renderAction(); });
  todos('[data-resp]', (d) => { p.resp = p.resp === d.resp ? null : d.resp; dosHist(`${T.t}: resposta "${p.resp ? DOS_RESP[p.resp] : 'em branco'}".`, id); refaz(); });
  todos('[data-op]', (d) => { p.r[d.pr] = p.r[d.pr] === d.op ? null : d.op; if (p.r[d.pr]) delete p.nao[d.pr]; dosHist(`${T.t}: ${provaDe(p, d.pr).t} ${p.r[d.pr] || 'Em branco'}.`, id); refaz(); });
  todos('[data-tira]', (d) => { const pr = provaDe(p, d.tira); DOS.alvo = { pj: PJ.atual(), id, pr: pr.id }; $(pr.k === 'foto' ? '#dosFoto' : '#dosDoc').click(); });
  todos('[data-foto]', (d) => dosVerFoto(id, d.pr, d.foto));
  todos('[data-delp]', async (d) => { if (DOS.lendo || !(await ask('Apagar este ponto?'))) return; await DB.del('features', d.delp); S.features = S.features.filter((f) => f.id !== d.delp); drawFeatures(); dosHist(`${T.t}: um ponto apagado.`, id); refaz(); });
  todos('[data-ponto]', (d, b) => dosMarcar(p, provaDe(p, d.ponto), b, refaz));
  todos('[data-como]', (d) => { p.r.largura = { ...(p.r.largura || {}), como: d.como, m: larguraLida() || p.r.largura?.m || [] }; dosSalvar(); refaz(); });
  todos('[data-nao]', async (d) => { const m = await ask('O que impediu? (pode deixar em branco)', ''); if (m === null) return; p.nao[d.nao] = m; dosHist(`${T.t}: não conseguiu "${provaDe(p, d.nao).t}"${m ? ` (${m})` : ''}.`, id); refaz(); });
  todos('[data-volta]', (d) => { delete p.nao[d.volta]; dosSalvar(); refaz(); });
  liga({
    dVolta: dosResumo, dSeg: () => (i < l.length - 1 ? dosPend(l[i + 1].id) : dosAntes()),
    dLarg: () => {
      const m = larguraLida(); if (!m) return toast('Escreva a largura em metros, só com números. Ex.: 4,5', 4500); if (!m.length) return toast('Escreva pelo menos uma medida.');
      if (!p.r.largura?.como) return toast('Diga como você mediu.');
      p.r.largura.m = m; delete p.nao.largura; dosHist(`${T.t}: larguras ${m.map((v) => fmt(v, 1)).join(', ')} m (${p.r.largura.como.toLowerCase()}).`, id); refaz();
    },
    dGuia: dosDivisa,
  });
}
function larguraLida() { // null se algum campo não for número
  const v = [...document.querySelectorAll('[data-lg]')].map((x) => x.value.trim().replace(/\s*m$/i, '').replace(',', '.')).filter(Boolean).map(Number);
  return v.every((x) => x > 0 && x < 20000) ? v : null;
}
function larguraAviso({ m, como }) {
  const out = [], a = Math.min(...m), b = Math.max(...m), folga = como === 'Trena' || como === 'Corda medida' ? 0.1 : 0.3;
  const lim = DOS_LARGURAS.find((v) => a * (1 - folga) <= v && b * (1 + folga) >= v);
  if (lim) out.push(`A largura está perto de ${lim} m, onde o tamanho da faixa na beira muda. O técnico precisa medir com mais precisão.`);
  if (como === 'No olho') out.push('Medida no olho serve só como ideia. Se puder, use uma trena ou uma corda.');
  return out;
}
async function dosDivisa() {
  let car = DOS.st.car;
  if (DOS.st.exemplo) return toast('O exemplo fictício não tem CAR para consultar. Teste a divisa com um CAR de verdade.', 5000);
  if (!car) {
    car = ((await ask('Número do CAR (está no recibo):', '')) || '').toUpperCase(); if (!car) return;
    if (car.length < 10) return toast('Confira o número do CAR: ele começa com a sigla do estado, como PA-1500000-…', 5000);
    DOS.st.car = car; dosSalvar(); const V = vist(); V.car = car; saveVist(V);
  }
  if (carUlt?.imovel?.codigo?.toUpperCase() === car) guiaAbrir(carUlt); else consultarCar(car, guiaAbrir);
}

/* ---------------- coleta ---------------- */
async function dosPosicao() { // posição nova, lida ao salvar a foto; uma leitura velha não serve
  const nova = await new Promise((res) => {
    if (!navigator.geolocation) return res(null);
    navigator.geolocation.getCurrentPosition((x) => res({ lat: x.coords.latitude, lng: x.coords.longitude, acc: x.coords.accuracy, alt: x.coords.altitude }), () => res(null), { enableHighAccuracy: true, maximumAge: 5000, timeout: 8000 });
  });
  const g = nova || (S.gps && !gpsPerdido() && Date.now() - S.gpsVisto < 30000 ? S.gps : null);
  return g && g.acc <= DOS_ACC_FOTO ? g : null;
}
async function reduzir(blob, max, q) {
  const img = await decodeImage(blob), k = Math.min(1, max / Math.max(img.width, img.height)), c = document.createElement('canvas');
  c.width = Math.round(img.width * k); c.height = Math.round(img.height * k); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
  const out = await new Promise((r) => c.toBlob(r, 'image/jpeg', q)); if (!out) throw new Error('imagem não convertida'); return { blob: out, w: c.width, h: c.height };
}
async function dosReceber(files, comGps) {
  const a = DOS.alvo; DOS.alvo = null; if (!files.length || !a) return;
  if (a.pj !== PJ.atual() || !DOS.st) return toast('O trabalho mudou. Abra a pendência e tire a foto de novo.', 5000);
  const p = pendDe(a.id), pr = provaDe(p, a.pr), T = DOS_TIPOS[p.id]; toast('Guardando…', 20000);
  let n = 0, g = null;
  for (const file of files) {
    try {
      if (comGps) g = await dosPosicao();
      const dir = comGps && S.heading != null ? Math.round(S.heading) : null;
      const blob = comGps ? await stampPhoto(file, g) : (await reduzir(file, 2000, 0.85)).blob; // papel não leva carimbo, para não cobrir o texto
      const ph = { id: uid(), blob, lat: g?.lat ?? null, lng: g?.lng ?? null, acc: g?.acc ?? null, dir, time: Date.now(), legenda: '' };
      if (g) {
        const k = coletasDe(p, pr).length + 1, f = { id: uid(), type: 'point', cat: 'ref', name: `${T.s}, foto ${k}`, coords: [[g.lat, g.lng]], origem: 'Foto (GPS)', acc: g.acc, alt: g.alt ?? null, created: ph.time, note: pr.t, photos: [ph.id], dos: `${p.id}.${pr.id}` };
        ph.featureId = f.id; await DB.put('photos', ph); await addFeature(f);
      } else { await DB.put('photos', ph); (p.soltas[pr.id] ||= []).push(ph.id); }
      n++;
    } catch (e) { console.error(e); toast(`Não consegui guardar a foto: ${e?.message || e}`, 8000); }
  }
  let aviso = ''; // mostrado só depois de redesenhar a tela, que apaga a mensagem anterior
  if (n) {
    delete p.nao[pr.id];
    dosHist(`${T.t}: ${dosPlural(n, 'foto guardada', 'fotos guardadas')} em "${pr.t}"${comGps ? (g ? `, precisão do GPS de ±${accTxt(g.acc)}` : ', sem coordenada') : ''}.`, p.id);
    const l = g && longeDoLugar(p, g);
    aviso = !comGps ? 'Guardado' : !g ? 'Foto guardada sem coordenada. O GPS não respondeu bem.' : l ? `Foto guardada, mas você está a ${mTxt(l.d)} do lugar citado.` : `Foto guardada, com precisão de ±${accTxt(g.acc)}`;
  }
  const y = $('#sheet').scrollTop; await dosPend(p.id); $('#sheet').scrollTop = y;
  if (aviso) toast(aviso, 5000);
}
$('#dosFoto').onchange = (ev) => { const f = [...ev.target.files]; ev.target.value = ''; dosReceber(f, true); };
$('#dosDoc').onchange = (ev) => { const f = [...ev.target.files]; ev.target.value = ''; dosReceber(f, false); };

async function dosMarcar(p, pr, bt, depois) { // 5 segundos parado, como no caminho guiado
  if (DOS.lendo) return;
  DOS.lendo = true; const ini = Date.now(), l = [], visto = { t: 0 }, pj = PJ.atual(); bt.disabled = true;
  navigator.geolocation?.getCurrentPosition((x) => l.push({ lat: x.coords.latitude, lng: x.coords.longitude, acc: x.coords.accuracy }), () => {}, { enableHighAccuracy: true, maximumAge: 0, timeout: GUIA_LEITURA_S * 1000 });
  for (let s = GUIA_LEITURA_S; s > 0; s--) {
    bt.textContent = `Fique parado… ${s}`; await new Promise((r) => setTimeout(r, 1000));
    if (S.gps && !gpsPerdido() && S.gpsVisto >= ini && S.gpsVisto !== visto.t) { visto.t = S.gpsVisto; l.push({ lat: S.gps.lat, lng: S.gps.lng, acc: S.gps.acc }); }
  }
  DOS.lendo = false; bt.disabled = false; bt.textContent = 'Marcar onde estou';
  if (pj !== PJ.atual() || !DOS.st) return;
  // aparelho parado pode não repetir a posição: vale a última, se for recente e o sinal não caiu
  if (!l.length && S.gps && !gpsPerdido() && Date.now() - S.gpsVisto < 15000) l.push({ lat: S.gps.lat, lng: S.gps.lng, acc: S.gps.acc });
  const boas = l.filter((x) => x.acc <= DOS_ACC_PONTO);
  if (!l.length) return toast('O GPS não respondeu. Tente de novo em lugar aberto.', 5000);
  if (!boas.length) return toast(`O GPS está fraco, com ±${accTxt(Math.min(...l.map((x) => x.acc)))}. Espere baixar de ${DOS_ACC_PONTO} m e marque de novo.`, 6000);
  const w = boas.map((x) => 1 / Math.max(x.acc, 0.01) ** 2), W = w.reduce((a, c) => a + c, 0), acc = boas.map((x) => x.acc).sort((a, c) => a - c)[Math.floor(boas.length / 2)];
  const c = { lat: boas.reduce((a, x, i) => a + x.lat * w[i], 0) / W, lng: boas.reduce((a, x, i) => a + x.lng * w[i], 0) / W, acc };
  const perto = coletasDe(p, pr).find((f) => map.distance(f.coords[0], [c.lat, c.lng]) < Math.max(3, acc));
  if (perto) return toast('Você já marcou um ponto aqui. Ande um pouco mais e marque outro.', 5000);
  const T = DOS_TIPOS[p.id], k = coletasDe(p, pr).length + 1;
  await addFeature({ id: uid(), type: 'point', cat: 'ref', name: `${T.s}, ponto ${k}`, coords: [[c.lat, c.lng]], origem: `Média de ${boas.length} leituras`, acc, alt: S.gps?.alt ?? null, created: Date.now(), note: pr.t, photos: [], dos: `${p.id}.${pr.id}` });
  delete p.nao[pr.id]; dosHist(`${T.t}: ponto ${k} marcado, precisão de ±${accTxt(acc)}.`, p.id);
  const lg = longeDoLugar(p, c);
  if (!$('#sheet').classList.contains('hidden') && document.body.contains(bt)) await depois(); // redesenhar a tela apaga a mensagem
  toast(lg ? `Ponto marcado, mas você está a ${mTxt(lg.d)} do lugar citado.` : `Ponto marcado, com precisão de ±${accTxt(acc)}`, 4500);
}

async function dosVerFoto(id, prId, fid) {
  const p = pendDe(id), pr = provaDe(p, prId), ph = await DB.get('photos', fid), f = S.features.find((x) => x.photos.includes(fid)); if (!ph?.blob) return dosPend(id);
  dosTela(() => dosPend(id), `<h2>${pr.t}</h2><img src="${await photoURL(fid)}" alt="${esc(pr.t)}" style="width:100%;border-radius:12px">
    <p class="s">${nowStr(new Date(ph.time))}${ph.lat != null ? `, precisão do GPS de ±${accTxt(ph.acc)}` : pr.k === 'foto' ? ', sem coordenada' : ''}</p>
    <label class="lbl" for="dLeg">${pr.k === 'doc' ? 'O que é e de quando é?' : 'O que aparece na foto?'}</label><textarea id="dLeg" placeholder="${pr.k === 'doc' ? 'Ex.: nota de venda de gado, de 2006.' : 'Ex.: beira do igarapé, vista do lado da casa.'}">${esc(ph.legenda || '')}</textarea>
    <div style="height:10px"></div><button class="btn" id="dVolta">Pronto</button><button class="btn alt" id="dDel" style="color:var(--erro)">Apagar foto</button>`, '');
  $('#dLeg').onchange = async (e) => { ph.legenda = e.target.value.trim(); await DB.put('photos', ph); };
  liga({
    dVolta: () => dosPend(id),
    dDel: async () => {
      if (!(await ask('Apagar esta foto?'))) return;
      await DB.del('photos', fid);
      if (f) { await DB.del('features', f.id); S.features = S.features.filter((x) => x !== f); drawFeatures(); } else p.soltas[prId] = (p.soltas[prId] || []).filter((x) => x !== fid);
      dosHist(`${DOS_TIPOS[id].t}: uma foto apagada em "${pr.t}".`, id); dosPend(id);
    },
  });
}

/* ---------------- antes de gerar: o que vai e quem vai ver ---------------- */
function dosAntes() {
  const l = dosPends(), st = DOS.st; st.inc ||= {}; for (const p of l) if (st.inc[p.id] === undefined && !DOS_TIPOS[p.id].sens) st.inc[p.id] = true;
  const nv = l.flatMap((p) => provasDe(p.id).filter((x) => !x.opc && ['nv', 'parte'].includes(provaSit(p, x).e))).length, sens = l.filter((p) => DOS_TIPOS[p.id].sens), temDoc = l.some((p) => provasDe(p.id).some((x) => x.k === 'doc' && fotosDe(p, x).length));
  const avisos = [
    sens.length ? '<b>Pode mostrar uma irregularidade.</b> As fotos e as respostas podem indicar área aberta sem autorização. Converse com seu técnico, sindicato ou defensor antes de entregar isso a um órgão.' : '',
    temDoc ? '<b>Tem dados pessoais.</b> As fotos dos documentos vão junto. Mande só para o seu técnico, nunca em grupo.' : '',
    '<b>Não é a resposta à notificação.</b> O técnico confere, faz laudo quando precisar e responde no sistema. O órgão pode recusar.'].filter(Boolean);
  const fala = `Antes de montar. ${avisos.join(' ').replace(/<[^>]+>/g, '')} ${nv ? `Ainda faltam ${nv} provas. Elas vão aparecer como não verificadas.` : ''}`;
  dosTela(dosAntes, `<h2>Antes de montar o dossiê</h2>${ouvir()}${avisos.map((a) => `<div class="warn">${a}</div>`).join('')}
    ${nv ? `<p>${nv === 1 ? 'Ainda falta <b>1 prova</b>. Ela vai' : `Ainda faltam <b>${nv} provas</b>. Elas vão`} aparecer no dossiê como "não verificado" ou incompleto.</p>` : ''}
    <h3>O que vai no dossiê</h3>${l.map((p) => `<div class="dinc"><b>${DOS_TIPOS[p.id].t}</b><div class="chips" role="group" aria-label="${DOS_TIPOS[p.id].t}">${[[true, 'Incluir'], [false, 'Deixar fora']].map(([v, t]) => `<button class="chipo ${st.inc[p.id] === v ? 'on' : ''}" data-inc="${p.id}" data-v="${v ? 1 : 0}" aria-pressed="${st.inc[p.id] === v}">${t}</button>`).join('')}</div></div>`).join('')}
    <p class="s">Se deixar algo fora, o dossiê diz ao técnico só o nome da pendência, para ele perguntar a você.</p>
    <button class="btn" id="dGera">Entendi, montar o dossiê</button><button class="btn alt" id="dVolta">Voltar</button>`, fala);
  document.querySelectorAll('[data-inc]').forEach((b) => b.onclick = () => { st.inc[b.dataset.inc] = b.dataset.v === '1'; dosSalvar(); const y = $('#sheet').scrollTop; dosAntes(); $('#sheet').scrollTop = y; });
  liga({
    dVolta: dosResumo,
    dGera: async () => {
      const falta = l.find((p) => st.inc[p.id] === undefined); if (falta) return toast(`Escolha se "${DOS_TIPOS[falta.id].t}" vai ou não no dossiê.`, 5000);
      if (!l.some((p) => st.inc[p.id])) return toast('Inclua pelo menos uma pendência.');
      const b = $('#dGera'); b.disabled = true; b.textContent = 'Montando…';
      try { dosHist('Dossiê montado.'); DOS.blob = await dosPdf(); dosPronto(); } catch (e) { console.error(e); b.disabled = false; b.textContent = 'Tentar de novo'; toast(`Não consegui montar o dossiê: ${e?.message || e}`, 8000); }
    },
  });
}
/* montar e enviar são toques separados: o iPhone só abre o compartilhamento logo depois de um toque */
function dosPronto() {
  const nome = `dossie-car-${DOS.st.exemplo ? 'FICTICIO-' : ''}${stamp()}`, mb = (b) => `${fmt(b.size / 1048576, 1)} MB`;
  const manda = async (blob, ext, tipo) => {
    const f = new File([blob], `${nome}.${ext}`, { type: tipo });
    if (navigator.canShare && navigator.canShare({ files: [f] })) { try { await navigator.share({ files: [f], title: 'Dossiê de campo do CAR' }); return; } catch (e) { if (e.name === 'AbortError') return; } }
    download(blob, f.name);
  };
  let zip = null;
  dosTela(dosPronto, `<h2>Dossiê pronto</h2><p>Ele ainda está só no seu celular. Mande para o técnico responsável pelo seu CAR.</p>${ouvir()}
    <button class="btn" id="dManda">Enviar o dossiê (PDF, ${mb(DOS.blob)})</button>
    <button class="btn alt" id="dZip">Preparar pacote com fotos e pontos</button>
    <p class="s">O pacote leva também as fotos em tamanho maior e os pontos em KML, para o técnico abrir no computador.</p>
    <button class="btn alt" id="dVolta">Voltar à notificação</button>`, 'Dossiê pronto. Ele ainda está só no seu celular. Mande para o técnico responsável pelo seu CAR.');
  liga({
    dVolta: dosResumo, dManda: () => manda(DOS.blob, 'pdf', 'application/pdf'),
    dZip: async () => {
      const b = $('#dZip'); if (zip) return manda(zip, 'zip', 'application/zip');
      b.disabled = true; b.textContent = 'Preparando…';
      try { zip = await dosPacote(nome); b.textContent = `Enviar o pacote (${mb(zip)})`; } catch (e) { console.error(e); b.textContent = 'Tentar de novo'; toast('Não consegui preparar o pacote.', 5000); }
      b.disabled = false;
    },
  });
}

/* ---------------- dossiê ---------------- */
/* tudo o que vai para o técnico, já sem as pendências deixadas de fora; PDF e pacote usam a mesma lista */
async function dosReunir() {
  const st = DOS.st, l = dosPends().filter((p) => st.inc?.[p.id]), fotos = [], pontos = [];
  for (const p of l) for (const pr of provasDe(p.id)) {
    if (pr.k === 'foto' || pr.k === 'doc') for (const x of fotosDe(p, pr)) { const ph = await DB.get('photos', x.id); if (ph?.blob) fotos.push({ n: fotos.length + 1, p, pr, ph }); }
    if (pr.k === 'ponto') for (const f of coletasDe(p, pr)) pontos.push({ n: pontos.length + 1, p, pr, f });
  }
  return { l, fora: dosPends().filter((p) => !st.inc?.[p.id]), fotos, pontos };
}
function dosAnel() { // desenho do imóvel, se houver: do exemplo ou da última consulta deste CAR
  if (DOS.st.anel) return [DOS.st.anel];
  if (!DOS.st.car || carUlt?.imovel?.codigo?.toUpperCase() !== DOS.st.car) return [];
  return poligonosGeo(carUlt.geojson?.imovel).map((x) => x[0].map((c) => [c[1], c[0]]));
}
function posNoImovel(lat, lng, acc, aneis) {
  if (!aneis.length) return '';
  const pl = planoLocal([lat, lng]), d = Math.min(...aneis.map((a) => distSegs([0, 0], segsDaLinha([...a, a[0]].map(pl.xy)))));
  if (d <= 2 * (acc || 0)) return 'na divisa do CAR, dentro da margem do GPS';
  return aneis.some((a) => pointInRing(lat, lng, a)) ? 'dentro do desenho do CAR' : `fora do desenho do CAR, a ${mTxt(d)}`;
}
const PDF_TROCA = { '–': '-', '—': '-', '−': '-', '“': '"', '”': '"', '‘': "'", '’': "'", '…': '...', '•': '-', '\u2060': '', '\u00a0': ' ', '″': '"', '′': "'" };
const pdfTxt = (s) => String(s ?? '').replace(/[–—−“”‘’…•\u2060\u00a0″′]/g, (c) => PDF_TROCA[c]).normalize('NFC').replace(/[^\n\x20-\x7e\u00a1-\u00ff]/g, '');

async function dosPdf() {
  const st = DOS.st, { l, fora, fotos, pontos } = await dosReunir(), aneis = dosAnel(), { jsPDF } = window.jspdf, doc = new jsPDF({ unit: 'mm', format: 'a4', compress: true });
  const X0 = 18, X1 = 192, LG = X1 - X0, Y1 = 278, VERDE = [11, 106, 31], TINTA = [25, 36, 32], CINZA = [95, 102, 98], AMAR = [138, 90, 0]; let y = 18;
  const cor = { ok: VERDE, parte: AMAR, nao: AMAR, nv: CINZA }, rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const pula = (h) => { if (y + h > Y1) { doc.addPage(); y = 18; } };
  const T = (t, { s = 10, b = false, i = false, c = TINTA, x = X0, w = X1 - x, d = 1.4 } = {}) => {
    doc.setFont('helvetica', b ? 'bold' : i ? 'italic' : 'normal'); doc.setFontSize(s); const h = s * 0.43;
    for (const ln of doc.splitTextToSize(pdfTxt(t), w)) { pula(h); doc.setFont('helvetica', b ? 'bold' : i ? 'italic' : 'normal'); doc.setFontSize(s); doc.setTextColor(...c); doc.text(ln, x, y + h * 0.75); y += h; } y += d;
  };
  const sub = (t, min = 16) => { pula(min); y += 2.5; T(t, { s: 10.5, b: true, c: VERDE, d: 1 }); };
  const caixa = (t) => { doc.setFont('helvetica', 'normal'); doc.setFontSize(9); const ls = doc.splitTextToSize(pdfTxt(t), LG - 8), h = ls.length * 4 + 5; pula(h + 2); doc.setFillColor(253, 245, 227); doc.rect(X0, y, LG, h, 'F'); doc.setTextColor(90, 68, 16); doc.text(ls, X0 + 4, y + 5.6); y += h + 3; };
  const dt = (n) => nowStr(new Date(n));

  if (st.exemplo) T('EXEMPLO FICTÍCIO, FEITO PARA TESTE', { b: true, c: [179, 38, 30] });
  T('Dossiê de campo do CAR', { s: 20, b: true, d: 1 }); T('Reunido pelo produtor para o responsável técnico do cadastro', { s: 11, c: CINZA, d: 3 });
  caixa('Este dossiê não é laudo e não responde à notificação. Ele junta fotos, pontos e informações do produtor, feitos com GPS de celular. O responsável técnico confere, decide o que usar e emite laudo e ART quando for preciso.');
  const V = vist(), dados = [['Imóvel', V.imovel], ['Município', V.municipio], ['CAR', st.car || 'não informado'], ['Notificação', st.num || 'número não informado'], ['Recebida em', st.recebida ? dtDos(new Date(...st.recebida.split('-').map((v, i) => (i === 1 ? v - 1 : +v)))) : 'não informado'], ['Emitida em', st.emitida], ['Prazo no papel', st.prazo ? `${st.prazo} dias` : 'não informado'], ['Montado em', nowStr()]];
  for (const [k, v] of dados) if (v) { pula(5); doc.setFont('helvetica', 'bold'); doc.setFontSize(9.5); doc.setTextColor(...CINZA); doc.text(pdfTxt(k), X0, y + 3.2); T(v, { s: 9.5, x: X0 + 34, d: 0.9 }); }

  sub('Resumo', 30);
  const cols = [[0, 58, 'Pendência'], [58, 30, 'O produtor diz'], [88, 40, 'Já tem'], [128, 46, 'Falta ou não verificado']];
  const linhaT = (cs, b) => { doc.setFont('helvetica', b ? 'bold' : 'normal'); doc.setFontSize(8.5); const t = cs.map((c, i) => doc.splitTextToSize(pdfTxt(c), cols[i][1] - 3)), h = Math.max(...t.map((x) => x.length)) * 3.7 + 2.6; if (y + h > Y1) { doc.addPage(); y = 18; } doc.setFont('helvetica', b ? 'bold' : 'normal'); doc.setFontSize(8.5); if (b) { doc.setFillColor(229, 239, 232); doc.rect(X0, y, LG, h, 'F'); } doc.setTextColor(...TINTA); t.forEach((x, i) => doc.text(x, X0 + cols[i][0] + 1.5, y + 4)); y += h; doc.setDrawColor(215); doc.setLineWidth(0.2); doc.line(X0, y, X1, y); };
  linhaT(cols.map((c) => c[2]), true);
  for (const p of l) { const e = provasDe(p.id).map((x) => ({ x, s: provaSit(p, x).e })), cob = e.filter((q) => !q.x.opc); linhaT([DOS_TIPOS[p.id].t, p.resp ? DOS_RESP[p.resp] : 'Não respondeu', `${cob.filter((q) => q.s === 'ok').length} de ${cob.length} provas`, cob.filter((q) => q.s !== 'ok').map((q) => q.x.t).join('; ') || 'Nada']); }
  y += 2; if (fora.length) caixa(`O produtor preferiu conversar antes sobre: ${fora.map((p) => DOS_TIPOS[p.id].t).join('; ')}. O conteúdo dessas pendências não está neste dossiê.`);

  /* croqui com o imóvel, os lugares citados, as fotos e os pontos */
  const marcas = [...l.flatMap((p) => p.loc.map((c) => ({ c: [c.lat, c.lng], p, k: 'lugar', r: '' }))), ...fotos.filter((f) => f.pr.k === 'foto' && f.ph.lat != null).map((f) => ({ c: [f.ph.lat, f.ph.lng], p: f.p, k: 'foto', r: `F${f.n}` })), ...pontos.map((q) => ({ c: q.f.coords[0], p: q.p, k: 'ponto', r: `P${q.n}` }))];
  if (marcas.length) {
    const H = 78; sub('Onde foi coletado', H + 24);
    const pl = planoLocal(marcas[0].c), todos = [...marcas.map((m) => m.c), ...aneis.flat()].map(pl.xy), xs = todos.map((q) => q[0]), ys = todos.map((q) => q[1]);
    const cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2, k = Math.min((LG - 24) / Math.max(40, Math.max(...xs) - Math.min(...xs)), (H - 20) / Math.max(25, Math.max(...ys) - Math.min(...ys))), P = (c) => { const q = pl.xy(c); return [X0 + LG / 2 + (q[0] - cx) * k, y + H / 2 - (q[1] - cy) * k]; };
    doc.setDrawColor(200); doc.setLineWidth(0.2); doc.rect(X0, y, LG, H);
    doc.setDrawColor(150, 112, 0); doc.setLineWidth(0.5); doc.setLineDashPattern([2, 1.2], 0); for (const a of aneis) { const q = a.map(P); q.forEach((c, i) => { const d = q[(i + 1) % q.length]; doc.line(c[0], c[1], d[0], d[1]); }); } doc.setLineDashPattern([], 0);
    const rot = [];
    for (const m of marcas) {
      const [a, b] = P(m.c), c = rgb(COR[DOS_TIPOS[m.p.id].cor]); doc.setFillColor(...c); doc.setDrawColor(...c); doc.setLineWidth(0.5);
      if (m.k === 'lugar') { doc.line(a - 2, b - 2, a + 2, b + 2); doc.line(a - 2, b + 2, a + 2, b - 2); } else if (m.k === 'foto') doc.circle(a, b, 1.2, 'F'); else doc.rect(a - 1, b - 1, 2, 2, 'F');
      doc.setFont('helvetica', 'bold'); doc.setFontSize(7); const w = doc.getTextWidth(m.r);
      const vaga = m.r && [[1.8, 1], [-1.8 - w, 1], [-w / 2, -2], [-w / 2, 4]].map(([dx, dy]) => [a + dx, b + dy]).find(([u, v]) => u > X0 + 1 && u + w < X1 - 1 && v > y + 3 && v < y + H - 1 && !rot.some((r) => u < r[0] + r[2] + 0.4 && u + w + 0.4 > r[0] && Math.abs(v - r[1]) < 2.7));
      if (vaga) { rot.push([vaga[0], vaga[1], w]); doc.setTextColor(...TINTA); doc.text(m.r, vaga[0], vaga[1]); }
    }
    const e = [5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000].filter((v) => v * k <= 45).at(-1) || 5; doc.setDrawColor(...TINTA); doc.setLineWidth(0.6); doc.line(X0 + 4, y + H - 4, X0 + 4 + e * k, y + H - 4); doc.setFont('helvetica', 'normal'); doc.setFontSize(7.5); doc.setTextColor(...TINTA); doc.text(mTxt(e), X0 + 4, y + H - 5.5);
    doc.setFont('helvetica', 'bold'); doc.setFontSize(9); doc.text('N', X1 - 6, y + 5, { align: 'center' }); doc.setLineWidth(0.4); doc.line(X1 - 6, y + 12, X1 - 6, y + 6.5); doc.line(X1 - 7.2, y + 8.2, X1 - 6, y + 6.5); doc.line(X1 - 4.8, y + 8.2, X1 - 6, y + 6.5);
    y += H + 2; let lx = X0; doc.setFont('helvetica', 'normal'); doc.setFontSize(8);
    for (const p of l.filter((q) => marcas.some((m) => m.p === q))) { const t = pdfTxt(DOS_TIPOS[p.id].t), w = doc.getTextWidth(t) + 8; if (lx + w > X1) { lx = X0; y += 4; } doc.setFillColor(...rgb(COR[DOS_TIPOS[p.id].cor])); doc.circle(lx + 1.2, y + 1.6, 1.2, 'F'); doc.setTextColor(...TINTA); doc.text(t, lx + 3.4, y + 2.6); lx += w; }
    y += 5; T(`F = foto, P = ponto, X = lugar citado na notificação${aneis.length ? ', tracejado = desenho do imóvel' : ''}. Números que ficariam em cima de outros foram omitidos no croqui.`, { s: 8, c: CINZA });
  }

  for (const p of l) {
    const D = DOS_TIPOS[p.id]; doc.addPage(); y = 18;
    T(`${l.indexOf(p) + 1}. ${D.t}`, { s: 15, b: true, d: 1.5 }); const s = pendSit(p); T(`Situação: ${s.t}`, { s: 9.5, c: CINZA });
    sub('O que a notificação diz'); if (p.txt.length) for (const t of p.txt) T(`"${t}"`, { i: true }); else T('Marcado pelo produtor. Confira o texto na notificação original.', { c: CINZA });
    if (p.cortou) T('O app mostra só parte dos trechos. Veja o resto na notificação original.', { s: 9, c: CINZA });
    for (const t of p.info || []) T(t, { s: 9.5 }); if (p.loc.length) T(`${p.loc.length === 1 ? 'Lugar citado' : 'Lugares citados'}: ${p.loc.map((c, i) => `${p.loc.length > 1 ? `${i + 1}) ` : ''}${c.lat.toFixed(6)}, ${c.lng.toFixed(6)}${c.ha ? ` (${fmt(c.ha, 2)} ha)` : ''}`).join('; ')}.`, { s: 9.5 }); { const x = lugaresSemFoto(p); if (x.length) T(`Sem foto perto ${lugaresTxt(x)}.`, { s: 9.5, c: AMAR }); }
    sub('O que o produtor diz'); T(p.resp ? `${DOS_RESP[p.resp]}.` : 'Não respondeu.'); if (p.fala) T(p.fala);
    sub('Provas');
    for (const pr of provasDe(p.id)) {
      const e = provaSit(p, pr), fs = fotos.filter((f) => f.p === p && f.pr === pr), ps = pontos.filter((q) => q.p === p && q.pr === pr); if (pr.opc && !e.n) continue;
      pula(11); T(pr.t, { b: true, d: 0.2 }); T(e.e === 'nao' ? `Não conseguiu${p.nao[pr.id] ? `: ${p.nao[pr.id]}` : ' (sem motivo informado)'}${e.n ? `. Tem ${e.n} de ${e.min}.` : ''}` : e.e === 'parte' ? `Incompleto: ${e.n} de ${e.min}` : SIT_TXT[e.e][1], { s: 9, c: cor[e.e], d: 1 });
      if (fs.length) T(`${fs.length === 1 ? 'Foto' : 'Fotos'} ${fs.map((f) => f.n).join(', ')}.`);
      for (const q of ps) { const [lat, lng] = q.f.coords[0], lg = lugarPerto(p, lat, lng); T(`Ponto ${q.n}: ${coordLines(lat, lng).join('  ')}. Precisão de ±${accTxt(q.f.acc)}${[posNoImovel(lat, lng, q.f.acc, aneis), lg ? lugarTxt(lg, q.f.acc) : ''].filter(Boolean).map((v) => `, ${v}`).join('')}.`, { s: 9, d: 0.8 }); }
      if (pr.k === 'opcao' || pr.k === 'texto') { if (p.r[pr.id]) T(p.r[pr.id]); }
      if (pr.k === 'largura' && p.r[pr.id]?.m?.length) { const v = p.r[pr.id]; T(`${v.m.map((x) => `${fmt(x, 1)} m`).join(', ')}. Medido com: ${v.como.toLowerCase()}.`); larguraAviso(v).slice(0, 1).forEach((a) => T(a, { s: 9, c: AMAR })); }
      if (pr.k === 'guia') for (const x of medidasGuia()?.l || []) { const A = linhaDoTrecho(guiaLer(st.car).anel, x.t)[0]; T(`Trecho ${x.k + 1}, ${mTxt(x.t.len)} de divisa, perto de ${A.map((v) => v.toFixed(6)).join(', ')}: ${GUIA_VER[x.m.ver].t}. Margem de ${mTxt(x.m.margem)}. Linha ${x.m.usar ? 'aceita' : 'não aceita'} pelo produtor no desenho novo.`); }
      y += 1.2;
    }
    sub('O que este material não prova'); T(D.lim);
    /* a decisão é do técnico: campos em branco para ele */
    pula(34); sub('Para o técnico preencher', 30); let bx = X0; doc.setFont('helvetica', 'normal'); doc.setFontSize(9.5); doc.setTextColor(...TINTA); doc.setDrawColor(...TINTA); doc.setLineWidth(0.25);
    for (const t of ['Retificar', 'Justificar com anexo', 'Precisa de laudo', 'Voltar a campo', 'Outro']) { doc.rect(bx, y, 3.4, 3.4); doc.text(t, bx + 5, y + 2.9); bx += doc.getTextWidth(t) + 12; }
    y += 11; doc.setDrawColor(190); doc.line(X0, y, X1, y); y += 8; doc.line(X0, y, X1, y); y += 5;
    /* fotos: do terreno, duas por linha; papéis, um por linha para dar para ler */
    const fs = fotos.filter((f) => f.p === p);
    for (let i = 0; i < fs.length;) {
      const par = fs[i].pr.k === 'foto' && fs[i + 1]?.pr.k === 'foto' ? [fs[i], fs[i + 1]] : [fs[i]], campo = par[0].pr.k === 'foto', cw = campo ? 84 : 140, mh = campo ? 80 : 178; i += par.length;
      const it = []; for (const f of par) {
        const r = await reduzir(f.ph.blob, campo ? 1100 : 1800, campo ? 0.75 : 0.82), k = Math.min(cw / r.w, mh / r.h), lg = f.ph.lat != null ? lugarPerto(p, f.ph.lat, f.ph.lng) : null;
        const cap = [`${campo ? 'Tirada' : 'Guardada'} em ${dt(f.ph.time)}`, ...(campo ? (f.ph.lat != null ? [...coordLines(f.ph.lat, f.ph.lng), [`precisão de ±${accTxt(f.ph.acc)}`, f.ph.dir != null ? `direção ${f.ph.dir}° ${RUMOS[Math.round(f.ph.dir / 45) % 8]}` : ''].filter(Boolean).join(', '), [posNoImovel(f.ph.lat, f.ph.lng, f.ph.acc, aneis), lg ? lugarTxt(lg, f.ph.acc) : ''].filter(Boolean).join(', ')] : ['Sem coordenada: o GPS não respondeu']) : ['Sem conferência de data nem de autenticidade']), f.ph.legenda ? `Produtor: ${f.ph.legenda}` : ''].filter(Boolean);
        doc.setFont('helvetica', 'normal'); doc.setFontSize(8); it.push({ f, w: r.w * k, h: r.h * k, url: await blobToDataURL(r.blob), tit: doc.splitTextToSize(pdfTxt(`Foto ${f.n}. ${f.pr.t}`), cw - 4), cap: cap.flatMap((c) => doc.splitTextToSize(pdfTxt(c), cw)) });
      }
      const hi = Math.max(...it.map((q) => q.h)), ht = Math.max(...it.map((q) => (q.tit.length + q.cap.length) * 3.5)) + 3; if (it[0].f === fs[0]) sub('Fotos', hi + ht + 13); else pula(hi + ht + 3);
      it.forEach((q, c) => { const x = X0 + c * (cw + 6); doc.addImage(q.url, 'JPEG', x, y, q.w, q.h); let yy = y + hi + 4; doc.setTextColor(...TINTA); doc.setFontSize(8); doc.setFont('helvetica', 'bold'); for (const t of q.tit) { doc.text(t, x, yy); yy += 3.5; } doc.setFont('helvetica', 'normal'); for (const t of q.cap) { doc.text(t, x, yy); yy += 3.5; } });
      y += hi + ht + 4;
    }
  }

  doc.addPage(); y = 18; T('Histórico', { s: 15, b: true }); T('Registrado pelo app com a data e a hora do celular. Não serve como prova de autoria.', { s: 9, c: CINZA });
  const vai = new Set(l.map((p) => p.id)); for (const h of st.hist.filter((q) => !q.p || vai.has(q.p))) T(`${dt(h.q)}   ${h.t}`, { s: 9, d: 0.6 });
  pula(40); y += 4; sub('Avaliação do técnico (ajuda a melhorar o app)', 34); doc.setFont('helvetica', 'normal'); doc.setFontSize(9.5); doc.setTextColor(...TINTA);
  for (const [q, op] of [['Este dossiê evitou uma ida ao imóvel?', ['Sim', 'Em parte', 'Não']], ['Deu para usar as fotos e os pontos?', ['Sim', 'Em parte', 'Não']]]) { doc.text(q, X0, y + 3); let bx = X0 + 72; doc.setDrawColor(...TINTA); for (const t of op) { doc.rect(bx, y, 3.4, 3.4); doc.text(t, bx + 5, y + 2.9); bx += 24; } y += 7.5; }
  doc.text('Tempo gasto para conferir: ________ minutos.   O que faltou: ______________________________________', X0, y + 3);

  const n = doc.getNumberOfPages(); for (let i = 1; i <= n; i++) { doc.setPage(i); doc.setFont('helvetica', 'normal'); doc.setFontSize(7.5); doc.setTextColor(...CINZA); doc.text(pdfTxt(`${st.exemplo ? 'EXEMPLO FICTÍCIO. ' : ''}Reunido pelo produtor com o app Rumo. Não é laudo nem resposta à notificação.`), X0, 288); doc.text(`${i} de ${n}`, X1, 288, { align: 'right' }); }
  return doc.output('blob');
}

async function dosPacote(nome) {
  const { l, fotos, pontos } = await dosReunir(), z = new JSZip(), limpo = (s) => semAcento(s).replace(/[^\w]+/g, '-').replace(/^-|-$/g, '').slice(0, 40), pm = (n, d, lat, lng) => `<Placemark><name>${esc(pdfTxt(n))}</name><description>${esc(pdfTxt(d))}</description><Point><coordinates>${lng.toFixed(8)},${lat.toFixed(8)},0</coordinates></Point></Placemark>`;
  z.file(`${nome}.pdf`, DOS.blob); let k = '';
  for (const f of fotos) { const arq = `fotos/foto-${String(f.n).padStart(2, '0')}-${limpo(f.pr.t)}.jpg`; z.file(arq, await f.ph.blob.arrayBuffer()); if (f.ph.lat != null) k += pm(`Foto ${f.n}`, `${DOS_TIPOS[f.p.id].t}. ${f.pr.t}. Precisão de ±${accTxt(f.ph.acc)}. Arquivo: ${arq}`, f.ph.lat, f.ph.lng); }
  for (const q of pontos) k += pm(`Ponto ${q.n}`, `${DOS_TIPOS[q.p.id].t}. ${q.pr.t}. Precisão de ±${accTxt(q.f.acc)}`, ...q.f.coords[0]);
  for (const p of l) p.loc.forEach((c, i) => { k += pm(`Lugar citado ${i + 1}: ${DOS_TIPOS[p.id].t}`, 'Coordenada lida no texto da notificação', c.lat, c.lng); });
  if (k) z.file('pontos.kml', `<?xml version="1.0" encoding="UTF-8"?>\n<kml xmlns="http://www.opengis.net/kml/2.2"><Document><name>${DOS.st.exemplo ? 'EXEMPLO FICTÍCIO: ' : ''}Dossiê de campo do CAR</name>${k}</Document></kml>`);
  return z.generateAsync({ type: 'blob' });
}

/* botão verde do mapa (modo técnico): só aparece quando há para onde voltar, a tela do dossiê ou as pendências do CAR */
const dosVoltaOk = () => !!(DOS.volta && DOS.st && dosLer()?.criado === DOS.st.criado);
function carEmAndamento() { // conferência aberta neste trabalho, com algo além de "já encaminhei"
  const car = carUlt?.imovel?.codigo, st = car && guiaLer(car);
  if (!st || !st.proj || st.proj !== PJ.atual()) return false;
  return pendenciasCar(carUlt).some((p) => (p.id === 'sobreposicao' && st.trechos?.length) || !st.tec?.[p.id]);
}
function guiaBotao() {
  const b = $('#btnGuia'), dos = dosVoltaOk();
  b.textContent = dos ? 'Voltar à notificação' : 'Continuar meu CAR';
  b.classList.toggle('hidden', S.mode !== 'nav' || !(dos || G.mapa || carEmAndamento()));
}
$('#btnGuia').onclick = () => { if (dosVoltaOk()) DOS.volta(); else if (G.st && carUlt?.imovel?.codigo === G.st.car) guiaResumo(); else if (carEmAndamento()) guiaAbrir(carUlt); else guiaInicio(); };

/* ---------------- início do modo simples ---------------- */
function inicioAtualiza() {
  guiaBotao();
  if (!modoSimples()) return;
  const cod = carUlt?.imovel?.codigo, st = dosTem();
  const n = cod ? pendenciasCar(carUlt).length : 0;
  const op = (id, ic, t, s, cls = '') => `<button class="inop ${cls}" id="${id}">${ic}<span><b>${t}</b><small>${s}</small></span></button>`;
  const gps = S.gpsCod === 1 ? '<button class="ingps" id="inGps"><b>O app está sem permissão para usar a localização.</b> <u>Ver como permitir</u></button>'
    : S.gpsCod && !S.gps ? '<p class="ingps">Ainda sem sinal de GPS. Vá para um lugar aberto e espere um pouco.</p>' : '';
  $('#inOpcoes').innerHTML = `${gps}<p class="inq">O que você precisa?</p>
    ${op('inCar', IC.poly, cod ? 'Continuar meu CAR' : 'Resolver meu CAR', cod ? `${esc(cod.slice(0, 10))}… · ${n ? `${n} ${n === 1 ? 'ponto' : 'pontos'} para conferir` : 'nada encontrado nas bases'}` : 'Veja o que falta e o que fazer', 'pri')}
    ${op('inNot', IC.clip, st ? 'Continuar minha notificação' : 'Recebi uma notificação', st ? `Prazo e tarefas guardados neste celular` : 'Separe fotos e papéis para o técnico')}
    <button class="inmais" id="inMais">Mais opções</button>`;
  liga({ inCar: () => (cod ? guiaAbrir(carUlt) : guiaInicio()), inNot: dosInicio, inMais: openMais, inGps: gpsAjuda });
  inicioMede();
}
function inicioMede() { const h = $('#inicio').offsetHeight; if (h) document.documentElement.style.setProperty('--inih', h + 'px'); }
/* mapa aberto a partir de uma pendência: sobra só o botão de voltar */
function verNoMapa() {
  DOS.volta = null; G.mapa = true; guiaBotao();
  if (!modoSimples()) return; // no técnico, o botão verde já diz como voltar
  document.body.classList.add('vermapa'); inicioMede();
}
$('#inVolta').onclick = () => $('#btnGuia').onclick();
addEventListener('resize', inicioMede);
inicioAtualiza();
