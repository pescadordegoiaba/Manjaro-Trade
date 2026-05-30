# Manjaro Crypto Trade

Plataforma local de visualizacao de criptomoedas para Linux Manjaro, com grafico em tempo real, watchlist, livro de ofertas, trades recentes, periodos de 1 dia, 2 dias, 5 dias e input de dias personalizados. Tambem inclui modo separado para memecoins, aba de configuracoes, conversao para moedas fiduciarias, painéis redimensionaveis por arraste, simulador com carteira ficticia, temas visuais e aba de noticias multi-fonte. Nao exige login e nao envia ordens reais.

## Rodar no Manjaro

```bash
./run-manjaro.sh
```

Depois acesse:

```text
http://127.0.0.1:4173
```

Tambem funciona com qualquer servidor estatico:

```bash
python3 -m http.server 4173 --bind 127.0.0.1
```

## Dados

- Historico de candles: REST publico da Binance; o intervalo de 1 segundo e montado localmente a partir dos trades agregados.
- Tempo real: WebSocket publico da Binance.
- Mercados: todos os pares spot USDT retornados pelo `exchangeInfo` publico da Binance, com fallback local para os principais pares.
- Cambio: `open.er-api.com`, atualizado automaticamente a cada 60 segundos.
- Noticias: agregador client-side com CryptoCompare, RSS de CoinDesk/Cointelegraph/Decrypt, DEV Community, Medium e Hacker News. As noticias sao pontuadas por relevancia, recencia, tipo de fonte, sinais de risco e deduplicacao de titulos.
- Simulador: carteira ficticia local, historico das ultimas operacoes e avisos no canto da tela para compras/vendas simuladas.
- Temas: Binance, Pirate, Minecraft, Hacker e Old School, selecionaveis no botao flutuante que aparece enquanto `T+M` estiver pressionado.

Se a API externa estiver bloqueada ou indisponivel, a interface mostra um fallback visual no grafico para manter o layout utilizavel.
