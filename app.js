/*! Rumo · CARTOGRIM ENGENHARIA — app de campo para regularização de imóveis rurais.
 *  Copyright (C) 2026 CARTOGRIM ENGENHARIA. Licença GNU AGPL 3.0 ou posterior (veja LICENSE).
 *  Código-fonte: https://github.com/engmiguelpereira01-coder/rumo */
/* Rumo · CARTOGRIM — app de campo (PWA)
   As coletas ficam só no aparelho (IndexedDB). A consulta do CAR envia o número do imóvel ao motor do Pré-CAR. */
'use strict';

const CFG = {
  empresa: 'CARTOGRIM ENGENHARIA',
  whatsapp: '5591981890870',
  site: 'https://cartogrimengenharia.com.br',
  instagram: '@cartogrim',
  center: [-1.4558, -48.4902], // Belém
  zoom: 12,
};

/* ícones de linha (no lugar de emojis) */
const IC = {
  pin: '<svg class="ic ph" viewBox="0 0 256 256" aria-hidden="true"><path d="M128,16a88.1,88.1,0,0,0-88,88c0,75.3,80,132.17,83.41,134.55a8,8,0,0,0,9.18,0C136,236.17,216,179.3,216,104A88.1,88.1,0,0,0,128,16Zm0,56a32,32,0,1,1-32,32A32,32,0,0,1,128,72Z"/></svg>',
  poly: '<svg class="ic ph" viewBox="0 0 256 256" aria-hidden="true"><path d="M227.81,52.19a28,28,0,0,0-39.6,0h0a28.14,28.14,0,0,0-4,5L148,47.33A28,28,0,0,0,100.2,28.19h0A28,28,0,0,0,94.7,60L54.58,96.1a28,28,0,0,0-34.39,4.1h0a28,28,0,0,0,36.7,42.12l76.75,56.28a28,28,0,1,0,46.17-10.39,27.66,27.66,0,0,0-3.33-2.84L206.63,100q.69,0,1.38,0a28,28,0,0,0,19.8-47.79ZM161.39,180.05a28,28,0,0,0-18.29,5.64L66.36,129.41A28.15,28.15,0,0,0,65.29,108l40.12-36.11a28,28,0,0,0,38.37-9.12L180,72.66a27.88,27.88,0,0,0,8.17,19.13,28.61,28.61,0,0,0,3.32,2.85Z"/></svg>',
  linha: '<svg class="ic ph" viewBox="0 0 256 256" aria-hidden="true"><path d="M235.81,75.79A27.91,27.91,0,0,1,216,84a28.49,28.49,0,0,1-5.67-.58l-30.57,56.77,0,0a28,28,0,1,1-44.43,6.49l-26.06-26.06A28.07,28.07,0,0,1,96,124a28.41,28.41,0,0,1-5.67-.58L59.76,180.18l0,0a28,28,0,1,1-39.6,0h0a28,28,0,0,1,25.47-7.61l30.57-56.77,0,0a28.05,28.05,0,0,1,0-39.61h0a28,28,0,0,1,44.43,33.12l26.06,26.06a28.1,28.1,0,0,1,19-2.77l30.57-56.77,0,0a28,28,0,0,1,0-39.6h0a28,28,0,0,1,39.6,39.6Z"/></svg>',
  trilha: '<svg class="ic ph" viewBox="0 0 256 256" aria-hidden="true"><path d="M228,200a28,28,0,0,1-54.83,8H72a48,48,0,0,1,0-96h96a24,24,0,0,0,0-48H72a8,8,0,0,1,0-16h96a40,40,0,0,1,0,80H72a32,32,0,0,0,0,64H173.17A28,28,0,0,1,228,200Z"/></svg>',
  fotos: '<svg class="ic ph" viewBox="0 0 256 256" aria-hidden="true"><path d="M216,40H72A16,16,0,0,0,56,56V72H40A16,16,0,0,0,24,88V200a16,16,0,0,0,16,16H184a16,16,0,0,0,16-16V184h16a16,16,0,0,0,16-16V56A16,16,0,0,0,216,40ZM172,72a12,12,0,1,1-12,12A12,12,0,0,1,172,72Zm12,128H40V88H56v80a16,16,0,0,0,16,16H184Zm32-32H72V120.69l30.34-30.35a8,8,0,0,1,11.32,0L163.31,140,189,114.34a8,8,0,0,1,11.31,0L216,130.07V168Z"/></svg>',
  arq: '<svg class="ic ph" viewBox="0 0 256 256" aria-hidden="true"><path d="M213.66,82.34l-56-56A8,8,0,0,0,152,24H56A16,16,0,0,0,40,40V216a16,16,0,0,0,16,16H200a16,16,0,0,0,16-16V88A8,8,0,0,0,213.66,82.34Zm-56,67.32a8,8,0,0,1-11.32,0L136,139.31V184a8,8,0,0,1-16,0V139.31l-10.34,10.35a8,8,0,0,1-11.32-11.32l24-24a8,8,0,0,1,11.32,0l24,24A8,8,0,0,1,157.66,149.66ZM152,88V44l44,44Z"/></svg>',
  bus: '<svg class="ic ph" viewBox="0 0 256 256" aria-hidden="true"><path d="M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm51.58,57.79-32,64a4.08,4.08,0,0,1-1.79,1.79l-64,32a4,4,0,0,1-5.37-5.37l32-64a4.08,4.08,0,0,1,1.79-1.79l64-32A4,4,0,0,1,179.58,81.79Z"/></svg>',
  user: '<svg class="ic ph" viewBox="0 0 256 256" aria-hidden="true"><path d="M172,120a44,44,0,1,1-44-44A44.05,44.05,0,0,1,172,120Zm60,8A104,104,0,1,1,128,24,104.11,104.11,0,0,1,232,128Zm-16,0a88.09,88.09,0,0,0-91.47-87.93C77.43,41.89,39.87,81.12,40,128.25a87.65,87.65,0,0,0,22.24,58.16A79.71,79.71,0,0,1,84,165.1a4,4,0,0,1,4.83.32,59.83,59.83,0,0,0,78.28,0,4,4,0,0,1,4.83-.32,79.71,79.71,0,0,1,21.79,21.31A87.62,87.62,0,0,0,216,128Z"/></svg>',
  clip: '<svg class="ic ph" viewBox="0 0 256 256" aria-hidden="true"><path d="M200,32H163.74a47.92,47.92,0,0,0-71.48,0H56A16,16,0,0,0,40,48V216a16,16,0,0,0,16,16H200a16,16,0,0,0,16-16V48A16,16,0,0,0,200,32Zm-72,0a32,32,0,0,1,32,32H96A32,32,0,0,1,128,32Zm32,128H96a8,8,0,0,1,0-16h64a8,8,0,0,1,0,16Zm0-32H96a8,8,0,0,1,0-16h64a8,8,0,0,1,0,16Z"/></svg>',
  rua: '<svg class="ic ph" viewBox="0 0 256 256" aria-hidden="true"><path d="M120,48a32,32,0,1,1,32,32A32,32,0,0,1,120,48Zm88,88c-28.64,0-41.81-13.3-55.75-27.37-3.53-3.57-7.18-7.26-11-10.58-37-32.14-96.22,22.73-98.72,25.08a8,8,0,0,0,10.95,11.66A163.88,163.88,0,0,1,84,113c13.78-7.38,25.39-10.23,34.7-8.58L64.66,228.81a8,8,0,0,0,4.15,10.52A7.84,7.84,0,0,0,72,240a8,8,0,0,0,7.34-4.81l33.59-77.27L144,180.12V232a8,8,0,0,0,16,0V176a8,8,0,0,0-3.35-6.51l-37.2-26.57L132.88,112c2.64,2.44,5.26,5.07,8,7.84C155.05,134.19,172.69,152,208,152a8,8,0,0,0,0-16Z"/></svg>',
  map: '<svg class="ic ph" viewBox="0 0 256 256" aria-hidden="true"><path d="M228.92,49.69a8,8,0,0,0-6.86-1.45L160.93,63.52,99.58,32.84a8,8,0,0,0-5.52-.6l-64,16A8,8,0,0,0,24,56V200a8,8,0,0,0,9.94,7.76l61.13-15.28,61.35,30.68A8.15,8.15,0,0,0,160,224a8,8,0,0,0,1.94-.24l64-16A8,8,0,0,0,232,200V56A8,8,0,0,0,228.92,49.69ZM96,176a8,8,0,0,0-1.94.24L40,189.75V62.25L95.07,48.48l.93.46Zm120,17.75-55.07,13.77-.93-.46V80a8,8,0,0,0,1.94-.23L216,66.25Z"/></svg>',
  pen: '<svg class="ic ph" viewBox="0 0 256 256" aria-hidden="true"><path d="M227.31,73.37,182.63,28.68a16,16,0,0,0-22.63,0L36.69,152A15.86,15.86,0,0,0,32,163.31V208a16,16,0,0,0,16,16H92.69A15.86,15.86,0,0,0,104,219.31L227.31,96a16,16,0,0,0,0-22.63ZM192,108.68,147.31,64l24-24L216,84.68Z"/></svg>',
  calc: '<svg class="ic ph" viewBox="0 0 256 256" aria-hidden="true"><path d="M200,24H56A16,16,0,0,0,40,40V216a16,16,0,0,0,16,16H200a16,16,0,0,0,16-16V40A16,16,0,0,0,200,24ZM88,200a12,12,0,1,1,12-12A12,12,0,0,1,88,200Zm0-40a12,12,0,1,1,12-12A12,12,0,0,1,88,160Zm40,40a12,12,0,1,1,12-12A12,12,0,0,1,128,200Zm0-40a12,12,0,1,1,12-12A12,12,0,0,1,128,160Zm40,40a12,12,0,1,1,12-12A12,12,0,0,1,168,200Zm0-40a12,12,0,1,1,12-12A12,12,0,0,1,168,160Zm16-56a8,8,0,0,1-8,8H80a8,8,0,0,1-8-8V64a8,8,0,0,1,8-8h96a8,8,0,0,1,8,8Z"/></svg>',
  nav: '<svg class="ic ph" viewBox="0 0 256 256" aria-hidden="true"><path d="M248,121.58a15.76,15.76,0,0,1-11.29,15l-.2.06-78,21.84-21.84,78-.06.2a15.77,15.77,0,0,1-15,11.29h-.3a15.77,15.77,0,0,1-15.07-10.67L41,61.41a1,1,0,0,1-.05-.16A16,16,0,0,1,61.25,40.9l.16.05,175.92,65.26A15.78,15.78,0,0,1,248,121.58Z"/></svg>',
  leaf: '<svg class="ic ph" viewBox="0 0 256 256" aria-hidden="true"><path d="M223.45,40.07a8,8,0,0,0-7.52-7.52C139.8,28.08,78.82,51,52.82,94a87.09,87.09,0,0,0-12.76,49A101.72,101.72,0,0,0,46.7,175.2a4,4,0,0,0,6.61,1.43l85-86.3a8,8,0,0,1,11.32,11.32L56.74,195.94,42.55,210.13a8.2,8.2,0,0,0-.6,11.1,8,8,0,0,0,11.71.43l16.79-16.79c14.14,6.84,28.41,10.57,42.56,11.07q1.67.06,3.33.06A86.93,86.93,0,0,0,162,203.18C205,177.18,227.93,116.21,223.45,40.07Z"/></svg>',
  doc: '<svg class="ic ph" viewBox="0 0 256 256" aria-hidden="true"><path d="M213.66,82.34l-56-56A8,8,0,0,0,152,24H56A16,16,0,0,0,40,40V216a16,16,0,0,0,16,16H200a16,16,0,0,0,16-16V88A8,8,0,0,0,213.66,82.34ZM160,176H96a8,8,0,0,1,0-16h64a8,8,0,0,1,0,16Zm0-32H96a8,8,0,0,1,0-16h64a8,8,0,0,1,0,16Zm-8-56V44l44,44Z"/></svg>',
  ant: '<svg class="ic ph" viewBox="0 0 256 256" aria-hidden="true"><path d="M135.16,84.42a8,8,0,0,0-14.32,0l-72,144a8,8,0,0,0,14.31,7.16L77,208h102.1l13.79,27.58A8,8,0,0,0,200,240a8,8,0,0,0,7.15-11.58ZM128,105.89,155.06,160H100.94Zm31.49-12.15a32,32,0,1,0-63,0,8,8,0,1,1-15.74,2.85,48,48,0,1,1,94.46,0,8,8,0,0,1-7.86,6.58,8.74,8.74,0,0,1-1.43-.13A8,8,0,0,1,159.49,93.74ZM64.15,136.21a80,80,0,1,1,127.7,0,8,8,0,0,1-12.76-9.65,64,64,0,1,0-102.18,0,8,8,0,0,1-12.76,9.65Z"/></svg>',
  gear: '<svg class="ic ph" viewBox="0 0 256 256" aria-hidden="true"><path d="M237.94,107.21a8,8,0,0,0-3.89-5.4l-29.83-17-.12-33.62a8,8,0,0,0-2.83-6.08,111.91,111.91,0,0,0-36.72-20.67,8,8,0,0,0-6.46.59L128,41.85,97.88,25a8,8,0,0,0-6.47-.6A111.92,111.92,0,0,0,54.73,45.15a8,8,0,0,0-2.83,6.07l-.15,33.65-29.83,17a8,8,0,0,0-3.89,5.4,106.47,106.47,0,0,0,0,41.56,8,8,0,0,0,3.89,5.4l29.83,17,.12,33.63a8,8,0,0,0,2.83,6.08,111.91,111.91,0,0,0,36.72,20.67,8,8,0,0,0,6.46-.59L128,214.15,158.12,231a7.91,7.91,0,0,0,3.9,1,8.09,8.09,0,0,0,2.57-.42,112.1,112.1,0,0,0,36.68-20.73,8,8,0,0,0,2.83-6.07l.15-33.65,29.83-17a8,8,0,0,0,3.89-5.4A106.47,106.47,0,0,0,237.94,107.21ZM128,168a40,40,0,1,1,40-40A40,40,0,0,1,128,168Z"/></svg>',
  novo: '<svg class="ic ph" viewBox="0 0 256 256" aria-hidden="true"><path d="M213.66,82.34l-56-56A8,8,0,0,0,152,24H56A16,16,0,0,0,40,40V216a16,16,0,0,0,16,16H200a16,16,0,0,0,16-16V88A8,8,0,0,0,213.66,82.34ZM152,160H136v16a8,8,0,0,1-16,0V160H104a8,8,0,0,1,0-16h16V128a8,8,0,0,1,16,0v16h16a8,8,0,0,1,0,16Zm0-72V43.31L196.69,88Z"/></svg>',
  inst: '<svg class="ic ph" viewBox="0 0 256 256" aria-hidden="true"><path d="M176,16H80A24,24,0,0,0,56,40V216a24,24,0,0,0,24,24h96a24,24,0,0,0,24-24V40A24,24,0,0,0,176,16ZM80,32h96a8,8,0,0,1,8,8v8H72V40A8,8,0,0,1,80,32Zm96,192H80a8,8,0,0,1-8-8v-8H184v8A8,8,0,0,1,176,224Z"/></svg>',
  chat: '<svg class="ic ph" viewBox="0 0 256 256" aria-hidden="true"><path d="M152.58,145.23l23,11.48A24,24,0,0,1,152,176a72.08,72.08,0,0,1-72-72A24,24,0,0,1,99.29,80.46l11.48,23L101,118a8,8,0,0,0-.73,7.51,56.47,56.47,0,0,0,30.15,30.15A8,8,0,0,0,138,155ZM232,128A104,104,0,0,1,79.12,219.82L45.07,231.17a16,16,0,0,1-20.24-20.24l11.35-34.05A104,104,0,1,1,232,128Zm-40,24a8,8,0,0,0-4.42-7.16l-32-16a8,8,0,0,0-8,.5l-14.69,9.8a40.55,40.55,0,0,1-16-16l9.8-14.69a8,8,0,0,0,.5-8l-16-32A8,8,0,0,0,104,64a40,40,0,0,0-40,40,88.1,88.1,0,0,0,88,88A40,40,0,0,0,192,152Z"/></svg>',
  folder: '<svg class="ic ph" viewBox="0 0 256 256" aria-hidden="true"><path d="M232,88V200.89A15.13,15.13,0,0,1,216.89,216H40a16,16,0,0,1-16-16V64A16,16,0,0,1,40,48H93.33a16.12,16.12,0,0,1,9.6,3.2L130.67,72H216A16,16,0,0,1,232,88Z"/></svg>',
  trash: '<svg class="ic ph" viewBox="0 0 256 256" aria-hidden="true"><path d="M224,56a8,8,0,0,1-8,8h-8V208a16,16,0,0,1-16,16H64a16,16,0,0,1-16-16V64H40a8,8,0,0,1,0-16H216A8,8,0,0,1,224,56ZM88,32h80a8,8,0,0,0,0-16H88a8,8,0,0,0,0,16Z"/></svg>',
  down: '<svg class="ic ph" viewBox="0 0 256 256" aria-hidden="true"><path d="M224,144v64a8,8,0,0,1-8,8H40a8,8,0,0,1-8-8V144a8,8,0,0,1,16,0v56H208V144a8,8,0,0,1,16,0Zm-101.66,5.66a8,8,0,0,0,11.32,0l40-40A8,8,0,0,0,168,96H136V32a8,8,0,0,0-16,0V96H88a8,8,0,0,0-5.66,13.66Z"/></svg>',
  cam: '<svg class="ic ph" viewBox="0 0 256 256" aria-hidden="true"><path d="M208,56H180.28L166.65,35.56A8,8,0,0,0,160,32H96a8,8,0,0,0-6.65,3.56L75.71,56H48A24,24,0,0,0,24,80V192a24,24,0,0,0,24,24H208a24,24,0,0,0,24-24V80A24,24,0,0,0,208,56Zm-44,76a36,36,0,1,1-36-36A36,36,0,0,1,164,132Z"/></svg>',
  on: '<svg class="ic ph" viewBox="0 0 256 256" aria-hidden="true"><path d="M173.66,98.34a8,8,0,0,1,0,11.32l-56,56a8,8,0,0,1-11.32,0l-24-24a8,8,0,0,1,11.32-11.32L112,148.69l50.34-50.35A8,8,0,0,1,173.66,98.34ZM224,48V208a16,16,0,0,1-16,16H48a16,16,0,0,1-16-16V48A16,16,0,0,1,48,32H208A16,16,0,0,1,224,48ZM208,208V48H48V208H208Z"/></svg>',
  off: '<svg class="ic ph" viewBox="0 0 256 256" aria-hidden="true"><path d="M208,32H48A16,16,0,0,0,32,48V208a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V48A16,16,0,0,0,208,32Zm0,176H48V48H208V208Z"/></svg>',
};

/* linha de menu no estilo dos Ajustes do iPhone: ícone branco em quadrado colorido, só o título */
/* desenhos próprios das pendências, um por assunto */
const icTraco = (d) => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
Object.assign(IC, {
  agua: icTraco('M12 3.5s6 6.2 6 10.6a6 6 0 0 1-12 0C6 9.700 12 3.500 12 3.500zM9.500 14.500a2.600 2.600 0 0 0 2.400 2.600'),
  arvore: icTraco('M12 21v-5M12 3l5 6.500h-2.500L19 16H5l4.500-6.500H7z'),
  toco: icTraco('M6 8v9l-2.500 3h17L18 17V8M18 8c0 1.700-2.700 3-6 3S6 9.700 6 8s2.700-3 6-3 6 1.300 6 3zM11 8h2'),
  escudo: icTraco('M12 3l7.500 2.800v5.400c0 4.700-3 8-7.500 9.800-4.500-1.800-7.500-5.100-7.500-9.800V5.800z'),
  feito: icTraco('M5 12.500l4.800 4.800L19 7.500'),
});
/* cor em lista só quer dizer situação: verde pronto, azul você faz, laranja falta algo, cinza técnico.
   O resto dos ícones fica neutro. */
const SIT = { verde: '#0b6a1f', azul: '#0a62c9', laranja: '#b85c00', cinza: '#5f6b65', vermelho: '#c62828' };
const icSit = (cor, ic) => `<span class="oi" style="--c:${SIT[cor]}">${cor === 'verde' ? IC.feito : ic}</span>`;
const COR = { verde: '#0b6a1f', azul: '#0a84ff', laranja: '#ff9500', vermelho: '#ff3b30', roxo: '#5856d6', cinza: '#8e8e93', teal: '#30b0c7', rosa: '#ff2d55', whats: '#25d366', amarelo: '#d4a400' };
const linha = (id, ic, cor, titulo, valor = '', extra = '') => `<button class="opt go ios" ${id}${extra}><span class="oi"${cor === 'whats' ? ` style="--c:${COR.whats}"` : ''}>${ic}</span><div><b>${titulo}</b></div>${valor ? `<span class="val">${valor}</span>` : ''}</button>`;

/* ---------------- utilidades ---------------- */
const $ = (s) => document.querySelector(s);
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const fmt = (n, d = 2) => Number(n).toLocaleString('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d });
const fc = (n, d = 2) => Number(n).toFixed(d).replace('.', ','); // coordenada sem separador de milhar
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const nowStr = (d = new Date()) => d.toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' });

function toast(msg, ms = 2600) {
  const t = $('#toast'); t.textContent = msg; t.classList.remove('hidden');
  clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.add('hidden'), ms);
}


/* diálogo próprio (prompt/confirm são bloqueados em alguns navegadores embutidos) */
function ask(msg, def) {
  return new Promise((res) => {
    const bg = document.createElement('div'); bg.className = 'dlgbg';
    const isIn = def !== undefined;
    const volta = document.activeElement;
    bg.innerHTML = `<div class="dlg" role="alertdialog" aria-modal="true" aria-labelledby="dlgMsg"><p id="dlgMsg">${esc(msg)}</p>${isIn ? `<input type="text" value="${esc(def)}" aria-labelledby="dlgMsg">` : ''}
      <div class="row"><button class="btn alt" data-r="0">Cancelar</button><button class="btn" data-r="1">OK</button></div></div>`;
    document.body.appendChild(bg);
    const inp = bg.querySelector('input'); setTimeout(() => { if (inp) { inp.focus(); inp.select(); } else bg.querySelector('[data-r="1"]').focus(); }, 50);
    if (inp) inp.onkeydown = (e) => { if (e.key === 'Enter') { e.preventDefault(); bg.querySelector('[data-r="1"]').click(); } };
    bg.querySelectorAll('[data-r]').forEach((b) => b.onclick = () => {
      const ok = b.dataset.r === '1'; bg.remove(); try { volta?.focus({ preventScroll: true }); } catch (e) {}
      res(isIn ? (ok ? (inp.value.trim() || def) : null) : ok);
    });
  });
}

/* ---------------- UTM SIRGAS 2000 ---------------- */
function utmZone(lng) { return Math.floor((lng + 180) / 6) + 1; }
function utmDef(zone, south) {
  return `+proj=utm +zone=${zone}${south ? ' +south' : ''} +ellps=GRS80 +towgs84=0,0,0,0,0,0,0 +units=m +no_defs`;
}
function toUTM(lat, lng, zone) {
  zone = zone || utmZone(lng);
  const south = lat < 0;
  const [e, n] = proj4('EPSG:4326', utmDef(zone, south), [lng, lat]);
  return { e, n, zone, hemi: south ? 'S' : 'N' };
}
function fromUTM(e, n, zone, south) {
  const [lng, lat] = proj4(utmDef(zone, south), 'EPSG:4326', [e, n]);
  return { lat, lng };
}
const utmStr = (u) => `${u.zone}${u.hemi} E ${fc(u.e, 2)} N ${fc(u.n, 2)}`;

/* Medidas no plano UTM (SIRGAS 2000), no fuso do centroide */
function measure(coords, closed) {
  if (!coords.length) return { area: 0, per: 0, len: 0 };
  const cLat = coords.reduce((a, c) => a + c[0], 0) / coords.length;
  const cLng = coords.reduce((a, c) => a + c[1], 0) / coords.length;
  const zone = utmZone(cLng);
  const pts = coords.map((c) => { const u = toUTM(c[0], c[1], zone); return [u.e, u.n]; });
  let len = 0;
  for (let i = 1; i < pts.length; i++) len += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
  let area = 0, per = len;
  if (closed && pts.length >= 3) {
    per += Math.hypot(pts[0][0] - pts.at(-1)[0], pts[0][1] - pts.at(-1)[1]);
    for (let i = 0; i < pts.length; i++) {
      const [x1, y1] = pts[i], [x2, y2] = pts[(i + 1) % pts.length];
      area += x1 * y2 - x2 * y1;
    }
    area = Math.abs(area) / 2;
  }
  return { area, per, len, zone, centroid: [cLat, cLng] };
}

/* ---------------- banco local (IndexedDB) ---------------- */
const DB = {
  db: null,
  open() {
    return new Promise((res, rej) => {
      const r = indexedDB.open('cartogrim-campo', 1);
      r.onupgradeneeded = () => {
        const d = r.result;
        d.createObjectStore('features', { keyPath: 'id' });
        d.createObjectStore('photos', { keyPath: 'id' });
      };
      r.onsuccess = () => { DB.db = r.result; res(); };
      r.onerror = () => rej(r.error);
    });
  },
  tx(store, mode, fn) {
    return new Promise((res, rej) => {
      const t = DB.db.transaction(store, mode); const s = t.objectStore(store);
      const out = fn(s); t.oncomplete = () => res(out && out.result !== undefined ? out.result : out);
      t.onerror = () => rej(t.error);
    });
  },
  all(store) { return DB.tx(store, 'readonly', (s) => s.getAll()); },
  // fotos ficam como ArrayBuffer (alguns Safari falham ao guardar Blob no IndexedDB)
  async put(store, v) {
    if (store === 'features' && !v.proj) v.proj = PJ.atual();
    if (store === 'photos' && v.blob instanceof Blob) {
      const { blob, ...rest } = v; v = { ...rest, buf: await blob.arrayBuffer(), type: blob.type || 'image/jpeg' };
    }
    return DB.tx(store, 'readwrite', (s) => s.put(v));
  },
  del(store, id) { return DB.tx(store, 'readwrite', (s) => s.delete(id)); },
  async get(store, id) {
    const v = await DB.tx(store, 'readonly', (s) => s.get(id));
    if (v && store === 'photos' && v.buf && !v.blob) v.blob = new Blob([v.buf], { type: v.type || 'image/jpeg' });
    return v;
  },
};

/* ---------- perfil do profissional (identidade nos PDFs e no carimbo das fotos) ---------- */
const perfil = () => { try { return JSON.parse(localStorage.getItem('cc_perfil') || '{}'); } catch (e) { return {}; } };
const CORES = [['#2f3b35', 'Grafite'], ['#0b6a1f', 'Verde'], ['#1f4e8c', 'Azul'], ['#7a1f2b', 'Vinho'], ['#a85d00', 'Terra']];
function openPerfil() {
  const P = perfil();
  const tx = (k, l, ph = '', type = 'text') => `<label class="lbl">${l}</label><input type="${type === 'text' ? 'text' : type}" data-p="${k}" value="${esc(P[k] || '')}" placeholder="${ph}">`;
  openSheet(`<h2>Meu perfil profissional</h2><p class="s">Esses dados aparecem no cabeçalho e na assinatura dos relatórios em PDF e no carimbo das fotos. Ficam só neste celular.</p>
    <label class="lbl">Logo (opcional)</label>
    <div class="logobox">${P.logo ? `<img src="${P.logo}" alt="Logo">` : '<span>Sem logo</span>'}<div class="row" style="flex:1"><button class="btn alt" id="pfLogo">${P.logo ? 'Trocar' : 'Escolher imagem'}</button>${P.logo ? '<button class="btn alt" id="pfLogoX">Remover</button>' : ''}</div></div>
    <input type="file" id="pfFile" accept="image/*" class="hidden">
    ${tx('nome', 'Nome', 'Ex.: Ana Souza')}
    ${tx('titulo', 'Formação ou cargo', 'Ex.: Engenheira Agrimensora')}
    ${tx('registro', 'Registro profissional', 'Ex.: CREA-PA 1512345678')}
    ${tx('empresa', 'Empresa (opcional)', 'Ex.: Souza Topografia')}
    ${tx('telefone', 'Telefone ou WhatsApp', 'Ex.: (91) 99999-0000')}
    ${tx('email', 'E-mail', 'Ex.: ana@exemplo.com')}
    ${tx('site', 'Site ou Instagram', 'Ex.: @souzatopografia')}
    <label class="lbl">Cor do relatório</label>
    <div class="chips">${CORES.map(([c, n]) => `<button class="chipo cor ${(P.cor || CORES[0][0]) === c ? 'on' : ''}" data-cor="${c}"><i style="background:${c}"></i>${n}</button>`).join('')}</div>
    <div style="height:12px"></div><button class="btn" id="pfOk">Salvar perfil</button>`);
  const salvar = (k, v) => { const p = perfil(); if (v) p[k] = v; else delete p[k]; localStorage.setItem('cc_perfil', JSON.stringify(p)); };
  document.querySelectorAll('[data-p]').forEach((i) => i.oninput = () => salvar(i.dataset.p, i.value.trim()));
  document.querySelectorAll('[data-cor]').forEach((b) => b.onclick = () => { salvar('cor', b.dataset.cor); openPerfil(); });
  $('#pfLogo').onclick = () => $('#pfFile').click();
  if ($('#pfLogoX')) $('#pfLogoX').onclick = () => { salvar('logo', ''); openPerfil(); };
  $('#pfFile').onchange = async (e) => {
    const f = e.target.files[0]; if (!f) return;
    try {
      const img = await loadImage(f), k = Math.min(1, 600 / Math.max(img.width, img.height));
      const c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      salvar('logo', c.toDataURL('image/png')); openPerfil(); toast('Logo salva');
    } catch (err) { toast('Não consegui ler essa imagem'); }
  };
  $('#pfOk').onclick = () => { toast('Perfil salvo'); openMais(); };
}
const marcaFoto = () => { const P = perfil(); return P.empresa || P.nome || 'Rumo'; };

/* ---------- trabalhos: um por cliente e imóvel ---------- */
const PJ = {
  lista() { try { return JSON.parse(localStorage.getItem('cc_projs') || '[]'); } catch (e) { return []; } },
  salvar(l) { localStorage.setItem('cc_projs', JSON.stringify(l)); },
  atual() { return localStorage.getItem('cc_proj'); },
  info() { return PJ.lista().find((p) => p.id === PJ.atual()) || { nome: 'Trabalho', cliente: '' }; },
};
async function prepararTrabalhos(todas) {
  let l = PJ.lista();
  if (!l.length) {
    let V = {}; try { V = JSON.parse(localStorage.getItem('cc_vist') || '{}'); } catch (e) {}
    const p = { id: uid(), nome: V.imovel || 'Trabalho 1', cliente: V.proprietario || '', criado: Date.now() };
    l = [p]; PJ.salvar(l); localStorage.setItem('cc_proj', p.id);
    if (localStorage.getItem('cc_vist')) { localStorage.setItem('cc_vist_' + p.id, localStorage.getItem('cc_vist')); localStorage.removeItem('cc_vist'); }
  }
  if (!l.find((p) => p.id === PJ.atual())) localStorage.setItem('cc_proj', l[0].id);
  for (const f of todas) if (!f.created) { f.created = f.time || Date.now(); try { await DB.put('features', f); } catch (e) {} }
  for (const f of todas) if (!f.proj) { f.proj = l[0].id; try { await DB.put('features', f); } catch (e) {} }
  return todas.filter((f) => f.proj === PJ.atual());
}
async function abrirTrabalho(id) {
  if (S.draft.length || S.tracking) return toast('Termine o desenho ou a trilha antes de trocar de trabalho');
  localStorage.setItem('cc_proj', id);
  S.features = (await DB.all('features')).filter((f) => f.proj === id);
  drawFeatures(); if (S.features.length) { try { map.fitBounds(featLayer.getBounds(), { padding: [60, 60], maxZoom: 18 }); } catch (e) {} }
  toast(`Trabalho: ${PJ.info().nome}`); window.guiaBotao?.();
}
async function openTrabalhos() {
  const todas = await DB.all('features'), l = PJ.lista().sort((a, b) => (b.usado || b.criado) - (a.usado || a.criado)), cur = PJ.atual();
  const n = (id) => todas.filter((f) => f.proj === id).length;
  openSheet(`<h2>Trabalhos</h2><p class="s">Cada trabalho guarda as coletas, fotos e dados de um imóvel. Tudo fica no celular, funcionando sem internet.</p>
    <button class="btn" id="pNovo">Novo trabalho</button><div style="height:6px"></div>
    ${l.map((p) => `<button class="opt ${p.id === cur ? 'sel' : 'go'}" data-pj="${p.id}"><span class="oi">${IC.doc}</span><div><b>${esc(p.nome)}</b><small>${[p.cliente, `${n(p.id)} coleta${n(p.id) === 1 ? '' : 's'}`, new Date(p.criado).toLocaleDateString('pt-BR')].filter(Boolean).map(esc).join(' · ')}</small></div></button>`).join('')}
    <h3>Trabalho aberto</h3>
    <button class="opt go" id="pRen"><span class="oi">${IC.pen}</span><div><b>Renomear</b><small>Nome do imóvel e do cliente</small></div></button>
    <button class="opt" id="pDel" style="color:var(--erro)"><span class="oi" style="color:var(--erro)">${IC.trash}</span><div><b>Excluir este trabalho</b><small>Apaga as coletas e fotos dele deste celular</small></div></button>`);
  document.querySelectorAll('[data-pj]').forEach((b) => b.onclick = async () => {
    const id = b.dataset.pj; if (id === cur) return openList();
    const L2 = PJ.lista(); const p = L2.find((x) => x.id === id); if (p) { p.usado = Date.now(); PJ.salvar(L2); }
    await abrirTrabalho(id); openList();
  });
  $('#pNovo').onclick = async () => {
    const nome = await ask('Nome do imóvel ou do trabalho:', ''); if (!nome) return;
    const cliente = (await ask('Cliente (opcional):', '')) || '';
    const p = { id: uid(), nome, cliente, criado: Date.now(), usado: Date.now() };
    PJ.salvar([...PJ.lista(), p]); localStorage.setItem('cc_proj', p.id);
    saveVist({ imovel: nome, proprietario: cliente });
    await abrirTrabalho(p.id); openList();
  };
  $('#pRen').onclick = async () => {
    const L2 = PJ.lista(), p = L2.find((x) => x.id === cur); if (!p) return;
    const nome = await ask('Nome do imóvel ou do trabalho:', p.nome); if (!nome) return;
    const cliente = await ask('Cliente (opcional):', p.cliente || '');
    p.nome = nome; p.cliente = cliente || ''; PJ.salvar(L2); openTrabalhos();
  };
  $('#pDel').onclick = async () => {
    if (!(await ask(`Excluir "${PJ.info().nome}" com ${n(cur)} coleta(s) e as fotos? Exporte o KMZ e o PDF antes, se precisar.`))) return;
    for (const f of todas.filter((x) => x.proj === cur)) { for (const ph of f.photos) await DB.del('photos', ph); await DB.del('features', f.id); }
    localStorage.removeItem('cc_vist_' + cur); await dosLimpar(cur);
    let L2 = PJ.lista().filter((x) => x.id !== cur);
    if (!L2.length) L2 = [{ id: uid(), nome: 'Trabalho 1', cliente: '', criado: Date.now() }];
    PJ.salvar(L2); localStorage.setItem('cc_proj', L2[0].id);
    S.features = (await DB.all('features')).filter((f) => f.proj === L2[0].id); drawFeatures(); toast('Trabalho excluído'); openTrabalhos();
  };
}
const nomeArq = () => (PJ.info().nome || 'rumo').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^\w]+/g, '-').replace(/^-|-$/g, '').toLowerCase().slice(0, 40) || 'rumo';

