# Rumo

App de campo para regularização de imóveis rurais, feito pela CARTOGRIM ENGENHARIA, de Belém (PA).

Com o Rumo, o produtor ou o técnico marca pontos, desenha o perímetro do imóvel, grava trilhas e tira fotos com coordenada, tudo pelo celular e sem internet. No fim, o app gera o relatório em PDF, o memorial descritivo e os arquivos KML e GeoJSON para usar no CAR e em outros cadastros.

No ar em: https://campo.cartogrimengenharia.com.br

## O que ele faz

- Coleta de pontos, divisas, perímetros e trilhas com o GPS do celular, mostrando a precisão de cada leitura
- Fotos com coordenada, data e direção carimbadas na imagem
- Área em hectares e perímetro calculados em UTM SIRGAS 2000
- Faixas de APP de rio e de nascente e cálculo da Reserva Legal por bioma
- Importação de KML, KMZ, GeoJSON, CSV e PDF de memorial descritivo
- Relatório em PDF com planta, tabela de coordenadas, memorial e fotos
- Calculadora geodésica (conversão de coordenadas, azimute e distância, irradiação, área)
- Navegação até uma coordenada com bússola
- Uso com receptor GNSS externo (RTK) pelo recurso de local fictício do Android
- Consulta do CAR pelo número: desenha o imóvel e os problemas no mapa (desmatamento, embargo, APP, sobreposição), explica cada um em linguagem simples, lê em voz alta e traz o perímetro para conferir e ajustar no terreno
- Exportação do perímetro em shapefile SIRGAS 2000 para cadastro ou retificação no SICAR
- Ajuste de vértices de perímetros e divisas, arrastando no mapa ou trazendo o vértice até a posição do GPS
- Funciona sem internet depois da primeira abertura

## Como funciona por dentro

É um aplicativo web instalável (PWA), sem servidor e sem banco de dados externo. Os dados ficam no próprio aparelho, no IndexedDB do navegador, e só saem dele quando a pessoa exporta.

Arquivos principais:

| Arquivo | Para que serve |
| --- | --- |
| `index.html` | Estrutura da tela |
| `app.js` | Toda a lógica do app |
| `style.css` | Aparência |
| `sw.js` | Service worker, que guarda o app para uso offline |
| `manifest.webmanifest` | Dados para instalar na tela inicial |
| `lib/leaflet-rotate.js` | Rotação do mapa |

Bibliotecas carregadas da internet na primeira abertura: Leaflet 1.9.4, proj4, JSZip, jsPDF e pdf.js.

## Como rodar no seu computador

Basta servir a pasta com qualquer servidor estático:

```
python3 -m http.server 8000
```

Depois abra `http://localhost:8000` no navegador.

## Como publicar

Qualquer hospedagem de site estático serve. A CARTOGRIM usa o Cloudflare Pages:

1. Em Workers & Pages, crie um projeto do tipo Pages e envie a pasta ou o zip.
2. A cada versão nova, troque o valor de `VERSION` no início de `sw.js` (por exemplo, `cc-v63` para `cc-v64`) e o `?v=` dos links de `style.css` e `app.js` em `index.html`, para os celulares baixarem a versão nova.

Para usar com outra empresa, edite o bloco `CFG` no começo do `app.js` (nome, WhatsApp, site e Instagram).

## Acessibilidade

O app segue as diretrizes WCAG 2.2 nível AA: zoom liberado, contraste mínimo de 4,5:1 nos textos sobre o mapa, foco visível e navegação por teclado, painéis anunciados como diálogos para leitores de tela, mensagens de status lidas em voz alta pelo leitor e alternativa sem arrastar para mover vértices. A explicação de cada pendência do CAR pode ser ouvida em voz alta. As telas principais passam sem erros na verificação automática do axe-core (regras WCAG 2.0, 2.1 e 2.2 A e AA).

## Licença

O código do Rumo está sob a licença GNU AGPL 3.0 ou posterior (arquivo `LICENSE`). Você pode usar, estudar, modificar e redistribuir. Quem publicar uma versão modificada, inclusive como serviço na internet, precisa disponibilizar o código dessa versão sob a mesma licença.

O nome "CARTOGRIM", a logo e o ícone do Rumo são marcas da CARTOGRIM ENGENHARIA e não fazem parte da licença. Quem publicar uma versão própria deve trocar nome e ícones.

As bibliotecas de terceiros mantêm suas próprias licenças, listadas em `TERCEIROS.md`.

## Contato

CARTOGRIM ENGENHARIA · Belém, Pará
https://cartogrimengenharia.com.br · cartogrim.engenharia@gmail.com · Instagram @cartogrim
