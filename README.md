# Rumo

App de campo para regularização de imóveis rurais, feito pela CARTOGRIM ENGENHARIA, de Belém (PA).

Com o Rumo, o produtor ou o técnico marca pontos, desenha o perímetro do imóvel, grava trilhas e tira fotos com coordenada, tudo pelo celular e sem internet. No fim, o app gera o relatório em PDF, o memorial descritivo e os arquivos KML e GeoJSON para usar no CAR e em outros cadastros.

No ar em: https://campo.cartogrimengenharia.com.br

## O que ele faz

- Coleta de pontos, divisas, perímetros e trilhas com o GPS do celular, mostrando a precisão de cada leitura
- Fotos com coordenada, data e direção carimbadas na imagem
- Área em hectares e perímetro calculados em UTM SIRGAS 2000
- Faixas de APP de rio e de nascente e cálculo da Reserva Legal por bioma, com a regra dos imóveis de até 4 módulos fiscais (art. 67)
- Importação de KML, KMZ, GeoJSON, CSV e PDF de memorial descritivo
- Relatório em PDF com planta, tabela de coordenadas, memorial e fotos
- Calculadora geodésica (conversão de coordenadas, azimute e distância, irradiação, área)
- Navegação até uma coordenada com bússola
- Uso com receptor GNSS externo (RTK) pelo recurso de local fictício do Android
- Consulta do CAR pelo número: desenha o imóvel e os problemas no mapa (desmatamento, embargo, APP, sobreposição), explica cada um em linguagem simples, lê em voz alta e traz o perímetro para conferir e ajustar no terreno
- Dois modos: o simples abre com "Resolver meu CAR" e "Recebi uma notificação"; o técnico mostra todas as ferramentas. A troca fica em Mais
- Caminho guiado "Resolver meu CAR": mostra um ponto por vez, com leitura em voz alta, leva o produtor só ao trecho da divisa que entra no CAR do vizinho, compara a linha andada com a do cadastro e gera o arquivo para o SICAR. O app só diz que a linha andada resolve a entrada no vizinho quando a diferença é maior que a margem do GPS (o dobro do erro informado pelo aparelho, no mínimo 5 m no celular); abaixo disso, encaminha a um técnico
- Quando o CAR está pendente, suspenso ou cancelado no SICAR, o caminho guiado mostra isso, com o nome certo da situação, e explica que o pedido do órgão não aparece nas bases públicas (situação do CAR no SICAR, vinda do motor do Pré-CAR)
- "Recebi uma notificação do CAR": lê o PDF ou o texto da notificação no próprio aparelho, separa os pedidos por assunto, transforma cada um em tarefas de campo e monta um dossiê do produtor para o técnico responsável, pendência por pendência. Quando a notificação vem no formato em campos (Inconsistência, Detalhamento, Recomendação), lê também as coordenadas de centroide, as áreas, os documentos pedidos e a falta de Reserva Legal. Não lê as imagens anexas. Cada prova aparece como feita, incompleta, não verificada ou não conseguida. O dossiê não é laudo e não responde à notificação
- Desenho do uso do solo com as classes do CAR (área do imóvel, vegetação nativa, área consolidada, APP, Reserva Legal, uso restrito)
- Conferência automática antes de enviar: linhas sem cruzamento, área parecida com a do CAR, sobreposição, embargo, desmatamento, Reserva Legal e APP
- Reanálise na hora: ao mover os vértices, o app mostra se a sobreposição com outro CAR diminuiu ou sumiu
- Exportação em shapefile SIRGAS 2000, uma camada por classe, para cadastro ou retificação no SICAR
- Ajuste de vértices de perímetros e divisas, arrastando no mapa ou trazendo o vértice até a posição do GPS
- Funciona sem internet depois da primeira abertura

## Como funciona por dentro

É um aplicativo web instalável (PWA), sem cadastro e sem banco de dados externo. As coletas ficam no próprio aparelho, no IndexedDB do navegador, e só saem dele quando a pessoa exporta ou compartilha. A consulta do CAR é a exceção: envia o número do imóvel ao motor do Pré-CAR, que roda em um servidor da CARTOGRIM e tem o código em https://github.com/engmiguelpereira01-coder/pre-car.

Arquivos principais:

| Arquivo | Para que serve |
| --- | --- |
| `index.html` | Estrutura da tela |
| `app.js` | Lógica do app |
| `guia.js` | Caminho guiado do produtor; carrega depois do `app.js` |
| `dossie.js` | Notificação do CAR, tarefas de campo e dossiê; carrega depois do `guia.js` |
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
2. A cada versão nova, troque o valor de `VERSION` no início de `sw.js` (por exemplo, `cc-v63` para `cc-v64`) e o `?v=` dos links de `style.css`, `app.js`, `guia.js` e `dossie.js` em `index.html`, para os celulares baixarem a versão nova.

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