function memDB() {
  const m = { features: new Map(), photos: new Map() };
  DB.all = async (st) => [...m[st].values()]; DB.put = async (st, v) => { m[st].set(v.id, v); };
  DB.del = async (st, id) => { m[st].delete(id); }; DB.get = async (st, id) => m[st].get(id);
}

/* ---------------- estado ---------------- */
const CATS = {
  marco: ['Marco', 'M', '#e53935'],
  cerca: ['Cerca', 'C', '#fb8c00'],
  edif: ['Edificação', 'E', '#8e24aa'],
  acesso: ['Acesso', 'A', '#1e88e5'],
  ref: ['Referência', 'R', '#00897b'],
  outro: ['Outro', 'P', '#546e7a'],
};
const S = {
  cat: 'marco',
  mode: 'nav',
  features: [],
  gps: null,          // {lat,lng,acc,alt,time}
  follow: true,
  draft: [],          // vértices em edição
  tracking: false,
  attachTo: null,     // id da feição que recebe a próxima foto
  photoURLs: {},      // cache de objectURLs
  imports: [], fences: [], inside: new Set(), target: null, heading: null,
};

/* ---------------- mapa ---------------- */
const map = L.map('map', { zoomControl: false, attributionControl: true, maxZoom: 20, rotate: true, bearing: 0, touchRotate: false, shiftKeyRotate: false, rotateControl: false })
  .setView(CFG.center, CFG.zoom);
// antes das camadas: mudar a posição depois faz o Leaflet contar o crédito em dobro, e o da Esri ficava no mapa de ruas
map.attributionControl.setPrefix(false); map.attributionControl.setPosition('bottomleft');

const ESRI_IMG = 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer';
/* Em área rural a imagem da Esri costuma acabar no zoom 17. Com blankTile=false o serviço responde 404 em vez do quadro
   cinza "Map data not yet available", e aqui o pedaço que falta vira a imagem do zoom anterior ampliada. */
const SatEsri = L.TileLayer.extend({
  createTile(c, done) { const t = L.TileLayer.prototype.createTile.call(this, c, done); t._c = { x: c.x, y: c.y, z: c.z }; t._sobe = 0; return t; },
  _tileOnError(done, t, e) {
    const c = t._c, k = (t._sobe || 0) + 1;
    if (!c || k > 6 || c.z - k < 1) return L.TileLayer.prototype._tileOnError.call(this, done, t, e);
    t._sobe = k;
    const n = 2 ** k, lado = this.getTileSize().x, x = Math.floor(c.x / n), y = Math.floor(c.y / n), dx = (c.x - x * n) * lado, dy = (c.y - y * n) * lado;
    Object.assign(t.style, { width: lado * n + 'px', height: lado * n + 'px', marginLeft: -dx + 'px', marginTop: -dy + 'px', clip: `rect(${dy}px ${dx + lado}px ${dy + lado}px ${dx}px)` });
    t.src = L.Util.template(this._url, { z: c.z - k, x, y });
  },
});
const BASES = {
  sat: { nome: 'Satélite (Esri)', layer: new SatEsri(ESRI_IMG + '/tile/{z}/{y}/{x}?blankTile=false', { maxZoom: 20, maxNativeZoom: 19, crossOrigin: true, attribution: '<span id="imgData"></span>© Esri, Vantor, Earthstar Geographics' }) },
  osm: { nome: 'Ruas (OpenStreetMap)', layer: L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 20, maxNativeZoom: 19, crossOrigin: true, attribution: '© OpenStreetMap' }) },
  topo: { nome: 'Topográfico (Esri)', layer: L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}', { maxZoom: 20, maxNativeZoom: 19, attribution: '© Esri' }) },
};
/* camada ArcGIS (MapServer/export) desenhada em ladrilhos */
const ArcExport = L.TileLayer.extend({
  getTileUrl(c) {
    const ts = this.getTileSize(), [nw, se] = this._tileCoordsToNwSe(c), crs = this._map.options.crs;
    const a = crs.project(nw), b = crs.project(se);
    return `${this._url}/export?bbox=${a.x},${b.y},${b.x},${a.y}&bboxSR=3857&imageSR=3857&size=${ts.x},${ts.y}&format=png32&transparent=true&layers=${this.options.camadas}&dpi=96&f=image`;
  },
});
const avisaFalha = (layer, nome) => { let avisou = false; layer.on('tileerror', () => { if (!avisou) { avisou = true; toast(`${nome}: o serviço não respondeu agora`); } }); layer.on('add', () => { avisou = false; }); return layer; };
const OVER = {
  rotulos: { nome: 'Nomes de lugares', layer: L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}', { maxZoom: 20, maxNativeZoom: 19 }) },
  hidro: { nome: 'Hidrografia (ANA, 1:50.000)', nota: 'Rios e igarapés da base ottocodificada da ANA. Aparece a partir do zoom 11.', layer: avisaFalha(new ArcExport('https://portal1.snirh.gov.br/arcgis/rest/services/SPR/BHO2017_50K_TRECHODRENAGEM/MapServer', { camadas: 'show:0', minZoom: 11, maxZoom: 20, opacity: 0.9, attribution: 'ANA/SNIRH' }), 'Hidrografia') },
  car: { nome: 'Imóveis do CAR – PA (SICAR)', nota: 'Em teste: depende do servidor do SICAR. Aparece a partir do zoom 12.', layer: avisaFalha(L.tileLayer.wms('https://geoserver.car.gov.br/geoserver/sicar/wms', { layers: 'sicar:sicar_imoveis_pa', format: 'image/png', transparent: true, version: '1.1.1', minZoom: 12, maxZoom: 20, attribution: 'SFB/SICAR' }), 'CAR') },
  sigef: { nome: 'SIGEF certificados – PA (INCRA)', nota: 'Serviço do INCRA; pode ficar lento ou fora do ar.', layer: L.tileLayer.wms('https://acervofundiario.incra.gov.br/i3geo/ogc.php?tema=certificada_sigef_particular_pa', { layers: 'certificada_sigef_particular_pa', format: 'image/png', transparent: true, version: '1.1.1', maxZoom: 20, attribution: 'INCRA/SIGEF' }) },
};
let baseAtual = localStorage.getItem('cc_base') || 'sat';
BASES[baseAtual].layer.addTo(map);
const overAtivos = new Set(JSON.parse(localStorage.getItem('cc_over') || '["rotulos"]'));
overAtivos.forEach((k) => OVER[k] && OVER[k].layer.addTo(map));

const featLayer = L.featureGroup().addTo(map);
/* classes do CAR para desenhar o uso do solo */
const CLASSES = {
  imovel: { nome: 'Área do imóvel', cor: '#ffb300', shp: 'AREA_IMOVEL' },
  veg: { nome: 'Vegetação nativa', cor: '#2e7d32', shp: 'VEGETACAO_NATIVA' },
  consolidada: { nome: 'Área consolidada', cor: '#a1887f', shp: 'AREA_CONSOLIDADA' },
  app: { nome: 'APP', cor: '#1e88e5', shp: 'APP' },
  rl: { nome: 'Reserva Legal', cor: '#00897b', shp: 'RESERVA_LEGAL' },
  restrito: { nome: 'Área de uso restrito', cor: '#8e24aa', shp: 'AREA_USO_RESTRITO' },
};
const estiloClasse = (k) => { const c = CLASSES[k].cor; return k === 'imovel' ? { color: c, weight: 3, fillColor: c, fillOpacity: 0.08 } : { color: c, weight: 2, fillColor: c, fillOpacity: 0.35, dashArray: k === 'rl' ? '8 5' : null }; };
const importLayer = L.featureGroup().addTo(map);
const draftLayer = L.featureGroup().addTo(map);
let gpsMarker = null, gpsCircle = null, trackLine = null;

const STY = {
  point: { radius: 8, color: '#fff', weight: 2, fillColor: '#e53935', fillOpacity: 1 },
  line: { color: '#ffb300', weight: 4 },
  polygon: { color: '#ffb300', weight: 3, fillColor: '#ffb300', fillOpacity: 0.18 },
  track: { color: '#00e5ff', weight: 4, dashArray: '6 6' },
  app: { color: '#1e88e5', weight: 2, dashArray: '6 4', fillColor: '#1e88e5', fillOpacity: 0.22 },
};

/* créditos do mapa sempre visíveis, logo acima do cartão de coordenadas */
function placeAttribution() {
  // créditos do mapa (obrigatórios pela Esri) sempre logo acima do cartão de coordenadas, pela mesma conta do CSS
  const card = $('#gpsBox'); if (!card) return;
  document.documentElement.style.setProperty('--gpsh', card.offsetHeight + 'px');
}
window.addEventListener('resize', placeAttribution);
/* controles do mapa descem quando o painel do modo ativo está aberto */
function placeCtl() { const ab = $('#actionBar'); const vis = !ab.classList.contains('hidden'), h = vis ? ab.offsetHeight + 20 : 64; document.documentElement.style.setProperty('--ctltop', h + 'px'); document.documentElement.style.setProperty('--toasttop', (vis ? ab.offsetHeight + 22 : 84) + 'px'); }
try { new ResizeObserver(placeCtl).observe($('#actionBar')); new MutationObserver(placeCtl).observe($('#actionBar'), { attributes: true, attributeFilter: ['class'] }); } catch (e) {}
try { new ResizeObserver(placeAttribution).observe($('#gpsBox')); } catch (e) {}
setTimeout(placeAttribution, 300);

/* ---------------- GPS ---------------- */
function startGPS() {
  if (!('geolocation' in navigator)) { $('#gpsLL').textContent = 'GPS indisponível neste aparelho'; return; }
  navigator.geolocation.watchPosition(onPos, (e) => {
    S.gpsErro = Date.now(); if (S.mode === 'guia') guiaPos();
    if (S.gpsCod !== e.code) { S.gpsCod = e.code; window.inicioAtualiza?.(); }
    $('#gpsAcc').textContent = 'sem GPS'; $('#gpsNota').textContent = ''; $('#gpsLL').textContent = e.code === 1 ? 'Localização bloqueada' : 'Sem sinal de GPS'; $('#gpsUTM').textContent = e.code === 1 ? 'Permita o acesso à localização. Dá para marcar tocando no mapa.' : '';
  }, { enableHighAccuracy: true, maximumAge: 0, timeout: 20000 });
}
/* nota da precisão, para leitura rápida. "Fraca" começa onde o app deixa de gravar cantos e pontos do CAR (±15 m) */
const notaGPS = (acc) => (acc < 1 ? 'ótima' : Math.round(acc) <= 8 ? 'boa' : acc <= 15 ? 'média' : 'fraca');
/* fonte provável da posição, estimada pela precisão (o navegador não informa FIX/FLOAT) */
function fonteGPS(acc) {
  if (acc == null) return { nome: 'Sem posição', txt: '' };
  if (acc < 0.05) return { nome: 'RTK FIX provável', txt: 'Precisão centimétrica: o celular está recebendo a posição de um receptor GNSS com correção RTK, provavelmente em FIX.' };
  if (acc < 1) return { nome: 'Correção DGNSS ou RTK FLOAT provável', txt: 'Precisão abaixo de 1 m: típico de receptor externo com correção (DGNSS, SBAS ou RTK ainda em FLOAT).' };
  return { nome: 'GPS do celular', txt: 'Precisão de metros: posição do GNSS do próprio celular, sem correção. Serve para reconhecimento e croqui, não para levantamento cadastral.' };
}
/* localização negada: o navegador não pergunta de novo, então a pessoa precisa liberar nos ajustes */
const ehIOS = /iphone|ipad|ipod/i.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
function gpsAjuda() {
  openSheet(`<h2>Permitir a localização</h2><p>Sem ela, o app não sabe onde você está e as fotos ficam sem coordenada.</p>
    ${ehIOS ? '<p>1. Abra os <b>Ajustes</b> do iPhone.<br>2. Toque em <b>Privacidade e Segurança</b> e em <b>Serviços de Localização</b>. Deixe ligado.<br>3. Toque em <b>Sites do Safari</b> e escolha <b>Durante o Uso do App</b>.<br>4. Volte ao Rumo e toque no botão abaixo.</p>'
    : '<p>1. Veja se a <b>localização do celular</b> está ligada.<br>2. Abra as <b>Configurações</b> do celular e toque em <b>Apps</b>.<br>3. Escolha o <b>Rumo</b>. Se ele não estiver na lista, escolha o navegador, como o <b>Chrome</b>.<br>4. Toque em <b>Permissões</b>, em <b>Localização</b>, e permita.<br>5. Volte ao Rumo e toque no botão abaixo.</p><p class="s">Se você abriu pelo navegador, toque também no ícone ao lado do endereço do site e permita a localização.</p>'}
    <button class="btn" id="gpsDeNovo">Já permiti, tentar de novo</button>`);
  $('#gpsDeNovo').onclick = () => location.reload();
}
function openQualidade() {
  if (S.gpsCod === 1) return gpsAjuda();
  const g = S.gps, f = fonteGPS(g?.acc);
  const idade = g ? Math.max(0, Math.round((Date.now() - g.time) / 1000)) : null;
  openSheet(`<h2>Qualidade da posição</h2>
    <div class="memo" style="line-height:1.9"><b>${f.nome}</b><br>Precisão horizontal: ${g ? `±${accTxt(g.acc)}, ${notaGPS(g.acc)}` : '—'}<br>Precisão vertical: ${g?.altAcc != null ? '±' + accTxt(g.altAcc) : 'não informada pelo aparelho'}<br>Altitude: ${g?.alt != null ? fmt(g.alt, 1) + ' m (elipsoidal ou do aparelho)' : 'não informada'}<br>Última leitura: ${idade == null ? '—' : idade < 2 ? 'agora' : `há ${idade} s`}</div>
    <p>${f.txt}</p>
    ${g ? `<p>${g.acc < 1 ? '' : `±${accTxt(g.acc)} é a distância que a posição pode estar do lugar certo. Não é defeito: todo celular tem essa margem. `}Quanto menor o número, melhor. No celular: até 8 m é boa, até 15 m é média, acima disso é fraca.</p>` : ''}
    <p class="s">O navegador não informa o estado FIX/FLOAT, o número de satélites nem o PDOP. A fonte acima é estimada pela precisão. Para ver o estado real da solução, use o app do receptor.</p>
    <button class="opt go" id="qGnss"><span class="oi">${IC.ant}</span><div><b>Usar receptor GNSS externo</b><small>Passo a passo para Android e iPhone</small></div></button>`);
  $('#qGnss').onclick = openGNSS;
}

/* leitura de coordenadas embaixo: toque troca o formato, toque longo copia */
const CARD_FMT = ['dd', 'dms', 'utm'];
let cardFmt = localStorage.getItem('cc_card') || (() => { try { const c = JSON.parse(localStorage.getItem('cc_set') || '{}').coord || ''; return /^dms/.test(c) ? 'dms' : c === 'utm' ? 'utm' : 'dd'; } catch (e) { return 'dd'; } })();
function cardTexto() {
  if (!S.gps) return null; const { lat, lng } = S.gps;
  if (cardFmt === 'dms') return ['GMS', `${gms(lat, 'N', 'S')}  ${gms(lng, 'L', 'O')}`];
  if (cardFmt === 'utm') { const u = toUTM(lat, lng); return [`UTM ${u.zone}${u.hemi}`, `E ${fc(u.e, 2)}  N ${fc(u.n, 2)}`]; }
  return ['GD', `${fc(lat, 6)}  ${fc(lng, 6)}`];
}
function renderCard() { const t = cardTexto(); if (!t) return; $('#gpsFmt').textContent = t[0]; $('#gpsLL').textContent = t[1]; }
(() => {
  const box = $('#gpsBox'); let timer = null, longo = false;
  box.addEventListener('pointerdown', () => { longo = false; timer = setTimeout(async () => { longo = true; const t = cardTexto(); if (!t) return; try { await navigator.clipboard.writeText(`${t[0]} ${t[1]}`); toast('Coordenada copiada'); } catch (e) { toast(`${t[0]} ${t[1]}`, 4000); } }, 550); });
  ['pointerup', 'pointerleave', 'pointercancel'].forEach((ev) => box.addEventListener(ev, () => clearTimeout(timer)));
  box.addEventListener('click', () => { if (longo || !S.gps) return; cardFmt = CARD_FMT[(CARD_FMT.indexOf(cardFmt) + 1) % 3]; localStorage.setItem('cc_card', cardFmt); renderCard(); });
})();
function onPos(p) {
  const { latitude: lat, longitude: lng, accuracy: acc, altitude: alt } = p.coords;
  S.gps = { lat, lng, acc, alt, altAcc: p.coords.altitudeAccuracy ?? null, time: p.timestamp }; S.gpsVisto = Date.now();
  if (S.gpsCod) { S.gpsCod = 0; window.inicioAtualiza?.(); }
  const u = toUTM(lat, lng);
  renderCard(); $('#gpsUTM').textContent = '';
  $('#gpsAcc').textContent = `±${accTxt(acc)}`;
  $('#gpsAlt').textContent = alt != null ? `${Math.round(alt)} m` : '—';
  $('#altLbl').textContent = S.gps.altAcc != null && alt != null ? `Alt. ±${accTxt(S.gps.altAcc)}` : 'Altitude';
  $('#gpsNota').textContent = notaGPS(acc); $('#topbar').classList.toggle('medio', notaGPS(acc) === 'média'); $('#exVal').textContent = `${u.zone}${u.hemi}`;
  const box = $('#gpsBox'); box.classList.toggle('bad', acc > 15); box.classList.toggle('ok', acc <= 15 && acc >= 1); box.classList.toggle('rtk', acc < 1); const tb = $('#topbar'); tb.classList.toggle('bad', acc > 15); tb.classList.toggle('ok', acc <= 15 && acc >= 1); tb.classList.toggle('rtk', acc < 1);
  if (!gpsMarker) {
    gpsCircle = L.circle([lat, lng], { radius: acc, color: '#2f80ed', weight: 1, fillOpacity: 0.12, interactive: false }).addTo(map);
    gpsMarker = L.circleMarker([lat, lng], { radius: 8, color: '#fff', weight: 3, fillColor: '#2f80ed', fillOpacity: 1, interactive: false }).addTo(map);
    map.setView([lat, lng], 17);
  } else {
    gpsMarker.setLatLng([lat, lng]); gpsCircle.setLatLng([lat, lng]).setRadius(acc);
    if (S.follow && (S.mode === 'track' || S.mode === 'goto')) map.panTo([lat, lng], { animate: true });
  }
  if (S.tracking) addTrackPoint();
  if (S.mode === 'guia') guiaPos();
  checkFences(lat, lng);
  if (S.mode === 'point' || S.mode === 'line' || S.mode === 'polygon' || S.mode === 'goto') renderAction();
}
map.on('dragstart', () => { S.follow = false; });

/* ---------------- modos ---------------- */
async function setMode(m) {
  if (S.tracking && m !== 'track') { toast('Pare a trilha antes de trocar de modo'); return; }
  if (S.draft.length && m !== S.mode && !(await ask('Descartar o desenho em andamento?'))) return;
  if (m !== S.mode) { S.draft = []; saveDraft(); }
  if (S.mode === 'goto' && m !== 'goto') { gotoLine?.remove(); gotoLine = null; }
  S.mode = m;
  if (m === 'point' || m === 'line' || m === 'polygon') { S.follow = false; map.doubleClickZoom.disable(); rumoDesligar(); } else map.doubleClickZoom.enable();
  setTab(m === 'nav' ? 'btnMapa' : null);
  document.querySelector('.crosshair')?.remove();
  if (m === 'point' || m === 'line' || m === 'polygon') {
    const c = document.createElement('div'); c.className = 'crosshair'; document.body.appendChild(c);
  }
  renderDraft(); renderAction();
}
$('#btnMapa').onclick = () => { closeSheet(); setMode('nav'); };
$('#actionExit').onclick = () => { if (S.tracking) return toast('Toque em "Parar e salvar" para encerrar a trilha'); setMode('nav'); };
$('#btnCollect').onclick = () => {
  const ic = {
    point: '<svg class="ph" viewBox="0 0 256 256" aria-hidden="true"><path d="M128,64a40,40,0,1,0,40,40A40,40,0,0,0,128,64Zm0,64a24,24,0,1,1,24-24A24,24,0,0,1,128,128Zm0-112a88.1,88.1,0,0,0-88,88c0,31.4,14.51,64.68,42,96.25a254.19,254.19,0,0,0,41.45,38.3,8,8,0,0,0,9.18,0A254.19,254.19,0,0,0,174,200.25c27.45-31.57,42-64.85,42-96.25A88.1,88.1,0,0,0,128,16Zm0,206c-16.53-13-72-60.75-72-118a72,72,0,0,1,144,0C200,161.23,144.53,209,128,222Z"/></svg>',
    polygon: '<svg class="ph" viewBox="0 0 256 256" aria-hidden="true"><path d="M230.64,49.36a32,32,0,0,0-45.26,0h0a31.9,31.9,0,0,0-5.16,6.76L152,48.42A32,32,0,0,0,97.37,25.36h0a32.06,32.06,0,0,0-5.76,37.41L57.67,93.32a32.05,32.05,0,0,0-40.31,4.05h0a32,32,0,0,0,42.89,47.41l70,51.36a32,32,0,1,0,47.57-14.69l27.39-77.59q1.38.12,2.76.12a32,32,0,0,0,22.63-54.62Zm-122-12.69h0a16,16,0,1,1,0,22.64A16,16,0,0,1,108.68,36.67Zm-80,94.65a16,16,0,0,1,0-22.64h0a16,16,0,1,1,0,22.64Zm142.65,88a16,16,0,0,1-22.63-22.63h0a16,16,0,1,1,22.63,22.63Zm-8.55-43.18a32,32,0,0,0-23,7.08l-70-51.36a32.17,32.17,0,0,0-1.34-26.65l33.95-30.55a32,32,0,0,0,45.47-10.81L176,71.56a32,32,0,0,0,14.12,27Zm56.56-92.84A16,16,0,1,1,196.7,60.68h0a16,16,0,0,1,22.63,22.63Z"/></svg>',
    line: '<svg class="ph" viewBox="0 0 256 256" aria-hidden="true"><path d="M238.64,33.36a32,32,0,0,0-45.26,0h0a32,32,0,0,0,0,45.26c.29.29.6.57.9.85l-26.63,49.46a32.19,32.19,0,0,0-23.9,3.5l-20.18-20.18a32,32,0,0,0-50.2-38.89h0a32,32,0,0,0,0,45.26c.29.29.59.57.89.85L47.63,168.94a32,32,0,0,0-30.27,8.44h0a32,32,0,1,0,45.26,0c-.29-.29-.6-.57-.9-.85l26.63-49.46A32.4,32.4,0,0,0,96,128a32,32,0,0,0,16.25-4.41l20.18,20.18a32,32,0,1,0,50.2-6.38c-.29-.29-.59-.57-.89-.85l26.63-49.46A32.33,32.33,0,0,0,216,88a32,32,0,0,0,22.63-54.62ZM51.3,211.33a16,16,0,0,1-22.63-22.64h0A16,16,0,1,1,51.3,211.33Zm33.38-104a16,16,0,0,1,0-22.63h0a16,16,0,1,1,0,22.63Zm86.64,64a16,16,0,0,1-22.63-22.63h0a16,16,0,0,1,22.63,22.63Zm56-104A16,16,0,1,1,204.7,44.67h0a16,16,0,0,1,22.63,22.64Z"/></svg>',
    track: '<svg class="ph" viewBox="0 0 256 256" aria-hidden="true"><path d="M200,168a32.06,32.06,0,0,0-31,24H72a32,32,0,0,1,0-64h96a40,40,0,0,0,0-80H72a8,8,0,0,0,0,16h96a24,24,0,0,1,0,48H72a48,48,0,0,0,0,96h97a32,32,0,1,0,31-40Zm0,48a16,16,0,1,1,16-16A16,16,0,0,1,200,216Z"/></svg>',
    photo: '<svg class="ph" viewBox="0 0 256 256" aria-hidden="true"><path d="M208,56H180.28L166.65,35.56A8,8,0,0,0,160,32H96a8,8,0,0,0-6.65,3.56L75.71,56H48A24,24,0,0,0,24,80V192a24,24,0,0,0,24,24H208a24,24,0,0,0,24-24V80A24,24,0,0,0,208,56Zm8,136a8,8,0,0,1-8,8H48a8,8,0,0,1-8-8V80a8,8,0,0,1,8-8H80a8,8,0,0,0,6.66-3.56L100.28,48h55.43l13.63,20.44A8,8,0,0,0,176,72h32a8,8,0,0,1,8,8ZM128,88a44,44,0,1,0,44,44A44.05,44.05,0,0,0,128,88Zm0,72a28,28,0,1,1,28-28A28,28,0,0,1,128,160Z"/></svg>',
    file: '<svg class="ph" viewBox="0 0 256 256" aria-hidden="true"><path d="M213.66,82.34l-56-56A8,8,0,0,0,152,24H56A16,16,0,0,0,40,40V216a16,16,0,0,0,16,16H200a16,16,0,0,0,16-16V88A8,8,0,0,0,213.66,82.34ZM160,51.31,188.69,80H160ZM200,216H56V40h88V88a8,8,0,0,0,8,8h48V216Zm-42.34-77.66a8,8,0,0,1-11.32,11.32L136,139.31V184a8,8,0,0,1-16,0V139.31l-10.34,10.35a8,8,0,0,1-11.32-11.32l24-24a8,8,0,0,1,11.32,0Z"/></svg>',
    gallery: '<svg class="ph" viewBox="0 0 256 256" aria-hidden="true"><path d="M216,40H72A16,16,0,0,0,56,56V72H40A16,16,0,0,0,24,88V200a16,16,0,0,0,16,16H184a16,16,0,0,0,16-16V184h16a16,16,0,0,0,16-16V56A16,16,0,0,0,216,40ZM72,56H216v62.75l-10.07-10.06a16,16,0,0,0-22.63,0l-20,20-44-44a16,16,0,0,0-22.62,0L72,109.37ZM184,200H40V88H56v80a16,16,0,0,0,16,16H184Zm32-32H72V132l36-36,49.66,49.66a8,8,0,0,0,11.31,0L194.63,120,216,141.38V168ZM160,84a12,12,0,1,1,12,12A12,12,0,0,1,160,84Z"/></svg>',
    goto: '<svg class="ph" viewBox="0 0 256 256" aria-hidden="true"><path d="M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm0,192a88,88,0,1,1,88-88A88.1,88.1,0,0,1,128,216ZM172.42,72.84l-64,32a8.05,8.05,0,0,0-3.58,3.58l-32,64A8,8,0,0,0,80,184a8.1,8.1,0,0,0,3.58-.84l64-32a8.05,8.05,0,0,0,3.58-3.58l32-64a8,8,0,0,0-10.74-10.74ZM138,138,97.89,158.11,118,118l40.15-20.07Z"/></svg>',
  };
  const opts = [
    ['point', 'Ponto', 'Marco, cerca, edificação, acesso'],
    ['polygon', 'Perímetro', 'Contorno do imóvel com área em ha'],
    ['line', 'Divisa', 'Linha de cerca, rio, estrada'],
    ['track', 'Trilha', 'Grava o caminho enquanto anda'],
    ['photo', 'Foto', 'Com coordenada carimbada'],
    ['gallery', 'Foto da galeria', 'Usa a localização gravada na foto'],
    ['file', 'Abrir arquivo', 'KML, KMZ, CSV ou PDF de memorial'],
    ['goto', 'Ir até coordenada', 'Bússola e distância até o ponto'],
  ];
  const cor = { point: ['vermelho', IC.pin], polygon: ['verde', IC.poly], line: ['laranja', IC.linha], track: ['teal', IC.trilha], photo: ['cinza', IC.cam], gallery: ['rosa', IC.fotos], file: ['azul', IC.arq], goto: ['roxo', IC.bus] };
  const row = ([k, t]) => linha(`data-c="${k}"`, cor[k][1], cor[k][0], t);
  openSheet(`<h2>Coletar</h2><h3>No mapa</h3>${opts.slice(0, 4).map(row).join('')}<h3>Fotos e arquivos</h3>${opts.slice(4).map(row).join('')}`);
  document.querySelectorAll('[data-c]').forEach((b) => b.onclick = () => {
    const k = b.dataset.c; closeSheet();
    if (k === 'photo') { S.attachTo = null; $('#photoInput').click(); }
    else if (k === 'file') $('#importInput').click();
    else if (k === 'gallery') $('#galleryInput').click();
    else if (k === 'goto') askGotoCoord();
    else setMode(k);
  });
};

map.on('click', (e) => {
  if (S.mode === 'point') savePointAt(e.latlng.lat, e.latlng.lng, 'Toque no mapa');
  else if (S.mode === 'line' || S.mode === 'polygon') addVertex(e.latlng.lat, e.latlng.lng);
});

function abtn(label, fn, cls = '') {
  const b = document.createElement('button'); b.className = 'abtn ' + cls; b.textContent = label; b.onclick = fn; return b;
}
function renderAction() {
  const bar = $('#actionBar'), info = $('#actionInfo'), btns = $('#actionBtns');
  btns.innerHTML = '';
  window.guiaBotao?.(); $('#inicio').classList.toggle('hidden', S.mode !== 'nav');
  if (S.mode === 'nav' || S.mode === 'guia') { bar.classList.add('hidden'); return; }
  bar.classList.remove('hidden');
  $('#actionTitle').textContent = { point: 'Coletar ponto', line: 'Desenhar divisa', polygon: 'Desenhar perímetro', track: 'Trilha', goto: `Ir até ${S.target?.label || 'o ponto'}` }[S.mode];
  const acc = S.gps ? `GPS ±${accTxt(S.gps.acc)}` : 'sem GPS';
  const bd = $('#actionAcc'); bd.textContent = S.gps ? `±${accTxt(S.gps.acc)}` : 'sem GPS';
  bd.className = 'abadge ' + (!S.gps ? '' : S.gps.acc < 1 ? 'rtk' : S.gps.acc <= 15 ? 'ok' : 'bad');
  if (S.mode === 'point') {
    info.textContent = `Escolha o tipo e marque pelo GPS (${acc}), pela mira ou tocando no mapa.`;
    Object.entries(CATS).forEach(([k, [nome]]) => { const b = abtn(nome, () => { S.cat = k; renderAction(); }, S.cat === k ? 'sel' : ''); btns.append(b); });
    const br = document.createElement('div'); br.style.flexBasis = '100%'; btns.append(br);
    btns.append(
      abtn('Marcar no GPS', () => gpsOK() && savePointAt(S.gps.lat, S.gps.lng, 'GPS', S.gps)),
      abtn('Média 30 s', avgPoint),
      abtn('Na mira', () => { const c = map.getCenter(); savePointAt(c.lat, c.lng, 'Mira'); }),
    );
  } else if (S.mode === 'line' || S.mode === 'polygon') {
    const m = measure(S.draft, S.mode === 'polygon'), n = S.draft.length;
    let h = S.mode === 'polygon'
      ? `<b>${n} vértices</b> · ${fmt(m.area / 10000, 4)} ha (${fmt(m.area, 1)} m²) · perímetro ${fmt(m.per, 2)} m`
      : `<b>${n} vértices</b> · ${fmt(m.len, 2)} m`;
    if (n >= 2) { const sg = segInfo(S.draft[n - 2], S.draft[n - 1]); h += `<div class="seg">Lado V${n - 1}→V${n}: <b>${fmt(sg.d, 2)} m</b> · Az ${dms(sg.az)}</div>`; }
    if (S.mode === 'polygon' && n >= 3) { const sg = segInfo(S.draft[n - 1], S.draft[0]); h += `<div class="seg">Fechamento V${n}→V1: <b>${fmt(sg.d, 2)} m</b> · Az ${dms(sg.az)}</div>`; }
    if (n >= 1) h += `<div class="seg" id="miraInfo"></div>`;
    info.innerHTML = h; miraInfo();
    btns.append(
      abtn('Vértice no GPS', () => gpsOK() && addVertex(S.gps.lat, S.gps.lng)),
      abtn('Na mira', () => { const c = map.getCenter(); addVertex(c.lat, c.lng); }),
      abtn('Desfazer', () => { S.draft.pop(); saveDraft(); renderDraft(); renderAction(); }),
      abtn('Concluir', finishShape, 'primary'),
    );
  } else if (S.mode === 'goto') {
    renderGoto(info, btns);
  } else if (S.mode === 'track') {
    const m = trackLine ? measure(trackLine.getLatLngs().map((p) => [p.lat, p.lng]), false) : { len: 0 };
    info.textContent = S.tracking ? (S.trackWait ? `Aguardando precisão do GPS (±${accTxt(S.trackWait)}) · ${S.draft.length} pontos` : `Gravando trilha · ${S.draft.length} pontos · ${fmt(m.len, 0)} m · mantenha a tela ligada`) : 'A trilha grava sua posição enquanto você anda (a cada 3 m). Mantenha a tela ligada.';
    btns.append(S.tracking ? abtn('Parar e salvar', stopTrack, 'primary') : abtn('Iniciar trilha', startTrack, 'primary'));
  }
}

/* ---------------- ajustes e precisão mínima ---------------- */
const SET = Object.assign({ maxAcc: 15, coord: 'dd_utm' }, JSON.parse(localStorage.getItem('cc_set') || '{}'));
/* formatos de coordenada (carimbo da foto e cartão de posição) */
const COORD_FMT = {
  dd_utm: 'Graus decimais + UTM',
  dms_utm: 'Graus, minutos e segundos + UTM',
  dd: 'Só graus decimais',
  dms: 'Só graus, minutos e segundos',
  utm: 'Só UTM (SIRGAS 2000)',
};
function gms(v, pos, neg) {
  const a = Math.abs(v); let d = Math.floor(a), m = Math.floor((a - d) * 60), s = ((a - d) * 60 - m) * 60;
  if (s >= 59.995) { s = 0; m++; } if (m === 60) { m = 0; d++; }
  return `${d}°${String(m).padStart(2, '0')}'${s.toFixed(2).padStart(5, '0').replace('.', ',')}" ${v < 0 ? neg : pos}`;
}
function coordLines(lat, lng) { // devolve as linhas de texto conforme o formato escolhido
  const u = toUTM(lat, lng), f = SET.coord || 'dd_utm', out = [];
  if (f === 'dd_utm' || f === 'dd') out.push(`Lat ${lat.toFixed(6)}°  Long ${lng.toFixed(6)}°`);
  if (f === 'dms_utm' || f === 'dms') out.push(`${gms(lat, 'N', 'S')}  ${gms(lng, 'L', 'O')}`);
  if (f !== 'dd' && f !== 'dms') out.push(`UTM ${u.zone}${u.hemi}  E ${fc(u.e, 2)}  N ${fc(u.n, 2)}`);
  return out;
}
const saveSet = () => localStorage.setItem('cc_set', JSON.stringify(SET));
function gpsOK() {
  if (!S.gps) { toast('Aguardando GPS'); return false; }
  if (SET.maxAcc && S.gps.acc > SET.maxAcc) {
    toast(`Precisão de ±${accTxt(S.gps.acc)}, pior que o limite de ${SET.maxAcc} m. Espere melhorar, use a média ou mude o limite em Ajustes.`, 4500);
    return false;
  }
  return true;
}

