# OpenChess

Treinador minimalista de aberturas de xadrez com repetição espaçada (FSRS), coach adaptativo silencioso, avaliação em tempo real com Stockfish 19 WASM e catálogo completo com 3.834 aberturas ECO.

## Estado

Ativo. Último commit em 2026-12-06 (docs). Próximo passo: a definir.

## Principais recursos
- **3.834 aberturas treináveis** (24 clássicas curadas + 3.810 da base oficial ECO do Lichess) com busca instantânea por nome, código ECO ou lances.
- **Coach adaptativo silencioso**: reverte desvios fora da abertura identificando automaticamente em qual das 3.864 posições ECO você caiu, enquanto deixa continuações válidas seguirem livremente até o meio-jogo.
- **Repetição espaçada invisível (FSRS)**: agenda e seleciona automaticamente a próxima continuação com base em desvios e tempo de resposta.
- **Evaluation Bar + Stockfish 19 WASM**: análise local em Web Worker (com setas exclusivas dos 1–2 lances ideais do adversário).
- **Tabuleiro interativo**: arrastar e soltar, promoção interativa de peão, cronômetro com tempo por lance, navegação pelo histórico (`←`/`→`) e suporte PWA offline.

## Rodando localmente

```bash
npm install
npm run dev
```

## Build de produção

```bash
npm run build
```