/* ---------------- ponto ---------------- */
async function savePointAt(lat, lng, origem, g) {
  const [catNome, pre] = CATS[S.cat];
  const n = S.features.filter((f) => f.type === 'point' && f.cat === S.cat).length + 1;
  const f = {
    id: uid(), type: 'point', cat: S.cat, name: `${pre}${String(n).padStart(2, '0')}`, coords: [[lat, lng]],
    origem, acc: g ? g.acc : null, alt: g ? g.alt : null, created: Date.now(), note: '', photos: [],
  };
  await addFeature(f);
  toast(`${f.name} (${catNome}) salvo · ${origem}${g ? ` ±${accTxt(g.acc)}` : ''}`);
}
function avgPoint() {
  if (!S.gps) return toast('Aguardando GPS');
  const samples = []; let t = 30;
  toast('Fique parado. Coletando 30 s…', 3000);
  const iv = setInterval(() => {
    if (S.gps) samples.push({ ...S.gps });
    t--; $('#actionInfo').textContent = `Média em andamento: ${t} s · ${samples.length} leituras`;
    if (t <= 0) {
      clearInterval(iv);
      const w = samples.map((s) => 1 / Math.max(s.acc, 1) ** 2), W = w.reduce((a, b) => a + b, 0);
      const lat = samples.reduce((a, s, i) => a + s.lat * w[i], 0) / W;
      const lng = samples.reduce((a, s, i) => a + s.lng * w[i], 0) / W;
      const acc = samples.reduce((a, s) => a + s.acc, 0) / samples.length / Math.sqrt(samples.length);
      const alts = samples.filter((s) => s.alt != null);
      savePointAt(lat, lng, `Média ${samples.length} leituras`, { acc, alt: alts.length ? alts.reduce((a, s) => a + s.alt, 0) / alts.length : null });
    }
  }, 1000);
}

/* ---------------- linha / polígono ---------------- */
function addVertex(lat, lng) {
  const last = S.draft.at(-1);
  if (last && map.latLngToContainerPoint(last).distanceTo(map.latLngToContainerPoint([lat, lng])) < 6) return;
  S.draft.push([lat, lng]); saveDraft(); renderDraft(); renderAction(); }
function saveDraft() { localStorage.setItem('cc_draft', JSON.stringify({ mode: S.mode, pts: S.draft })); }
function areaTxt(a) { // a em m²
  return a < 10000 ? `${fmt(a, a < 100 ? 1 : 0)} m² · ${fmt(a / 10000, 4)} ha` : `${fmt(a / 10000, 2)} ha · ${fmt(a, 0)} m²`;
}
function centro(coords) { try { return L.polygon(coords).getBounds().getCenter(); } catch (e) { return L.latLng(coords[0]); } }
/* rótulos de área se adaptam ao tamanho do perímetro na tela:
   cabe tudo -> nome + área; cabe pouco -> só a área; muito pequeno -> some (volta ao aproximar) */
const AREA_LABELS = [];
function fitAreaLabels() {
  for (const it of AREA_LABELS) {
    const el = it.marker.getElement && it.marker.getElement(); if (!el) continue;
    const box = el.querySelector('.alabel-in'); if (!box) continue;
    const b = it.bounds, p1 = map.latLngToContainerPoint(b.getNorthWest()), p2 = map.latLngToContainerPoint(b.getSouthEast());
    const w = Math.abs(p2.x - p1.x), h = Math.abs(p2.y - p1.y);
    const nm = box.querySelector('b'), ar = box.querySelector('span');
    box.style.display = ''; if (nm) nm.style.display = '';
    const aw = ar.offsetWidth, ah = ar.offsetHeight, nh = nm ? nm.offsetHeight : 0, nw = nm ? nm.offsetWidth : 0;
    if (w >= Math.max(aw, nw) + 12 && h >= ah + nh + 10) continue;          // tudo
    if (nm) nm.style.display = 'none';
    if (w >= aw + 12 && h >= ah + 8) continue;                               // só área
    box.style.display = 'none';                                              // some
  }
}
function areaLabel(coords, nome) {
  const m = measure(coords, true);
  const mk = L.marker(centro(coords), { interactive: false, keyboard: false,
    icon: L.divIcon({ className: 'alabel', html: `<div class="alabel-in">${nome ? `<b>${esc(nome)}</b>` : ''}<span>${areaTxt(m.area)}</span></div>`, iconSize: [0, 0] }) });
  AREA_LABELS.push({ marker: mk, bounds: L.latLngBounds(coords) });
  mk.on('add', () => requestAnimationFrame(fitAreaLabels));
  return mk;
}
map.on('zoomend moveend', fitAreaLabels);
function dropLabels(layerGroup) { // tira da lista os rótulos de um grupo que vai ser limpo
  for (let i = AREA_LABELS.length - 1; i >= 0; i--) if (layerGroup.hasLayer(AREA_LABELS[i].marker)) AREA_LABELS.splice(i, 1);
}
function centroDe(f) { const cs = f.coords; return [cs.reduce((a, c) => a + c[0], 0) / cs.length, cs.reduce((a, c) => a + c[1], 0) / cs.length]; }
function segInfo(a, b) {
  const z = utmZone(a[1]), ua = toUTM(a[0], a[1], z), ub = toUTM(b[0], b[1], z);
  return { d: Math.hypot(ub.e - ua.e, ub.n - ua.n), az: (Math.atan2(ub.e - ua.e, ub.n - ua.n) * 180 / Math.PI + 360) % 360 };
}
function miraInfo() {
  const el = $('#miraInfo'); if (!el || !S.draft.length) return;
  const c = map.getCenter(), sg = segInfo(S.draft.at(-1), [c.lat, c.lng]);
  el.innerHTML = `Mira até V${S.draft.length}: ${fmt(sg.d, 2)} m · Az ${dms(sg.az)}`;
}
map.on('move', () => { if (S.mode === 'line' || S.mode === 'polygon') miraInfo(); });
function renderDraft() {
  dropLabels(draftLayer); draftLayer.clearLayers();
  if (!S.draft.length || S.mode === 'track') return;
  const sty = S.mode === 'polygon' ? { ...STY.polygon, dashArray: '4 4' } : { ...STY.line, dashArray: '4 4' };
  if (S.draft.length > 1) (S.mode === 'polygon' ? L.polygon(S.draft, sty) : L.polyline(S.draft, sty)).addTo(draftLayer);
  const nd = S.draft.length, lados = S.mode === 'polygon' && nd >= 3 ? nd : nd - 1;
  if (nd <= 40) for (let i = 0; i < lados; i++) {
    const a = S.draft[i], b = S.draft[(i + 1) % nd], sg = segInfo(a, b);
    L.marker([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], { interactive: false, keyboard: false, icon: L.divIcon({ className: 'seglabel', html: `<span>${fmt(sg.d, 1)} m</span>`, iconSize: [0, 0] }) }).addTo(draftLayer);
  }
  S.draft.forEach((p, i) => {
    L.circleMarker(p, { radius: 6, color: '#fff', weight: 2, fillColor: '#ffb300', fillOpacity: 1 }).addTo(draftLayer)
      .bindTooltip(`V${i + 1}`, { permanent: true, direction: 'top', className: 'vlabel', offset: [0, -6] })
      .on('click', (e) => { L.DomEvent.stop(e); toast(`V${i + 1}: ${coordLines(p[0], p[1]).join(' · ')}`, 4500); });
  });
  if (S.mode === 'polygon' && S.draft.length >= 3) areaLabel(S.draft).addTo(draftLayer);
}
async function finishShape() {
  const poly = S.mode === 'polygon';
  if (S.draft.length < (poly ? 3 : 2)) return toast(poly ? 'O perímetro precisa de 3 vértices' : 'A divisa precisa de 2 vértices');
  const n = S.features.filter((f) => f.type === S.mode).length + 1;
  const V0 = vist(), primeiro = poly && !S.features.some((f) => f.type === 'polygon' && !f.app);
  const def = primeiro ? (V0.imovel ? `Perímetro – ${V0.imovel}` : 'Perímetro do imóvel') : poly ? `Perímetro ${n}` : `Divisa ${n}`;
  const name = (await ask('Nome da coleta:', def)) || def;
  let coords = S.draft.slice();
  const f = { id: uid(), type: S.mode, name, coords, created: Date.now(), note: '', photos: [], conf: [] };
  if (poly) f.overlap = overlapsWith(coords);
  await addFeature(f);
  S.draft = []; saveDraft(); renderDraft(); renderAction();
  if (f.overlap?.length) toast(`Atenção: ${name} sobrepõe ${f.overlap.join(', ')}`, 6000);
  else toast(primeiro ? `Perímetro salvo em ${PJ.info().nome}` : `Coleta salva: ${name}`);
  if (primeiro) { setMode('nav'); openItem(f.id); }
}

/* ---------------- trilha ---------------- */
function startTrack() {
  if (!S.gps) return toast('Aguardando GPS');
  S.tracking = true; S.follow = true; S.draft = []; S.trackWait = 0;
  trackLine = L.polyline([], STY.track).addTo(draftLayer);
  addTrackPoint(true); requestWakeLock(); renderAction();
}
function addTrackPoint(force) {
  const g = S.gps; if (!g) return;
  // trilha é para percurso: aceita precisão de até 35 m (o limite de pontos vale só para coleta)
  const lim = Math.max(SET.maxAcc || 15, 35);
  if (g.acc > lim) { S.trackWait = g.acc; renderAction(); return; }
  S.trackWait = 0;
  const last = S.draft.at(-1);
  if (!force && last && map.distance(last, [g.lat, g.lng]) < 3) { renderAction(); return; }
  S.draft.push([g.lat, g.lng]); trackLine.addLatLng([g.lat, g.lng]);
  localStorage.setItem('cc_draft', JSON.stringify({ mode: 'track', pts: S.draft }));
  renderAction();
}
async function stopTrack() {
  S.tracking = false; releaseWakeLock();
  // grava a posição final mesmo que tenha andado menos de 3 m desde o último ponto
  const g = S.gps, last = S.draft.at(-1);
  if (g && g.acc <= 50 && (!last || map.distance(last, [g.lat, g.lng]) >= 0.5)) S.draft.push([g.lat, g.lng]);
  if (S.draft.length >= 2) {
    const n = S.features.filter((f) => f.type === 'track').length + 1;
    const name = (await ask('Nome da trilha:', `Trilha ${n}`)) || `Trilha ${n}`;
    await addFeature({ id: uid(), type: 'track', name, coords: S.draft.slice(), created: Date.now(), note: '', photos: [] });
    toast(`${name} salva`);
  } else toast(S.draft.length ? 'Trilha não salva: você ficou praticamente parado.' : `Trilha não salva: o GPS não chegou a uma precisão boa${S.gps ? ` (estava ±${accTxt(S.gps.acc)})` : ''}. Vá para um lugar aberto e espere a precisão baixar antes de iniciar.`, 5000);
  S.draft = []; localStorage.removeItem('cc_draft'); draftLayer.clearLayers(); trackLine = null; renderAction();
}
let wakeLock = null;
async function requestWakeLock() { try { wakeLock = await navigator.wakeLock?.request('screen'); } catch (e) { /* sem suporte */ } }
function releaseWakeLock() { try { wakeLock?.release(); } catch (e) {} wakeLock = null; }
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && (S.tracking || S.mode === 'guia')) requestWakeLock(); });

/* ---------------- feições ---------------- */
async function addFeature(f) { S.features.push(f); await DB.put('features', f); drawFeatures(); }
function featGeom(f) {
  if (f.type === 'point') return L.circleMarker(f.coords[0], { ...STY.point, fillColor: (CATS[f.cat] || CATS.outro)[2] });
  if (f.type === 'polygon') return L.polygon(f.coords, f.app ? STY.app : (f.classe && CLASSES[f.classe] ? estiloClasse(f.classe) : STY.polygon));
  return L.polyline(f.coords, STY[f.type]);
}
function featSummary(f) {
  if (f.type === 'point') {
    const u = toUTM(f.coords[0][0], f.coords[0][1]);
    return `${f.coords[0][0].toFixed(6)}, ${f.coords[0][1].toFixed(6)} · UTM ${utmStr(u)}${f.acc ? ` · ±${accTxt(f.acc)}` : ''}`;
  }
  const m = measure(f.coords, f.type === 'polygon');
  if (f.type === 'polygon') return `${f.coords.length} vértices · ${fmt(m.area / 10000, 4)} ha (${fmt(m.area, 2)} m²) · perímetro ${fmt(m.per, 2)} m`;
  return `${f.coords.length} pontos · ${fmt(m.len, 2)} m`;
}
function drawFeatures() {
  dropLabels(featLayer); featLayer.clearLayers();
  S.features.forEach((f) => {
    const g = featGeom(f).addTo(featLayer);
    if (f.type === 'polygon') areaLabel(f.coords, f.name).addTo(featLayer);
    else g.bindTooltip(esc(f.name), { permanent: f.type === 'point', direction: 'right', className: 'vlabel', offset: [8, 0] });
    g.on('click', (e) => { if (S.mode === 'nav') { L.DomEvent.stop(e); openItem(f.id); } });
  });
}

/* ---------------- fotos ---------------- */
$('#photoInput').onchange = async (ev) => {
  const file = ev.target.files[0]; ev.target.value = '';
  if (!file) return;
  const g = S.gps;
  toast('Processando foto…');
  try {
    let blob, aviso = '';
    try { blob = await stampPhoto(file, g); }
    catch (e) { console.error(e); blob = file; aviso = ` (sem carimbo: ${e?.message || e})`; }
    const ph = { id: uid(), blob, lat: g?.lat ?? null, lng: g?.lng ?? null, acc: g?.acc ?? null, time: Date.now() };
    let f = S.attachTo ? S.features.find((x) => x.id === S.attachTo) : null;
    if (!f) {
      // sem GPS: a foto não se perde; fica no centro do mapa, marcada como sem GPS
      const pos = g ? [g.lat, g.lng] : [map.getCenter().lat, map.getCenter().lng];
      const n = S.features.filter((x) => x.type === 'point' && x.origem?.startsWith('Foto')).length + 1;
      f = { id: uid(), type: 'point', cat: 'ref', name: `F${String(n).padStart(2, '0')}`, coords: [pos], origem: g ? 'Foto (GPS)' : 'Foto sem GPS (centro do mapa)', acc: g?.acc ?? null, alt: g?.alt ?? null, created: Date.now(), note: g ? '' : 'Foto tirada sem sinal de GPS: posição aproximada, confira no mapa.', photos: [] };
      S.features.push(f);
    }
    ph.featureId = f.id; f.photos.push(ph.id);
    await DB.put('photos', ph); await DB.put('features', f);
    drawFeatures();
    viewPhoto(f, f.photos.length - 1);
    toast((g ? `Foto salva em ${f.name}` : `Foto salva em ${f.name}, sem GPS`) + aviso, aviso ? 8000 : 3500);
  } catch (e) { console.error(e); toast(`Não consegui salvar a foto: ${e?.message || e}`, 9000); }
  S.attachTo = null;
};
function loadImage(file) {
  return new Promise((res, rej) => {
    const url = URL.createObjectURL(file); const img = new Image();
    img.onload = () => { URL.revokeObjectURL(url); res(img); };
    img.onerror = () => { URL.revokeObjectURL(url); rej(new Error('o navegador não abriu a imagem (formato ' + (file.type || 'desconhecido') + ')')); };
    img.src = url;
  });
}
async function decodeImage(file) {
  try { if (window.createImageBitmap) return await createImageBitmap(file); } catch (e) { /* tenta pelo <img> */ }
  return loadImage(file);
}
/* grava latitude/longitude no EXIF do JPEG (bloco GPS) */
async function addExifGPS(blob, lat, lng) {
  const buf = new Uint8Array(await blob.arrayBuffer());
  const T = new DataView(new ArrayBuffer(140));
  T.setUint16(0, 0x4D4D); T.setUint16(2, 42); T.setUint32(4, 8);
  T.setUint16(8, 1); T.setUint16(10, 0x8825); T.setUint16(12, 4); T.setUint32(14, 1); T.setUint32(18, 26); T.setUint32(22, 0);
  const ent = (i, tag, type, count, v) => { const o = 28 + i * 12; T.setUint16(o, tag); T.setUint16(o + 2, type); T.setUint32(o + 4, count); v(o + 8); };
  T.setUint16(26, 5);
  ent(0, 0, 1, 4, (o) => { T.setUint8(o, 2); T.setUint8(o + 1, 3); });
  ent(1, 1, 2, 2, (o) => T.setUint8(o, (lat < 0 ? 'S' : 'N').charCodeAt(0)));
  ent(2, 2, 5, 3, (o) => T.setUint32(o, 92));
  ent(3, 3, 2, 2, (o) => T.setUint8(o, (lng < 0 ? 'W' : 'E').charCodeAt(0)));
  ent(4, 4, 5, 3, (o) => T.setUint32(o, 116));
  T.setUint32(88, 0);
  const rat = (off, val) => {
    const a = Math.abs(val), d = Math.floor(a), m = Math.floor((a - d) * 60), sec = Math.round(((a - d) * 60 - m) * 60 * 10000);
    [[d, 1], [m, 1], [sec, 10000]].forEach(([n, q], i) => { T.setUint32(off + i * 8, n); T.setUint32(off + i * 8 + 4, q); });
  };
  rat(92, lat); rat(116, lng);
  const tiff = new Uint8Array(T.buffer);
  const app1 = new Uint8Array(4 + 6 + tiff.length);
  app1.set([0xFF, 0xE1, (app1.length - 2) >> 8, (app1.length - 2) & 255, 0x45, 0x78, 0x69, 0x66, 0, 0]); app1.set(tiff, 10);
  let at = 2; if (buf[2] === 0xFF && buf[3] === 0xE0) at = 4 + ((buf[4] << 8) | buf[5]);
  return new Blob([buf.slice(0, at), app1, buf.slice(at)], { type: 'image/jpeg' });
}

/* roundRect para navegadores antigos */
if (typeof CanvasRenderingContext2D !== 'undefined' && !CanvasRenderingContext2D.prototype.roundRect) {
  CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h, r) {
    r = Math.min(typeof r === 'number' ? r : 0, w / 2, h / 2);
    this.moveTo(x + r, y); this.arcTo(x + w, y, x + w, y + h, r); this.arcTo(x + w, y + h, x, y + h, r);
    this.arcTo(x, y + h, x, y, r); this.arcTo(x, y, x + w, y, r); this.closePath(); return this;
  };
}

/* minimapa de satélite (256 px) centrado no ponto; volta null se não carregar */
async function miniMap(lat, lng, z = 17) {
  return (await miniMapFrom(lat, lng, z, (z_, y, x) => `https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${z_}/${y}/${x}`))
      || (await miniMapFrom(lat, lng, z, (z_, y, x) => `https://tile.openstreetmap.org/${z_}/${x}/${y}.png`));
}
async function miniMapFrom(lat, lng, z, urlOf) {
  try {
    const n = 2 ** z, px = (lng + 180) / 360 * n * 256;
    const sl = Math.sin(lat * Math.PI / 180), py = (0.5 - Math.log((1 + sl) / (1 - sl)) / (4 * Math.PI)) * n * 256;
    const x0 = px - 128, y0 = py - 128, c = document.createElement('canvas'); c.width = c.height = 256;
    const ctx = c.getContext('2d'), jobs = [];
    for (let tx = Math.floor(x0 / 256); tx <= Math.floor((x0 + 255) / 256); tx++)
      for (let ty = Math.floor(y0 / 256); ty <= Math.floor((y0 + 255) / 256); ty++)
        jobs.push((async () => {
          const r = await fetch(urlOf(z, ty, tx), { mode: 'cors' });
          if (!r.ok) throw 0;
          ctx.drawImage(await createImageBitmap(await r.blob()), tx * 256 - x0, ty * 256 - y0);
        })());
    await Promise.race([Promise.all(jobs), new Promise((_, rej) => setTimeout(rej, 6000))]);
    return c;
  } catch (e) { return null; }
}
const RUMOS = ['N', 'NE', 'L', 'SE', 'S', 'SO', 'O', 'NO'];

async function stampPhoto(file, g, quando) {
  const img = await decodeImage(file);
  const max = 1920, sc = Math.min(1, max / Math.max(img.width, img.height));
  const w = Math.round(img.width * sc), h = Math.round(img.height * sc);
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const x = c.getContext('2d'); x.drawImage(img, 0, 0, w, h);
  const base = Math.min(w, h), fs = Math.max(14, Math.round(base / 38)), pad = Math.round(base * 0.032);

  // linhas de texto
  const lines = [];
  lines.push([quando || nowStr(), 1.15, '700']);
  if (g) {
    const u = toUTM(g.lat, g.lng);
    coordLines(g.lat, g.lng).forEach((l) => lines.push([l, 1, '600']));
    const extra = [];
    if (g.acc != null) extra.push(`Precisão ±${accTxt(g.acc)}`);
    if (g.alt != null) extra.push(`Alt. ${Math.round(g.alt)} m`);
    if (S.heading != null && !quando) { const hd = Math.round(S.heading); extra.push(`Direção ${hd}° ${RUMOS[Math.round(hd / 45) % 8]}`); }
    extra.push('SIRGAS 2000');
    lines.push([extra.join('  ·  '), 0.9, '500']);
  } else lines.push(['Sem coordenada GPS', 1, '600']);

  // minimapa no canto inferior esquerdo
  let mm = null; try { mm = g ? await miniMap(g.lat, g.lng) : null; } catch (e) { mm = null; }
  // altura do bloco de texto: assinatura + linhas
  const textH = lines.reduce((t, [, mul]) => t + fs * mul * 1.32, 0) + fs * 0.95 * 1.15;
  const ms = Math.round(Math.min(base * 0.2, Math.max(base * 0.13, textH)));
  let tx = pad;
  if (mm) try {
    const mx = pad, my = h - pad - ms, r = ms * 0.08;
    x.save(); x.shadowColor = 'rgba(0,0,0,.5)'; x.shadowBlur = ms * 0.06;
    x.beginPath(); x.roundRect(mx, my, ms, ms, r); x.fillStyle = '#fff'; x.fill(); x.restore();
    x.save(); x.beginPath(); x.roundRect(mx + 3, my + 3, ms - 6, ms - 6, r * 0.8); x.clip();
    x.drawImage(mm, mx + 3, my + 3, ms - 6, ms - 6); x.restore();
    const cx = mx + ms / 2, cy = my + ms / 2, pr = ms * 0.07;   // pino
    x.beginPath(); x.arc(cx, cy - pr * 1.4, pr, Math.PI, 0); x.lineTo(cx, cy); x.closePath();
    x.fillStyle = '#e53935'; x.fill(); x.lineWidth = 2; x.strokeStyle = '#fff'; x.stroke();
    x.beginPath(); x.arc(cx, cy - pr * 1.4, pr * 0.4, 0, 7); x.fillStyle = '#fff'; x.fill();
    tx = mx + ms + pad * 0.7;
  } catch (e) { tx = pad; }

  // texto com sombra, sem faixa
  const txt = (t, X, Y, size, weight, color) => {
    x.font = `${weight} ${size}px -apple-system, "Segoe UI", Roboto, Arial, sans-serif`;
    x.lineJoin = 'round'; x.lineWidth = Math.max(2, size * 0.16); x.strokeStyle = 'rgba(0,0,0,.55)';
    x.shadowColor = 'rgba(0,0,0,.8)'; x.shadowBlur = size * 0.35;
    x.strokeText(t, X, Y); x.shadowBlur = 0; x.fillStyle = color; x.fillText(t, X, Y);
  };
  x.textBaseline = 'alphabetic';
  let y = h - pad;
  for (let k = lines.length - 1; k >= 0; k--) {
    const [t, mul, wt] = lines[k]; const size = Math.round(fs * mul);
    // reduz se não couber na largura
    let sz = size; x.font = `${wt} ${sz}px sans-serif`;
    while (x.measureText(t).width > w - tx - pad && sz > 10) { sz--; x.font = `${wt} ${sz}px sans-serif`; }
    txt(t, tx, y, sz, wt, '#fff'); y -= sz * 1.32;
  }
  // assinatura discreta
  const bs = Math.round(fs * 0.95);
  y -= bs * 0.15;
  const marca = marcaFoto(); let bsz = bs; x.font = `800 ${bsz}px sans-serif`;
  while (x.measureText(marca).width > w - tx - pad && bsz > 10) { bsz--; x.font = `800 ${bsz}px sans-serif`; }
  txt(marca, tx, y, bsz, '800', '#ffffff');

  let out = await new Promise((res) => c.toBlob(res, 'image/jpeg', 0.88));
  if (!out) { // alguns Safari devolvem null: tenta por dataURL
    const d = c.toDataURL('image/jpeg', 0.85); out = await (await fetch(d)).blob();
  }
  if (!g) return out;
  try { return await addExifGPS(out, g.lat, g.lng); } catch (e) { return out; }
}

/* salvar / compartilhar fotos */
async function savePhotos(ids, nomeBase) {
  const files = [];
  for (const [i, id] of ids.entries()) {
    const p = await DB.get('photos', id); if (!p) continue;
    files.push(new File([p.blob], `${nomeBase}${ids.length > 1 ? `-${i + 1}` : ''}.jpg`.replace(/[^\w.\- ]/g, '_'), { type: 'image/jpeg' }));
  }
  if (!files.length) return toast('Nenhuma foto');
  if (navigator.canShare && navigator.canShare({ files })) {
    try { await navigator.share({ files }); return; } catch (e) { if (e.name === 'AbortError') return; }
  }
  files.forEach((f) => download(f, f.name));
}
async function viewPhoto(f, idx) {
  const url = await photoURL(f.photos[idx]);
  openSheet(`<h2>${esc(f.name)} · foto ${idx + 1}/${f.photos.length}</h2><img src="${url}" style="width:100%;border-radius:12px">
    <label class="lbl" style="margin-top:8px">Descrição (vai para o relatório fotográfico)</label><textarea id="pLeg" placeholder="Ex.: marco de concreto no canto nordeste, cerca de arame em bom estado…"></textarea>
    <div style="height:10px"></div><button class="btn" id="pSave">Salvar na galeria / compartilhar</button>
    <p class="s">No iPhone, escolha "Salvar Imagem". A foto vai com a coordenada escrita e gravada no arquivo.</p>
    <div class="row"><button class="btn alt" id="pBack">Voltar</button><button class="btn alt" id="pDel" style="color:#c0392b">Excluir foto</button></div>`);
  const rec = await DB.get('photos', f.photos[idx]);
  if (rec) { $('#pLeg').value = rec.legenda || ''; $('#pLeg').onchange = async (e) => { rec.legenda = e.target.value.trim(); await DB.put('photos', rec); toast('Descrição salva'); }; }
  $('#pSave').onclick = () => savePhotos([f.photos[idx]], `${f.name}-foto${idx + 1}`);
  $('#pBack').onclick = () => openItem(f.id);
  $('#pDel').onclick = async () => {
    if (!(await ask('Excluir esta foto?'))) return;
    const id = f.photos[idx]; f.photos.splice(idx, 1); await DB.del('photos', id); await DB.put('features', f); openItem(f.id);
  };
}
async function photoURL(id) {
  if (S.photoURLs[id]) return S.photoURLs[id];
  const p = await DB.get('photos', id); if (!p) return '';
  return (S.photoURLs[id] = URL.createObjectURL(p.blob));
}

/* ---------------- folhas ---------------- */
// o menu de baixo só fica à vista nas telas das próprias abas (aba = true); nas outras ele cobriria os botões
function openSheet(html, aba = false) {
  document.body.classList.toggle('semnav', !aba); document.body.classList.remove('vermapa');
  $('#sheetBody').innerHTML = '<button class="sx" aria-label="Fechar" onclick="closeSheet()"><svg class="ph" viewBox="0 0 256 256" aria-hidden="true"><path d="M208.49,191.51a12,12,0,0,1-17,17L128,145,64.49,208.49a12,12,0,0,1-17-17L111,128,47.51,64.49a12,12,0,0,1,17-17L128,111l63.51-63.52a12,12,0,0,1,17,17L145,128Z"/></svg></button>' + html; $('#sheetBody .sx').onclick = closeSheet;
  const aberta = !$('#sheet').classList.contains('hidden');
  if (!aberta) closeSheet._volta = document.activeElement;
  $('#sheet').classList.remove('hidden'); $('#sheetBg').classList.remove('hidden');
  $('#sheet').scrollTop = 0;
  const h2 = $('#sheetBody h2');
  if (h2) { h2.id = 'sheetTitulo'; h2.tabIndex = -1; $('#sheet').setAttribute('aria-labelledby', 'sheetTitulo'); setTimeout(() => h2.focus({ preventScroll: true }), 30); }
  else { $('#sheet').removeAttribute('aria-labelledby'); $('#sheet').setAttribute('aria-label', 'Painel'); }
}
function closeSheet() {
  const estava = !$('#sheet').classList.contains('hidden');
  $('#sheet').classList.add('hidden'); $('#sheetBg').classList.add('hidden'); setTab(S.mode === 'nav' ? 'btnMapa' : null);
  if (estava && closeSheet._volta && document.body.contains(closeSheet._volta)) { try { closeSheet._volta.focus({ preventScroll: true }); } catch (e) {} }
  closeSheet._volta = null; document.body.classList.remove('semnav'); window.inicioAtualiza?.();
}
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return;
  const d = document.querySelector('.dlgbg [data-r="0"]'); if (d) { d.click(); return; }
  if (!$('#sheet').classList.contains('hidden')) closeSheet();
});
$('#sheetBg').onclick = closeSheet;

/* camadas */
$('#btnLayers').onclick = () => {
  let h = '<h2>Camadas</h2><h3>Mapa base</h3>';
  for (const [k, b] of Object.entries(BASES)) h += `<button class="opt ${k === baseAtual ? 'sel' : ''}" data-base="${k}"><div>${b.nome}${k === 'sat' ? '<small id="imgDet"></small>' : ''}</div></button>`;
  h += '<h3>Sobreposições</h3>';
  for (const [k, o] of Object.entries(OVER)) h += `<button class="opt ${overAtivos.has(k) ? 'sel' : ''}" data-over="${k}"><div>${overAtivos.has(k) ? IC.on : IC.off} ${o.nome}${o.nota ? `<small>${o.nota}</small>` : ''}</div></button>`;
  h += `<h3>Arquivos</h3>
    <button class="opt" id="optImport"><div>${IC.folder} Abrir KML, KMZ, GeoJSON, CSV ou PDF<small>Ex.: parcela do SIGEF, perímetro do CAR, planta do cliente</small></div></button>
    ${importLayer.getLayers().length ? `<button class="opt" id="optClearImport">${IC.trash} Remover arquivos abertos</button>` : ''}
    <h3>Sem internet</h3>
    <button class="opt" id="optOffline"><div>${IC.down} Baixar imagem desta área<small>Guarda o satélite da tela atual (até zoom 19) para usar sem sinal</small></div></button>`;
  openSheet(h);
  document.querySelectorAll('[data-base]').forEach((b) => b.onclick = () => {
    map.removeLayer(BASES[baseAtual].layer); baseAtual = b.dataset.base; BASES[baseAtual].layer.addTo(map).bringToBack();
    localStorage.setItem('cc_base', baseAtual); imgBusca(); $('#btnLayers').click();
  });
  document.querySelectorAll('[data-over]').forEach((b) => b.onclick = () => {
    const k = b.dataset.over;
    if (overAtivos.has(k)) { overAtivos.delete(k); map.removeLayer(OVER[k].layer); } else { overAtivos.add(k); OVER[k].layer.addTo(map); }
    localStorage.setItem('cc_over', JSON.stringify([...overAtivos])); $('#btnLayers').click();
  });
  $('#optImport').onclick = () => $('#importInput').click();
  if ($('#optClearImport')) $('#optClearImport').onclick = () => { importLayer.clearLayers(); S.imports = []; S.fences = []; S.inside = new Set(); localStorage.removeItem('cc_imports'); closeSheet(); };
  $('#optOffline').onclick = downloadArea;
  imgMostra();
};

/* data da imagem de satélite no centro da tela, pela ficha que a própria Esri publica (consulta "identify") */
const IMG = { atual: null, cache: new Map(), timer: null, vez: 0 };
const imgPeriodo = (d) => (!d ? '' : d.de === d.ate ? `de ${d.ate}` : `entre ${d.de} e ${d.ate}`);
function imgMostra() {
  const d = baseAtual === 'sat' ? IMG.atual : null, a = $('#imgData'), s = $('#imgDet');
  if (a) a.textContent = d ? `Imagem ${imgPeriodo(d)} · ` : 'Imagem ';
  if (s) s.textContent = d ? `Neste local, a imagem é ${imgPeriodo(d)}${d.res ? `, com detalhe de ${String(d.res).replace('.', ',')} m` : ''}. Mudança depois disso não aparece. Se o mapa já estava guardado no celular, a imagem pode ser mais antiga.` : 'A data da imagem aparece com internet e o mapa aproximado.';
}
/* registros da Esri → a imagem usada no zoom z (ou a do zoom mais próximo abaixo, que é a que o app amplia) */
function imgEscolhe(results, z) {
  const l = (results || []).map((r) => r.attributes || {}).map((a) => ({ d: /^\d{8}$/.test(a['DATE (YYYYMMDD)']) ? a['DATE (YYYYMMDD)'] : null, res: +a['RESOLUTION (M)'] || null, min: +a.MinMapLevel, max: +a.MaxMapLevel, ordem: +a.DrawOrder || 0 })).filter((a) => a.min <= z);
  if (!l.length) return null;
  const topo = Math.min(z, Math.max(...l.map((a) => a.max))), noZoom = l.filter((a) => a.max >= topo), ord = Math.max(...noZoom.map((a) => a.ordem)), v = noZoom.filter((a) => a.ordem === ord);
  if (v.some((a) => !a.d)) return null;
  const ds = v.map((a) => a.d).sort(), br = (s) => `${s.slice(6)}/${s.slice(4, 6)}/${s.slice(0, 4)}`;
  return { de: br(ds[0]), ate: br(ds[ds.length - 1]), res: v.length === 1 ? v[0].res : null };
}
async function imgBusca() {
  const vez = ++IMG.vez, c = map.getCenter(), z = Math.min(19, Math.round(map.getZoom()));
  if (baseAtual !== 'sat' || z < 12) { IMG.atual = null; return imgMostra(); }
  const t = map.project(c, 17).divideBy(256).floor(), k = `${z}/${t.x}/${t.y}`;
  if (IMG.cache.has(k)) { IMG.atual = IMG.cache.get(k); return imgMostra(); }
  IMG.atual = null; imgMostra(); // nunca deixa na tela a data de outro lugar
  if (navigator.onLine === false) return;
  try {
    const x = c.lng.toFixed(5), y = c.lat.toFixed(5), e = 0.001;
    const r = await fetch(`${ESRI_IMG}/identify?f=json&geometry=${x},${y}&geometryType=esriGeometryPoint&sr=4326&layers=all:0,2,3&tolerance=0&mapExtent=${+x - e},${+y - e},${+x + e},${+y + e}&imageDisplay=400,400,96&returnGeometry=false`);
    const j = await r.json(); if (!r.ok || !j.results) return;
    const d = imgEscolhe(j.results, z); IMG.cache.set(k, d);
    if (vez === IMG.vez) { IMG.atual = d; imgMostra(); }
  } catch (e) { /* sem internet ou serviço fora: fica sem data */ }
}
const imgAgenda = () => { clearTimeout(IMG.timer); IMG.timer = setTimeout(imgBusca, 700); };
map.on('moveend baselayerchange', imgAgenda); window.addEventListener('online', imgAgenda); imgAgenda();

/* importar KML / GeoJSON (só visualização) */
$('#importInput').onchange = async (ev) => {
  const file = ev.target.files[0]; ev.target.value = ''; if (!file) return;
  try {
    const nome = file.name || 'arquivo';
    let gj;
    if (/\.pdf$/i.test(nome) || file.type === 'application/pdf') { await importPdf(file, nome); return; }
    if (/\.kmz$/i.test(nome)) { // KMZ = KML compactado
      const z = await JSZip.loadAsync(await file.arrayBuffer());
      const kmlFile = Object.values(z.files).find((f) => /\.kml$/i.test(f.name));
      if (!kmlFile) throw new Error('KMZ sem KML dentro');
      gj = kmlToGeoJSON(await kmlFile.async('string'));
    } else {
      const txt = await file.text();
      if (/\.kml$/i.test(nome) || /<kml[\s>]/i.test(txt.slice(0, 2000))) gj = kmlToGeoJSON(txt);
      else if (/\.(geo)?json$/i.test(nome) || /^\s*\{/.test(txt)) gj = JSON.parse(txt);
      else if (/\.(csv|txt)$/i.test(nome) || /[;,\t]/.test(txt.split(/\r?\n/)[0] || '')) gj = await csvToGeoJSON(txt);
      else { toast('Formato não suportado. Use KML, KMZ, GeoJSON ou CSV.', 4000); return; }
      if (!gj) return;
    }
    if (!gj.features?.length && gj.type === 'FeatureCollection') { toast('O arquivo não tem pontos, linhas ou áreas', 4000); return; }
    addImport(gj, nome, true);
    closeSheet();
    const temArea = (gj.features || [gj]).some((f) => /Polygon/.test(f.geometry?.type || ''));
    toast(temArea ? `${nome} aberto. O app avisa quando você entrar ou sair das áreas. Toque numa área para ver os vértices.` : `${nome} aberto. Toque num ponto para a bússola levar até ele.`, 5000);
  } catch (e) { console.error(e); toast('Não consegui ler esse arquivo'); }
};
function addImport(gj, nome, fit) {
    const lyr = L.geoJSON(gj, {
      style: { color: '#ff4fd8', weight: 3, fillOpacity: 0.08 },
      pointToLayer: (_, ll) => L.circleMarker(ll, { radius: 6, color: '#fff', weight: 2, fillColor: '#ff4fd8', fillOpacity: 1 }),
      onEachFeature: (ft, l) => {
        const n = ft.properties?.name || ft.properties?.nome || ft.properties?.NOME || '';
        if (n) l.bindTooltip(esc(n), { permanent: ft.geometry?.type === 'Point', direction: 'right', className: 'vlabel', offset: [8, 0] });
        l.on('click', (e) => { if (S.mode !== 'nav') return; L.DomEvent.stop(e); openImported(ft, n); });
      },
    }).addTo(importLayer);
    if (fit) try { map.fitBounds(lyr.getBounds(), { padding: [30, 30] }); } catch (e) {}
    indexFences(gj, nome);
    if (fit) { S.imports.push({ nome, gj }); try { localStorage.setItem('cc_imports', JSON.stringify(S.imports)); } catch (e) { toast('Arquivo grande: ele não fica salvo para a próxima vez', 3500); } }
}
function kmlToGeoJSON(txt) {
  const xml = new DOMParser().parseFromString(txt, 'text/xml');
  const parse = (s) => s.trim().split(/\s+/).map((t) => t.split(',').map(Number)).filter((c) => c.length >= 2 && !isNaN(c[0])).map((c) => [c[0], c[1]]);
  const feats = [];
  xml.querySelectorAll('Placemark').forEach((pm) => {
    const name = pm.querySelector('name')?.textContent || '';
    pm.querySelectorAll('Point coordinates').forEach((c) => feats.push({ type: 'Feature', properties: { name }, geometry: { type: 'Point', coordinates: parse(c.textContent)[0] } }));
    pm.querySelectorAll('LineString coordinates').forEach((c) => feats.push({ type: 'Feature', properties: { name }, geometry: { type: 'LineString', coordinates: parse(c.textContent) } }));
    pm.querySelectorAll('Polygon').forEach((pg) => {
      const rings = [...pg.querySelectorAll('coordinates')].map((c) => parse(c.textContent));
      feats.push({ type: 'Feature', properties: { name }, geometry: { type: 'Polygon', coordinates: rings } });
    });
  });
  return { type: 'FeatureCollection', features: feats };
}

/* baixar área para offline */
async function downloadArea() {
  if (baseAtual !== 'sat') { map.removeLayer(BASES[baseAtual].layer); baseAtual = 'sat'; BASES.sat.layer.addTo(map).bringToBack(); }
  const b = map.getBounds(), z0 = Math.max(map.getZoom(), 10), z1 = Math.min(19, z0 + 4);
  const urls = [];
  for (let z = z0; z <= z1; z++) {
    const p1 = map.project(b.getNorthWest(), z).divideBy(256).floor();
    const p2 = map.project(b.getSouthEast(), z).divideBy(256).floor();
    for (let x = p1.x; x <= p2.x; x++) for (let y = p1.y; y <= p2.y; y++)
      urls.push(`https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${z}/${y}/${x}`);
  }
  if (urls.length > 3000) return toast(`Área grande demais (${urls.length} imagens). Aproxime mais o mapa.`, 4000);
  if (!(await ask(`Baixar ${urls.length} pedaços de imagem (zoom ${z0} a ${z1})? Use Wi-Fi se puder.`))) return;
  closeSheet();
  const cache = await caches.open('cc-tiles'); let ok = 0, i = 0;
  const worker = async () => {
    while (i < urls.length) {
      const u = urls[i++];
      try { if (!(await cache.match(u))) { const r = await fetch(u, { mode: 'cors' }); if (r.ok) await cache.put(u, r); } ok++; } catch (e) {}
      if (ok % 25 === 0) toast(`Baixando imagem: ${ok}/${urls.length}`, 1500);
    }
  };
  await Promise.all([worker(), worker(), worker(), worker()]);
  toast(`Pronto: ${ok} de ${urls.length} imagens salvas para uso offline`, 4000);
}

/* busca */
$('#btnSearch').onclick = () => {
  openSheet(`<h2>Buscar</h2>
    <p>Endereço, CEP, coordenada em graus (<b>-1.4558, -48.4902</b>) ou UTM SIRGAS 2000 (<b>22S 780500 9838900</b>).</p>
    <input type="text" id="q" placeholder="Digite aqui" autocomplete="off">
    <div style="height:10px"></div><button class="btn" id="go">Buscar</button><div id="res"></div>`);
  const q = $('#q'); setTimeout(() => q.focus(), 100);
  const run = async () => {
    const v = q.value.trim(); if (!v) return;
    const nums = v.replace(/,/g, ' ').match(/-?\d+(\.\d+)?/g)?.map(Number) || [];
    const zm = v.match(/(\d{2})\s*([NSns])/);
    if (nums.length >= 2 && Math.abs(nums.at(-2)) <= 90 && Math.abs(nums.at(-1)) <= 180 && !zm && v.includes('.')) {
      const [lat, lng] = nums.slice(-2); return goTo(lat, lng, v);
    }
    const big = nums.filter((n) => Math.abs(n) > 1000);
    if (big.length >= 2) {
      const zone = zm ? Number(zm[1]) : utmZone(map.getCenter().lng);
      const south = zm ? zm[2].toUpperCase() === 'S' : map.getCenter().lat < 0;
      const ll = fromUTM(big[0], big[1], zone, south); return goTo(ll.lat, ll.lng, v);
    }
    $('#res').innerHTML = '<p>Procurando…</p>';
    try {
      const r = await fetch(`https://nominatim.openstreetmap.org/search?format=json&limit=6&countrycodes=br&accept-language=pt-BR&q=${encodeURIComponent(v)}`);
      const js = await r.json();
      if (!js.length) { $('#res').innerHTML = '<p>Nada encontrado.</p>'; return; }
      $('#res').innerHTML = js.map((x, i) => `<button class="opt" data-i="${i}">${esc(x.display_name)}</button>`).join('');
      document.querySelectorAll('#res [data-i]').forEach((b) => b.onclick = () => { const x = js[b.dataset.i]; goTo(+x.lat, +x.lon, x.display_name); });
    } catch (e) { $('#res').innerHTML = '<p>Sem internet para buscar endereço. Coordenadas funcionam offline.</p>'; }
  };
  $('#go').onclick = run; q.onkeydown = (e) => { if (e.key === 'Enter') run(); };
};
let searchMk = null;
function goTo(lat, lng, label) {
  closeSheet(); S.follow = false; map.setView([lat, lng], 17);
  searchMk?.remove();
  searchMk = L.circleMarker([lat, lng], { radius: 9, color: '#fff', weight: 3, fillColor: '#8e44ad', fillOpacity: 1 }).addTo(map)
    .bindPopup(`${esc(label)}<br>${lat.toFixed(6)}, ${lng.toFixed(6)}<br>UTM ${utmStr(toUTM(lat, lng))}`).openPopup();
}

/* lista de coletas */
const TIPO = { point: 'Ponto', line: 'Divisa', polygon: 'Perímetro', track: 'Trilha' };
const tipoDe = (f) => f.app ? 'APP' : f.type === 'polygon' && f.classe && CLASSES[f.classe] ? CLASSES[f.classe].nome : f.type === 'point' && f.cat ? CATS[f.cat][0] : TIPO[f.type];
/* abas da barra inferior */
function setTab(t) { ['btnMapa', 'btnList', 'btnTools', 'btnMais'].forEach((id) => { const b = $('#' + id); if (!b) return; b.classList.toggle('active', id === t); if (id === t) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); }); }
/* etapas do trabalho: ligam dados do imóvel, perímetro, coletas e relatório */
const ETAPA_ACAO = {
  dados: () => openVistForm(),
  perim: () => { closeSheet(); setMode('polygon'); },
  perimImp: () => $('#importInput').click(),
  campo: () => { closeSheet(); $('#btnCollect').click(); },
  rel: () => {
    const V = vist(); V.relGerado = Date.now(); saveVist(V); makeReport(S.features);
    const P = perfil(); if (!P.nome && !P.empresa && !localStorage.getItem('cc_dica_perfil')) { localStorage.setItem('cc_dica_perfil', '1'); setTimeout(() => toast('Dica: coloque seu nome, registro e logo no PDF em Mais › Meu perfil profissional', 6000), 2500); }
  },
};
function etapasHTML(fs, V) {
  const perim = fs.find((f) => f.type === 'polygon' && !f.app);
  const campo = fs.filter((f) => f.type === 'point').length + fs.reduce((a, f) => a + f.photos.length, 0);
  const et = [
    { k: 'dados', t: 'Dados do imóvel', ok: !!V.imovel, s: V.imovel ? esc([V.imovel, V.municipio].filter(Boolean).join(', ')) : 'Nome, município e dono', bt: 'Preencher' },
    { k: 'perim', t: 'Perímetro do imóvel', ok: !!perim, s: perim ? `${esc(perim.name)} · ${fmt(measure(perim.coords, true).area / 10000, 4)} ha` : 'Desenhe ou importe KML', bt: 'Desenhar', bt2: ['perimImp', 'Importar'] },
    { k: 'campo', t: 'Pontos e fotos de campo', ok: campo > 0, s: campo ? `${campo} registro(s)` : 'Marcos, cercas e fotos', bt: 'Coletar' },
    { k: 'rel', t: 'Relatório e memorial', ok: !!V.relGerado, s: V.relGerado ? `Gerado em ${new Date(V.relGerado).toLocaleDateString('pt-BR')}` : 'Planta, memorial e fotos em PDF', bt: 'Gerar PDF' },
  ];
  const prox = et.findIndex((e) => !e.ok);
  const vis = { dados: IC.clip, perim: IC.poly, campo: IC.pin, rel: IC.doc };
  return `<h3>Etapas do trabalho</h3>${et.map((e, i) => `<button class="opt go ios et2 ${e.ok ? 'ok' : ''}" data-et="${e.k}">${e.ok ? icSit('verde') : `<span class="oi">${vis[e.k]}</span>`}<div><b>${e.t}</b><small>${e.s}</small></div>${e.ok ? '<span class="val feito">Feito</span>' : i === prox ? `<span class="val prox">${e.bt}</span>` : ''}</button>`).join('')}`;
}

async function openList() {
  setTab('btnList');
  const fs = S.features.slice().sort((a, b) => b.created - a.created);
  const V = vist();
  const pj = PJ.info();
  let h = `<h2>${esc(pj.nome)}</h2><p class="s" style="margin:-8px 0 12px 2px">${[pj.cliente, `${fs.length} coleta${fs.length === 1 ? '' : 's'}`].filter(Boolean).map(esc).join(' · ')}</p>
    ${linha('id="bTrab"', IC.folder, 'azul', 'Trabalhos', 'Trocar')}
    ${etapasHTML(fs, V)}
`;
  if (fs.length) {
    h += `<div class="row"><button class="btn" id="bReport">Relatório PDF</button><button class="btn alt" id="bExport">Exportar</button></div>`;
  } else h += '<p>Nenhuma coleta ainda. Toque no botão + para marcar pontos, desenhar o perímetro ou tirar fotos.</p>';
  for (const f of fs) {
    h += `<div class="item"><div class="t">${esc(f.name)} <span class="muted" style="color:#5f6563">· ${tipoDe(f)}</span></div>
      <div class="s">${featSummary(f)}</div><div class="s">${nowStr(new Date(f.created))}${f.photos.length ? ` · ${f.photos.length} foto(s)` : ''}</div>
      <div class="acts"><button data-a="ver" data-id="${f.id}">Ver no mapa</button><button data-a="abrir" data-id="${f.id}">Detalhes</button></div></div>`;
  }
  openSheet(h, true);
  document.querySelectorAll('[data-a]').forEach((b) => b.onclick = () => {
    const f = S.features.find((x) => x.id === b.dataset.id);
    if (b.dataset.a === 'ver') { closeSheet(); zoomTo(f); } else openItem(f.id);
  });
  $('#bTrab').onclick = openTrabalhos;
  document.querySelectorAll('[data-et]').forEach((b) => b.onclick = () => ETAPA_ACAO[b.dataset.et]());
  if (fs.length) { $('#bExport').onclick = openExport; $('#bReport').onclick = ETAPA_ACAO.rel; }
}
function openFerramentas() {
  setTab('btnTools');
  openSheet(`<h2>Ferramentas</h2><h3>Cálculo e navegação</h3>
    ${linha('id="tCalc"', IC.calc, 'cinza', 'Calculadora geodésica')}
    ${linha('id="tIr"', IC.nav, 'azul', 'Ir até uma coordenada')}
    <h3>Ambiental</h3>
    ${linha('id="tGuia"', IC.poly, 'verde', 'Resolver meu CAR passo a passo')}
    ${linha('id="tNot"', IC.clip, 'vermelho', 'Recebi uma notificação do CAR')}
    ${linha('id="tAmb"', IC.leaf, 'verde', 'APP e Reserva Legal')}
    ${linha('id="tCar"', IC.doc, 'laranja', 'Meu CAR no mapa')}
    <h3>Arquivos e equipamento</h3>
    ${linha('id="tImp"', IC.folder, 'azul', 'Abrir KML, KMZ, CSV ou PDF')}
    ${linha('id="tGnss"', IC.ant, 'roxo', 'Receptor GNSS externo')}`, true);
  $('#tCalc').onclick = () => openCalc(); $('#tIr').onclick = () => openCalc('conv'); $('#tAmb').onclick = () => openAmbiental();
  $('#tGuia').onclick = guiaInicio; $('#tNot').onclick = dosInicio; $('#tCar').onclick = () => abrirMeuCar(); $('#tImp').onclick = () => $('#importInput').click(); $('#tGnss').onclick = openGNSS;
}
/* modo simples (produtor) ou técnico (todas as ferramentas). Quem já usava o app como profissional começa no técnico.
   Fotos e pontos tirados para uma notificação não contam como uso profissional. */
const modoSimples = () => document.body.classList.contains('simples');
function modoAplica(m) {
  document.body.classList.toggle('simples', m === 'simples');
  document.documentElement.style.removeProperty('--navh'); medeNav(); window.inicioAtualiza?.();
}
function modoTroca() {
  const m = modoSimples() ? 'tecnico' : 'simples';
  try { localStorage.setItem('cc_modo', m); } catch (e) {}
  closeSheet(); modoAplica(m); toast(m === 'simples' ? 'Modo simples' : 'Modo técnico: todas as ferramentas. Para voltar, abra Mais.', 4500);
}
function openMais() {
  setTab('btnMais');
  const inst = !(matchMedia('(display-mode: standalone)').matches || navigator.standalone);
  const P = perfil();
  openSheet(`<h2>Mais</h2>
    ${linha('id="mModo"', modoSimples() ? IC.calc : IC.poly, '', modoSimples() ? 'Usar o modo técnico' : 'Usar o modo simples')}
    ${linha('id="mPerfil"', IC.user, 'cinza', 'Perfil profissional', esc(P.nome || P.empresa || ''))}
    ${linha('id="mNova"', IC.folder, 'azul', 'Trabalhos', esc((PJ.lista().find((p) => p.id === PJ.atual()) || {}).nome || ''))}
    ${linha('id="mAj"', IC.gear, 'cinza', 'Ajustes')}
    ${inst ? linha('id="mInst"', IC.inst, 'verde', 'Instalar o app') : ''}
    ${linha('id="mOrc"', IC.chat, 'whats', 'Falar com a CARTOGRIM')}
    ${linha('id="mCod"', IC.doc, 'cinza', 'Código aberto', 'GitHub')}
    <h3>Sobre</h3><p><span class="brand">CARTOGRIM <span>ENGENHARIA</span></span><br>Topografia, georreferenciamento (SIGEF/INCRA), CAR, REURB, usucapião, drone e geoprocessamento em todo o Pará.<br>
    <a href="${CFG.site}" target="_blank">${CFG.site.replace('https://', '')}</a> · ${CFG.instagram} · <a href="privacidade.html" target="_blank">Privacidade</a></p>
    <div class="warn">Coordenadas de celular têm precisão de metros. Servem para reconhecimento, croqui e o CAR, que é autodeclaratório. Não servem para georreferenciamento no SIGEF, retificação de matrícula ou demarcação, que exigem levantamento com receptor GNSS e responsável técnico.</div>`, true);
  $('#mModo').onclick = modoTroca; $('#mAj').onclick = openSettings; $('#mPerfil').onclick = openPerfil; $('#mNova').onclick = openTrabalhos; $('#mOrc').onclick = () => askQuote(null);
  if ($('#mInst')) $('#mInst').onclick = () => $('#btnInstall').click();
  $('#mCod').onclick = () => openSheet(`<h2>Código aberto</h2><p>O Rumo é software livre, publicado pela CARTOGRIM ENGENHARIA sob a licença GNU AGPL 3.0. Qualquer pessoa pode usar, estudar, modificar e redistribuir.</p><p>O nome CARTOGRIM e o logotipo não fazem parte da licença.</p>${linha('id="cdRumo"', IC.doc, 'cinza', 'Código do Rumo')}${linha('id="cdPre"', IC.doc, 'cinza', 'Código do Pré-CAR')}`) || ($('#cdRumo').onclick = () => window.open('https://github.com/engmiguelpereira01-coder/rumo', '_blank'), $('#cdPre').onclick = () => window.open('https://github.com/engmiguelpereira01-coder/pre-car', '_blank'));
}
const abaToggle = (id, fn) => () => { if ($('#' + id).classList.contains('active') && !$('#sheet').classList.contains('hidden')) return closeSheet(); fn(); };
$('#btnList').onclick = abaToggle('btnList', openList); $('#btnLogo').onclick = () => openMais(); document.querySelectorAll('#topbar .cell').forEach((c) => { c.onclick = openQualidade; c.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openQualidade(); } }; }); $('#btnTools').onclick = abaToggle('btnTools', openFerramentas); $('#btnMais').onclick = abaToggle('btnMais', openMais);
const medeNav = () => { const n = $('.nav'); if (!n.offsetHeight) return; const r = n.getBoundingClientRect(); document.documentElement.style.setProperty('--navh', Math.round(window.innerHeight - r.top) + 'px'); };
medeNav(); addEventListener('resize', medeNav); setTimeout(medeNav, 500);
function zoomTo(f) {
  S.follow = false;
  if (f.type === 'point') map.setView(f.coords[0], 18); else map.fitBounds(L.latLngBounds(f.coords), { padding: [40, 40] });
}

async function openItem(id) {
  const f = S.features.find((x) => x.id === id); if (!f) return;
  const thumbs = await Promise.all(f.photos.map(photoURL));
  let verts = '';
  if (f.type !== 'point') {
    const m = measure(f.coords, f.type === 'polygon');
    verts = '<h3>Vértices (UTM SIRGAS 2000)</h3><div class="s" style="font-size:12px;font-variant-numeric:tabular-nums">' +
      f.coords.slice(0, 200).map((c, i) => { const u = toUTM(c[0], c[1], m.zone); return `<div class="vrow">V${i + 1}: E ${fc(u.e, 2)} · N ${fc(u.n, 2)} <button class="mini" data-go="${i}">ir</button></div>`; }).join('') +
      (f.coords.length > 200 ? '…' : '') + `Fuso ${m.zone}S · SIRGAS 2000</div>`;
    if (f.type === 'polygon') {
      verts += '<h3>Confrontantes por lado</h3><p class="s">Vão para o memorial. Ex.: Lote 12 de João Silva, Rio Guamá, Estrada do Tenoné.</p>' +
        f.coords.map((_, i) => `<label class="lbl">V${i + 1} → V${(i + 1) % f.coords.length + 1}</label><input type="text" data-conf="${i}" value="${esc(f.conf?.[i] || '')}" placeholder="Confrontante">`).join('');
    }
  }
  openSheet(`<h2>${esc(f.name)}</h2><div class="s">${tipoDe(f)} · ${featSummary(f)}</div><div class="s">Trabalho: ${esc(PJ.info().nome)}</div>
    <div class="acoes">
      <button class="acao" id="iGo"><span>${IC.nav}</span>Ir até</button>
      <button class="acao" id="iFoto"><span>${IC.cam}</span>Foto</button>
      <button class="acao" id="iVer"><span>${IC.map}</span>Mapa</button>
      <button class="acao" id="iPdf"><span>${IC.doc}</span>PDF</button>
      <button class="acao" id="iRua"><span>${IC.rua}</span>Ver rua</button>
      <button class="acao" id="iNome"><span>${IC.pen}</span>Renomear</button>
      ${f.type !== 'point' ? `<button class="acao" id="iAjus"><span>${IC.poly}</span>Ajustar</button>` : ''}
    </div>
    ${thumbs.length ? `<div class="thumbs">${thumbs.map((u, i) => `<img src="${u}" data-ph="${i}">`).join('')}</div><button class="mini" id="iSaveAll" style="margin-top:6px">Salvar ${thumbs.length > 1 ? 'as fotos' : 'a foto'}</button>` : ''}
    ${f.type === 'polygon' && !f.app ? `<button class="opt go" id="iMem"><span class="oi">${IC.doc}</span><div><b>Memorial descritivo</b><small>Texto pronto para copiar, com azimutes e confrontantes</small></div></button><button class="opt go" id="iCar"><span class="oi">${IC.novo}</span><div><b>Meu CAR no mapa</b><small>Consulta pelo número e mostra os problemas no mapa</small></div></button><button class="opt go" id="iShp"><span class="oi">${IC.down}</span><div><b>Exportar para o SICAR</b><small>Shapefile do perímetro para cadastro ou retificação</small></div></button><button class="opt go" id="iRL"><span class="oi">${IC.leaf}</span><div><b>Reserva Legal e APP</b><small>Mínimo exigido e faixas de APP dentro do imóvel</small></div></button>` : ''}${f.type === 'line' || f.type === 'track' ? `<button class="opt go" id="iAPP"><span class="oi">${IC.leaf}</span><div><b>Gerar faixa de APP</b><small>Se esta linha for a margem de um rio</small></div></button>` : ''}${f.type === 'point' ? `<button class="opt go" id="iNasc"><span class="oi">${IC.leaf}</span><div><b>É nascente?</b><small>Gera a APP de 50 m em volta do ponto</small></div></button>` : ''}
    ${f.type === 'polygon' && !f.app ? linha('id="iClasse"', IC.poly, 'verde', 'Classe no CAR', f.classe ? CLASSES[f.classe].nome : 'Escolher') : ''}
    <h3>Observação</h3><textarea id="note" placeholder="Ex.: marco de concreto, confrontante João, cerca de arame…">${esc(f.note)}</textarea>
    <div style="height:12px"></div>
    ${f.overlap?.length ? `<div class="warn">Sobrepõe: ${esc(f.overlap.join(', '))}</div><div style="height:8px"></div>` : ''}
    ${verts}
    <div style="height:14px"></div><button class="btn alt" id="iDel" style="color:#c0392b">Excluir coleta</button>`);
  $('#note').onchange = async (e) => { f.note = e.target.value; await DB.put('features', f); };
  $('#iFoto').onclick = () => { S.attachTo = f.id; $('#photoInput').click(); };
  $('#iNome').onclick = async () => { const n = await ask('Novo nome:', f.name); if (n) { f.name = n; await DB.put('features', f); drawFeatures(); openItem(f.id); } };
  $('#iVer').onclick = () => { closeSheet(); zoomTo(f); };
  $('#iPdf').onclick = () => makeReport([f]);
  if ($('#iAjus')) $('#iAjus').onclick = () => editarVertices(f);
  if ($('#iClasse')) $('#iClasse').onclick = () => escolherClasse(f);
  document.querySelectorAll('[data-ph]').forEach((im) => im.onclick = () => viewPhoto(f, +im.dataset.ph));
  if ($('#iSaveAll')) $('#iSaveAll').onclick = () => savePhotos(f.photos, f.name);
  $('#iGo').onclick = () => startGoto(f.coords[0][0], f.coords[0][1], f.type === 'point' ? f.name : `${f.name} V1`);
  document.querySelectorAll('[data-go]').forEach((b) => b.onclick = () => { const c = f.coords[+b.dataset.go]; startGoto(c[0], c[1], `${f.name} V${+b.dataset.go + 1}`); });
  document.querySelectorAll('[data-conf]').forEach((inp) => inp.onchange = async () => { f.conf = f.conf || []; f.conf[+inp.dataset.conf] = inp.value.trim(); await DB.put('features', f); });
  if ($('#iMem')) $('#iMem').onclick = () => showMemorial(f);
  $('#iRua').onclick = () => { const c = centroDe(f); window.open(`https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=${c[0].toFixed(6)},${c[1].toFixed(6)}`, '_blank'); };
  if ($('#iRL')) $('#iRL').onclick = () => openAmbiental('rl', f.id); if ($('#iAPP')) $('#iAPP').onclick = () => openAmbiental('app', f.id); if ($('#iNasc')) $('#iNasc').onclick = () => openAmbiental('nasc', f.id);
  if ($('#iCar')) $('#iCar').onclick = () => abrirMeuCar();
  if ($('#iShp')) $('#iShp').onclick = () => exportarSicar(f);
  $('#iDel').onclick = async () => {
    if (!(await ask(`Excluir ${f.name} e suas fotos?`))) return;
    for (const p of f.photos) await DB.del('photos', p);
    await DB.del('features', f.id); S.features = S.features.filter((x) => x.id !== f.id); drawFeatures(); openList();
  };
}

/* ---------------- orçamento via WhatsApp ---------------- */
function askQuote(f) {
  const servs = ['Georreferenciamento (SIGEF/INCRA)', 'CAR', 'Planta e memorial para cartório', 'Retificação de área', 'Desmembramento / remembramento', 'REURB / usucapião (parte técnica)', 'Levantamento topográfico', 'Drone', 'Outro'];
  openSheet(`<h2>Pedir orçamento</h2><p>Escolha o serviço. A mensagem abre no WhatsApp da CARTOGRIM com os dados da coleta.</p>
    ${servs.map((s, i) => `<button class="opt" data-s="${i}">${s}</button>`).join('')}`);
  document.querySelectorAll('[data-s]').forEach((b) => b.onclick = () => {
    const serv = servs[b.dataset.s];
    const fs = f ? [f] : S.features;
    let txt = `Olá, CARTOGRIM! Vim pelo Rumo, o app de campo de vocês, e quero um orçamento de: ${serv}.\n`;
    const V = vist();
    if (V.imovel || V.municipio) txt += `Imóvel: ${[V.imovel, V.municipio].filter(Boolean).join(' – ')}\n`;
    fs.slice(0, 5).forEach((x) => {
      const c = x.type === 'point' ? x.coords[0] : measure(x.coords, x.type === 'polygon').centroid;
      txt += `\n• ${x.name} (${tipoDe(x)})`;
      if (x.type === 'polygon') txt += ` – área aprox. ${fmt(measure(x.coords, true).area / 10000, 2)} ha`;
      txt += `\n  https://maps.google.com/?q=${c[0].toFixed(6)},${c[1].toFixed(6)}`;
    });
    if (fs.length > 5) txt += `\n(+${fs.length - 5} coletas)`;
    txt += '\n\nPosso enviar o KMZ e as fotos por aqui.';
    window.open(`https://wa.me/${CFG.whatsapp}?text=${encodeURIComponent(txt)}`, '_blank');
  });
}

/* ---------------- exportação ---------------- */
function openExport() {
  openSheet(`<h2>Exportar</h2>
    <button class="opt" data-x="kmz"><div>KMZ com fotos<small>Google Earth, QGIS, AutoCAD Map</small></div></button>
    <button class="opt" data-x="kml"><div>KML</div></button>
    <button class="opt" data-x="geojson"><div>GeoJSON (WGS84)</div></button>
    <button class="opt" data-x="csv"><div>CSV de vértices<small>Lat/long e UTM SIRGAS 2000, um vértice por linha</small></div></button>
    <button class="opt" id="xFotos"><div>Todas as fotos (JPG)<small>Com coordenada escrita e gravada no arquivo</small></div></button>
    ${navigator.canShare ? '<button class="btn" id="xShare">Compartilhar KMZ (WhatsApp, e-mail…)</button>' : ''}`);
  $('#xFotos').onclick = () => savePhotos(S.features.flatMap((f) => f.photos), 'cartogrim-foto');
  document.querySelectorAll('[data-x]').forEach((b) => b.onclick = () => doExport(b.dataset.x));
  if ($('#xShare')) $('#xShare').onclick = shareKMZ;
}
const stamp = () => new Date().toISOString().slice(0, 16).replace(/[-:T]/g, '');
function download(blob, name) {
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name;
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}
function buildKML(withPhotos) {
  const kc = (cs) => cs.map((c) => `${c[1].toFixed(8)},${c[0].toFixed(8)},0`).join(' ');
  let pm = '';
  for (const f of S.features) {
    let geom;
    if (f.type === 'point') geom = `<Point><coordinates>${kc(f.coords)}</coordinates></Point>`;
    else if (f.type === 'polygon') geom = `<Polygon><outerBoundaryIs><LinearRing><coordinates>${kc([...f.coords, f.coords[0]])}</coordinates></LinearRing></outerBoundaryIs></Polygon>`;
    else geom = `<LineString><tessellate>1</tessellate><coordinates>${kc(f.coords)}</coordinates></LineString>`;
    const imgs = withPhotos ? f.photos.map((p) => `<img src="files/${p}.jpg" width="400"/><br/>`).join('') : '';
    const desc = `<![CDATA[${esc(tipoDe(f))}<br/>${esc(featSummary(f))}<br/>${esc(f.note)}<br/>${imgs}]]>`;
    pm += `<Placemark><name>${esc(f.name)}</name><description>${desc}</description><styleUrl>#${f.type}</styleUrl>${geom}</Placemark>\n`;
  }
  return `<?xml version="1.0" encoding="UTF-8"?>
<kml xmlns="http://www.opengis.net/kml/2.2"><Document><name>${esc(PJ.info().nome)} · ${nowStr()}</name>
<Style id="point"><IconStyle><color>ff3539e5</color></IconStyle></Style>
<Style id="line"><LineStyle><color>ff00b3ff</color><width>3</width></LineStyle></Style>
<Style id="polygon"><LineStyle><color>ff00b3ff</color><width>3</width></LineStyle><PolyStyle><color>3300b3ff</color></PolyStyle></Style>
<Style id="track"><LineStyle><color>ffffe500</color><width>3</width></LineStyle></Style>
${pm}</Document></kml>`;
}
async function buildKMZ() {
  const z = new JSZip(); z.file('doc.kml', buildKML(true));
  for (const f of S.features) for (const id of f.photos) { const p = await DB.get('photos', id); if (p) z.file(`files/${id}.jpg`, p.blob); }
  return z.generateAsync({ type: 'blob', mimeType: 'application/vnd.google-earth.kmz' });
}
async function doExport(kind) {
  const base = `${nomeArq()}-${stamp()}`;
  if (kind === 'kmz') download(await buildKMZ(), `${base}.kmz`);
  else if (kind === 'kml') download(new Blob([buildKML(false)], { type: 'application/vnd.google-earth.kml+xml' }), `${base}.kml`);
  else if (kind === 'geojson') {
    const fc = { type: 'FeatureCollection', features: S.features.map((f) => {
      const cs = f.coords.map((c) => [c[1], c[0]]);
      const geometry = f.type === 'point' ? { type: 'Point', coordinates: cs[0] }
        : f.type === 'polygon' ? { type: 'Polygon', coordinates: [[...cs, cs[0]]] } : { type: 'LineString', coordinates: cs };
      const m = measure(f.coords, f.type === 'polygon');
      return { type: 'Feature', properties: { nome: f.name, tipo: tipoDe(f), obs: f.note, criado: new Date(f.created).toISOString(), area_ha: f.type === 'polygon' ? +(m.area / 10000).toFixed(4) : null, perimetro_m: f.type === 'polygon' ? +m.per.toFixed(2) : null, comprimento_m: (f.type === 'line' || f.type === 'track') ? +m.len.toFixed(2) : null, precisao_m: f.acc ? +f.acc.toFixed(2) : null }, geometry };
    }) };
    download(new Blob([JSON.stringify(fc, null, 1)], { type: 'application/geo+json' }), `${base}.geojson`);
  } else if (kind === 'csv') {
    let csv = 'coleta;tipo;vertice;latitude;longitude;fuso;E;N;precisao_m;obs\n';
    for (const f of S.features) {
      const zone = measure(f.coords, false).zone;
      f.coords.forEach((c, i) => {
        const u = toUTM(c[0], c[1], zone);
        csv += [f.name, tipoDe(f), i + 1, c[0].toFixed(8), c[1].toFixed(8), `${zone}S`, u.e.toFixed(3), u.n.toFixed(3), f.acc ? f.acc.toFixed(2).replace('.', ',') : '', (f.note || '').replace(/[;\n]/g, ' ')].join(';') + '\n';
      });
    }
    download(new Blob(['﻿' + csv], { type: 'text/csv' }), `${base}.csv`);
  }
}
async function shareKMZ() {
  const file = new File([await buildKMZ()], `${nomeArq()}-${stamp()}.kmz`, { type: 'application/vnd.google-earth.kmz' });
  if (navigator.canShare({ files: [file] })) {
    try { await navigator.share({ files: [file], title: `Coletas · ${PJ.info().nome}` }); } catch (e) {}
  } else download(file, file.name);
}

/* ---------------- relatório PDF ---------------- */
async function blobToDataURL(b) { return new Promise((r) => { const fr = new FileReader(); fr.onload = () => r(fr.result); fr.readAsDataURL(b); }); }
/* lados do perímetro no sentido horário, sem renumerar (igual ao memorial) */
function ladosDe(f) {
  const cs = f.coords, fechado = f.type === 'polygon', z = measure(cs, fechado).zone;
  const U = cs.map((c) => toUTM(c[0], c[1], z)), n = cs.length;
  const ordem = fechado && isCCW(cs) ? [0, ...Array.from({ length: n - 1 }, (_, k) => n - 1 - k)] : [...Array(n).keys()];
  const lados = [];
  for (let k = 0; k < (fechado ? n : n - 1); k++) {
    const i = ordem[k], j = ordem[(k + 1) % n];
    const az = (Math.atan2(U[j].e - U[i].e, U[j].n - U[i].n) * 180 / Math.PI + 360) % 360;
    const conf = fechado ? (f.conf?.[(j === (i + 1) % n) ? i : j] || '') : '';
    lados.push({ i, j, az, dist: Math.hypot(U[j].e - U[i].e, U[j].n - U[i].n), conf });
  }
  return { z, U, ordem, lados };
}
const escalaBonita = (x) => { const p = 10 ** Math.floor(Math.log10(x)); for (const m of [1, 2, 2.5, 5, 10]) if (m * p >= x) return m * p; return 10 * p; };

/* planta simplificada desenhada em vetor (funciona sem internet) */
function drawPlanta(doc, f, X, Y, W, H) {
  const { z, U, lados } = ladosDe(f), fechado = f.type === 'polygon', n = U.length;
  const es = U.map((u) => u.e), ns = U.map((u) => u.n);
  const e0 = Math.min(...es), e1 = Math.max(...es), n0 = Math.min(...ns), n1 = Math.max(...ns);
  const mg = 18, dx = Math.max(e1 - e0, 1), dy = Math.max(n1 - n0, 1);
  const den = escalaBonita(1000 / Math.min((W - 2 * mg) / dx, (H - 2 * mg - 8) / dy)), s = 1000 / den; // mm por metro
  const cx = X + W / 2, cy = Y + H / 2 - 3, me = (e0 + e1) / 2, mn = (n0 + n1) / 2;
  const P = U.map((u) => [cx + (u.e - me) * s, cy - (u.n - mn) * s]);
  const gx = P.reduce((a, p) => a + p[0], 0) / n, gy = P.reduce((a, p) => a + p[1], 0) / n;
  doc.setDrawColor(170); doc.setLineWidth(0.25); doc.rect(X, Y, W, H);
  // polígono / linha
  doc.setDrawColor(11, 106, 31); doc.setLineWidth(0.5); doc.setFillColor(222, 238, 226);
  const rel = P.slice(1).map((p, k) => [p[0] - P[k][0], p[1] - P[k][1]]);
  doc.lines(rel, P[0][0], P[0][1], [1, 1], fechado ? 'FD' : 'S', fechado);
  const poucos = n <= 40 && !(f.app && n > 12);
  // distâncias e confrontantes por lado
  if (poucos) for (const L of lados) {
    const a = P[L.i], b = P[L.j], mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]); if (len < 9) continue;
    let ux = (b[0] - a[0]) / len, uy = (b[1] - a[1]) / len;
    let nx = -uy, ny = ux; if ((mx - gx) * nx + (my - gy) * ny < 0) { nx = -nx; ny = -ny; } // normal para fora
    if (ux < 0) { ux = -ux; uy = -uy; } // texto sempre legível
    const ang = -Math.atan2(uy, ux) * 180 / Math.PI;
    const put = (t, off, size, style) => {
      doc.setFont('times', style); doc.setFontSize(size);
      const w = doc.getTextWidth(t), ch = size * 0.3528 * 0.7, upx = uy, upy = -ux; // vetor "para cima" do texto
      const cxp = mx + nx * (off + ch / 2), cyp = my + ny * (off + ch / 2);
      doc.text(t, cxp - ux * w / 2 - upx * ch / 2, cyp - uy * w / 2 - upy * ch / 2, { angle: ang });
    };
    doc.setTextColor(40, 50, 45); put(`${fmt(L.dist, 2)} m`, 1.6, 7, 'normal');
    if (L.conf) {
      doc.setFont('times', 'italic'); doc.setFontSize(6.5);
      let t = L.conf; while (t.length > 3 && doc.getTextWidth(t) > len - 2) t = t.slice(0, -2);
      if (t !== L.conf) t = t.slice(0, -1) + '…';
      doc.setTextColor(110, 116, 113); put(t, 5, 6.5, 'italic');
    }
  }
  // vértices
  doc.setTextColor(25, 36, 32); doc.setFont('times', 'bold'); doc.setFontSize(7.5); doc.setFillColor(11, 61, 23);
  P.forEach((p, i) => {
    doc.circle(p[0], p[1], 0.7, 'F');
    if (!poucos && (f.app || i % Math.ceil(n / 40))) return;
    let vx = p[0] - gx, vy = p[1] - gy; const d = Math.hypot(vx, vy) || 1; vx /= d; vy /= d;
    doc.text(`V${i + 1}`, p[0] + vx * 3.2, p[1] + vy * 3.2 + 1, { align: 'center' });
  });
  // norte
  const nx0 = X + W - 10, ny0 = Y + 6;
  doc.setFillColor(25, 36, 32); doc.triangle(nx0, ny0, nx0 - 2.6, ny0 + 9, nx0, ny0 + 7, 'F');
  doc.setDrawColor(25, 36, 32); doc.setLineWidth(0.25); doc.triangle(nx0, ny0, nx0 + 2.6, ny0 + 9, nx0, ny0 + 7, 'S');
  doc.setFont('times', 'bold'); doc.setFontSize(9); doc.text('N', nx0, ny0 - 1, { align: 'center' });
  // escala gráfica
  const Lm = escalaBonita((W * 0.22) / s), Lmm = Lm * s, sx = X + 6, sy = Y + H - 8;
  doc.setLineWidth(0.25); doc.setDrawColor(25, 36, 32);
  for (let k = 0; k < 4; k++) { doc.setFillColor(k % 2 ? 255 : 25, k % 2 ? 255 : 36, k % 2 ? 255 : 32); doc.rect(sx + k * Lmm / 4, sy, Lmm / 4, 1.6, 'FD'); }
  doc.setFont('times', 'normal'); doc.setFontSize(7); doc.setTextColor(25, 36, 32);
  doc.text('0', sx, sy - 1, { align: 'center' }); doc.text(`${fmt(Lm, Lm < 10 ? 1 : 0)} m`, sx + Lmm, sy - 1, { align: 'center' });
  doc.text(`Escala 1:${den.toLocaleString('pt-BR')} (folha A4)`, sx, sy + 5);
  const m = measure(f.coords, fechado);
  const info = fechado ? `Área ${fmt(m.area / 10000, 4)} ha  ·  Perímetro ${fmt(m.per, 2)} m` : `Comprimento ${fmt(m.len, 2)} m`;
  doc.text(info, X + W - 4, sy + 1, { align: 'right' }); doc.text(`SIRGAS 2000 · UTM ${z}S`, X + W - 4, sy + 5, { align: 'right' });
}

async function makeReport(list) {
  toast('Gerando relatório…');
  const { jsPDF } = window.jspdf; const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const W = 210, H = 297, L0 = 22, R0 = 190; let y = 0, page = 1;
  const P = perfil(), hx = (P.cor || CORES[0][0]).replace('#', ''), COR = [0, 2, 4].map((i) => parseInt(hx.slice(i, i + 2), 16));
  const CLARO = COR.map((v) => Math.round(v + (255 - v) * 0.88));
  let logo = null; if (P.logo) { try { const im = await loadImage(await (await fetch(P.logo)).blob()); const h = 15, w = Math.min(42, h * im.width / im.height); logo = { w, h: w * im.height / im.width }; } catch (e) {} }
  const titulo = P.empresa || P.nome || '';
  const sub = [P.empresa ? P.nome : '', P.titulo, P.registro].filter(Boolean).join(' · ');
  const contato = [P.telefone, P.email, P.site].filter(Boolean).join(' · ');
  const head = () => {
    doc.setFillColor(...COR); doc.rect(0, 0, 9, H, 'F');
    let tx = L0;
    if (logo) { doc.addImage(P.logo, 'PNG', L0, 10, logo.w, logo.h); tx = L0 + logo.w + 5; }
    if (titulo) { doc.setFont('times', 'bold'); doc.setFontSize(14); doc.setTextColor(...COR); doc.text(titulo, tx, 15.5); }
    doc.setFont('times', 'normal'); doc.setFontSize(9); doc.setTextColor(95, 102, 98);
    if (sub) doc.text(sub, tx, titulo ? 20.5 : 15.5);
    if (contato) doc.text(contato, tx, titulo || sub ? 24.6 : 15.5);
    const ly = (logo || titulo || sub || contato) ? 28 : 12;
    doc.setDrawColor(200); doc.setLineWidth(0.2); doc.line(L0, ly, R0, ly);
    doc.setFontSize(8); doc.setTextColor(110, 116, 113); doc.text(`Página ${page}`, R0, H - 10, { align: 'right' });
    doc.text(['Gerado com o app Rumo.', 'Coordenadas de GNSS de celular (precisão métrica), salvo indicação de receptor; não substitui levantamento técnico.'], L0, H - 12.5);
    doc.setTextColor(25, 36, 32); y = ly + 10;
  };
  const newPage = () => { doc.addPage(); page++; head(); };
  const need = (h) => { if (y + h > H - 18) newPage(); };
  const txt = (t, size = 11, style = 'normal') => {
    doc.setFont('times', style); doc.setFontSize(size);
    const ls = doc.splitTextToSize(t, R0 - L0); need(ls.length * size * 0.42 + 1);
    ls.forEach((ln, k) => supLine(ln, L0, y + k * size * 0.42, size)); y += ls.length * size * 0.42 + 1.5;
  };
  function supLine(ln, x, yy, size) {
    if (!ln.includes('²')) { doc.text(ln, x, yy); return; }
    const parts = ln.split('²');
    parts.forEach((pt, k) => {
      doc.setFontSize(size); doc.text(pt, x, yy); x += doc.getTextWidth(pt);
      if (k < parts.length - 1) { doc.setFontSize(size * 0.62); doc.text('2', x, yy - size * 0.13); x += doc.getTextWidth('2'); doc.setFontSize(size); }
    });
  }
  const secao = (t, min = 14) => { need(min); y += 2; doc.setFont('times', 'bold'); doc.setFontSize(10.5); doc.setTextColor(...COR); doc.text(t, L0, y); doc.setTextColor(25, 36, 32); y += 5; };

  /* planilha de coordenadas */
  function planilha(f) {
    const { U, ordem, lados } = ladosDe(f), fechado = f.type === 'polygon';
    const cols = fechado
      ? [['Vértice', 13], ['E (m)', 23], ['N (m)', 24], ['Latitude', 21], ['Longitude', 22], ['Azimute', 17], ['Dist. (m)', 16], ['Confrontante', 30]]
      : [['Vértice', 15], ['E (m)', 27], ['N (m)', 28], ['Latitude', 25], ['Longitude', 26], ['Azimute', 24], ['Dist. (m)', 21]];
    const cab = () => {
      doc.setFillColor(...COR); doc.rect(L0, y, R0 - L0, 5.5, 'F');
      doc.setFont('times', 'bold'); doc.setFontSize(7.5); doc.setTextColor(255);
      let x = L0; cols.forEach(([t, w]) => { doc.text(t, x + 1.2, y + 3.8); x += w; }); y += 5.5; doc.setTextColor(25, 36, 32);
    };
    need(14); cab();
    const linhas = (fechado ? ordem : ordem).map((i, k) => {
      const L = lados[k], c = f.coords[i], u = U[i];
      const r = [`V${i + 1}`, fc(u.e, 2), fc(u.n, 2), fc(c[0], 7), fc(c[1], 7), L ? dms(L.az) : '', L ? fmt(L.dist, 2) : ''];
      if (fechado) r.push(L ? `${L.conf || '—'}` : ''); return r;
    });
    if (f.coords.length > 300) linhas.length = 300;
    doc.setFont('times', 'normal'); doc.setFontSize(7.5);
    linhas.forEach((r, k) => {
      const conf = fechado ? doc.splitTextToSize(r[7], cols[7][1] - 2) : [];
      const h = Math.max(4.6, conf.length * 3.1 + 1.6);
      if (y + h > H - 18) { newPage(); cab(); doc.setFont('times', 'normal'); doc.setFontSize(7.5); }
      if (k % 2) { doc.setFillColor(242, 246, 243); doc.rect(L0, y, R0 - L0, h, 'F'); }
      let x = L0;
      r.forEach((v, ci) => { if (fechado && ci === 7) doc.text(conf, x + 1.2, y + 3.2); else doc.text(v, x + 1.2, y + 3.2); x += cols[ci][1]; });
      y += h;
    });
    doc.setDrawColor(200); doc.setLineWidth(0.2); doc.line(L0, y, R0, y);
    doc.setFontSize(7); doc.setTextColor(110, 116, 113);
    y += 3.5; doc.text(`Azimute e distância de cada vértice até o seguinte${fechado ? ', no sentido horário' : ''}. Coordenadas UTM SIRGAS 2000, fuso ${ladosDe(f).z}S; geográficas em graus decimais.`, L0, y);
    if (f.coords.length > 300) { y += 3.5; doc.text(`Mostrando 300 de ${f.coords.length} vértices; todos estão no CSV.`, L0, y); }
    doc.setTextColor(25, 36, 32); y += 5;
  }

  head();
  txt('RELATÓRIO DE VISTORIA DE CAMPO', 15, 'bold'); y += 1;
  txt(`Data de emissão: ${nowStr()}   ·   Coletas: ${list.length}   ·   Sistema de referência: SIRGAS 2000, projeção UTM`, 10);
  y += 3;
  const V = vist();
  const dados = vistLinhas(V);
  if (dados.length) {
    txt('DADOS DO IMÓVEL', 12, 'bold');
    dados.forEach(([k, v]) => txt(`${k}: ${v}`, 10));
    y += 3;
  }
  // numeração das fotos
  const fotos = []; const fotoNum = {};
  for (const f of list) for (const id of f.photos) { fotos.push({ id, f }); fotoNum[id] = fotos.length; }

  for (const f of list) {
    need(24);
    doc.setFillColor(...CLARO); doc.rect(L0, y - 4.5, R0 - L0, 7, 'F');
    txt(f.name.toLowerCase().startsWith(tipoDe(f).toLowerCase()) ? f.name : `${f.name}  —  ${tipoDe(f)}`, 12, 'bold');
    txt(`Coletado em ${nowStr(new Date(f.created))}${f.origem ? ` · origem: ${f.origem}` : ''}`, 10);
    txt(featSummary(f), 10);
    if (f.note) txt(`Observação: ${f.note}`, 10, 'italic');
    if (f.overlap?.length) { doc.setTextColor(192, 57, 43); txt(`Atenção: sobrepõe ${f.overlap.join(', ')}`, 10, 'bold'); doc.setTextColor(25, 36, 32); }
    if (f.photos.length) txt(`Fotos: ${f.photos.map((id) => fotoNum[id]).join(', ')} (ver relatório fotográfico)`, 10);
    if (f.type !== 'point' && f.coords.length >= 2) {
      const ph = 118; secao('PLANTA SIMPLIFICADA', ph + 12); drawPlanta(doc, f, L0, y, R0 - L0, ph); y += ph + 5;
      if (!(f.app && f.coords.length > 12)) { secao('PLANILHA DE COORDENADAS', 30); planilha(f); }
    }
    if (f.type === 'polygon' && !f.app && f.coords.length >= 3) {
      secao('MEMORIAL DESCRITIVO PRELIMINAR', 30);
      memorialText(f).split('\n\n').forEach((p) => { txt(p, 10); y += 1; });
    }
    y += 5;
  }

  /* relatório fotográfico */
  if (fotos.length) {
    newPage();
    txt('RELATÓRIO FOTOGRÁFICO', 13, 'bold'); y += 2;
    const cw = 80, gap = 6, maxH = 92;
    for (let k = 0; k < fotos.length; k += 2) {
      const par = [];
      for (const it of fotos.slice(k, k + 2)) {
        const p = await DB.get('photos', it.id); if (!p) continue;
        const img = await loadImage(p.blob); let w = cw, h = cw * img.height / img.width; if (h > maxH) { h = maxH; w = h * img.width / img.height; }
        par.push({ it, p, img, w, h, durl: await blobToDataURL(p.blob) });
      }
      if (!par.length) continue;
      const hFoto = Math.max(...par.map((q) => q.h)), hCap = 17;
      need(hFoto + hCap + 4);
      par.forEach((q, c) => {
        const x0 = L0 + c * (cw + gap);
        doc.addImage(q.durl, 'JPEG', x0 + (cw - q.w) / 2, y, q.w, q.h);
        let cy = y + hFoto + 4;
        doc.setFont('times', 'bold'); doc.setFontSize(9); doc.setTextColor(25, 36, 32);
        doc.text(doc.splitTextToSize(`Foto ${fotoNum[q.it.id]} – ${q.it.f.name}`, cw)[0], x0, cy); cy += 3.6;
        doc.setFont('times', 'normal'); doc.setFontSize(7.5);
        const lat = q.p.lat ?? q.it.f.coords[0][0], lng = q.p.lng ?? q.it.f.coords[0][1];
        coordLines(lat, lng).forEach((l) => { doc.text(l, x0, cy); cy += 3.1; });
        doc.text(`${nowStr(new Date(q.p.time || q.it.f.created))}${q.p.acc ? `  ·  precisão ±${accTxt(q.p.acc)}` : ''}`, x0, cy); cy += 3.1;
        if (q.p.legenda) { doc.setFont('times', 'italic'); const ls = doc.splitTextToSize(q.p.legenda, cw).slice(0, 2); doc.text(ls, x0, cy); }
      });
      y += hFoto + hCap + 6;
    }
  }

  need(30); y += 6;
  doc.setDrawColor(120); doc.line(L0 + 40, y + 10, R0 - 40, y + 10);
  doc.setFont('times', 'normal'); doc.setFontSize(10); doc.text(P.nome || V.responsavel || 'Responsável pela vistoria', (L0 + R0) / 2, y + 15, { align: 'center' });
  const cred = [P.titulo, P.registro].filter(Boolean).join(' · ');
  if (cred) { doc.setFontSize(9); doc.setTextColor(95, 102, 98); doc.text(cred, (L0 + R0) / 2, y + 19.5, { align: 'center' }); doc.setTextColor(25, 36, 32); }
  const blob = doc.output('blob');
  const name = `relatorio-${nomeArq()}-${stamp()}.pdf`;
  const file = new File([blob], name, { type: 'application/pdf' });
  if (navigator.canShare && navigator.canShare({ files: [file] })) { try { await navigator.share({ files: [file], title: 'Relatório de vistoria' }); return; } catch (e) { } }
  download(blob, name);
}

/* ================= recursos de vistoria ================= */

/* --- geometria auxiliar --- */
function isCCW(coords) {
  const zone = utmZone(coords[0][1]);
  const p = coords.map((c) => { const u = toUTM(c[0], c[1], zone); return [u.e, u.n]; });
  let a = 0; for (let i = 0; i < p.length; i++) { const [x1, y1] = p[i], [x2, y2] = p[(i + 1) % p.length]; a += x1 * y2 - x2 * y1; }
  return a > 0;
}
function pointInRing(lat, lng, ring) { // ring: [[lat,lng],...]
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [yi, xi] = ring[i], [yj, xj] = ring[j];
    if (((yi > lat) !== (yj > lat)) && (lng < (xj - xi) * (lat - yi) / (yj - yi) + xi)) inside = !inside;
  }
  return inside;
}
function segCross(a, b, c, d) {
  const o = (p, q, r) => Math.sign((q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]));
  return o(a, b, c) !== o(a, b, d) && o(c, d, a) !== o(c, d, b);
}
function ringsOverlap(A, B) {
  if (A.some((p) => pointInRing(p[0], p[1], B)) || B.some((p) => pointInRing(p[0], p[1], A))) return true;
  for (let i = 0; i < A.length; i++) for (let j = 0; j < B.length; j++)
    if (segCross(A[i], A[(i + 1) % A.length], B[j], B[(j + 1) % B.length])) return true;
  return false;
}

/* --- áreas importadas como cercas de alerta --- */
function indexFences(gj, nome) {
  const feats = gj.type === 'FeatureCollection' ? gj.features : gj.type === 'Feature' ? [gj] : [{ type: 'Feature', properties: {}, geometry: gj }];
  feats.forEach((ft, k) => {
    const g = ft.geometry; if (!g) return;
    const polys = g.type === 'Polygon' ? [g.coordinates] : g.type === 'MultiPolygon' ? g.coordinates : [];
    const label = ft.properties?.name || ft.properties?.nome || ft.properties?.NOME || ft.properties?.nom_tema || `${nome} #${k + 1}`;
    polys.forEach((pc) => S.fences.push({ id: `${nome}#${k}#${S.fences.length}`, label: String(label), ring: pc[0].map((c) => [c[1], c[0]]) }));
  });
}
function checkFences(lat, lng) {
  if (!S.fences.length) return;
  for (const f of S.fences) {
    const inside = pointInRing(lat, lng, f.ring), was = S.inside.has(f.id);
    if (inside && !was) { S.inside.add(f.id); toast(`Você entrou em: ${f.label}`, 5000); try { navigator.vibrate?.([200, 100, 200]); } catch (e) {} }
    else if (!inside && was) { S.inside.delete(f.id); toast(`Você saiu de: ${f.label}`, 4000); try { navigator.vibrate?.(150); } catch (e) {} }
  }
}
function overlapsWith(coords) {
  const hits = [];
  for (const f of S.fences) if (ringsOverlap(coords, f.ring) && !hits.includes(f.label)) hits.push(f.label);
  return hits.slice(0, 10);
}

/* --- PDF de memorial / planta: lê as coordenadas escritas no texto --- */
const PDFJS = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/';
function loadScript(src) {
  return new Promise((res, rej) => { if ([...document.scripts].some((s) => s.src === src)) return res(); const t = document.createElement('script'); t.src = src; t.onload = res; t.onerror = () => rej(new Error('sem internet para abrir PDF na primeira vez')); document.head.appendChild(t); });
}
function numBR(v) { // 9.845.145,002 | 9845149.0616 | 783064,16
  v = v.replace(/\s/g, '');
  if (v.includes(',')) return Number(v.replace(/\./g, '').replace(',', '.'));
  if ((v.match(/\./g) || []).length > 1) return Number(v.replace(/\./g, ''));
  return Number(v);
}
function coordsFromText(t) {
  t = t.replace(/\s+/g, ' ');
  const NUM = '(\\d{1,3}(?:[.\\s]?\\d{3})+(?:[.,]\\d+)?|\\d{5,8}(?:[.,]\\d+)?)';
  const out = [], seen = new Set();
  const push = (nome, e, n, at) => {
    if (!(e > 100000 && e < 900000 && n > 0 && n < 10000000)) return;
    const k = `${e.toFixed(2)}|${n.toFixed(2)}`; if (seen.has(k)) return; seen.add(k);
    out.push({ nome, e, n, at });
  };
  const nomeAntes = (i) => {
    const ant = t.slice(Math.max(0, i - 90), i);
    const m = ant.match(/(?:v[ée]rtice|marco|ponto|esta[çc][ãa]o)\s+([A-Z0-9][\w-]*)[^A-Za-z0-9]*$/i) || ant.match(/\b([A-Z]{1,4}-?[A-Z]?-?\d{1,5})\b[^A-Za-z0-9]*(?:de\s+)?(?:coordenadas)?[^A-Za-z0-9]*$/);
    if (m) return m[1];
    if (/\bbase\b/i.test(ant)) return 'Base';
    return null;
  };
  // "N 9845149.0616 m e E 783064.1608 m"  ou  "E ... e N ..."
  const reNE = new RegExp(`\\bN\\s*[:=]?\\s*${NUM}\\s*m?\\s*(?:e|,|;|/)?\\s*E\\s*[:=]?\\s*${NUM}`, 'g');
  const reEN = new RegExp(`\\bE\\s*[:=]?\\s*${NUM}\\s*m?\\s*(?:e|,|;|/)?\\s*N\\s*[:=]?\\s*${NUM}`, 'g');
  let m;
  while ((m = reNE.exec(t))) push(nomeAntes(m.index), numBR(m[2]), numBR(m[1]), m.index);
  while ((m = reEN.exec(t))) push(nomeAntes(m.index), numBR(m[1]), numBR(m[2]), m.index);
  // tabela: "V1 783064,16 9845149,06"
  if (!out.length) {
    const reTab = new RegExp(`\\b([A-Z]{1,4}-?[A-Z]?-?\\d{1,5})\\s+${NUM}\\s+${NUM}`, 'g');
    while ((m = reTab.exec(t))) { const a = numBR(m[2]), b = numBR(m[3]); push(m[1], Math.min(a, b), Math.max(a, b), m.index); }
  }
  out.sort((a, b) => a.at - b.at);
  out.forEach((p, i) => { if (!p.nome) p.nome = `P${i + 1}`; });
  const z = t.match(/(?:zona|fuso)\s*(\d{2})/i), mc = t.match(/meridiano\s+central\s*(?:de\s*)?-?(\d{2})/i);
  const zone = z ? Number(z[1]) : mc ? (183 - Number(mc[1])) / 6 : null;
  const norte = /hemisf[ée]rio\s+norte|\b\d{2}\s*N\b(?=.*UTM)/i.test(t);
  const imovel = (t.match(/Im[óo]vel\s*:\s*([^:]{3,60}?)\s+(?:Comarca|Propriet|Munic|UF|Matr)/i) || [])[1];
  return { pts: out, zone, south: !norte, imovel };
}
async function pdfTexto(file) { // texto do PDF, lido no próprio aparelho
  await loadScript(PDFJS + 'pdf.min.js');
  pdfjsLib.GlobalWorkerOptions.workerSrc = PDFJS + 'pdf.worker.min.js';
  const pdf = await pdfjsLib.getDocument({ data: await file.arrayBuffer() }).promise;
  let txt = '';
  const lidas = Math.min(pdf.numPages, 30);
  for (let i = 1; i <= lidas; i++) {
    const c = await (await pdf.getPage(i)).getTextContent();
    // junta os pedaços de texto sem criar espaços falsos ("R ua" -> "Rua")
    let prev = null;
    for (const it of c.items) {
      if (!it.str) { if (it.hasEOL) { txt += ' '; prev = null; } continue; }
      const x = it.transform[4], y = it.transform[5], h = Math.abs(it.transform[3]) || 10;
      if (prev && Math.abs(y - prev.y) < h * 0.5 && x - prev.end < h * 0.15) txt += it.str;
      else txt += ' ' + it.str;
      prev = { y, end: x + (it.width || 0) };
      if (it.hasEOL) { txt += ' '; prev = null; }
    }
  }
  return { txt, paginas: pdf.numPages, lidas };
}
async function importPdf(file, nome) {
  toast('Lendo o PDF…', 2500);
  const { txt } = await pdfTexto(file);
  if (txt.replace(/\s/g, '').length < 30) { toast('Esse PDF é escaneado (imagem), não tem texto para ler as coordenadas.', 6000); return; }
  const r = coordsFromText(txt);
  if (!r.pts.length) { toast('Não encontrei coordenadas UTM (E/N) nesse PDF.', 5000); return; }
  let zone = r.zone;
  if (!zone) { const z = await ask('Não achei o fuso no PDF. Qual é? (Pará: 21, 22 ou 23)', String(utmZone(map.getCenter().lng))); if (!z) return; zone = Number(z); }
  const pts = r.pts.map((p) => ({ ...p, ...fromUTM(p.e, p.n, zone, r.south) }));
  const vert = pts.filter((p) => /^V/i.test(p.nome) || /^[A-Z]{1,4}-?[A-Z]?-?\d/.test(p.nome)).filter((p) => !/^base$/i.test(p.nome));
  const titulo = r.imovel || nome.replace(/\.pdf$/i, '');
  const feats = pts.map((p) => ({ type: 'Feature', properties: { name: p.nome }, geometry: { type: 'Point', coordinates: [p.lng, p.lat] } }));
  if (vert.length >= 3) feats.unshift({ type: 'Feature', properties: { name: titulo }, geometry: { type: 'Polygon', coordinates: [[...vert.map((p) => [p.lng, p.lat]), [vert[0].lng, vert[0].lat]]] } });
  const gj = { type: 'FeatureCollection', features: feats };
  addImport(gj, nome, true);
  const area = vert.length >= 3 ? measure(vert.map((p) => [p.lat, p.lng]), true) : null;
  openSheet(`<h2>Coordenadas do PDF</h2>
    <p class="s"><b>${esc(titulo)}</b><br>${pts.length} pontos encontrados · UTM fuso ${zone}${r.south ? 'S' : 'N'} · SIRGAS 2000${area ? `<br>Área pelos vértices: ${areaTxt(area.area)} · perímetro ${fmt(area.per, 2)} m` : ''}</p>
    <div class="warn">Confira com o documento: o app lê o texto do PDF e pode errar em formatos diferentes.</div>
    <div class="s" style="font-size:12px;font-variant-numeric:tabular-nums;margin-top:10px">${pts.map((p, i) =>
      `<div class="vrow">${esc(p.nome)}: E ${fc(p.e, 2)} · N ${fc(p.n, 2)} <button class="mini" data-pgo="${i}">ir</button></div>`).join('')}</div>
    ${vert.length >= 3 ? '<div style="height:10px"></div><button class="btn alt" id="pdfSave">Salvar como perímetro na vistoria</button>' : ''}`);
  document.querySelectorAll('[data-pgo]').forEach((b) => b.onclick = () => { const p = pts[+b.dataset.pgo]; startGoto(p.lat, p.lng, p.nome); });
  if ($('#pdfSave')) $('#pdfSave').onclick = async () => {
    const f = { id: uid(), type: 'polygon', name: titulo, coords: vert.map((p) => [p.lat, p.lng]), created: Date.now(), note: `Importado de ${nome}`, photos: [], conf: [] };
    await addFeature(f); closeSheet(); toast(`Perímetro "${titulo}" salvo na vistoria`);
  };
}

/* --- itens de arquivos abertos: ir até o ponto / vértices --- */
function openImported(ft, nome) {
  const g = ft.geometry; if (!g) return;
  if (g.type === 'Point') {
    const [lng, lat] = g.coordinates, u = toUTM(lat, lng);
    openSheet(`<h2>${esc(nome || 'Ponto do arquivo')}</h2>
      <div class="s">${lat.toFixed(6)}, ${lng.toFixed(6)}<br>UTM ${utmStr(u)}</div><div style="height:12px"></div>
      <button class="btn" id="impGo">Ir até este ponto (bússola)</button>`);
    $('#impGo').onclick = () => startGoto(lat, lng, nome || 'ponto');
    return;
  }
  const rings = g.type === 'Polygon' ? [g.coordinates[0]] : g.type === 'MultiPolygon' ? g.coordinates.map((p) => p[0]) : g.type === 'LineString' ? [g.coordinates] : [];
  const pts = []; rings.forEach((r) => r.forEach((c, i) => { if (!(i === r.length - 1 && r.length > 1 && c[0] === r[0][0] && c[1] === r[0][1])) pts.push(c); }));
  if (!pts.length) return;
  const zone = utmZone(pts[0][0]);
  openSheet(`<h2>${esc(nome || 'Área do arquivo')}</h2><p class="s">${pts.length} vértices. Toque em "ir" para a bússola levar até o vértice.</p>
    <div class="s" style="font-size:12px;font-variant-numeric:tabular-nums">${pts.slice(0, 300).map((c, i) => { const u = toUTM(c[1], c[0], zone);
      return `<div class="vrow">V${i + 1}: E ${fc(u.e, 2)} · N ${fc(u.n, 2)} <button class="mini" data-igo="${i}">ir</button></div>`; }).join('')}</div>`);
  document.querySelectorAll('[data-igo]').forEach((b) => b.onclick = () => { const c = pts[+b.dataset.igo]; startGoto(c[1], c[0], `${nome || 'área'} V${+b.dataset.igo + 1}`); });
}

/* --- CSV de coordenadas: nome;E;N (UTM) ou nome;lat;lon --- */
async function csvToGeoJSON(txt) {
  const linhas = txt.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  if (!linhas.length) return null;
  const sep = (linhas[0].match(/;/g) || []).length ? ';' : (linhas[0].match(/\t/g) || []).length ? '\t' : ',';
  const num = (v) => { v = String(v).trim().replace(/\s/g, ''); if (sep !== ',' ) v = v.replace(/\.(?=\d{3}(\D|$))/g, '').replace(',', '.'); return Number(v); };
  const rows = linhas.map((l) => l.split(sep).map((c) => c.replace(/^"|"$/g, '').trim()));
  const dados = rows.filter((r) => r.filter((c) => !isNaN(num(c)) && c !== '').length >= 2);
  if (!dados.length) { toast('Não achei coordenadas no CSV', 4000); return null; }
  // descobre colunas: números grandes = UTM (E < N), pequenos = lat/lon
  const feats = []; let utm = null;
  for (const r of dados) {
    const ns = r.map((c) => ({ c, v: num(c) })).filter((o) => o.c !== '' && !isNaN(o.v));
    const nome = r.find((c) => c && isNaN(num(c))) || `P${feats.length + 1}`;
    const big = ns.filter((o) => Math.abs(o.v) > 1000).map((o) => o.v);
    let lat, lng;
    if (big.length >= 2) {
      if (utm === null) {
        const zSug = utmZone(map.getCenter().lng);
        const z = await ask(`Coordenadas UTM SIRGAS 2000. Qual o fuso? (Pará: 21, 22 ou 23)`, String(zSug));
        if (!z) return null; utm = { zone: Number(z) || zSug, south: true };
      }
      const [e, n] = big[0] < big[1] ? [big[0], big[1]] : [big[1], big[0]];
      ({ lat, lng } = fromUTM(e, n, utm.zone, utm.south));
    } else {
      const sm = ns.filter((o) => Math.abs(o.v) <= 180).map((o) => o.v); if (sm.length < 2) continue;
      [lat, lng] = Math.abs(sm[0]) <= 90 && Math.abs(sm[1]) > 30 ? [sm[0], sm[1]] : [sm[1], sm[0]];
    }
    feats.push({ type: 'Feature', properties: { name: nome }, geometry: { type: 'Point', coordinates: [lng, lat] } });
  }
  if (!feats.length) { toast('Não achei coordenadas no CSV', 4000); return null; }
  return { type: 'FeatureCollection', features: feats };
}

/* --- ir até o ponto (bússola) --- */
let gotoLine = null, compassOn = false;
function bearing(a, b) {
  const r = Math.PI / 180, f1 = a[0] * r, f2 = b[0] * r, dl = (b[1] - a[1]) * r;
  const y = Math.sin(dl) * Math.cos(f2), x = Math.cos(f1) * Math.sin(f2) - Math.sin(f1) * Math.cos(f2) * Math.cos(dl);
  return (Math.atan2(y, x) / r + 360) % 360;
}
function dms(az) {
  let d = Math.floor(az), mf = (az - d) * 60, m = Math.floor(mf), s = Math.round((mf - m) * 60);
  if (s === 60) { s = 0; m++; } if (m === 60) { m = 0; d++; }
  return `${d}°${String(m).padStart(2, '0')}'${String(s).padStart(2, '0')}"`;
}
function startGoto(lat, lng, label) {
  closeSheet(); S.target = { lat, lng, label }; S.follow = true;
  setMode('goto');
  if (S.gps) map.fitBounds(L.latLngBounds([[S.gps.lat, S.gps.lng], [lat, lng]]), { padding: [80, 80], maxZoom: 19 });
  else map.setView([lat, lng], 18);
}
function onOrient(e) {
  let h = null;
  if (e.webkitCompassHeading != null) h = e.webkitCompassHeading;
  else if (e.absolute && e.alpha != null) h = 360 - e.alpha;
  if (h != null) { S.heading = (h + (screen.orientation?.angle || 0)) % 360; if (S.mode === 'goto') renderAction(); if (S.mode === 'guia') guiaPos(); if (S.rumo) rumoAplicar(); }
}
/* Seguir direção: o mapa gira com a bússola (sem giro por gesto) */
let orientOn = false, rumoB = 0, rumoRaf = 0;
async function pedirBussola() {
  if (orientOn) return true;
  try {
    if (typeof DeviceOrientationEvent !== 'undefined' && DeviceOrientationEvent.requestPermission) {
      const r = await DeviceOrientationEvent.requestPermission(); if (r !== 'granted') { toast('Bússola não autorizada'); return false; }
    }
    window.addEventListener('deviceorientationabsolute', onOrient); window.addEventListener('deviceorientation', onOrient);
    orientOn = true; return true;
  } catch (e) { toast('Este aparelho não liberou a bússola'); return false; }
}
function rumoIcone() {
  const b = map.getBearing ? map.getBearing() : 0;
  $('#rumoNeedle')?.setAttribute('transform', `rotate(${b} 12 12)`);
  $('#btnRumo').classList.toggle('on', !!S.rumo);
}
function rumoAplicar() {
  if (rumoRaf) return;
  rumoRaf = requestAnimationFrame(() => {
    rumoRaf = 0; if (!S.rumo || S.heading == null) return;
    const alvo = -S.heading; let d = ((alvo - rumoB + 540) % 360) - 180;
    if (Math.abs(d) < 1.5) return;
    rumoB = (rumoB + d * 0.35 + 360) % 360;
    map.setBearing(rumoB); rumoIcone();
  });
}
function rumoDesligar(msg) {
  if (!S.rumo) return; S.rumo = false; rumoB = 0; map.setBearing(0); rumoIcone(); if (msg) toast(msg);
}
$('#btnRumo').onclick = async () => {
  if (S.rumo) return rumoDesligar('Norte fixo');
  if (['point', 'line', 'polygon'].includes(S.mode)) return toast('Durante o desenho o mapa fica com o norte para cima');
  if (!(await pedirBussola())) return;
  S.rumo = true; compassOn = true; rumoB = map.getBearing ? map.getBearing() : 0; rumoIcone(); toast('Mapa seguindo sua direção');
  setTimeout(() => { if (S.rumo && S.heading == null) { rumoDesligar(); toast('Bússola sem leitura neste aparelho'); } }, 3000);
};

async function enableCompass() {
  try {
    if (typeof DeviceOrientationEvent !== 'undefined' && DeviceOrientationEvent.requestPermission) {
      const r = await DeviceOrientationEvent.requestPermission(); if (r !== 'granted') return toast('Bússola não autorizada');
    }
    window.addEventListener('deviceorientationabsolute', onOrient); window.addEventListener('deviceorientation', onOrient);
    compassOn = true; renderAction();
  } catch (e) { toast('Este aparelho não liberou a bússola'); }
}
function renderGoto(info, btns) {
  const t = S.target; if (!t) return;
  gotoLine?.remove();
  if (!S.gps) { info.textContent = 'Aguardando GPS para calcular direção e distância…'; if (t.volta) btns.append(abtn('Voltar à tarefa', t.volta, 'primary')); return; }
  const a = [S.gps.lat, S.gps.lng], b = [t.lat, t.lng];
  const d = map.distance(a, b), az = bearing(a, b);
  gotoLine = L.polyline([a, b], { color: '#e8a33d', weight: 3, dashArray: '8 6', interactive: false }).addTo(map);
  const rot = S.heading != null ? az - S.heading : az;
  const perto = d <= Math.max(3, S.gps.acc);
  info.innerHTML = `<div class="goto"><div class="arrow" style="transform:rotate(${rot}deg)"><svg viewBox="0 0 24 24"><path d="M12 2 19 21 12 17 5 21z"/></svg></div>
    <div><div class="gd">${d < 1000 ? `${fmt(d, d < 100 ? 1 : 0)} m` : `${fmt(d / 1000, 2)} km`}</div>
    <div class="s">Azimute ${dms(az)} · GPS ±${accTxt(S.gps.acc)}</div>
    <div class="s">${perto ? '<b style="color:#1f7a3f">Você chegou (dentro da precisão do GPS)</b>' : S.heading != null ? 'A seta aponta para o ponto' : 'Seta em relação ao norte (ligue a bússola)'}</div></div></div>`;
  if (t.volta) btns.append(abtn('Voltar à tarefa', t.volta, 'primary'));
  if (!compassOn) btns.append(abtn('Ligar bússola', enableCompass));
  btns.append(abtn('Abrir no Google Maps', () => window.open(`https://www.google.com/maps/dir/?api=1&destination=${t.lat},${t.lng}`, '_blank')));
  if (perto && navigator.vibrate && !S.target.avisado) { S.target.avisado = true; try { navigator.vibrate([300, 100, 300]); } catch (e) {} }
}
function parseCoord(v) {
  const nums = v.replace(/,/g, ' ').match(/-?\d+(\.\d+)?/g)?.map(Number) || [];
  const zm = v.match(/(\d{2})\s*([NSns])\b/);
  if (nums.length >= 2 && !zm && Math.abs(nums.at(-2)) <= 90 && Math.abs(nums.at(-1)) <= 180) return { lat: nums.at(-2), lng: nums.at(-1) };
  const big = nums.filter((n) => Math.abs(n) > 1000);
  if (big.length >= 2) {
    const zone = zm ? Number(zm[1]) : utmZone(map.getCenter().lng);
    const south = zm ? zm[2].toUpperCase() === 'S' : map.getCenter().lat < 0;
    const [e, n] = big[0] < big[1] ? big : [big[1], big[0]]; // E é sempre menor que N no Brasil
    return fromUTM(e, n, zone, south);
  }
  return null;
}
async function askGotoCoord() {
  const v = await ask('Coordenada do ponto (graus: -1.4558, -48.4902 ou UTM: 22S 780500 9838900):', '');
  if (!v) return; const c = parseCoord(v);
  if (!c) return toast('Não entendi a coordenada');
  startGoto(c.lat, c.lng, 'coordenada');
}

/* --- foto da galeria (lê a localização gravada no EXIF) --- */
function readExif(buf) {
  const dv = new DataView(buf); if (dv.getUint16(0) !== 0xFFD8) return null;
  let off = 2;
  while (off < dv.byteLength - 4) {
    const mk = dv.getUint16(off), len = dv.getUint16(off + 2);
    if (mk === 0xFFE1 && dv.getUint32(off + 4) === 0x45786966) {
      const t = off + 10, le = dv.getUint16(t) === 0x4949;
      const u16 = (o) => dv.getUint16(t + o, le), u32 = (o) => dv.getUint32(t + o, le);
      const ifd = (o) => { const n = u16(o), m = {}; for (let i = 0; i < n; i++) { const e = o + 2 + i * 12; m[u16(e)] = { type: u16(e + 2), count: u32(e + 4), vo: e + 8 }; } return m; };
      const rat = (e, k) => { const p = u32(e.vo) + k * 8; return u32(p) / u32(p + 4); };
      const asc = (e) => { const p = e.count > 4 ? u32(e.vo) : e.vo; let s = ''; for (let i = 0; i < e.count - 1; i++) s += String.fromCharCode(dv.getUint8(t + p + i)); return s; };
      const ifd0 = ifd(u32(4)), out = {};
      if (ifd0[0x8769]) { const ex = ifd(u32(ifd0[0x8769].vo)); if (ex[0x9003]) out.date = asc(ex[0x9003]); }
      if (ifd0[0x8825]) {
        const g = ifd(u32(ifd0[0x8825].vo));
        if (g[2] && g[4]) {
          const deg = (e) => rat(e, 0) + rat(e, 1) / 60 + rat(e, 2) / 3600;
          out.lat = deg(g[2]) * (g[1] && asc(g[1]) === 'S' ? -1 : 1);
          out.lng = deg(g[4]) * (g[3] && asc(g[3]) === 'W' ? -1 : 1);
        }
      }
      return out;
    }
    if ((mk & 0xFF00) !== 0xFF00) break;
    off += 2 + len;
  }
  return null;
}
$('#galleryInput').onchange = async (ev) => {
  const files = [...ev.target.files]; ev.target.value = ''; if (!files.length) return;
  let ok = 0, semGps = 0; let last = null;
  for (const file of files) {
    try {
      const ex = readExif(await file.slice(0, 256 * 1024).arrayBuffer()) || {};
      let g = null, origem = 'EXIF da foto';
      if (ex.lat != null && !(ex.lat === 0 && ex.lng === 0)) g = { lat: ex.lat, lng: ex.lng, acc: null };
      else { semGps++; if (!S.gps) continue; g = { ...S.gps }; origem = 'Posição atual (foto sem localização)'; }
      const quando = ex.date ? ex.date.replace(/^(\d{4}):(\d{2}):(\d{2}) (\d{2}):(\d{2}).*/, '$3/$2/$1 $4:$5') : null;
      let blob; try { blob = await stampPhoto(file, g, quando); } catch (e) { console.error(e); blob = file; }
      const n = S.features.filter((x) => x.type === 'point' && x.cat === 'ref').length + 1;
      const f = { id: uid(), type: 'point', cat: 'ref', name: `R${String(n).padStart(2, '0')}`, coords: [[g.lat, g.lng]], origem, acc: g.acc, alt: null, created: Date.now(), note: quando ? `Foto de ${quando}` : '', photos: [] };
      const ph = { id: uid(), blob, lat: g.lat, lng: g.lng, acc: g.acc, time: Date.now(), featureId: f.id };
      f.photos.push(ph.id); S.features.push(f);
      await DB.put('photos', ph); await DB.put('features', f); ok++; last = f;
    } catch (e) { console.error(e); }
  }
  drawFeatures();
  if (last) zoomTo(last);
  toast(`${ok} foto(s) colocadas no mapa${semGps ? ` · ${semGps} sem localização${S.gps ? ' (usei sua posição atual)' : ' (ignoradas)'}` : ''}`, 5000);
  if (semGps && /iphone|ipad/i.test(navigator.userAgent)) setTimeout(() => toast('No iPhone, ao escolher a foto toque em Opções e ative "Localização" para enviar a coordenada.', 6000), 5200);
};

/* --- formulário de vistoria --- */
const VF = {
  finalidade: ['Georreferenciamento (SIGEF)', 'CAR', 'Planta e memorial para cartório', 'Retificação de área', 'Desmembramento / remembramento', 'REURB', 'Usucapião (parte técnica)', 'Levantamento topográfico', 'Outro'],
  docs: ['Escritura / matrícula', 'CCIR', 'ITR', 'CAR', 'Título (ITERPA/INCRA)', 'Contrato de compra e venda', 'Recibo / declaração de posse', 'Nenhum documento'],
  uso: ['Residência', 'Pastagem', 'Lavoura', 'Açaí / fruticultura', 'Mata / floresta', 'Várzea / área alagável', 'Curso d’água', 'Comércio / galpão'],
  cercas: ['Toda cercada', 'Parcialmente cercada', 'Sem cerca'],
  marcos: ['Tem marcos', 'Alguns marcos', 'Sem marcos'],
  acesso: ['Estrada de terra', 'Asfalto', 'Ramal', 'Rio / barco'],
};
const vist = () => { try { return JSON.parse(localStorage.getItem('cc_vist_' + PJ.atual()) || '{}'); } catch (e) { return {}; } };
const saveVist = (v) => {
  localStorage.setItem('cc_vist_' + PJ.atual(), JSON.stringify(v));
  // o trabalho ganha o nome do imóvel enquanto ainda tiver o nome automático
  const l = PJ.lista(), p = l.find((x) => x.id === PJ.atual());
  if (p && v.imovel && /^Trabalho \d+$/.test(p.nome)) { p.nome = v.imovel; if (!p.cliente && v.proprietario) p.cliente = v.proprietario; PJ.salvar(l); }
};
function vistLinhas(V) {
  const L2 = [['Imóvel', V.imovel], ['Município', V.municipio], ['Localidade / acesso', [V.localidade, ...(V.acesso || [])].filter(Boolean).join(' · ')], ['Proprietário / possuidor', V.proprietario], ['Contato', V.telefone], ['Nº do CAR', V.car], ['Finalidade', V.finalidade],
    ['Documentos apresentados', (V.docs || []).join(', ')], ['Uso do solo', (V.uso || []).join(', ')], ['Cercas', V.cercas], ['Marcos', V.marcos],
    ['Confrontantes', V.confrontantes], ['Observações', V.obs], ['Vistoria feita por', V.responsavel]];
  return L2.filter(([, v]) => v && String(v).trim());
}
function openVistForm() {
  const V = vist();
  const tx = (k, l, ph = '') => `<label class="lbl">${l}</label><input type="text" data-v="${k}" value="${esc(V[k] || '')}" placeholder="${ph}">`;
  const ta = (k, l, ph = '') => `<label class="lbl">${l}</label><textarea data-v="${k}" placeholder="${ph}">${esc(V[k] || '')}</textarea>`;
  const one = (k, l) => `<label class="lbl">${l}</label><div class="chips">${VF[k].map((o) => `<button class="chipo ${V[k] === o ? 'on' : ''}" data-one="${k}" data-o="${esc(o)}">${o}</button>`).join('')}</div>`;
  const many = (k, l) => `<label class="lbl">${l}</label><div class="chips">${VF[k].map((o) => `<button class="chipo ${(V[k] || []).includes(o) ? 'on' : ''}" data-many="${k}" data-o="${esc(o)}">${o}</button>`).join('')}</div>`;
  openSheet(`<h2>Dados do imóvel</h2><p class="s">Trabalho: <b>${esc(PJ.info().nome)}</b>. Estes dados entram no relatório e no memorial do perímetro deste trabalho.</p>
    ${tx('imovel', 'Denominação do imóvel', 'Ex.: Sítio Boa Esperança, Lote 14')}
    ${tx('municipio', 'Município', 'Ex.: Santa Izabel do Pará')}
    ${tx('localidade', 'Localidade / comunidade', 'Ex.: Ramal do Caraparu, km 3')}
    ${many('acesso', 'Acesso')}
    ${tx('proprietario', 'Proprietário / possuidor')}
    ${tx('telefone', 'Telefone / WhatsApp')}
    ${tx('car', 'Nº do CAR (se o imóvel já tiver)', 'Ex.: PA-1500800-XXXX…')}
    ${one('finalidade', 'Finalidade do serviço')}
    ${many('docs', 'Documentos que o cliente tem')}
    ${many('uso', 'Uso do solo')}
    ${one('cercas', 'Cercas')}
    ${one('marcos', 'Marcos')}
    ${ta('confrontantes', 'Confrontantes', 'Norte: …\nSul: …\nLeste: …\nOeste: …')}
    ${ta('obs', 'Observações')}
    ${tx('responsavel', 'Vistoria feita por', 'Nome e CREA')}
    <div style="height:10px"></div><button class="btn" id="vOk">Pronto</button>`);
  const cur = vist();
  document.querySelectorAll('[data-v]').forEach((el) => el.oninput = () => { cur[el.dataset.v] = el.value; saveVist(cur); });
  document.querySelectorAll('[data-one]').forEach((b) => b.onclick = () => {
    const k = b.dataset.one; cur[k] = cur[k] === b.dataset.o ? '' : b.dataset.o; saveVist(cur);
    document.querySelectorAll(`[data-one="${k}"]`).forEach((x) => x.classList.toggle('on', x.dataset.o === cur[k]));
  });
  document.querySelectorAll('[data-many]').forEach((b) => b.onclick = () => {
    const k = b.dataset.many, arr = new Set(cur[k] || []); arr.has(b.dataset.o) ? arr.delete(b.dataset.o) : arr.add(b.dataset.o);
    cur[k] = [...arr]; saveVist(cur); b.classList.toggle('on', arr.has(b.dataset.o));
  });
  $('#vOk').onclick = () => {
    openList();
    const temPerim = S.features.some((f) => f.type === 'polygon' && !f.app);
    toast(temPerim ? 'Dados salvos' : 'Dados salvos. Próximo passo: o perímetro do imóvel', 3500);
  };
}

/* --- ajustes --- */
function openSettings() {
  const ops = [[5, '5 m (rigoroso)'], [10, '10 m'], [15, '15 m (recomendado)'], [30, '30 m'], [0, 'Sem limite']];
  openSheet(`<h2>Ajustes</h2><h3>Precisão mínima do GPS</h3>
    <p>Pontos e vértices marcados pelo GPS só são aceitos se a precisão estiver dentro deste limite. Marcações no mapa ou na mira não são afetadas.</p>
    ${ops.map(([v, l]) => `<button class="opt ${SET.maxAcc === v ? 'sel' : ''}" data-acc="${v}">${l}</button>`).join('')}
    <h3>Formato das coordenadas</h3>
    <p>Vale para o carimbo das fotos e para o cartão de posição. Exemplo da sua posição atual:</p>
    ${Object.entries(COORD_FMT).map(([k, l]) => {
      const keep = SET.coord; SET.coord = k; const exk = S.gps ? coordLines(S.gps.lat, S.gps.lng) : coordLines(-1.455833, -48.490278); SET.coord = keep;
      return `<button class="opt ${SET.coord === k ? 'sel' : ''}" data-coord="${k}"><div>${l}<small>${exk.map(esc).join('<br>')}</small></div></button>`;
    }).join('')}`);
  document.querySelectorAll('[data-coord]').forEach((b) => b.onclick = () => { SET.coord = b.dataset.coord; saveSet(); if (S.gps) onPos({ coords: { latitude: S.gps.lat, longitude: S.gps.lng, accuracy: S.gps.acc, altitude: S.gps.alt }, timestamp: Date.now() }); openSettings(); toast('Formato salvo'); });
  document.querySelectorAll('[data-acc]').forEach((b) => b.onclick = () => { SET.maxAcc = +b.dataset.acc; saveSet(); openSettings(); toast('Ajuste salvo'); });
}
async function novaVistoria() {
  if (!(await ask('Começar uma nova vistoria? Todas as coletas, fotos e dados do imóvel deste celular serão apagados. Exporte o KMZ e o PDF antes.'))) return;
  for (const f of S.features) { for (const p of f.photos) await DB.del('photos', p); await DB.del('features', f.id); }
  S.features = []; localStorage.removeItem('cc_vist'); drawFeatures(); openList(); toast('Nova vistoria iniciada');
}

/* --- Pré-CAR: liga pelo número do CAR (o Pré-CAR identifica o imóvel pelo recibo/número) --- */
const PRECAR_URL = 'https://pre-car.cartogrimengenharia.com.br/';
function abrirPreCar(f) {
  const V = vist(), car = (V.car || '').trim();
  const area = f ? `${fmt(measure(f.coords, true).area / 10000, 2)} ha` : '';
  openSheet(`<h2>Pré-análise do CAR</h2>
    <p>O Pré-CAR da CARTOGRIM confere o imóvel no CAR de graça. Ele identifica o imóvel pelo <b>número do CAR</b> ou pelo <b>recibo do SICAR / demonstrativo da SEMAS-PA</b> em PDF.</p>
    ${car ? `<div class="item"><div class="s">Número do CAR desta vistoria</div><div class="t" style="word-break:break-all">${esc(car)}</div></div>
      <button class="btn" id="pcCopy">Copiar número e abrir o Pré-CAR</button>`
      : `<label class="lbl">Número do CAR</label><input type="text" id="pcNum" placeholder="Cole aqui, se tiver">
      <div style="height:8px"></div><button class="btn" id="pcSave">Salvar e abrir o Pré-CAR</button>
      <p class="s">Não tem o número? Abra o Pré-CAR e envie o PDF do recibo do CAR.</p>`}
    <button class="btn alt" id="pcOpen">Só abrir o Pré-CAR</button>
    ${f ? `<p class="s">Área coletada neste perímetro: <b>${area}</b>. Compare com a área declarada no CAR: diferença grande pode indicar retificação.</p>` : ''}
    <p class="s">Imóvel sem CAR ou com problema? Procure o órgão ambiental do seu estado, a assistência técnica rural ou um técnico de sua confiança.</p>`);
  const abrir = () => window.open(PRECAR_URL, '_blank');
  const copiar = async (t) => { try { await navigator.clipboard.writeText(t); toast('Número do CAR copiado. É só colar no Pré-CAR.', 3500); } catch (e) {} };
  if ($('#pcCopy')) $('#pcCopy').onclick = async () => { await copiar(car); abrir(); };
  if ($('#pcSave')) $('#pcSave').onclick = async () => {
    const n = $('#pcNum').value.trim(); if (n) { const cur = vist(); cur.car = n; saveVist(cur); await copiar(n); } abrir();
  };
  $('#pcOpen').onclick = abrir;
}


/* ---------------- Meu CAR no mapa (consulta o motor do Pré-CAR) ---------------- */
const PRECAR_API = 'https://precar-nwxflz4s4q-rj.a.run.app';
const carLayer = L.featureGroup().addTo(map);
const CAR_COR = { imovel: '#ffd60a', desmatamento: '#e53935', alerta: '#fb8c00', embargo: '#8e24aa', app_estimada: '#1e88e5', sobreposicao: '#d81b60' };
const CAR_NOME = { imovel: 'Imóvel no CAR', desmatamento: 'Desmatamento após 2008', alerta: 'Alerta de desmatamento recente', embargo: 'Área embargada', app_estimada: 'APP de rio (estimada)', sobreposicao: 'Sobreposição com outro CAR' };
const CAR_CAMADA_DO_ITEM = { desmatamento: ['desmatamento', 'alerta'], embargo: ['embargo'], app: ['app_estimada'], sobreposicao: ['sobreposicao'], reserva_legal: ['imovel'], areas_protegidas: ['imovel'], sigef: ['imovel'] };
const CAR_EXPLICA = {
  desmatamento: 'Tem área desmatada dentro do imóvel depois de julho de 2008. Isso pode exigir a recuperação da área e pode travar crédito rural.',
  embargo: 'Parte do imóvel está embargada por órgão ambiental. Enquanto o embargo existir, essa área não pode ser usada e o banco pode negar crédito.',
  reserva_legal: 'A Reserva Legal declarada no CAR precisa ser conferida. Pode ser erro no cadastro, vegetação que não é floresta ou falta de mata de verdade. Só depois da conferência dá para saber se é preciso recuperar alguma área.',
  app: 'Tem rio ou igarapé no imóvel ou encostado nele. A faixa de mata que a lei protege na beira (APP) muda com a largura do rio, e as bases usadas aqui não confirmam essa largura. Confira no terreno se a largura e a faixa do CAR estão certas.',
  sobreposicao: 'O desenho do seu imóvel entra no desenho de outro CAR. Quase sempre se resolve conferindo as divisas no terreno e corrigindo o CAR.',
  areas_protegidas: 'O imóvel encosta ou entra em Unidade de Conservação, Terra Indígena ou assentamento. Isso precisa de orientação técnica.',
  sigef: 'O imóvel ainda não tem georreferenciamento certificado no INCRA (SIGEF). Pela lei, ele passa a ser exigido para vender ou dividir a terra a partir de 21/10/2029 (Decreto 12.689/2025). Cartório ou banco pode pedir antes.',
};
// Reserva Legal em imóvel de até 4 módulos fiscais (Lei 12.651/2012, art. 67), mesma regra do motor do Pré-CAR
const TXT_ART67 = 'Imóvel de até 4 módulos fiscais: se em 22/07/2008 havia menos vegetação nativa que o percentual da lei, a Reserva Legal é a vegetação que existia nessa data (art. 67). Não pode abrir área nova. Vale se o imóvel já tinha até 4 módulos nessa data.';
const TXT_ART67_SUPRESSAO = 'Imóvel de até 4 módulos fiscais: a Reserva Legal é a vegetação nativa que existia em 22/07/2008 (art. 67). Mas há sinal de desmatamento depois dessa data ou de embargo. A parte desmatada pode ter de ser recuperada, e o imóvel pode perder essa regra.';
const imovelPequeno = (res) => { const m = Number(res?.imovel?.modulos_fiscais); return m > 0 && m <= 4; };
const supressaoDepois2008 = (res) => res?.imovel?.desmatamento_pos_2008_ha > 0 || !!res?.geojson?.embargo;
// 'suspenso', 'cancelado' ou '' (pendente): vem do resumo do motor, porque a situação do imóvel pode chegar em sigla
const situacaoGrave = (it) => (/suspenso|cancelado/i.exec(it?.resumo || '')?.[0] || '').toLowerCase();
const explicaItem = (res, it) => it.id === 'reserva_legal' && imovelPequeno(res) ? (supressaoDepois2008(res) ? TXT_ART67_SUPRESSAO : TXT_ART67) : it.id === 'situacao' && situacaoGrave(it) ? 'Com o CAR suspenso ou cancelado, pode ficar difícil conseguir crédito rural, licença e vender a terra.' : (CAR_EXPLICA[it.id] || it.resumo || '');
const CAR_STATUS = { critico: ['vermelho', 'Precisa de atenção urgente'], atencao: ['laranja', 'Merece atenção'], ok: ['verde', 'Nada encontrado nas bases'] };
let carUlt = null, carPdf = null;
const IC_SOM = '<svg class="ph" viewBox="0 0 256 256"><path d="M160,32.25V223.69a8.29,8.29,0,0,1-3.91,7.18,8,8,0,0,1-9-.56l-65.57-51A4,4,0,0,1,80,176.16V79.84a4,4,0,0,1,1.55-3.15l65.57-51a8,8,0,0,1,10,.16A8.27,8.27,0,0,1,160,32.25ZM60,80H32A16,16,0,0,0,16,96v64a16,16,0,0,0,16,16H60a4,4,0,0,0,4-4V84A4,4,0,0,0,60,80Zm126.77,20.84a8,8,0,0,0-.72,11.3,24,24,0,0,1,0,31.72,8,8,0,1,0,12,10.58,40,40,0,0,0,0-52.88A8,8,0,0,0,186.74,100.84Zm40.89-26.17a8,8,0,1,0-11.92,10.66,64,64,0,0,1,0,85.34,8,8,0,1,0,11.92,10.66,80,80,0,0,0,0-106.66Z"/></svg>';
const toastFim = () => { clearTimeout(toast._t); $('#toast').classList.add('hidden'); };
try { carUlt = JSON.parse(localStorage.getItem('cc_car_ult') || 'null'); } catch (e) { carUlt = null; }

function abrirMeuCar() {
  setTab('btnTools');
  const V = vist(), car = (V.car || carUlt?.imovel?.codigo || '').trim();
  openSheet(`<h2>Meu CAR no mapa</h2>
    <p>Digite o número do CAR (está no recibo do SICAR). O Rumo desenha o imóvel no mapa, mostra onde estão os problemas e explica cada um.</p>
    <label class="lbl" for="mcNum">Número do CAR</label>
    <input type="text" id="mcNum" value="${esc(car)}" placeholder="PA-1500000-XXXXXXXX…" autocomplete="off" autocapitalize="characters" spellcheck="false">
    <div style="height:10px"></div><button class="btn" id="mcIr">Ver no mapa</button>
    ${carUlt ? `<div style="height:8px"></div><button class="btn alt" id="mcUlt">Abrir a última consulta (${esc(carUlt.imovel?.codigo?.slice(0, 18) || '')}…), funciona sem internet</button>` : ''}
    <p class="s">A consulta precisa de internet e pode levar até 1 minuto. Os dados vêm de cópias de bases públicas. O resultado mostra quais foram consultadas e a data de cada uma. É uma pré-análise automática e não substitui a análise do órgão ambiental.</p>
    <button class="opt go ios" id="mcSite"><span class="oi" style="--c:#8e8e93">${IC.doc}</span><div><b>Abrir o site do Pré-CAR</b></div></button>`);
  $('#mcIr').onclick = () => consultarCar($('#mcNum').value);
  $('#mcNum').onkeydown = (e) => { if (e.key === 'Enter') consultarCar($('#mcNum').value); };
  if ($('#mcUlt')) $('#mcUlt').onclick = () => mostrarCar(carUlt);
  $('#mcSite').onclick = () => window.open(PRECAR_URL, '_blank');
}

async function consultarCar(num, depois = mostrarCar) {
  const car = (num || '').trim();
  if (car.length < 10) return toast('Confira o número do CAR: ele começa com a sigla do estado, como PA-1500000-…', 5000);
  if (!navigator.onLine) return toast('Sem internet agora. A consulta do CAR precisa de conexão.', 5000);
  if (depois === mostrarCar) { const V = vist(); if (V.car !== car) { V.car = car; saveVist(V); } }
  closeSheet(); toast('Consultando o CAR… pode levar até 1 minuto', 60000);
  const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), 100000);
  try {
    const r = await fetch(PRECAR_API + '/analise', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ car, prioridades: [] }), signal: ctl.signal });
    clearTimeout(t);
    if (!r.ok) {
      toastFim();
      let msg = ''; try { msg = (await r.json()).detail || ''; } catch (e) {}
      if (r.status === 404) return toast(msg || 'Não achei esse CAR na base do Pará. Confira o número.', 7000);
      if (r.status === 422) return toast(msg || 'Esse número de CAR não está no formato certo.', 7000);
      return toast('O serviço do CAR não respondeu agora. Tente de novo em alguns minutos.', 7000);
    }
    toastFim();
    const res = await r.json();
    const pdf = res.pdf_base64; delete res.pdf_base64;
    carUlt = res; carPdf = pdf || null;
    try { localStorage.setItem('cc_car_ult', JSON.stringify(res)); } catch (e) {}
    depois(res, pdf);
  } catch (e) {
    clearTimeout(t);
    toast(e.name === 'AbortError' ? 'A consulta demorou demais. Tente de novo.' : 'Não consegui consultar o CAR. Confira a internet.', 7000);
  }
}

function carDesenhar(res) {
  carLayer.clearLayers();
  const ordem = ['imovel', 'app_estimada', 'sobreposicao', 'desmatamento', 'alerta', 'embargo'];
  for (const k of ordem) {
    const g = res.geojson?.[k]; if (!g) continue;
    const cor = CAR_COR[k];
    L.geoJSON(g, { style: k === 'imovel' ? { color: cor, weight: 3, fillOpacity: 0.04, dashArray: '8 5' } : { color: cor, weight: 1.5, fillColor: cor, fillOpacity: 0.42 } })
      .bindTooltip(CAR_NOME[k], { sticky: true }).addTo(carLayer);
  }
}

const alturaInicio = () => (modoSimples() ? $('#inicio').offsetHeight : 40);
function carZoom(chaves) {
  const grupo = L.featureGroup();
  for (const k of chaves) { const g = carUlt?.geojson?.[k]; if (g) L.geoJSON(g).addTo(grupo); }
  if (grupo.getLayers().length) { S.follow = false; map.fitBounds(grupo.getBounds(), { paddingTopLeft: [50, 90], paddingBottomRight: [50, 60 + alturaInicio()] }); }
}

// De quando são os dados. Servidor antigo não informa: aí só dá para dizer o dia da consulta.
function basesDe(res) {
  const br = d => String(d || '').split('-').reverse().join('/');
  const b = (Array.isArray(res.bases) ? res.bases : []).filter(x => x && x.nome && /^\d{4}-\d\d-\d\d$/.test(x.data));
  if (!b.length) return `Consulta feita em ${esc(br(res.data))}. As bases públicas podem ser mais antigas que isso.`;
  const velha = b.reduce((a, x) => x.data < a.data ? x : a);
  return `Usamos cópias das bases públicas. A mais antiga é de ${esc(br(velha.data))}. O que mudou depois da cópia não aparece aqui.
    <details class="bases"><summary>Ver a data de cada base</summary><ul>${b.map(x => `<li>${esc(x.nome)}: ${esc(br(x.data))}</li>`).join('')}</ul></details>`;
}
const IC_ITEM = { sobreposicao: IC.poly, desmatamento: IC.toco, reserva_legal: IC.arvore, app: IC.agua, areas_protegidas: IC.escudo };
function mostrarCar(res, pdf) {
  if (pdf === undefined && res === carUlt) pdf = carPdf;
  carDesenhar(res); closeSheet(); carZoom(['imovel']);
  const im = res.imovel || {}, st = CAR_STATUS[res.status_geral] || CAR_STATUS.ok;
  const legenda = Object.keys(CAR_NOME).filter((k) => res.geojson?.[k]).map((k) => `<span class="mcleg"><i style="background:${CAR_COR[k]}"></i>${CAR_NOME[k]}</span>`).join('');
  const itens = (res.itens || []).map((it) => {
    const s = CAR_STATUS[it.status] || CAR_STATUS.ok;
    return `<button class="opt go ios et2" data-ci="${esc(it.id)}">${icSit(s[0], IC_ITEM[it.id] || IC.doc)}<div><b>${esc(it.titulo)}</b><small>${esc(it.resumo || '')}</small></div></button>`;
  }).join('');
  setTimeout(() => openSheet(`<h2>Seu CAR</h2>
    <div class="s" style="word-break:break-all">${esc(im.codigo || '')}</div>
    <div class="mcres"><span class="mcdot" style="background:${COR[st[0]]}"></span><b>${st[1]}</b></div>
    <div class="s">${esc(im.municipio || '')}${im.area_ha ? ` · ${fmt(im.area_ha, 2)} ha` : ''}${im.modulos_fiscais ? ` · ${fmt(im.modulos_fiscais, 1)} módulos fiscais` : ''}${im.situacao ? ` · ${esc(im.situacao)}` : ''}</div>
    <div class="mclegs">${legenda}</div>
    <h3>O que encontramos</h3>${itens}
    ${res.nao_verificado?.length ? `<p class="s">Não deu para verificar: ${esc(res.nao_verificado.join(', '))}.</p>` : ''}
    <h3>Próximo passo</h3>
    ${linha('id="mcGuia"', IC.poly, 'verde', 'Resolver passo a passo')}
    ${linha('id="mcCorr"', IC.pen, 'cinza', 'Ajustar o desenho por conta própria')}
    ${pdf ? linha('id="mcPdf"', IC.down, 'azul', 'Baixar o relatório em PDF') : ''}
    ${linha('id="mcAjuda"', IC.chat, 'whats', 'Enviar a um técnico de confiança')}
    ${linha('id="mcLimpa"', IC.trash, 'cinza', 'Tirar do mapa')}
    <div class="s">${basesDe(res)}</div>
    <p class="s">É uma pré-análise automática. Não substitui a análise do órgão ambiental.</p>`), 350);
  setTimeout(() => {
    document.querySelectorAll('[data-ci]').forEach((b) => b.onclick = () => explicarItemCar(res, b.dataset.ci));
    $('#mcGuia').onclick = () => guiaAbrir(res);
    $('#mcCorr').onclick = () => carParaColeta(res);
    if ($('#mcPdf')) $('#mcPdf').onclick = () => { const a = document.createElement('a'); a.href = 'data:application/pdf;base64,' + pdf; a.download = `pre-analise-${(im.codigo || 'car').slice(0, 20)}.pdf`; a.click(); };
    $('#mcAjuda').onclick = () => {
      const txt = `Olá! Consultei meu CAR no app Rumo e preciso de ajuda para entender o resultado.\nCAR: ${im.codigo || ''}\nMunicípio: ${im.municipio || ''}\nPontos para conferir: ${(res.itens || []).filter((i) => i.status !== 'ok').map((i) => i.titulo).join('; ') || 'nenhum'}`;
      window.open(`https://wa.me/?text=${encodeURIComponent(txt)}`, '_blank');
    };
    $('#mcLimpa').onclick = () => { carLayer.clearLayers(); closeSheet(); };
  }, 400);
}

function numeroDoItem(res, id) {
  const g = res.geojson || {}, im = res.imovel || {};
  if (id === 'reserva_legal' && im.rl_diferenca_80_ha > 0.01 * im.area_ha) return `A Reserva Legal declarada fica ${haTxt(im.rl_diferenca_80_ha)} abaixo de 80% do imóvel. Isso ainda não quer dizer que falta mata.`;
  if (id === 'desmatamento' && im.desmatamento_pos_2008_ha > 0) return `São ${haTxt(im.desmatamento_pos_2008_ha)} desmatados depois de 2008.`;
  if (id === 'embargo' && g.embargo) return `A área embargada tem ${haTxt(areaGeoHa(g.embargo))}.`;
  if (id === 'sobreposicao' && g.sobreposicao) return `A parte que entra no outro CAR tem cerca de ${haTxt(areaGeoHa(g.sobreposicao))}.`;
  if (id === 'app' && g.app_estimada) return `A faixa de APP estimada soma pelo menos ${haTxt(areaGeoHa(g.app_estimada))}.`;
  return '';
}
function explicarItemCar(res, id) {
  const it = (res.itens || []).find((i) => i.id === id); if (!it) return;
  const num = it.status === 'ok' ? '' : numeroDoItem(res, id);
  const s = CAR_STATUS[it.status] || CAR_STATUS.ok;
  const camadas = (CAR_CAMADA_DO_ITEM[id] || []).filter((k) => res.geojson?.[k]);
  openSheet(`<h2>${esc(it.titulo)}</h2>
    <div class="mcres"><span class="mcdot" style="background:${COR[s[0]]}"></span><b>${s[1]}</b></div>
    <p>${esc(it.status === 'ok' ? 'Não encontramos problema nas bases públicas consultadas. Pode haver algo que elas não mostram.' : explicaItem(res, it))}</p>
    ${num ? `<p><b>${esc(num)}</b></p>` : ''}
    ${it.resumo ? `<p class="s">${esc(it.resumo)}</p>` : ''}
    ${(it.detalhes || []).length ? `<h3>Detalhes</h3>${it.detalhes.map((d) => `<p class="s">${esc(d)}</p>`).join('')}` : ''}
    ${it.servico ? `<h3>Como resolver</h3><p>${esc(it.servico)}</p>` : ''}
    ${camadas.length ? linha('id="ciMapa"', IC.map, 'azul', 'Ver no mapa') : ''}
    ${linha('id="ciLer"', IC_SOM, 'roxo', 'Ouvir esta explicação')}
    ${linha('id="ciVolta"', IC.doc, 'cinza', 'Voltar ao resumo')}`);
  if ($('#ciMapa')) $('#ciMapa').onclick = () => { closeSheet(); carZoom(camadas); };
  $('#ciLer').onclick = () => falar(`${it.titulo}. ${it.status === 'ok' ? 'Nada encontrado nas bases públicas consultadas.' : explicaItem(res, it)} ${num} ${it.servico ? 'Como resolver: ' + it.servico : ''}`);
  $('#ciVolta').onclick = () => mostrarCar(res);
}

/* Voz do "Ouvir". O iPhone lista primeiro as vozes Eloquence (Eddy, Flo...), que são robóticas: pegar a primeira voz em português dá errado. */
const VOZ_RUIM = /eloquence|speech\.synthesis\.voice/i, VOZ_RUIM_NOME = /^(eddy|flo|grandma|grandpa|reed|rocko|sandy|shelley)\b/i;
function notaVoz(v) { // maior é melhor; negativa não serve
  const id = `${v.voiceURI || ''} ${v.name || ''}`, l = (v.lang || '').toLowerCase().replace('_', '-');
  if (!/^pt\b/.test(l) || VOZ_RUIM.test(id) || VOZ_RUIM_NOME.test(v.name || '')) return -1;
  const local = v.localService !== false;
  if (!local && !navigator.onLine) return -1;
  const q = /super-?compact/i.test(id) ? 0 : /premium|natural|neural/i.test(id) ? 4 : /enhanced|aprimorad/i.test(id) ? 3 : 1;
  return (l === 'pt-pt' ? 0 : 100) + (local ? 10 : 0) + q + (/luciana/i.test(id) ? 0.5 : 0); // Brasil antes de Portugal; a voz do aparelho antes da que depende de internet
}
function melhorVoz(vozes) {
  const l = [...vozes].map((v) => [notaVoz(v), v]).filter((x) => x[0] >= 0).sort((a, b) => b[0] - a[0]);
  const temBrasil = [...vozes].some((v) => /^pt[-_]br/i.test(v.lang || ''));
  return l.length && (l[0][0] >= 100 || !temBrasil) ? l[0][1] : null; // sem voz boa do Brasil na lista, o sistema escolhe pelo idioma
}
// siglas de medida por extenso, senão a voz soletra
const UNID = { ha: ['hectare', 'hectares'], m: ['metro', 'metros'], cm: ['centímetro', 'centímetros'], km: ['quilômetro', 'quilômetros'] };
const paraVoz = (t) => String(t).replace(/±\s*/g, 'mais ou menos ').replace(/(\d[\d.,]*)\s?(ha|cm|km|m)(?![\p{L}\d²³/])/gu, (_, n, u) => `${n} ${UNID[u][/^[01](,\d+)?$/.test(n) ? 0 : 1]}`);
if ('speechSynthesis' in window) speechSynthesis.getVoices(); // pede a lista cedo: ela chega com atraso
function falar(txt) {
  if (!('speechSynthesis' in window)) return toast('Este aparelho não tem leitura em voz alta.');
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(paraVoz(txt)); u.lang = 'pt-BR'; u.rate = 0.95;
  const v = melhorVoz(speechSynthesis.getVoices());
  if (v) { u.voice = v; u.lang = v.lang.replace('_', '-'); }
  speechSynthesis.speak(u);
}

async function carParaColeta(res) {
  const g = res.geojson?.imovel; if (!g) return toast('Não veio o desenho do imóvel nesta consulta.');
  let polys = g.type === 'Polygon' ? [g.coordinates] : g.type === 'MultiPolygon' ? g.coordinates : [];
  if (!polys.length) return toast('Não consegui ler o desenho do imóvel.');
  carLayer.clearLayers();
  const anel = (p) => p[0].map((c) => [c[1], c[0]]);
  polys = polys.map(anel).sort((x, y) => measure(y, true).area - measure(x, true).area);
  let coords = polys[0];
  if (coords.length > 2 && coords[0][0] === coords.at(-1)[0] && coords[0][1] === coords.at(-1)[1]) coords = coords.slice(0, -1);
  const cod = res.imovel?.codigo || 'CAR';
  const f = { id: uid(), type: 'polygon', name: `CAR ${cod.slice(0, 10)}`, coords, photos: [], note: `Desenho importado do CAR ${cod} (SICAR) para conferência em campo.`, origem: 'CAR (SICAR)', classe: 'imovel', created: Date.now(), proj: PJ.atual() };
  await addFeature(f);
  toast(polys.length > 1 ? 'Perímetro do CAR adicionado (o maior dos polígonos). Toque em Ajustar para mover os vértices.' : 'Perímetro do CAR adicionado às coletas. Toque em Ajustar para mover os vértices.', 6000);
  openItem(f.id);
}

/* ---------------- ajustar vértices no terreno ---------------- */
let editV = null;
function editarVertices(f) {
  closeSheet(); S.follow = false; toastFim(); document.body.classList.add('editando');
  const orig = f.coords.map((c) => [...c]);
  const geom = (f.type === 'polygon' ? L.polygon : L.polyline)(f.coords, { color: '#ffd60a', weight: 3, fillOpacity: 0.12, dashArray: '6 4' }).addTo(map);
  const ic = L.divIcon({ className: 'vhandle', iconSize: [22, 22] });
  const marks = f.coords.map((c, i) => {
    const m = L.marker(c, { icon: ic, draggable: true, keyboard: true, title: `Vértice V${i + 1}` }).addTo(map);
    m.on('drag', () => { f.coords[i] = [m.getLatLng().lat, m.getLatLng().lng]; geom.setLatLngs(f.coords); });
    m.on('dragend', () => atualiza());
    const mover = (ll) => { f.coords[i] = ll; m.setLatLng(ll); geom.setLatLngs(f.coords); atualiza(); };
    m.on('click', () => {
      const g = S.gps;
      openSheet(`<h2>Vértice V${i + 1}</h2><p>Escolha como mover este vértice.</p>
        ${linha('id="vGps"', IC.nav, 'verde', 'Trazer até onde estou', g ? `±${accTxt(g.acc)}` : 'sem GPS')}
        ${linha('id="vToque"', IC.map, 'azul', 'Tocar no mapa onde ele deve ficar')}`);
      $('#vGps').onclick = () => { if (!S.gps) return toast('Sem sinal de GPS agora.'); mover([S.gps.lat, S.gps.lng]); closeSheet(); toast(`V${i + 1} movido para a sua posição.`); };
      $('#vToque').onclick = () => {
        closeSheet(); toast(`Toque no mapa onde o V${i + 1} deve ficar.`, 6000);
        map.once('click', (ev) => { if (editV) { mover([ev.latlng.lat, ev.latlng.lng]); toast(`V${i + 1} movido.`); } });
      };
    });
    return m;
  });
  const bar = document.createElement('div'); bar.className = 'editbar';
  bar.innerHTML = `<b>Ajustar o desenho</b><p>Arraste um canto amarelo. Ou toque nele para escolher o lugar.</p><p id="evSit" role="status" aria-live="polite"></p><div class="row"><button class="btn alt" id="evCancel">Cancelar</button><button class="btn" id="evOk">Concluir</button></div>`;
  document.body.appendChild(bar); document.documentElement.style.setProperty('--edh', bar.offsetHeight + 'px');
  map.fitBounds(L.latLngBounds(f.coords), { paddingTopLeft: [40, 90], paddingBottomRight: [40, bar.offsetHeight + 50], animate: false });
  const sit0 = f.type === 'polygon' ? situacaoCar(f) : null;
  const atualiza = () => {
    if (f.type !== 'polygon') return;
    const ar = measure(f.coords, true).area / 10000, s = situacaoCar(f), partes = [`Área: ${haTxt(ar)}`];
    if (s) partes.push(s.sobreposicao < 0.05 ? (s.naoVisto ? 'Sobreposição não verificada' : sit0.sobreposicao >= 0.05 ? 'Sobreposição resolvida' : 'Sem sobreposição') : `Sobreposição: ${haTxt(s.sobreposicao)}${sit0.sobreposicao >= 0.05 ? ` (antes ${haTxt(sit0.sobreposicao)})` : ''}`);
    if (cruzamentos(f.coords)) partes.push('Linhas cruzando');
    $('#evSit').textContent = partes.join(' · ');
  };
  atualiza(); document.documentElement.style.setProperty('--edh', bar.offsetHeight + 'px');
  const fim = async (salvar) => {
    marks.forEach((m) => m.remove()); geom.remove(); bar.remove(); document.body.classList.remove('editando'); editV = null;
    if (!salvar) f.coords = orig;
    else { await DB.put('features', f); toast(`${f.name}: ${featSummary(f)}`, 5000); if (f.type === 'polygon' && carUlt) setTimeout(() => mostrarConferencia(f), 400); }
    drawFeatures();
  };
  $('#evOk').onclick = () => fim(true); $('#evCancel').onclick = () => fim(false);
  editV = { f, fim };
}



/* ---------------- classe no CAR, conferência e reanálise ---------------- */
function escolherClasse(f) {
  openSheet(`<h2>Classe no CAR</h2><p>O que este polígono representa no cadastro? A cor no mapa muda conforme a classe.</p>
    ${Object.entries(CLASSES).map(([k, c]) => `<button class="opt go ios" data-cl="${k}"><span class="oi" style="--c:${c.cor}">${IC.poly}</span><div><b>${c.nome}</b></div>${f.classe === k ? '<span class="val">Atual</span>' : ''}</button>`).join('')}`);
  document.querySelectorAll('[data-cl]').forEach((b) => b.onclick = async () => { f.classe = b.dataset.cl; await DB.put('features', f); drawFeatures(); openItem(f.id); });
}

// geometria: sobreposição entre desenho e GeoJSON
function poligonosGeo(g) { if (!g) return []; if (g.type === 'Polygon') return [g.coordinates]; if (g.type === 'MultiPolygon') return g.coordinates; if (g.type === 'FeatureCollection') return g.features.flatMap((ft) => poligonosGeo(ft.geometry)); if (g.type === 'Feature') return poligonosGeo(g.geometry); if (g.type === 'GeometryCollection') return g.geometries.flatMap(poligonosGeo); return []; }
// alturas em que o desenho cruza as linhas da outra geometria
function cruzaY(anel, pol, ys, y0, y1) {
  for (let i = 0, j = anel.length - 1; i < anel.length; j = i++) {
    const [ax, ay] = anel[j], bx = anel[i][0] - ax, by = anel[i][1] - ay;
    const xa = Math.min(ax, ax + bx), xb = Math.max(ax, ax + bx), ya = Math.min(ay, ay + by), yb = Math.max(ay, ay + by);
    for (const r of pol) for (let m = 0, n = r.length - 1; m < r.length; n = m++) {
      const p = r[n], q = r[m];
      if (Math.max(p[0], q[0]) < xa || Math.min(p[0], q[0]) > xb || Math.max(p[1], q[1]) < ya || Math.min(p[1], q[1]) > yb) continue;
      const dx = q[0] - p[0], dy = q[1] - p[1], den = bx * dy - by * dx; if (!den) continue;
      const t = ((p[0] - ax) * dy - (p[1] - ay) * dx) / den, u = ((p[0] - ax) * by - (p[1] - ay) * bx) / den;
      if (t >= 0 && t <= 1 && u >= 0 && u <= 1) { const y = ay + t * by; if (y > y0 && y < y1) ys.push(y); }
    }
  }
}
// área comum entre o desenho e outra geometria: soma faixas horizontais entre vértices e cruzamentos
function sobreposicaoHa(coords, geo) {
  const outros = poligonosGeo(geo); if (!outros.length || coords.length < 3) return 0;
  const meu = [coords.map((c) => [c[1], c[0]])];
  const faixaY = (an) => an[0].reduce((b, p) => [Math.min(b[0], p[1]), Math.max(b[1], p[1])], [Infinity, -Infinity]);
  const cortes = (aneis, y) => {
    const xs = [];
    for (const r of aneis) for (let i = 0, j = r.length - 1; i < r.length; j = i++) if ((r[i][1] > y) !== (r[j][1] > y)) xs.push(r[j][0] + (r[i][0] - r[j][0]) * (y - r[j][1]) / (r[i][1] - r[j][1]));
    return xs.sort((p, q) => p - q);
  };
  const a = faixaY(meu); let total = 0;
  for (const pol of outros) {
    const b = faixaY(pol), y0 = Math.max(a[0], b[0]), y1 = Math.min(a[1], b[1]);
    if (!(y1 > y0)) continue;
    const ys = [y0, y1];
    for (let k = 1; k < 50; k++) ys.push(y0 + (y1 - y0) * k / 50);
    cruzaY(meu[0], pol, ys, y0, y1);
    for (const r of [...meu, ...pol]) for (const p of r) if (p[1] > y0 && p[1] < y1) ys.push(p[1]);
    ys.sort((p, q) => p - q);
    for (let k = 1; k < ys.length; k++) {
      const dy = ys[k] - ys[k - 1]; if (dy < 1e-10) continue;
      const y = (ys[k] + ys[k - 1]) / 2, u = cortes(meu, y), v = cortes(pol, y); let w = 0, p = 0, q = 0;
      while (p + 1 < u.length && q + 1 < v.length) {
        w += Math.max(0, Math.min(u[p + 1], v[q + 1]) - Math.max(u[p], v[q]));
        if (u[p + 1] < v[q + 1]) p += 2; else q += 2;
      }
      total += w * dy * Math.cos(y * Math.PI / 180);
    }
  }
  return total * 111320 * 110540 / 10000;
}
function areaGeoHa(geo) { return poligonosGeo(geo).reduce((s, pol) => s + Math.max(0, measure(pol[0].map((c) => [c[1], c[0]]), true).area - pol.slice(1).reduce((t, r) => t + measure(r.map((c) => [c[1], c[0]]), true).area, 0)), 0) / 10000; }
function cruzamentos(coords) {
  const n = coords.length, p = coords.map((c) => [c[1], c[0]]);
  const ori = (a, b, c) => Math.sign((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]));
  let k = 0;
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
    if (j === i + 1 || (i === 0 && j === n - 1)) continue;
    const a = p[i], b = p[(i + 1) % n], c = p[j], d = p[(j + 1) % n];
    if (ori(a, b, c) * ori(a, b, d) < 0 && ori(c, d, a) * ori(c, d, b) < 0) k++;
  }
  return k;
}
const haTxt = (v) => `${fmt(v, v < 10 ? 2 : 1)} ha`;

// situação do perímetro frente à última consulta do CAR (usada no ajuste e na conferência)
function situacaoCar(f) {
  if (!carUlt || f.type !== 'polygon') return null;
  const g = carUlt.geojson || {}, c = carUlt.conferencia, r = {};
  // o motor novo manda os vizinhos inteiros numa faixa em volta do imóvel; o antigo, só o trecho dentro do desenho original
  const meu = { type: 'Polygon', coordinates: [f.coords.map((p) => [p[1], p[0]])] }, propria = sobreposicaoHa(f.coords, meu);
  const area = measure(f.coords, true).area / 10000, folga = Math.max(0.05, area * 0.005);
  const ajuste = propria > 0 ? area / propria : 1, foraDe = (geo) => Math.max(0, propria - sobreposicaoHa(f.coords, geo)) * ajuste;
  r.sobreposicao = sobreposicaoHa(f.coords, c ? c.vizinhos : g.sobreposicao) * ajuste;
  r.naoVisto = foraDe(c ? c.area : g.imovel); if (r.naoVisto <= folga) r.naoVisto = 0;
  r.areaNova = foraDe(g.imovel); if (r.areaNova <= folga) r.areaNova = 0;
  r.mesmoImovel = r.areaNova < area * 0.99;
  if (g.embargo) r.embargo = sobreposicaoHa(f.coords, g.embargo);
  if (g.desmatamento) r.desmatamento = sobreposicaoHa(f.coords, g.desmatamento);
  return r;
}

function conferencia(f) {
  const m = measure(f.coords, true), areaHa = m.area / 10000, itens = [];
  const add = (st, titulo, txt) => itens.push({ st, titulo, txt });
  add(f.coords.length >= 3 && areaHa > 0 ? 'ok' : 'critico', 'Polígono fechado', f.coords.length >= 3 ? `${f.coords.length} vértices e ${haTxt(areaHa)}.` : 'São precisos pelo menos 3 vértices.');
  const k = cruzamentos(f.coords);
  add(k ? 'critico' : 'ok', 'Linhas sem cruzamento', k ? `O desenho cruza ${k === 1 ? 'uma vez' : k + ' vezes'} sobre ele mesmo (forma de "8"). O SICAR recusa. Ajuste a ordem ou a posição dos vértices.` : 'Nenhuma linha do perímetro cruza outra.');
  const ref = carUlt?.imovel?.area_ha;
  if (ref) {
    const dif = (areaHa - ref) / ref * 100;
    add(Math.abs(dif) <= 5 ? 'ok' : 'atencao', 'Área parecida com a do CAR', `CAR: ${haTxt(ref)}. Desenho: ${haTxt(areaHa)} (${dif >= 0 ? '+' : ''}${fmt(dif, 1)}%). ${Math.abs(dif) > 5 ? 'Diferença grande costuma pedir justificativa e documento do imóvel.' : ''}`);
  } else add('atencao', 'Área parecida com a do documento', 'Sem consulta do CAR para comparar. Confira com a área da matrícula ou do título.');
  const s = situacaoCar(f);
  if (s) {
    const ruido = s.sobreposicao / areaHa <= 0.01, faltou = s.naoVisto ? ` Não deu para verificar ${haTxt(s.naoVisto)} do desenho, que ficam fora da área consultada.` : '';
    if (s.sobreposicao >= 0.05 && !ruido) add('atencao', 'Sobreposição com outro CAR', `O desenho entra ${haTxt(s.sobreposicao)} em outro CAR. Confira a divisa com o vizinho.${faltou}`);
    else if (s.naoVisto) add('atencao', 'Sobreposição não verificada', `${faltou.trim()} Pode haver outro CAR ali: confira a divisa na camada de imóveis do CAR.`);
    else add('ok', 'Sem sobreposição relevante com outro CAR', s.sobreposicao >= 0.05 ? `Entra ${haTxt(s.sobreposicao)} em outro CAR, menos de 1% do imóvel. Costuma ser diferença de desenho.` : 'O desenho não entra em outro imóvel na base consultada.');
    if (s.areaNova && s.mesmoImovel) add('atencao', 'Área nova no desenho', `${haTxt(s.areaNova)} estão fora do desenho original do CAR. Embargo e desmatamento não foram verificados nessa parte.`);
    if (s.embargo !== undefined && s.embargo >= 0.05) add('atencao', 'Área embargada dentro do imóvel', `${haTxt(s.embargo)} de embargo dentro do desenho. Corrigir o perímetro não tira o embargo: isso se resolve no órgão que embargou.`);
    if (s.desmatamento !== undefined && s.desmatamento >= 0.05) add('atencao', 'Desmatamento após 2008', `${haTxt(s.desmatamento)} dentro do desenho. Pode exigir recuperação da área (PRA).`);
  }
  conferenciaGuia(f, add);
  const doTrab = S.features.filter((x) => x.type === 'polygon' && x.id !== f.id && (x.proj || null) === (f.proj || null));
  const soma = (cl) => doTrab.filter((x) => x.classe === cl || (cl === 'app' && x.app)).reduce((t, x) => t + measure(x.coords, true).area / 10000, 0);
  const rl = soma('rl'), app = soma('app'), veg = soma('veg');
  const peq = s && s.mesmoImovel && imovelPequeno(carUlt), suprimiu = peq && supressaoDepois2008(carUlt);
  if (rl > 0) {
    const pc = rl / areaHa * 100;
    if (peq) add(suprimiu ? 'atencao' : 'ok', 'Reserva Legal desenhada', `${haTxt(rl)}, ${fmt(pc, 1)}% do imóvel. ${suprimiu ? TXT_ART67_SUPRESSAO : TXT_ART67}`);
    else add(pc >= 80 ? 'ok' : 'atencao', 'Reserva Legal desenhada', `${haTxt(rl)}, ${fmt(pc, 1)}% do imóvel. Em área de floresta na Amazônia Legal a lei pede 80%; com zoneamento (ZEE) pode cair para 50%. ${carUlt?.imovel?.modulos_fiscais && s?.mesmoImovel ? '' : 'Imóvel de até 4 módulos fiscais tem regra própria (art. 67). '}Confira a regra do seu município.`);
  } else if (s?.mesmoImovel && carUlt?.imovel?.rl_diferenca_80_ha > 0.01 * carUlt.imovel.area_ha) add('atencao', 'Reserva Legal', `No CAR, a Reserva Legal declarada fica ${haTxt(carUlt.imovel.rl_diferenca_80_ha)} abaixo de 80% do imóvel. Confira com um técnico se falta mata ou se é a declaração. Desenhe a RL com a classe "Reserva Legal".`);
  else if (peq) add('atencao', 'Reserva Legal', `Nenhum polígono marcado como Reserva Legal neste trabalho. ${suprimiu ? TXT_ART67_SUPRESSAO : TXT_ART67} Se havia vegetação nessa data, desenhe e marque a classe.`);
  else add('atencao', 'Reserva Legal', 'Nenhum polígono marcado como Reserva Legal neste trabalho. Se for cadastrar a RL, desenhe e marque a classe.');
  add(app > 0 ? 'ok' : 'atencao', 'APP de rios e nascentes', app > 0 ? `${haTxt(app)} de APP marcada neste trabalho.` : 'Nenhuma APP marcada. Se houver rio, igarapé ou nascente no imóvel, gere a faixa de APP pela margem.');
  if (veg > 0) add('ok', 'Vegetação nativa', `${haTxt(veg)} marcada.`);
  return itens;
}

function mostrarConferencia(f) {
  toastFim();
  const itens = conferencia(f), nCrit = itens.filter((i) => i.st === 'critico').length, nAt = itens.filter((i) => i.st === 'atencao').length;
  const st = nCrit ? CAR_STATUS.critico : nAt ? CAR_STATUS.atencao : CAR_STATUS.ok;
  openSheet(`<h2>Conferir antes de enviar</h2>
    <div class="mcres"><span class="mcdot" style="background:${COR[st[0]]}"></span><b>${nCrit ? `${nCrit} ${nCrit > 1 ? 'erros impedem' : 'erro impede'} o envio` : nAt ? `Pode exportar. ${nAt} ${nAt > 1 ? 'pontos merecem' : 'ponto merece'} atenção` : 'Tudo certo para exportar'}</b></div>
    ${itens.map((i) => `<div class="chk"><span class="mcdot" style="background:${COR[CAR_STATUS[i.st][0]]}"></span><div><b>${esc(i.titulo)}</b><small>${esc(i.txt)}</small></div></div>`).join('')}
    <div style="height:10px"></div>
    ${nCrit ? linha('id="cfAjus"', IC.poly, 'verde', 'Ajustar o desenho') : ''}
    ${linha('id="cfExp"', IC.down, nCrit ? 'cinza' : 'azul', nCrit ? 'Exportar mesmo assim' : 'Exportar para o SICAR')}
    ${linha('id="cfLer"', IC_SOM, 'roxo', 'Ouvir a conferência')}
    <p class="s">Conferência automática feita no celular, sem internet. Não substitui a análise do órgão ambiental.</p>`);
  if ($('#cfAjus')) $('#cfAjus').onclick = () => editarVertices(f);
  $('#cfExp').onclick = () => exportarSicar(f, true);
  $('#cfLer').onclick = () => falar(itens.map((i) => `${i.titulo}. ${i.txt}`).join(' '));
  document.body.classList.add('semnav');
}

/* ---------------- shapefile para o SICAR (retificação) ---------------- */
const PRJ_SIRGAS = 'GEOGCS["GCS_SIRGAS_2000",DATUM["D_SIRGAS_2000",SPHEROID["GRS_1980",6378137.0,298.257222101]],PRIMEM["Greenwich",0.0],UNIT["Degree",0.0174532925199433]]';
function asciiDbf(s, n) { return (s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^\x20-\x7e]/g, '').slice(0, n); }
function shpPoligonos(lista) {
  const recs = lista.map((coords) => {
    let pts = coords.map((c) => [c[1], c[0]]);
    let a2 = 0; for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; a2 += p[0] * q[1] - q[0] * p[1]; }
    if (a2 > 0) pts.reverse();
    pts.push([...pts[0]]);
    const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
    return { pts, box: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)], bytes: 44 + 4 + 16 * pts.length };
  });
  const box = recs.reduce((b, r) => [Math.min(b[0], r.box[0]), Math.min(b[1], r.box[1]), Math.max(b[2], r.box[2]), Math.max(b[3], r.box[3])], [Infinity, Infinity, -Infinity, -Infinity]);
  const tam = 100 + recs.reduce((s, r) => s + 8 + r.bytes, 0), tamx = 100 + 8 * recs.length;
  const cab = (dv, words) => { dv.setInt32(0, 9994); dv.setInt32(24, words); dv.setInt32(28, 1000, true); dv.setInt32(32, 5, true); box.forEach((v, i) => dv.setFloat64(36 + 8 * i, v, true)); };
  const shp = new ArrayBuffer(tam), d = new DataView(shp), shx = new ArrayBuffer(tamx), dx = new DataView(shx);
  cab(d, tam / 2); cab(dx, tamx / 2);
  let o = 100;
  recs.forEach((r, n) => {
    dx.setInt32(100 + 8 * n, o / 2); dx.setInt32(104 + 8 * n, r.bytes / 2);
    d.setInt32(o, n + 1); d.setInt32(o + 4, r.bytes / 2); o += 8;
    d.setInt32(o, 5, true); r.box.forEach((v, i) => d.setFloat64(o + 4 + 8 * i, v, true));
    d.setInt32(o + 36, 1, true); d.setInt32(o + 40, r.pts.length, true); d.setInt32(o + 44, 0, true); o += 48;
    r.pts.forEach((p) => { d.setFloat64(o, p[0], true); d.setFloat64(o + 8, p[1], true); o += 16; });
  });
  return { shp, shx };
}
function dbfRegistros(campos, linhas) {
  const recLen = 1 + campos.reduce((s, c) => s + c[2], 0), hdLen = 32 + 32 * campos.length + 1;
  const buf = new Uint8Array(hdLen + recLen * linhas.length + 1), dv = new DataView(buf.buffer), hoje = new Date();
  buf[0] = 3; buf[1] = hoje.getFullYear() - 1900; buf[2] = hoje.getMonth() + 1; buf[3] = hoje.getDate();
  dv.setUint32(4, linhas.length, true); dv.setUint16(8, hdLen, true); dv.setUint16(10, recLen, true);
  campos.forEach((c, i) => { const b = 32 + 32 * i; for (let k = 0; k < c[0].length; k++) buf[b + k] = c[0].charCodeAt(k); buf[b + 11] = c[1].charCodeAt(0); buf[b + 16] = c[2]; buf[b + 17] = c[3]; });
  buf[hdLen - 1] = 0x0d;
  let o = hdLen;
  linhas.forEach((v) => {
    buf[o++] = 0x20;
    campos.forEach((c, i) => {
      const s = c[1] === 'N' ? Number(v[i]).toFixed(c[3]).padStart(c[2]).slice(-c[2]) : asciiDbf(String(v[i] ?? ''), c[2]).padEnd(c[2]);
      for (let k = 0; k < c[2]; k++) buf[o++] = s.charCodeAt(k);
    });
  });
  buf[o] = 0x1a;
  return buf;
}
function shpPoligono(coords) {
  // anel externo em sentido horário (regra do shapefile), fechado, em graus SIRGAS 2000 (lon, lat)
  let pts = coords.map((c) => [c[1], c[0]]);
  let a2 = 0; for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; a2 += p[0] * q[1] - q[0] * p[1]; }
  if (a2 > 0) pts.reverse();
  pts.push([...pts[0]]);
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
  const box = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
  const np = pts.length, conteudo = 44 + 4 + 16 * np, tam = 100 + 8 + conteudo;
  const cab = (dv, words) => {
    dv.setInt32(0, 9994); dv.setInt32(24, words); dv.setInt32(28, 1000, true); dv.setInt32(32, 5, true);
    box.forEach((v, i) => dv.setFloat64(36 + 8 * i, v, true));
  };
  const shp = new ArrayBuffer(tam), d = new DataView(shp); cab(d, tam / 2);
  let o = 100; d.setInt32(o, 1); d.setInt32(o + 4, conteudo / 2); o += 8;
  d.setInt32(o, 5, true); box.forEach((v, i) => d.setFloat64(o + 4 + 8 * i, v, true));
  d.setInt32(o + 36, 1, true); d.setInt32(o + 40, np, true); d.setInt32(o + 44, 0, true); o += 48;
  pts.forEach((p) => { d.setFloat64(o, p[0], true); d.setFloat64(o + 8, p[1], true); o += 16; });
  const shx = new ArrayBuffer(108), dx = new DataView(shx); cab(dx, 54); dx.setInt32(100, 50); dx.setInt32(104, conteudo / 2);
  return { shp, shx };
}
function dbfUmRegistro(campos) {
  // campos: [nome, tipo 'C'|'N', tamanho, decimais, valor]
  const recLen = 1 + campos.reduce((s, c) => s + c[2], 0), hdLen = 32 + 32 * campos.length + 1;
  const buf = new Uint8Array(hdLen + recLen + 1), dv = new DataView(buf.buffer), hoje = new Date();
  buf[0] = 3; buf[1] = hoje.getFullYear() - 1900; buf[2] = hoje.getMonth() + 1; buf[3] = hoje.getDate();
  dv.setUint32(4, 1, true); dv.setUint16(8, hdLen, true); dv.setUint16(10, recLen, true);
  campos.forEach((c, i) => {
    const b = 32 + 32 * i; for (let k = 0; k < c[0].length; k++) buf[b + k] = c[0].charCodeAt(k);
    buf[b + 11] = c[1].charCodeAt(0); buf[b + 16] = c[2]; buf[b + 17] = c[3];
  });
  buf[hdLen - 1] = 0x0d;
  let o = hdLen; buf[o++] = 0x20;
  for (const c of campos) {
    let s = c[1] === 'N' ? Number(c[4]).toFixed(c[3]).padStart(c[2]).slice(-c[2]) : asciiDbf(String(c[4] ?? ''), c[2]).padEnd(c[2]);
    for (let k = 0; k < c[2]; k++) buf[o++] = s.charCodeAt(k);
  }
  buf[o] = 0x1a;
  return buf;
}
async function exportarSicar(f, conferido) {
  if (f.type !== 'polygon' || f.coords.length < 3) return toast('Escolha um perímetro (polígono) com pelo menos 3 vértices.');
  if (!conferido) return mostrarConferencia(f);
  const m = measure(f.coords, true);
  const base = asciiDbf(`${nomeArq()}-${f.name}`, 60).replace(/[^A-Za-z0-9_-]+/g, '_') || 'imovel';
  const z = new JSZip();
  const grava = (nome, lista, classe) => {
    const { shp, shx } = shpPoligonos(lista.map((x) => x.coords));
    const dbf = dbfRegistros([['NOME', 'C', 60, 0], ['CLASSE', 'C', 30, 0], ['AREA_HA', 'N', 16, 4], ['PERIM_M', 'N', 16, 2]],
      lista.map((x) => { const mm = measure(x.coords, true); return [x.name, classe, mm.area / 10000, mm.per]; }));
    z.file(`${nome}.shp`, shp); z.file(`${nome}.shx`, shx); z.file(`${nome}.dbf`, dbf); z.file(`${nome}.prj`, PRJ_SIRGAS); z.file(`${nome}.cpg`, 'ASCII');
  };
  grava(`${base}_AREA_IMOVEL`, [f], 'AREA_IMOVEL');
  const outros = S.features.filter((x) => x.type === 'polygon' && x.id !== f.id && x.coords.length >= 3 && (x.proj || null) === (f.proj || null) && (x.app || (x.classe && x.classe !== 'imovel')));
  const porClasse = {};
  outros.forEach((x) => { const k = x.app ? 'app' : x.classe; (porClasse[k] = porClasse[k] || []).push(x); });
  Object.entries(porClasse).forEach(([k, lista]) => grava(`${base}_${CLASSES[k].shp}`, lista, CLASSES[k].shp));
  const camadas = ['Área do imóvel', ...Object.keys(porClasse).map((k) => CLASSES[k].nome)];
  download(await z.generateAsync({ type: 'blob', mimeType: 'application/zip' }), `${base}-SICAR.zip`);
  openSheet(`<h2>Arquivo para o SICAR</h2>
    <p>Baixei o perímetro de <b>${esc(f.name)}</b> (${fmt(m.area / 10000, 4)} ha) em shapefile, coordenadas geográficas SIRGAS 2000. Camadas no arquivo: ${esc(camadas.join(', '))}.</p>
    <h3>Como usar na retificação</h3>
    <p class="s">1. No Módulo de Cadastro do SICAR, abra o cadastro do imóvel para retificar.<br>2. Na etapa Geo, escolha importar o arquivo e selecione o .zip (ou o .shp de dentro dele) como Área do Imóvel.<br>3. Confira as demais camadas (APP, Reserva Legal, uso do solo) antes de gravar e enviar.</p>
    ${carUlt?.geojson?.embargo ? '<div class="warn">Há área embargada neste CAR. Nesse caso a retificação não é direta: peça a liberação na aba Retificação da Central do Proprietário/Possuidor.</div><div style="height:10px"></div>' : ''}
    <div class="warn">O CAR é autodeclaratório, mas o GPS do celular erra alguns metros. Antes de enviar, confira o perímetro com precisão adequada, de preferência com receptor GNSS. Mudanças grandes de área podem ser questionadas pelo órgão.</div>
    <p class="s">Precisa de ajuda? Procure o órgão ambiental do seu estado, a assistência técnica rural, o sindicato ou um técnico de sua confiança. Eles também informam se o seu caso exige responsável técnico.</p>`);
}

/* --- memorial descritivo preliminar --- */
function memorialText(f) {
  const V = vist(), cs = f.coords, m = measure(cs, true), z = m.zone, mc = z * 6 - 183;
  const U = cs.map((c) => toUTM(c[0], c[1], z));
  const co = (i) => `V${i + 1}, de coordenadas N ${fmt(U[i].n, 2)} m e E ${fmt(U[i].e, 2)} m`;
  const az = (i, j) => (Math.atan2(U[j].e - U[i].e, U[j].n - U[i].n) * 180 / Math.PI + 360) % 360;
  const dist = (i, j) => Math.hypot(U[j].e - U[i].e, U[j].n - U[i].n);
  const cab = [`Imóvel: ${V.imovel || f.name}`, V.municipio ? `Município: ${V.municipio}${/[/-]\s*[A-Za-z]{2}\s*$/.test(V.municipio) ? '' : ((f.car || V.car || '').trim().match(/^([A-Z]{2})-?\d{7}/i) || []).slice(1).map((u) => '/' + u.toUpperCase()).join('')}` : '', V.proprietario ? `Proprietário/possuidor: ${V.proprietario}` : '', `Área: ${fmt(m.area / 10000, 4)} ha (${fmt(m.area, 2)} m²)  ·  Perímetro: ${fmt(m.per, 2)} m`].filter(Boolean).join('\n');
  // sentido horário, sem renumerar: se foi coletado no anti-horário, percorre V1, Vn, Vn-1…
  const n = cs.length, ccw = isCCW(cs);
  const ordem = ccw ? [0, ...Array.from({ length: n - 1 }, (_, k) => n - 1 - k)] : [...Array(n).keys()];
  const confDe = (i, j) => { const k = (j === (i + 1) % n) ? i : j; return f.conf?.[k] || '________________'; }; // lado i–j
  let t = `Inicia-se a descrição deste perímetro no vértice ${co(0)}`;
  for (let k = 0; k < n; k++) {
    const i = ordem[k], j = ordem[(k + 1) % n];
    t += `; deste, segue confrontando com ${confDe(i, j)}, com azimute de ${dms(az(i, j))} e distância de ${fmt(dist(i, j), 2)} m, até o vértice ${j === 0 ? 'V1, ponto inicial da descrição deste perímetro' : co(j)}`;
  }
  t += '.';
  const rod = `Todas as coordenadas aqui descritas estão georreferenciadas ao Sistema Geodésico Brasileiro, tendo como datum o SIRGAS 2000, e encontram-se representadas no Sistema UTM, fuso ${z}S, Meridiano Central ${Math.abs(mc)}° WGr. Todos os azimutes e distâncias, área e perímetro foram calculados no plano de projeção UTM.`;
  const aviso = 'DOCUMENTO PRELIMINAR, gerado com coordenadas de GNSS de celular (precisão métrica), apenas para conferência e orçamento. Não tem validade para registro, retificação de matrícula, certificação no SIGEF ou demarcação, que exigem levantamento com receptor GNSS e ART de profissional habilitado.';
  return `${cab}\n\n${t}\n\n${rod}\n\n${aviso}`;
}
function showMemorial(f) {
  const t = memorialText(f);
  openSheet(`<h2>Memorial preliminar</h2><div class="memo">${esc(t).replace(/\n/g, '<br>')}</div>
    <div style="height:10px"></div><div class="row"><button class="btn" id="mCopy">Copiar texto</button><button class="btn alt" id="mBack">Voltar</button></div>`);
  $('#mCopy').onclick = async () => { try { await navigator.clipboard.writeText(t); toast('Memorial copiado'); } catch (e) { toast('Não consegui copiar; selecione o texto e copie'); } };
  $('#mBack').onclick = () => openItem(f.id);
}


/* ================= ferramentas: calculadora, APP/RL, GNSS externo ================= */
const accTxt = (a) => (a == null ? '' : a < 1 ? `${Math.max(1, Math.round(a * 100))} cm` : `${Math.round(a)} m`);
const zonaPadrao = () => (S.gps ? utmZone(S.gps.lng) : 22);

/* lê coordenada digitada: decimal, GMS ou UTM (E N) */
function parseCoord(t, zona) {
  if (!t) return null; t = t.trim();
  const temGMS = /[°º'’′"”″]/.test(t) || /\d\s+\d+\s+\d+([,.]\d+)?\s*[NSLOEW]/i.test(t);
  if (temGMS) {
    const partes = t.toUpperCase().match(/[^NSLOEW]+[NSLOEW]/g);
    const um = (s) => {
      const hem = s.slice(-1), ns = (s.slice(0, -1).match(/\d+(?:[,.]\d+)?/g) || []).map((x) => +x.replace(',', '.'));
      const v = (ns[0] || 0) + (ns[1] || 0) / 60 + (ns[2] || 0) / 3600;
      return { v: /[SOW]/.test(hem) ? -v : v, eixo: /[NS]/.test(hem) ? 'lat' : 'lng' };
    };
    if (partes?.length === 2) { const a = um(partes[0]), b = um(partes[1]); const lat = a.eixo === 'lat' ? a.v : b.v, lng = a.eixo === 'lng' ? a.v : b.v; if (Math.abs(lat) <= 90 && Math.abs(lng) <= 180) return { lat, lng }; }
    return null;
  }
  const nums = (t.match(/-?\d[\d.]*(?:,\d+)?|-?\d+/g) || []).map(numBR).filter((x) => !isNaN(x));
  if (nums.length < 2) return null;
  let [a, b] = nums.slice(-2);
  if (Math.abs(a) <= 90 && Math.abs(b) <= 180 && Math.abs(a) < 1000 && Math.abs(b) < 1000) return { lat: a, lng: b };
  if (a > 1000 && b > 1000) { const e = Math.min(a, b), n = Math.max(a, b); const r = fromUTM(e, n, zona || zonaPadrao(), true); return { ...r, utm: { e, n } }; }
  return null;
}
function parseAz(t) {
  if (!t) return NaN; const ns = (t.match(/\d+(?:[,.]\d+)?/g) || []).map((x) => +x.replace(',', '.'));
  if (!ns.length) return NaN; return ((ns[0] + (ns[1] || 0) / 60 + (ns[2] || 0) / 3600) % 360);
}
function rumo(az) {
  const q = az < 90 ? ['N', 'E', az] : az < 180 ? ['S', 'E', 180 - az] : az < 270 ? ['S', 'O', az - 180] : ['N', 'O', 360 - az];
  return `${q[0]} ${dms(q[2])} ${q[1]}`;
}
function coordBloco(p) {
  const u = toUTM(p.lat, p.lng);
  return `<div class="memo" style="font-family:var(--fm);font-size:12.5px;line-height:1.6">
    ${p.lat.toFixed(7)}, ${p.lng.toFixed(7)}<br>${gms(p.lat, 'N', 'S')}  ${gms(p.lng, 'L', 'O')}<br>UTM ${u.zone}${u.hemi}  E ${fc(u.e, 3)}  N ${fc(u.n, 3)}</div>`;
}
const campoCoord = (id, ph) => `<div style="display:flex;gap:6px"><input type="text" id="${id}" placeholder="${ph}" style="flex:1"><button class="mini" data-gps="${id}">GPS</button></div>`;
function ligaGPS() {
  document.querySelectorAll('[data-gps]').forEach((b) => b.onclick = () => {
    if (!S.gps) return toast('Aguardando GPS'); $('#' + b.dataset.gps).value = `${S.gps.lat.toFixed(7)}, ${S.gps.lng.toFixed(7)}`; $('#' + b.dataset.gps).dispatchEvent(new Event('input'));
  });
}
async function salvarPonto(p, nome, origem) {
  const f = { id: uid(), type: 'point', cat: 'ref', name: nome, coords: [[p.lat, p.lng]], origem, acc: null, created: Date.now(), note: '', photos: [] };
  S.features.push(f); await DB.put('features', f); drawFeatures(); toast(`${nome} salvo`); return f;
}

function openCalc(aba = 'conv') {
  const abas = [['conv', 'Converter'], ['azd', 'Azimute e distância'], ['irr', 'Irradiação'], ['area', 'Área por coordenadas']];
  const z = zonaPadrao();
  let corpo = '';
  if (aba === 'conv') corpo = `<p class="s">Digite em graus decimais (-1,32 -48,43), em graus/minutos/segundos (1°19'12" S 48°25'49" O) ou em UTM (E N).</p>
    ${campoCoord('cA', 'Coordenada')}<label class="lbl">Fuso UTM (para coordenadas UTM digitadas)</label><input type="text" id="cZ" value="${z}" inputmode="numeric">
    <div id="cOut"></div>`;
  if (aba === 'azd') corpo = `<p class="s">Azimute (a partir do norte, sentido horário) e distância no plano UTM SIRGAS 2000.</p>
    <label class="lbl">Ponto de partida (A)</label>${campoCoord('cA', 'Coordenada de A')}<label class="lbl">Ponto de chegada (B)</label>${campoCoord('cB', 'Coordenada de B')}
    <label class="lbl">Fuso UTM</label><input type="text" id="cZ" value="${z}" inputmode="numeric"><div id="cOut"></div>`;
  if (aba === 'irr') corpo = `<p class="s">Calcula um ponto a partir de outro, com azimute e distância. Útil para locar marco ou conferir medida de trena.</p>
    <label class="lbl">Ponto de partida</label>${campoCoord('cA', 'Coordenada')}
    <div class="row"><div style="flex:1"><label class="lbl">Azimute</label><input type="text" id="cAz" placeholder="92°20'07&quot;"></div><div style="flex:1"><label class="lbl">Distância (m)</label><input type="text" id="cD" inputmode="decimal" placeholder="55,72"></div></div>
    <label class="lbl">Fuso UTM</label><input type="text" id="cZ" value="${z}" inputmode="numeric"><div id="cOut"></div>`;
  if (aba === 'area') corpo = `<p class="s">Cole as coordenadas, um vértice por linha, em UTM (E N) ou geográficas (lat long). Pode ter o nome do vértice antes.</p>
    <textarea id="cTx" style="min-height:130px;font-family:var(--fm);font-size:12px" placeholder="V1 785930,92 9853952,31&#10;V2 785986,60 9853950,04&#10;V3 785992,12 9853902,46"></textarea>
    <label class="lbl">Fuso UTM</label><input type="text" id="cZ" value="${z}" inputmode="numeric"><div id="cOut"></div>`;
  openSheet(`<h2>Calculadora geodésica</h2><div class="chips">${abas.map(([k, l]) => `<button class="chipo ${k === aba ? 'sel' : ''}" data-ab="${k}">${l}</button>`).join('')}</div>${corpo}
    <p class="s" style="margin-top:10px">SIRGAS 2000. Cálculos no plano UTM, como no memorial.</p>`);
  document.querySelectorAll('[data-ab]').forEach((b) => b.onclick = () => openCalc(b.dataset.ab));
  ligaGPS();
  const out = $('#cOut'), zz = () => parseInt($('#cZ').value) || z;
  const calc = () => {
    if (aba === 'conv') {
      const p = parseCoord($('#cA').value, zz()); if (!p) { out.innerHTML = ''; return; }
      out.innerHTML = coordBloco(p) + `<div class="row"><button class="btn alt" id="oGo">Ir até lá</button><button class="btn alt" id="oSv">Salvar ponto</button></div>`;
      $('#oGo').onclick = () => startGoto(p.lat, p.lng, 'Ponto calculado');
      $('#oSv').onclick = async () => { const n = await ask('Nome do ponto:', 'P-calc'); if (n) salvarPonto(p, n, 'Calculadora (coordenada digitada)'); };
    }
    if (aba === 'azd') {
      const a = parseCoord($('#cA').value, zz()), b = parseCoord($('#cB').value, zz()); if (!a || !b) { out.innerHTML = ''; return; }
      const zona = utmZone(a.lng), ua = toUTM(a.lat, a.lng, zona), ub = toUTM(b.lat, b.lng, zona);
      const az = (Math.atan2(ub.e - ua.e, ub.n - ua.n) * 180 / Math.PI + 360) % 360, d = Math.hypot(ub.e - ua.e, ub.n - ua.n);
      out.innerHTML = `<div class="memo" style="font-family:var(--fm);font-size:13px;line-height:1.7">Azimute A→B: ${dms(az)} (${fc(az, 4)}°)<br>Rumo: ${rumo(az)}<br>Azimute B→A: ${dms((az + 180) % 360)}<br>Distância: ${fmt(d, 3)} m<br>ΔE ${fc(ub.e - ua.e, 3)} m · ΔN ${fc(ub.n - ua.n, 3)} m</div>
        <button class="btn alt" id="oGo">Ir até B</button>`;
      $('#oGo').onclick = () => startGoto(b.lat, b.lng, 'Ponto B');
    }
    if (aba === 'irr') {
      const a = parseCoord($('#cA').value, zz()), az = parseAz($('#cAz').value), d = numBR($('#cD').value || '');
      if (!a || isNaN(az) || !(d > 0)) { out.innerHTML = ''; return; }
      const zona = utmZone(a.lng), u = toUTM(a.lat, a.lng, zona), r = az * Math.PI / 180;
      const p = fromUTM(u.e + d * Math.sin(r), u.n + d * Math.cos(r), zona, a.lat < 0);
      out.innerHTML = coordBloco(p) + `<div class="row"><button class="btn alt" id="oGo">Ir até lá</button><button class="btn alt" id="oSv">Salvar ponto</button></div>`;
      $('#oGo').onclick = () => startGoto(p.lat, p.lng, 'Ponto irradiado');
      $('#oSv').onclick = async () => { const n = await ask('Nome do ponto:', 'P-irr'); if (n) salvarPonto(p, n, `Irradiação: Az ${dms(az)}, ${fmt(d, 2)} m`); };
    }
    if (aba === 'area') {
      const pts = $('#cTx').value.split(/\n/).map((l) => parseCoord(l.replace(/^\s*[A-Za-z][\w-]*\s+/, ''), zz())).filter(Boolean);
      if (pts.length < 3) { out.innerHTML = pts.length ? `<p class="s">${pts.length} vértice(s) lido(s). Precisa de pelo menos 3.</p>` : ''; return; }
      const cs = pts.map((p) => [p.lat, p.lng]), m = measure(cs, true);
      out.innerHTML = `<div class="memo" style="font-family:var(--fm);font-size:13px;line-height:1.7">${pts.length} vértices lidos<br>Área: ${fmt(m.area, 2)} m² · ${fmt(m.area / 10000, 4)} ha<br>Perímetro: ${fmt(m.per, 2)} m</div>
        <button class="btn" id="oSv">Salvar como perímetro na vistoria</button>`;
      $('#oSv').onclick = async () => {
        const n = await ask('Nome do perímetro:', 'Perímetro calculado'); if (!n) return;
        const f = { id: uid(), type: 'polygon', name: n, coords: cs, created: Date.now(), note: 'Criado pela calculadora (coordenadas digitadas)', photos: [], conf: [] };
        S.features.push(f); await DB.put('features', f); drawFeatures(); closeSheet(); zoomTo(f); toast('Perímetro salvo');
      };
    }
  };
  document.querySelectorAll('#sheetBody input, #sheetBody textarea').forEach((i) => i.addEventListener('input', calc));
}

/* ---------- APP e Reserva Legal (apoio) ---------- */
function offsetUTM(P, d, lado) { // lado: +1 esquerda, -1 direita (em relação ao sentido do desenho)
  const out = [], n = P.length;
  const nor = (a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1; return [-dy / L * lado, dx / L * lado]; };
  for (let i = 0; i < n; i++) {
    if (i === 0) { const m = nor(P[0], P[1]); out.push([P[0][0] + m[0] * d, P[0][1] + m[1] * d]); continue; }
    if (i === n - 1) { const m = nor(P[n - 2], P[n - 1]); out.push([P[i][0] + m[0] * d, P[i][1] + m[1] * d]); continue; }
    const m1 = nor(P[i - 1], P[i]), m2 = nor(P[i], P[i + 1]);
    let bx = m1[0] + m2[0], by = m1[1] + m2[1]; const bl = Math.hypot(bx, by);
    const cosh = bl / 2; // cos(meio ângulo)
    if (bl < 1e-6 || 1 / cosh > 2.5) { out.push([P[i][0] + m1[0] * d, P[i][1] + m1[1] * d], [P[i][0] + m2[0] * d, P[i][1] + m2[1] * d]); continue; }
    bx /= bl; by /= bl; out.push([P[i][0] + bx * d / cosh, P[i][1] + by * d / cosh]);
  }
  return out;
}
function faixaAPP(line, d, lado) {
  const z = utmZone(line[0][1]), S0 = line[0][0] < 0;
  const P = line.map((c) => { const u = toUTM(c[0], c[1], z); return [u.e, u.n]; });
  const ring = lado === 0 ? [...offsetUTM(P, d, 1), ...offsetUTM(P, d, -1).reverse()] : [...P, ...offsetUTM(P, d, lado).reverse()];
  return ring.map(([e, n]) => { const p = fromUTM(e, n, z, S0); return [p.lat, p.lng]; });
}
function circuloAPP(c, r) {
  const z = utmZone(c[1]), u = toUTM(c[0], c[1], z);
  return Array.from({ length: 72 }, (_, k) => { const a = k / 72 * 2 * Math.PI; const p = fromUTM(u.e + r * Math.sin(a), u.n + r * Math.cos(a), z, c[0] < 0); return [p.lat, p.lng]; });
}
function areaIntersecao(A, B) { // A: um anel ou lista de anéis (união); aproximada por amostragem em grade no plano UTM
  const rings = Array.isArray(A[0][0]) ? A : [A]; if (!rings.length) return 0;
  const z = utmZone(B[0][1]), U = (r) => r.map((c) => { const u = toUTM(c[0], c[1], z); return [u.e, u.n]; });
  const pas = rings.map(U), pb = U(B);
  const bb = (p) => [Math.min(...p.map((q) => q[0])), Math.min(...p.map((q) => q[1])), Math.max(...p.map((q) => q[0])), Math.max(...p.map((q) => q[1]))];
  const as = pas.map(bb), b = bb(pb);
  const a = [Math.min(...as.map((q) => q[0])), Math.min(...as.map((q) => q[1])), Math.max(...as.map((q) => q[2])), Math.max(...as.map((q) => q[3]))];
  const x0 = Math.max(a[0], b[0]), y0 = Math.max(a[1], b[1]), x1 = Math.min(a[2], b[2]), y1 = Math.min(a[3], b[3]);
  if (x1 <= x0 || y1 <= y0) return 0;
  const N = 260, sx = (x1 - x0) / N, sy = (y1 - y0) / N;
  const dentro = (x, y, r) => { let s = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const [xi, yi] = r[i], [xj, yj] = r[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) s = !s; } return s; };
  let c = 0;
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
    const x = x0 + (i + 0.5) * sx, y = y0 + (j + 0.5) * sy;
    if (dentro(x, y, pb) && pas.some((pa, k) => x >= as[k][0] && x <= as[k][2] && y >= as[k][1] && y <= as[k][3] && dentro(x, y, pa))) c++;
  }
  return c * sx * sy;
}
const FAIXAS = [[30, 'Rio com menos de 10 m de largura → 30 m'], [50, 'Rio de 10 a 50 m → 50 m'], [100, 'Rio de 50 a 200 m → 100 m'], [200, 'Rio de 200 a 600 m → 200 m'], [500, 'Rio com mais de 600 m → 500 m']];
const BIOMAS = [[80, 'Amazônia Legal – área de floresta (80%)'], [35, 'Amazônia Legal – cerrado (35%)'], [20, 'Amazônia Legal – campos gerais (20%)'], [20.001, 'Demais regiões do país (20%)']];
function openAmbiental(aba = 'app', preId = null) {
  const linhas = S.features.filter((f) => f.type === 'line' || f.type === 'track'), pontos = S.features.filter((f) => f.type === 'point'), polis = S.features.filter((f) => f.type === 'polygon' && !f.app);
  const sel = (id, lista, pre) => lista.length ? `<select id="${id}">${lista.map((f) => `<option value="${f.id}" ${f.id === pre ? 'selected' : ''}>${esc(f.name)}</option>`).join('')}</select>` : '';
  let corpo = '';
  if (aba === 'app') corpo = linhas.length ? `<p class="s">Desenhe a margem do rio com a ferramenta <b>Divisa</b> e escolha aqui. A faixa é gerada a partir dessa linha.</p>
      <p class="s">Se a margem já era usada para produção em 22/07/2008, a faixa a <b>recompor</b> pode ser menor: 5 m em imóvel de até 1 módulo fiscal, 8 m até 2 e 15 m até 4 (art. 61-A). A APP continua sendo a faixa inteira.</p>
      <label class="lbl">Margem do rio (divisa)</label>${sel('aL', linhas, preId)}
      <label class="lbl">Largura do rio</label><select id="aW">${FAIXAS.map(([v, l]) => `<option value="${v}">${l}</option>`).join('')}<option value="x">Outra largura de faixa…</option></select>
      <label class="lbl">Lado da faixa (olhando no sentido em que a linha foi desenhada)</label>
      <div class="chips"><button class="chipo sel" data-ld="1">Esquerda</button><button class="chipo" data-ld="-1">Direita</button><button class="chipo" data-ld="0">Os dois lados</button></div>
      <button class="btn" id="aGo">Gerar faixa de APP</button>`
    : '<p>Primeiro desenhe a margem do rio com a ferramenta <b>Divisa</b> (botão +). Depois volte aqui.</p>';
  if (aba === 'nasc') corpo = pontos.length ? `<p class="s">Nascente ou olho d'água perene: APP em raio de 50 m. Se o entorno já era usado para produção em 22/07/2008, a recomposição obrigatória é de pelo menos 15 m (art. 61-A).</p><label class="lbl">Ponto da nascente</label>${sel('aP', pontos, preId)}<button class="btn" id="aGo">Gerar APP da nascente (50 m)</button>`
    : '<p>Marque a nascente como ponto (botão +) e volte aqui.</p>';
  if (aba === 'rl') corpo = polis.length ? `<label class="lbl" for="aI">Perímetro do imóvel</label>${sel('aI', polis, preId)}
      <label class="lbl" for="aM">Tamanho do imóvel em 22/07/2008</label><select id="aM"><option value="">Não sei</option><option value="p">Até 4 módulos fiscais</option><option value="g">Mais de 4 módulos fiscais</option></select><p class="s" id="aMI"></p>
      <div id="aVB" class="hidden"><label class="lbl" for="aV">Vegetação nativa que existia em 22/07/2008 (ha)</label><input type="text" id="aV" inputmode="decimal" placeholder="Ex.: 12,5"><p class="s" id="aVI"></p></div>
      <label class="lbl" for="aB">Onde fica o imóvel</label><select id="aB">${BIOMAS.map(([v, l]) => `<option value="${v}">${l}</option>`).join('')}</select><div id="aOut" aria-live="polite"></div>`
    : '<p>Desenhe ou importe o perímetro do imóvel primeiro.</p>';
  openSheet(`<h2>APP e Reserva Legal</h2>
    <div class="chips"><button class="chipo ${aba === 'app' ? 'sel' : ''}" data-ab="app">APP de rio</button><button class="chipo ${aba === 'nasc' ? 'sel' : ''}" data-ab="nasc">Nascente</button><button class="chipo ${aba === 'rl' ? 'sel' : ''}" data-ab="rl">Reserva Legal</button></div>
    ${corpo}
    <div class="warn" style="margin-top:10px">Apoio para diagnóstico, com base no Código Florestal (Lei 12.651/2012). O cálculo não desconta áreas consolidadas e não considera o zoneamento do estado (ZEE) nem a largura real medida da calha. A análise oficial é feita no CAR e pelo órgão ambiental.</div>`);
  document.querySelectorAll('[data-ab]').forEach((b) => b.onclick = () => openAmbiental(b.dataset.ab, preId));
  let lado = 1;
  document.querySelectorAll('[data-ld]').forEach((b) => b.onclick = () => { lado = +b.dataset.ld; document.querySelectorAll('[data-ld]').forEach((x) => x.classList.toggle('sel', x === b)); });
  const salvarAPP = async (coords, nome, nota) => {
    const f = { id: uid(), type: 'polygon', app: true, name: nome, coords, created: Date.now(), note: nota, photos: [], conf: [] };
    S.features.push(f); await DB.put('features', f); drawFeatures();
    const dentro = polis.map((p) => [p.name, areaIntersecao(coords, p.coords)]).filter((x) => x[1] > 0.5);
    const m = measure(coords, true);
    openSheet(`<h2>${esc(nome)}</h2><div class="memo">Área da faixa: ${fmt(m.area, 2)} m² · ${fmt(m.area / 10000, 4)} ha${dentro.map(([n, a]) => `<br>Dentro de ${esc(n)}: ≈ ${fmt(a / 10000, 4)} ha (${fmt(a, 0)} m²)`).join('')}</div>
      <p class="s">Salva na vistoria em azul. Entra no relatório PDF com planta e planilha.</p>
      <div class="row"><button class="btn alt" id="aVer">Ver no mapa</button><button class="btn alt" id="aRL">Reserva Legal</button></div>`);
    $('#aVer').onclick = () => { closeSheet(); zoomTo(f); }; $('#aRL').onclick = () => openAmbiental('rl');
  };
  if (aba === 'app' && $('#aGo')) $('#aGo').onclick = async () => {
    const l = S.features.find((f) => f.id === $('#aL').value); if (!l || l.coords.length < 2) return toast('Escolha uma divisa com pelo menos 2 pontos');
    let d = $('#aW').value; if (d === 'x') { d = numBR((await ask('Largura da faixa em metros:', '30')) || ''); if (!(d > 0)) return; } else d = +d;
    salvarAPP(faixaAPP(l.coords, d, lado), `APP ${fmt(d, 0)} m – ${l.name}`, `Faixa marginal de ${fmt(d, 0)} m gerada a partir de "${l.name}" (${lado === 0 ? 'os dois lados' : lado === 1 ? 'lado esquerdo' : 'lado direito'}).`);
  };
  if (aba === 'nasc' && $('#aGo')) $('#aGo').onclick = () => {
    const p = S.features.find((f) => f.id === $('#aP').value); if (!p) return;
    salvarAPP(circuloAPP(p.coords[0], 50), `APP nascente – ${p.name}`, 'Raio de 50 m em torno da nascente (art. 4º, IV).');
  };
  if (aba === 'rl' && $('#aI')) {
    const imovel = () => S.features.find((f) => f.id === $('#aI').value);
    const doCar = (im) => !!carUlt && !!situacaoCar(im)?.mesmoImovel; // a última consulta é deste imóvel?
    const trocar = () => { // sugere tamanho e vegetação; a pessoa pode corrigir os dois
      const im = imovel(); if (!im) return;
      const mf = doCar(im) ? Number(carUlt.imovel?.modulos_fiscais) : 0;
      $('#aM').value = mf > 0 ? (mf <= 4 ? 'p' : 'g') : '';
      $('#aMI').textContent = mf > 0 ? `O CAR consultado tem ${fmt(mf, 1)} módulos fiscais hoje. Mude se o tamanho era outro em 2008.` : 'O número de módulos fiscais aparece na consulta do CAR e no CCIR.';
      const veg = S.features.filter((f) => f.type === 'polygon' && f.classe === 'veg' && f.id !== im.id && (f.proj || null) === (im.proj || null)).map((f) => f.coords);
      const v = veg.length ? areaIntersecao(veg, im.coords) / 10000 : 0;
      $('#aV').value = v > 0 ? fmt(v, 2) : '';
      $('#aVI').textContent = v > 0 ? 'Valor da vegetação nativa desenhada neste trabalho. Corrija se em 2008 era diferente.' : 'Confira em imagem de satélite de 2008 ou com um técnico.';
      calc();
    };
    const calc = () => {
      const im = imovel(), pct = Math.floor(+$('#aB').value), tam = $('#aM').value; if (!im) return;
      $('#aVB').classList.toggle('hidden', tam !== 'p');
      const A = measure(im.coords, true).area / 10000, geral = A * pct / 100;
      const rs = S.features.filter((f) => f.app).map((f) => f.coords), apps = rs.length ? areaIntersecao(rs, im.coords) / 10000 : 0;
      const memo = (linhas) => `<div class="memo" style="font-family:var(--fm);font-size:13px;line-height:1.7">${[`Área do imóvel: ${fmt(A, 4)} ha`, ...linhas].join('<br>')}</div>`;
      const lApp = `APP gerada dentro do imóvel: ≈ ${fmt(apps, 4)} ha`;
      if (tam === 'p') {
        const txt = $('#aV').value.trim(), veg = txt ? numBR(txt) : NaN;
        const alerta = doCar(im) && supressaoDepois2008(carUlt) ? `<div class="warn">${TXT_ART67_SUPRESSAO}</div>` : '';
        if (!(veg >= 0)) { $('#aOut').innerHTML = `${memo([lApp])}<p class="s">Informe a vegetação nativa de 2008 para calcular a Reserva Legal. Se não havia nenhuma, digite 0.</p>${alerta}`; return; }
        if (veg > A * 1.01) { $('#aOut').innerHTML = `${memo([lApp])}<div class="warn">A vegetação informada é maior que a área do imóvel. Confira o número, em hectares.</div>`; return; }
        const menor = veg < geral;
        $('#aOut').innerHTML = `${memo([`Vegetação nativa em 22/07/2008: ${fmt(veg, 4)} ha (${fmt(veg / A * 100, 1)}%)`, `<b>Reserva Legal: ${fmt(menor ? veg : geral, 4)} ha</b>`, lApp])}
          <p class="s">${menor ? `A regra geral pediria ${pct}% (${fmt(geral, 4)} ha). Como o imóvel tinha até 4 módulos fiscais e menos vegetação que isso, a Reserva Legal é a vegetação que existia em 22/07/2008 (art. 67).` : `A vegetação de 2008 alcança o percentual da regra geral, então vale ${pct}% do imóvel (art. 12).`} A vegetação nativa que existe hoje não pode ser aberta com base nesta conta.</p>${alerta}`;
        return;
      }
      $('#aOut').innerHTML = `${memo([`Reserva Legal mínima (${pct}%): ${fmt(geral, 4)} ha`, lApp, `Restante fora de APP e RL: ≈ ${fmt(Math.max(0, A - geral - apps), 4)} ha`])}
        ${tam ? '' : '<div class="warn">Esta é a regra geral. Se o imóvel tinha até 4 módulos fiscais em 22/07/2008, a Reserva Legal pode ser menor (art. 67). Confira o tamanho antes de usar este número.</div>'}
        <p class="s">A APP pode entrar no cálculo da Reserva Legal em alguns casos (art. 15). A soma acima considera as duas separadas, o caso mais exigente.</p>`;
    };
    $('#aI').onchange = trocar; $('#aM').onchange = calc; $('#aB').onchange = calc; $('#aV').oninput = calc; trocar();
  }
}

/* ---------- receptor GNSS externo ---------- */
function openGNSS() {
  const a = S.gps ? accTxt(S.gps.acc) : '—';
  openSheet(`<h2>Receptor GNSS externo (RTK)</h2>
    <p>O Rumo usa a localização do celular. Se o celular receber a posição do receptor, o app passa a usar essa posição na hora, com a precisão do receptor.</p>
    <div class="memo">Precisão atual: <b>±${a}</b></div>
    <h3>Android</h3>
    <p>1. Instale um app que conecta no receptor e recebe correção NTRIP, como <b>Bluetooth GNSS</b> ou <b>Lefebure NTRIP Client</b> (gratuitos na Play Store).<br>
    2. Ative as <b>Opções do desenvolvedor</b>: Configurações › Sobre o telefone › toque 7 vezes em "Número da versão".<br>
    3. Em Opções do desenvolvedor, toque em <b>Selecionar app de local fictício</b> e escolha o app do passo 1.<br>
    4. No app do receptor, conecte por Bluetooth, configure o caster NTRIP (endereço, porta, ponto de montagem, usuário e senha) e ative a opção de local fictício (mock location).<br>
    5. Abra o Rumo. A precisão do cartão cai para centímetros quando a solução estiver em FIX.</p>
    <h3>iPhone</h3>
    <p>O iPhone não deixa o navegador acessar o Bluetooth. Só funcionam receptores que se integram à localização do próprio iPhone pelo app do fabricante. Confira no manual do receptor se ele "substitui a localização do iOS".</p>
    <h3>Bom saber</h3>
    <p>• O estado FIX/FLOAT aparece no app do receptor, não no Rumo.<br>• Ajuste a precisão mínima em Ajustes (por exemplo, 5 m) para não aceitar vértice quando a correção cair.<br>• O que vale para o SIGEF é o levantamento processado do receptor, não o ponto do celular.</p>`);
}

/* ---------------- botões do mapa ---------------- */
$('#btnLocate').onclick = () => { S.follow = true; if (S.gps) map.setView([S.gps.lat, S.gps.lng], Math.max(map.getZoom(), 17)); else toast('Aguardando GPS'); };

/* ---------------- instalação ---------------- */
const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
let installEvt = null;
window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); installEvt = e; $('#btnInstall').classList.remove('hidden'); });
if (!standalone && ehIOS) $('#btnInstall').classList.remove('hidden');
$('#btnInstall').onclick = async () => {
  if (installEvt) { installEvt.prompt(); await installEvt.userChoice; installEvt = null; $('#btnInstall').classList.add('hidden'); return; }
  const inApp = /Instagram|FBAN|FBAV|WhatsApp|Line\//i.test(navigator.userAgent);
  if (!ehIOS) return openSheet(`<h2>Instalar o app</h2>
    ${inApp ? '<div class="warn">Você abriu dentro de outro app. Procure a opção de abrir no navegador, como o <b>Chrome</b>.</div>' : ''}
    <p>1. No <b>Chrome</b>, toque nos <b>três pontinhos</b>, ao lado do endereço.<br>2. Toque em <b>Instalar e criar atalho</b> e em <b>Instalar</b>. Em versões mais antigas, o nome pode ser <b>Adicionar à tela inicial</b>.<br>3. Siga o que aparecer na tela.</p>
    <p>Se você já instalou, feche o navegador e abra pelo ícone do Rumo. Funciona sem internet e os dados ficam só no seu celular.</p>`);
  openSheet(`<h2>Instalar no iPhone</h2>
    ${inApp ? '<div class="warn">Você abriu dentro de outro app. Toque em ••• e escolha <b>Abrir no navegador</b> (Safari).</div>' : ''}
    <p>1. No <b>Safari</b>, toque em <b>Compartilhar</b> (quadrado com seta).<br>2. Toque em <b>Adicionar à Tela de Início</b>.<br>3. Toque em <b>Adicionar</b>.</p>
    <p>Depois é só abrir pelo ícone. Funciona sem internet e os dados ficam só no seu celular.</p>`);
};

/* impede o zoom da página inteira (iOS ignora user-scalable=no); o mapa continua com pinça */
['gesturestart', 'gesturechange', 'gestureend'].forEach((ev) => document.addEventListener(ev, (e) => e.preventDefault(), { passive: false }));
document.addEventListener('dblclick', (e) => { if (!e.target.closest('#map')) e.preventDefault(); }, { passive: false });

/* ---------------- início ---------------- */
(async function init() {
  try { await DB.open(); } catch (e) { memDB(); toast('Armazenamento indisponível aqui: as coletas valem só nesta sessão', 4000); }
  try { await navigator.storage?.persist?.(); } catch (e) {}
  S.features = await prepararTrabalhos(await DB.all('features'));
  try { S.imports = JSON.parse(localStorage.getItem('cc_imports') || '[]'); S.imports.forEach((im) => addImport(im.gj, im.nome, false)); } catch (e) { S.imports = []; }
  drawFeatures();
  const P0 = perfil(), profissional = P0.nome || P0.empresa || (S.features.some((f) => !f.dos) && !localStorage.getItem('cc_car_ult'));
  modoAplica(localStorage.getItem('cc_modo') || (profissional ? 'tecnico' : 'simples'));
  const d = JSON.parse(localStorage.getItem('cc_draft') || 'null');
  if (d && d.pts?.length) {
    if (d.mode === 'track') {
      if (await ask('Há uma trilha que não foi salva. Recuperar?')) {
        S.mode = 'track'; $('#btnMapa').classList.remove('active');
        S.draft = d.pts; trackLine = L.polyline(d.pts, STY.track).addTo(draftLayer); S.tracking = true; requestWakeLock(); renderAction();
      } else localStorage.removeItem('cc_draft');
    } else { await setMode(d.mode); S.draft = d.pts; renderDraft(); renderAction(); toast('Desenho em andamento recuperado'); }
  }
  startGPS();
  try {
    if ('serviceWorker' in navigator && window.top === window && location.protocol === 'https:') {
      const tinha = !!navigator.serviceWorker.controller;
      navigator.serviceWorker.register('sw.js').then((reg) => reg.update()).catch(() => {});
      let recarregou = false;
      navigator.serviceWorker.addEventListener('controllerchange', () => {
        if (tinha && !recarregou && !S.draft.length && !S.tracking && S.mode !== 'guia') { recarregou = true; location.reload(); }
      });
    }
  } catch (e) {}
})();
