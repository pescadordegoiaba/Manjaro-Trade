let MARKETS = [
  { symbol: "BTCUSDT", base: "BTC", name: "Bitcoin", category: "major" },
  { symbol: "ETHUSDT", base: "ETH", name: "Ethereum", category: "major" },
  { symbol: "BNBUSDT", base: "BNB", name: "BNB", category: "major" },
  { symbol: "SOLUSDT", base: "SOL", name: "Solana", category: "major" },
  { symbol: "XRPUSDT", base: "XRP", name: "XRP", category: "major" },
  { symbol: "ADAUSDT", base: "ADA", name: "Cardano", category: "major" },
  { symbol: "AVAXUSDT", base: "AVAX", name: "Avalanche", category: "defi" },
  { symbol: "LINKUSDT", base: "LINK", name: "Chainlink", category: "defi" },
  { symbol: "UNIUSDT", base: "UNI", name: "Uniswap", category: "defi" },
  { symbol: "AAVEUSDT", base: "AAVE", name: "Aave", category: "defi" },
  { symbol: "DOGEUSDT", base: "DOGE", name: "Dogecoin", category: "meme" },
  { symbol: "SHIBUSDT", base: "SHIB", name: "Shiba Inu", category: "meme" },
  { symbol: "PEPEUSDT", base: "PEPE", name: "Pepe", category: "meme" },
  { symbol: "BONKUSDT", base: "BONK", name: "Bonk", category: "meme" },
  { symbol: "FLOKIUSDT", base: "FLOKI", name: "Floki", category: "meme" },
  { symbol: "WIFUSDT", base: "WIF", name: "dogwifhat", category: "meme" }
];

let MARKET_SYMBOLS = new Set(MARKETS.map((market) => market.symbol));

const KNOWN_NAMES = {
  BTC: "Bitcoin",
  ETH: "Ethereum",
  BNB: "BNB",
  SOL: "Solana",
  XRP: "XRP",
  ADA: "Cardano",
  AVAX: "Avalanche",
  LINK: "Chainlink",
  UNI: "Uniswap",
  AAVE: "Aave",
  DOGE: "Dogecoin",
  SHIB: "Shiba Inu",
  PEPE: "Pepe",
  BONK: "Bonk",
  FLOKI: "Floki",
  WIF: "dogwifhat"
};

const MAJOR_BASES = new Set(["BTC", "ETH", "BNB", "SOL", "XRP", "ADA", "TRX", "TON", "DOGE"]);
const MEME_BASES = new Set(["DOGE", "SHIB", "PEPE", "BONK", "FLOKI", "WIF", "MEME", "BOME", "TURBO", "PENGU", "NEIRO"]);
const DEFI_BASES = new Set(["AAVE", "UNI", "LINK", "MKR", "COMP", "CRV", "SNX", "SUSHI", "LDO", "RUNE", "CAKE", "INJ"]);
const FIAT_OPTIONS = ["USD", "BRL", "EUR", "CHF", "GBP", "JPY", "CAD", "AUD", "ARS"];
const NEWS_SOURCES = [
  {
    id: "cryptocompare",
    name: "CryptoCompare",
    type: "professional",
    weight: 0.95,
    kind: "json"
  },
  {
    id: "coindesk",
    name: "CoinDesk",
    type: "professional",
    weight: 0.92,
    kind: "rss",
    url: "https://www.coindesk.com/arc/outboundfeeds/rss"
  },
  {
    id: "cointelegraph",
    name: "Cointelegraph",
    type: "professional",
    weight: 0.9,
    kind: "rss",
    url: "https://cointelegraph.com/rss"
  },
  {
    id: "decrypt",
    name: "Decrypt",
    type: "professional",
    weight: 0.86,
    kind: "rss",
    url: "https://decrypt.co/feed"
  },
  {
    id: "devto_crypto",
    name: "DEV Community crypto",
    type: "community",
    weight: 0.5,
    kind: "rss",
    url: "https://dev.to/feed/tag/crypto"
  },
  {
    id: "medium_crypto",
    name: "Medium cryptocurrency",
    type: "community",
    weight: 0.46,
    kind: "rss",
    url: "https://medium.com/feed/tag/cryptocurrency"
  },
  {
    id: "hackernews",
    name: "Hacker News",
    type: "community",
    weight: 0.5,
    kind: "hn"
  }
];

const NEWS_KEYWORDS = {
  positive: ["approval", "adoption", "partnership", "upgrade", "record", "inflow", "rally", "surge", "launch", "integrates"],
  negative: ["hack", "exploit", "lawsuit", "ban", "outflow", "crash", "scam", "fraud", "halt", "liquidation", "probe"],
  risk: ["regulation", "sec", "court", "security", "bridge", "whale", "unlock", "delist", "reserve", "insolvency"]
};

const BINANCE_KLINE_PAGE_LIMIT = 1000;
const DEFAULT_VISIBLE_CANDLE_WIDTH = 7;

const state = {
  selectedSymbol: "BTCUSDT",
  interval: "15m",
  rangeDays: 1,
  mode: "spot",
  filter: "all",
  query: "",
  displayCurrency: "USD",
  fxRates: { USD: 1 },
  fxUpdatedAt: null,
  tickers: new Map(),
  candles: [],
  asks: [],
  bids: [],
  trades: [],
  visibleCandles: 140,
  candleStartIndex: 0,
  chartPinnedToLatest: true,
  hoverIndex: null,
  selectedSocket: null,
  tickerSocket: null,
  reconnectTimer: null,
  marketClockTimer: null,
  historicalAbort: null,
  userEditedOrderPrice: false,
  currentPage: "marketPage",
  theme: "binance",
  simulation: {
    cashUsd: 10_000,
    positions: {},
    history: []
  },
  newsItems: [],
  newsFilter: "all",
  newsDays: 7,
  newsSource: "all",
  newsCoin: "selected",
  newsAbort: null,
  marketRenderTimer: null
};

const el = {
  selectedPair: document.getElementById("selectedPair"),
  priceLabel: document.getElementById("priceLabel"),
  lastPrice: document.getElementById("lastPrice"),
  change24h: document.getElementById("change24h"),
  volume24h: document.getElementById("volume24h"),
  feedStatus: document.getElementById("feedStatus"),
  spotMode: document.getElementById("spotMode"),
  memeMode: document.getElementById("memeMode"),
  marketSearch: document.getElementById("marketSearch"),
  marketList: document.getElementById("marketList"),
  chartTitle: document.getElementById("chartTitle"),
  chartSubtitle: document.getElementById("chartSubtitle"),
  priceChart: document.getElementById("priceChart"),
  crosshairCard: document.getElementById("crosshairCard"),
  chartStats: document.getElementById("chartStats"),
  asks: document.getElementById("asks"),
  bids: document.getElementById("bids"),
  midPrice: document.getElementById("midPrice"),
  spreadValue: document.getElementById("spreadValue"),
  recentTrades: document.getElementById("recentTrades"),
  orderPrice: document.getElementById("orderPrice"),
  orderPriceLabel: document.getElementById("orderPriceLabel"),
  orderAmount: document.getElementById("orderAmount"),
  orderTotal: document.getElementById("orderTotal"),
  simCash: document.getElementById("simCash"),
  simPosition: document.getElementById("simPosition"),
  simBuy: document.getElementById("simBuy"),
  simSell: document.getElementById("simSell"),
  simHistory: document.getElementById("simHistory"),
  amountRange: document.getElementById("amountRange"),
  amountPercent: document.getElementById("amountPercent"),
  favoriteButton: document.getElementById("favoriteButton"),
  rangeDaysInput: document.getElementById("rangeDaysInput"),
  applyRangeDays: document.getElementById("applyRangeDays"),
  resolutionWidth: document.getElementById("resolutionWidth"),
  resolutionHeight: document.getElementById("resolutionHeight"),
  densityValue: document.getElementById("densityValue"),
  fiatSelect: document.getElementById("fiatSelect"),
  fxStatus: document.getElementById("fxStatus"),
  selectedFxRate: document.getElementById("selectedFxRate"),
  fxGrid: document.getElementById("fxGrid"),
  newsTitle: document.getElementById("newsTitle"),
  newsStatus: document.getElementById("newsStatus"),
  newsList: document.getElementById("newsList"),
  newsDays: document.getElementById("newsDays"),
  newsSource: document.getElementById("newsSource"),
  newsCoin: document.getElementById("newsCoin"),
  signalList: document.getElementById("signalList"),
  chartScroll: document.getElementById("chartScroll"),
  toastStack: document.getElementById("toastStack"),
  themeToggle: document.getElementById("themeToggle"),
  themeMenu: document.getElementById("themeMenu"),
  themeDock: document.getElementById("themeDock")
};

const chart = {
  ctx: el.priceChart.getContext("2d"),
  width: 0,
  height: 0,
  dpr: 1,
  plot: { left: 12, right: 112, top: 96, bottom: 90 }
};

function formatPair(symbol) {
  return `${symbol.replace("USDT", "")}/USDT`;
}

function getMarket(symbol = state.selectedSymbol) {
  return MARKETS.find((market) => market.symbol === symbol) || MARKETS[0];
}

function formatPrice(value) {
  const number = Number(value);
  if (!Number.isFinite(number)) return "--";
  const digits = number >= 1000 ? 2 : number >= 1 ? 4 : number >= 0.01 ? 6 : 8;
  return number.toLocaleString("en-US", {
    minimumFractionDigits: Math.min(2, digits),
    maximumFractionDigits: digits
  });
}

function fxRate() {
  return Number(state.fxRates[state.displayCurrency] || 1);
}

function formatMoney(value) {
  const number = Number(value);
  if (!Number.isFinite(number)) return "--";
  const converted = number * fxRate();
  const digits = converted >= 1000 ? 2 : converted >= 1 ? 4 : converted >= 0.01 ? 6 : 8;
  try {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: state.displayCurrency,
      minimumFractionDigits: Math.min(2, digits),
      maximumFractionDigits: digits
    }).format(converted);
  } catch {
    return `${formatPrice(converted)} ${state.displayCurrency}`;
  }
}

function compactNumber(value) {
  const number = Number(value);
  if (!Number.isFinite(number)) return "--";
  return Intl.NumberFormat("en-US", {
    notation: "compact",
    maximumFractionDigits: 2
  }).format(number);
}

function formatPercent(value) {
  const number = Number(value);
  if (!Number.isFinite(number)) return "--";
  return `${number >= 0 ? "+" : ""}${number.toFixed(2)}%`;
}

function setFeedStatus(text, className) {
  el.feedStatus.textContent = text;
  el.feedStatus.className = className;
}

function inferCategory(base) {
  if (MEME_BASES.has(base)) return "meme";
  if (MAJOR_BASES.has(base)) return "major";
  if (DEFI_BASES.has(base)) return "defi";
  return "alt";
}

function marketFromExchangeSymbol(symbol) {
  return {
    symbol: symbol.symbol,
    base: symbol.baseAsset,
    name: KNOWN_NAMES[symbol.baseAsset] || symbol.baseAsset,
    category: inferCategory(symbol.baseAsset)
  };
}

async function loadMarkets() {
  try {
    const response = await fetch("https://api.binance.com/api/v3/exchangeInfo");
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();
    const symbols = data.symbols
      .filter((symbol) => (
        symbol.status === "TRADING" &&
        symbol.quoteAsset === "USDT" &&
        symbol.isSpotTradingAllowed !== false
      ))
      .map(marketFromExchangeSymbol)
      .sort((a, b) => a.base.localeCompare(b.base));

    if (symbols.length) {
      const selectedExists = symbols.some((market) => market.symbol === state.selectedSymbol);
      MARKETS = symbols;
      MARKET_SYMBOLS = new Set(MARKETS.map((market) => market.symbol));
      if (!selectedExists) state.selectedSymbol = MARKETS[0].symbol;
      if (!selectedExists) resetChartViewport();
      renderNewsFilterOptions();
      renderAll();
      loadHistoricalCandles();
      connectSelectedStreams();
    }
  } catch {
    renderMarkets();
  }
}

function renderMarkets() {
  const query = state.query.trim().toLowerCase();
  const list = MARKETS.filter((market) => {
    const modeMatch = state.mode === "meme" ? market.category === "meme" : true;
    const filterMatch = state.filter === "all" ? true : market.category === state.filter;
    const queryMatch = `${market.symbol} ${market.base} ${market.name}`.toLowerCase().includes(query);
    return modeMatch && filterMatch && queryMatch;
  })
    .sort((a, b) => {
      const tickerA = state.tickers.get(a.symbol);
      const tickerB = state.tickers.get(b.symbol);
      return Number(tickerB?.q || 0) - Number(tickerA?.q || 0);
    });

  const visibleList = list.slice(0, 220);

  el.marketList.innerHTML = visibleList
    .map((market) => {
      const ticker = state.tickers.get(market.symbol);
      const change = Number(ticker?.P ?? 0);
      const price = ticker?.c;
      const active = market.symbol === state.selectedSymbol ? " active" : "";
      const direction = change >= 0 ? "up" : "down";
      const symbol = escapeHTML(market.symbol);
      const base = escapeHTML(market.base);
      const name = escapeHTML(market.name);
      const icon = escapeHTML(market.base.slice(0, 3));
      return `
        <button class="market-row${active}" data-symbol="${symbol}" type="button">
          <span class="coin-name">
            <span class="coin-icon">${icon}</span>
            <span class="coin-copy">
              <strong>${base}/USDT</strong>
              <span>${name}</span>
            </span>
          </span>
          <span class="price-cell">${formatMoney(price)}</span>
          <span class="change-cell ${direction}">${formatPercent(change)}</span>
        </button>
      `;
    })
    .join("");

  if (list.length > visibleList.length) {
    el.marketList.insertAdjacentHTML("beforeend", `
      <div class="market-row market-count">
        Mostrando ${visibleList.length} de ${list.length}. Use a busca para filtrar.
      </div>
    `);
  }

  if (!list.length) {
    el.marketList.innerHTML = `<div class="market-row">Nenhum mercado encontrado</div>`;
  }
}

function scheduleMarketRender() {
  if (state.marketRenderTimer) return;
  state.marketRenderTimer = requestAnimationFrame(() => {
    state.marketRenderTimer = null;
    renderMarkets();
  });
}

function renderHeader() {
  const market = getMarket();
  const ticker = state.tickers.get(state.selectedSymbol);
  const change = Number(ticker?.P ?? 0);
  el.selectedPair.textContent = formatPair(market.symbol);
  el.chartTitle.textContent = formatPair(market.symbol);
  el.chartSubtitle.textContent = `${market.name} spot contra Tether`;
  el.priceLabel.textContent = `Preco ${state.displayCurrency}`;
  el.orderPriceLabel.textContent = `Preco ${state.displayCurrency}`;
  el.lastPrice.textContent = formatMoney(ticker?.c ?? state.candles.at(-1)?.close);
  el.change24h.textContent = formatPercent(change);
  el.change24h.className = change >= 0 ? "up" : "down";
  el.volume24h.textContent = `${compactNumber(Number(ticker?.q || 0) * fxRate())} ${state.displayCurrency}`;
  if (ticker?.c && !state.userEditedOrderPrice) {
    const price = Number(ticker.c) * fxRate();
    el.orderPrice.value = price.toFixed(price >= 1 ? 2 : 6);
  }
  updateOrderTotal();
  renderSignals();
}

function renderBook() {
  const askQuantities = state.asks.map((item) => Number(item[1])).filter(Number.isFinite);
  const bidQuantities = state.bids.map((item) => Number(item[1])).filter(Number.isFinite);
  const maxAsk = Math.max(...askQuantities, 1);
  const maxBid = Math.max(...bidQuantities, 1);

  el.asks.innerHTML = state.asks
    .slice(0, 9)
    .reverse()
    .map(([price, qty]) => bookRow(price, qty, maxAsk, "down"))
    .join("");

  el.bids.innerHTML = state.bids
    .slice(0, 9)
    .map(([price, qty]) => bookRow(price, qty, maxBid, "up"))
    .join("");

  const bestAsk = Number(state.asks[0]?.[0]);
  const bestBid = Number(state.bids[0]?.[0]);
  if (Number.isFinite(bestAsk) && Number.isFinite(bestBid)) {
    const mid = (bestAsk + bestBid) / 2;
    const spread = bestAsk - bestBid;
    el.midPrice.textContent = formatMoney(mid);
    el.spreadValue.textContent = `Spread ${formatMoney(spread)}`;
  } else {
    el.midPrice.textContent = "--";
    el.spreadValue.textContent = "Spread --";
  }
}

function bookRow(price, qty, maxQty, direction) {
  const priceNumber = Number(price);
  const quantity = Number(qty);
  const notional = priceNumber * quantity;
  const fill = Number.isFinite(quantity) && Number.isFinite(maxQty) && maxQty > 0
    ? Math.min(100, Math.max(0, (quantity / maxQty) * 100))
    : 0;
  return `
    <div class="book-row">
      <span class="${direction}">${formatMoney(priceNumber)}</span>
      <span>${compactNumber(quantity)}</span>
      <span>${compactNumber(notional * fxRate())}</span>
      <i class="depth-fill" style="width:${fill}%"></i>
    </div>
  `;
}

function renderTrades() {
  el.recentTrades.innerHTML = state.trades
    .slice(0, 18)
    .map((trade) => `
      <div class="trade-row">
        <span class="${trade.maker ? "down" : "up"}">${formatMoney(trade.price)}</span>
        <span>${compactNumber(trade.qty)}</span>
        <span>${new Date(trade.time).toLocaleTimeString("pt-BR", { hour12: false })}</span>
      </div>
    `)
    .join("");
}

function renderAll() {
  renderMarkets();
  renderHeader();
  renderBook();
  renderTrades();
  renderSimulation();
  renderSignals();
  drawChart();
}

async function loadHistoricalCandles() {
  state.historicalAbort?.abort();
  state.historicalAbort = new AbortController();
  if (state.interval === "1s") {
    loadRecentSecondCandles(state.historicalAbort.signal);
    return;
  }
  const targetLimit = candleLimitForRange();
  const endTime = Date.now();
  setFeedStatus("Carregando", "status-waiting");

  try {
    const rows = await fetchKlinePages({
      symbol: state.selectedSymbol,
      interval: state.interval,
      endTime,
      targetLimit,
      signal: state.historicalAbort.signal
    });
    state.candles = rows.map((row) => ({
      time: row[0],
      open: Number(row[1]),
      high: Number(row[2]),
      low: Number(row[3]),
      close: Number(row[4]),
      volume: Number(row[5]),
      closed: true
    }));
    scrollChartToLatest();
    setFeedStatus("Ao vivo", "status-live");
  } catch (error) {
    if (error.name === "AbortError") return;
    state.candles = createFallbackCandles();
    scrollChartToLatest();
    setFeedStatus("Fallback", "status-error");
  }

  drawChart();
}

async function fetchKlinePages({ symbol, interval, endTime, targetLimit, signal }) {
  const pages = [];
  let before = endTime;
  let remaining = targetLimit;

  while (remaining > 0) {
    const pageLimit = Math.min(BINANCE_KLINE_PAGE_LIMIT, remaining);
    const url = new URL("https://api.binance.com/api/v3/klines");
    url.searchParams.set("symbol", symbol);
    url.searchParams.set("interval", interval);
    url.searchParams.set("endTime", String(before));
    url.searchParams.set("limit", String(pageLimit));

    const response = await fetch(url, { signal });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);

    const rows = await response.json();
    if (!rows.length) break;

    pages.unshift(rows);
    remaining -= rows.length;

    const firstOpenTime = Number(rows[0]?.[0]);
    if (!Number.isFinite(firstOpenTime) || rows.length < pageLimit) break;
    before = firstOpenTime - 1;
  }

  return pages.flat().slice(-targetLimit);
}

async function loadRecentSecondCandles(signal) {
  const url = new URL("https://api.binance.com/api/v3/aggTrades");
  url.searchParams.set("symbol", state.selectedSymbol);
  url.searchParams.set("limit", String(Math.min(BINANCE_KLINE_PAGE_LIMIT, candleLimitForRange())));
  setFeedStatus("Carregando", "status-waiting");

  try {
    const response = await fetch(url, { signal });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const trades = await response.json();
    state.candles = aggregateSecondCandles(trades);
    if (!state.candles.length) state.candles = createFallbackCandles();
    scrollChartToLatest();
    setFeedStatus("Ao vivo", "status-live");
  } catch (error) {
    if (error.name === "AbortError") return;
    state.candles = createFallbackCandles();
    scrollChartToLatest();
    setFeedStatus("Fallback", "status-error");
  }

  drawChart();
}

function aggregateSecondCandles(trades) {
  const candles = [];
  trades
    .slice()
    .sort((a, b) => a.T - b.T)
    .forEach((trade) => {
      appendSecondCandle(candles, Number(trade.p), Number(trade.q), Number(trade.T));
    });
  return candles.slice(-candleLimitForRange());
}

function appendSecondCandle(candles, price, quantity, time) {
  if (!Number.isFinite(price) || !Number.isFinite(quantity) || !Number.isFinite(time)) return;
  const second = Math.floor(time / 1000) * 1000;
  const last = candles.at(-1);
  if (last && last.time === second) {
    last.high = Math.max(last.high, price);
    last.low = Math.min(last.low, price);
    last.close = price;
    last.volume += quantity;
    return;
  }

  if (last && last.time < second - 1000) {
    let nextSecond = last.time + 1000;
    while (nextSecond < second && candles.length < candleLimitForRange()) {
      const previousClose = candles.at(-1).close;
      candles.push({
        time: nextSecond,
        open: previousClose,
        high: previousClose,
        low: previousClose,
        close: previousClose,
        volume: 0,
        closed: true
      });
      nextSecond += 1000;
    }
  }

  candles.push({
    time: second,
    open: price,
    high: price,
    low: price,
    close: price,
    volume: quantity,
    closed: false
  });
}

function syncSecondCandleClock() {
  if (state.interval !== "1s" || !state.candles.length) return;
  if (!isValidCandle(state.candles.at(-1))) return;
  const nowSecond = Math.floor(Date.now() / 1000) * 1000;
  let nextSecond = state.candles.at(-1).time + 1000;
  let added = 0;

  while (nextSecond <= nowSecond && added < candleLimitForRange()) {
    const price = state.candles.at(-1).close;
    state.candles.push({
      time: nextSecond,
      open: price,
      high: price,
      low: price,
      close: price,
      volume: 0,
      closed: false
    });
    nextSecond += 1000;
    added += 1;
  }

  state.candles = state.candles.slice(-candleLimitForRange());
  drawChart();
}

function latestMarketPrice() {
  const tickerPrice = Number(state.tickers.get(state.selectedSymbol)?.c);
  if (Number.isFinite(tickerPrice) && tickerPrice > 0) return tickerPrice;
  const lastCandlePrice = Number(state.candles.at(-1)?.close);
  return Number.isFinite(lastCandlePrice) && lastCandlePrice > 0 ? lastCandlePrice : null;
}

function upsertLiveMarketCandle(price, time = Date.now()) {
  if (state.interval === "1s" || !Number.isFinite(price) || !state.candles.length) return;
  const duration = intervalMs(state.interval);
  const bucketTime = Math.floor(time / duration) * duration;
  const last = state.candles.at(-1);
  if (!isValidCandle(last) || !Number.isFinite(bucketTime)) return;

  if (last.time === bucketTime) {
    last.high = Math.max(last.high, price);
    last.low = Math.min(last.low, price);
    last.close = price;
    last.closed = false;
    return;
  }

  if (last.time < bucketTime) {
    state.candles.push({
      time: bucketTime,
      open: last.close,
      high: Math.max(last.close, price),
      low: Math.min(last.close, price),
      close: price,
      volume: 0,
      closed: false
    });
    state.candles = state.candles.slice(-candleLimitForRange());
  }
}

function syncMarketClock() {
  const price = latestMarketPrice();
  if (state.interval === "1s") {
    syncSecondCandleClock();
    return;
  }
  if (price !== null) upsertLiveMarketCandle(price);
  drawChart();
}

function startMarketClock() {
  clearInterval(state.marketClockTimer);
  state.marketClockTimer = setInterval(syncMarketClock, 1000);
}

function candleLimitForRange() {
  const interval = intervalMs(state.interval);
  const requestedByRange = Number.isFinite(interval) && interval > 0
    ? Math.ceil((state.rangeDays * 86_400_000) / interval) + 2
    : 1000;
  const baseInterval = intervalMs("15m");
  const expandedByInterval = Number.isFinite(interval) && interval > baseInterval
    ? Math.ceil(96 * (interval / baseInterval))
    : 80;
  return Math.max(80, Math.max(requestedByRange, expandedByInterval));
}

function recommendedInterval(days) {
  if (days <= 1) return "15m";
  if (days <= 2) return "30m";
  if (days <= 7) return "1h";
  if (days <= 30) return "4h";
  return "1d";
}

function applyChartRange(days, syncInterval = true) {
  const normalizedDays = Math.max(1, Math.min(365, Math.floor(Number(days) || 1)));
  state.rangeDays = normalizedDays;
  el.rangeDaysInput.value = String(normalizedDays);
  if (syncInterval) {
    state.interval = recommendedInterval(normalizedDays);
    syncIntervalButtons();
  }
  resetChartViewport();
  syncRangeButtons();
  state.candles = [];
  state.hoverIndex = null;
  loadHistoricalCandles();
  connectSelectedStreams();
}

function createFallbackCandles() {
  const ticker = state.tickers.get(state.selectedSymbol);
  const seed = Number(ticker?.c) || 100;
  const now = Date.now();
  const step = intervalMs(state.interval);
  let price = seed;
  const count = Math.min(180, candleLimitForRange());
  return Array.from({ length: count }, (_, index) => {
    const open = price;
    const drift = Math.sin(index / 5) * seed * 0.002;
    const close = Math.max(seed * 0.02, open + drift + (Math.random() - 0.48) * seed * 0.006);
    const high = Math.max(open, close) + Math.random() * seed * 0.004;
    const low = Math.min(open, close) - Math.random() * seed * 0.004;
    price = close;
    return {
      time: now - (count - index) * step,
      open,
      high,
      low,
      close,
      volume: Math.random() * 1000,
      closed: true
    };
  });
}

function intervalMs(interval) {
  const unit = String(interval || "").at(-1);
  const value = Number(String(interval || "").slice(0, -1));
  const factors = { s: 1000, m: 60_000, h: 3_600_000, d: 86_400_000 };
  if (!Number.isFinite(value) || value <= 0 || !factors[unit]) return 60_000;
  return value * factors[unit];
}

function connectSelectedStreams() {
  if (state.selectedSocket) state.selectedSocket.close(1000, "switch market");
  clearTimeout(state.reconnectTimer);
  startMarketClock();

  const symbol = state.selectedSymbol.toLowerCase();
  const streams = [
    ...(state.interval === "1s" ? [] : [`${symbol}@kline_${state.interval}`]),
    `${symbol}@depth20@100ms`,
    `${symbol}@aggTrade`,
    `${symbol}@ticker`
  ].join("/");

  const socket = new WebSocket(`wss://stream.binance.com:9443/stream?streams=${streams}`);
  state.selectedSocket = socket;

  socket.addEventListener("open", () => setFeedStatus("Ao vivo", "status-live"));
  socket.addEventListener("message", (event) => {
    if (state.selectedSocket !== socket) return;
    let payload;
    try {
      payload = JSON.parse(event.data);
    } catch {
      return;
    }
    handleStreamPayload(payload.data);
  });
  socket.addEventListener("close", (event) => {
    if (state.selectedSocket !== socket) return;
    if (event.code === 1000) return;
    setFeedStatus("Reconectando", "status-waiting");
    state.reconnectTimer = setTimeout(connectSelectedStreams, 1600);
  });
  socket.addEventListener("error", () => setFeedStatus("Erro stream", "status-error"));
}

function connectTickerStream() {
  const socket = new WebSocket("wss://stream.binance.com:9443/ws/!ticker@arr");
  state.tickerSocket = socket;
  socket.addEventListener("message", (event) => {
    let payload;
    try {
      payload = JSON.parse(event.data);
    } catch {
      return;
    }
    if (!Array.isArray(payload)) return;
    for (const ticker of payload) {
      if (MARKET_SYMBOLS.has(ticker.s)) {
        state.tickers.set(ticker.s, ticker);
      }
    }
    scheduleMarketRender();
    renderHeader();
  });
  socket.addEventListener("close", () => setTimeout(connectTickerStream, 2500));
}

function handleStreamPayload(data) {
  if (!data || typeof data !== "object") return;
  if (data.e === "kline") {
    const k = data.k;
    upsertCandle({
      time: k.t,
      open: Number(k.o),
      high: Number(k.h),
      low: Number(k.l),
      close: Number(k.c),
      volume: Number(k.v),
      closed: k.x
    });
    drawChart();
  }

  if (data.e === "depthUpdate" || data.lastUpdateId) {
    state.asks = data.asks || [];
    state.bids = data.bids || [];
    renderBook();
  }

  if (data.e === "aggTrade") {
    const price = Number(data.p);
    const quantity = Number(data.q);
    state.trades.unshift({
      price,
      qty: quantity,
      time: data.T,
      maker: data.m
    });
    state.trades = state.trades.slice(0, 42);
    renderTrades();
    if (state.interval === "1s") {
      appendSecondCandle(state.candles, price, quantity, data.T);
      state.candles = state.candles.slice(-candleLimitForRange());
      drawChart();
    }
  }

  if (data.e === "24hrTicker") {
    state.tickers.set(data.s, data);
    scheduleMarketRender();
    renderHeader();
  }
}

function upsertCandle(candle) {
  if (!isValidCandle(candle)) return;
  const last = state.candles.at(-1);
  if (last && last.time === candle.time) {
    state.candles[state.candles.length - 1] = candle;
  } else {
    state.candles.push(candle);
    state.candles = state.candles.slice(-candleLimitForRange());
  }
}

function resizeChart() {
  const rect = el.priceChart.getBoundingClientRect();
  const dpr = Math.max(1, Math.min(window.devicePixelRatio || 1, 2));
  chart.width = Math.floor(rect.width);
  chart.height = Math.floor(rect.height);
  chart.dpr = dpr;
  el.priceChart.width = Math.floor(rect.width * dpr);
  el.priceChart.height = Math.floor(rect.height * dpr);
  chart.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  drawChart();
}

function drawChart() {
  const ctx = chart.ctx;
  if (!chart.width || !chart.height) return;

  ctx.clearRect(0, 0, chart.width, chart.height);
  ctx.fillStyle = "#181a20";
  ctx.fillRect(0, 0, chart.width, chart.height);

  const candles = visibleCandles();
  const plotWidth = chart.width - chart.plot.left - chart.plot.right;
  const priceHeight = chart.height - chart.plot.top - chart.plot.bottom;
  const volumeTop = chart.height - chart.plot.bottom + 18;
  const volumeHeight = chart.plot.bottom - 58;

  if (plotWidth <= 0 || priceHeight <= 0 || volumeHeight <= 0) {
    el.chartStats.innerHTML = "";
    el.crosshairCard.classList.add("hidden");
    ctx.fillStyle = "#848e9c";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("Grafico sem espaco suficiente", chart.width / 2, chart.height / 2);
    return;
  }

  if (!candles.length) {
    el.chartStats.innerHTML = "";
    el.crosshairCard.classList.add("hidden");
    ctx.fillStyle = "#848e9c";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("Aguardando dados do mercado...", chart.width / 2, chart.height / 2);
    return;
  }

  const minPrice = Math.min(...candles.map((candle) => candle.low));
  const maxPrice = Math.max(...candles.map((candle) => candle.high));
  const maxVolume = Math.max(...candles.map((candle) => Number(candle.volume) || 0), 1);
  const pricePadding = (maxPrice - minPrice) * 0.08 || maxPrice * 0.02 || 1;
  const low = minPrice - pricePadding;
  const high = maxPrice + pricePadding;
  const xStep = plotWidth / candles.length;
  const candleWidth = candleBodyWidth(xStep);

  const y = (price) => chart.plot.top + ((high - price) / (high - low)) * priceHeight;

  candles.forEach((candle, index) => {
    const x = chart.plot.left + index * xStep + xStep / 2;
    const isUp = candle.close >= candle.open;
    const color = isUp ? "#0ecb81" : "#f6465d";
    const openY = y(candle.open);
    const closeY = y(candle.close);
    const highY = y(candle.high);
    const lowY = y(candle.low);
    const bodyY = Math.min(openY, closeY);
    const bodyHeight = Math.max(1, Math.abs(closeY - openY));
    const volHeight = (candle.volume / maxVolume) * volumeHeight;

    ctx.strokeStyle = color;
    ctx.beginPath();
    ctx.moveTo(x, highY);
    ctx.lineTo(x, lowY);
    ctx.stroke();

    ctx.fillStyle = color;
    ctx.fillRect(x - candleWidth / 2, bodyY, candleWidth, bodyHeight);
    ctx.globalAlpha = 0.28;
    ctx.fillRect(x - candleWidth / 2, volumeTop + volumeHeight - volHeight, candleWidth, volHeight);
    ctx.globalAlpha = 1;
  });

  renderChartStats(candles);
  drawAxis(ctx, candles, { low, high, y, xStep, plotWidth, priceHeight });
  drawLastPrice(ctx, candles.at(-1), y);
  drawHover(candles);
}

function candleBodyWidth(xStep) {
  if (!Number.isFinite(xStep) || xStep <= 0) return 3;
  return Math.max(1, Math.min(12, xStep * 0.72));
}

function averageTrueRange(candles, period = 14) {
  if (candles.length < 2) return null;
  const ranges = candles.map((candle, index) => {
    const previousClose = candles[index - 1]?.close ?? candle.close;
    return Math.max(
      candle.high - candle.low,
      Math.abs(candle.high - previousClose),
      Math.abs(candle.low - previousClose)
    );
  });
  const slice = ranges.slice(-period);
  return slice.reduce((sum, value) => sum + value, 0) / slice.length;
}

function relativeStrengthIndex(candles, period = 14) {
  if (candles.length <= period) return null;
  const deltas = candles.slice(1).map((candle, index) => candle.close - candles[index].close);
  const slice = deltas.slice(-period);
  const gains = slice.filter((value) => value > 0).reduce((sum, value) => sum + value, 0) / period;
  const losses = Math.abs(slice.filter((value) => value < 0).reduce((sum, value) => sum + value, 0) / period);
  if (!losses) return 100;
  return 100 - 100 / (1 + gains / losses);
}

function renderChartStats(candles) {
  const first = candles[0];
  const last = candles.at(-1);
  if (!first || !last) {
    el.chartStats.innerHTML = "";
    return;
  }
  const rangeChange = first.open ? ((last.close - first.open) / first.open) * 100 : null;
  const high = Math.max(...candles.map((candle) => candle.high));
  const low = Math.min(...candles.map((candle) => candle.low));
  const volume = candles.reduce((sum, candle) => sum + (Number(candle.volume) || 0), 0);
  const atr = averageTrueRange(candles);
  const rsi = relativeStrengthIndex(candles);
  const stats = [
    ["Periodo", rangeChange === null ? "--" : formatPercent(rangeChange)],
    ["Ultimo", formatMoney(last.close)],
    ["Max", formatMoney(high)],
    ["Min", formatMoney(low)],
    ["Volume", compactNumber(volume)],
    ["RSI/ATR", `${Number.isFinite(rsi) ? rsi.toFixed(1) : "--"} / ${Number.isFinite(atr) ? formatMoney(atr) : "--"}`]
  ];

  el.chartStats.innerHTML = stats.map(([label, value]) => `
    <div class="chart-stat">
      <span>${label}</span>
      <strong>${value}</strong>
    </div>
  `).join("");
}

function drawAxis(ctx, candles, meta) {
  ctx.fillStyle = "#848e9c";
  ctx.font = "12px Inter, system-ui, sans-serif";
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";

  for (let i = 0; i <= 5; i += 1) {
    const value = meta.high - ((meta.high - meta.low) / 5) * i;
    const y = chart.plot.top + (meta.priceHeight / 5) * i;
    ctx.fillText(formatMoney(value), chart.width - chart.plot.right + 10, y);
  }

  ctx.textAlign = "center";
  ctx.textBaseline = "top";
  const minLabelGap = axisNeedsDate(candles) ? 94 : state.interval.endsWith("s") ? 74 : 58;
  const labelCount = Math.min(5, candles.length, Math.max(2, Math.floor(meta.plotWidth / minLabelGap)));
  for (let i = 0; i < labelCount; i += 1) {
    const index = Math.round((candles.length - 1) * (i / Math.max(1, labelCount - 1)));
    const candle = candles[index];
    const x = chart.plot.left + index * meta.xStep + meta.xStep / 2;
    ctx.fillText(shortTime(candle.time, candles), x, chart.height - 36);
  }
}

function drawLastPrice(ctx, candle, yScale) {
  if (!candle) return;
  const y = yScale(candle.close);
  ctx.setLineDash([]);
  ctx.fillStyle = "#f0b90b";
  ctx.fillRect(chart.width - chart.plot.right + 5, y - 11, chart.plot.right - 10, 22);
  ctx.fillStyle = "#17140a";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(formatMoney(candle.close), chart.width - chart.plot.right / 2, y);
}

function drawHover(candles) {
  if (state.hoverIndex === null || !candles[state.hoverIndex]) {
    el.crosshairCard.classList.add("hidden");
    return;
  }

  const candle = candles[state.hoverIndex];
  el.crosshairCard.classList.remove("hidden");
  el.crosshairCard.innerHTML = `
    <div><strong>${shortDate(candle.time)}</strong></div>
    <div>O ${formatMoney(candle.open)} H ${formatMoney(candle.high)}</div>
    <div>L ${formatMoney(candle.low)} C ${formatMoney(candle.close)}</div>
    <div>Vol ${compactNumber(candle.volume)}</div>
  `;
}

function isValidCandle(candle) {
  return Boolean(candle) &&
    Number.isFinite(candle.time) &&
    Number.isFinite(candle.open) &&
    Number.isFinite(candle.high) &&
    Number.isFinite(candle.low) &&
    Number.isFinite(candle.close);
}

function visibleCandles() {
  const candles = allValidCandles();
  const visibleCount = chartVisibleCandleCount(candles.length);
  const maxStart = Math.max(0, candles.length - visibleCount);

  if (state.chartPinnedToLatest) {
    state.candleStartIndex = maxStart;
  } else {
    state.candleStartIndex = Math.max(0, Math.min(maxStart, state.candleStartIndex));
  }

  syncChartScroll(maxStart);
  return candles.slice(state.candleStartIndex, state.candleStartIndex + visibleCount);
}

function allValidCandles() {
  return state.candles.filter(isValidCandle);
}

function defaultVisibleCandleCount() {
  const plotWidth = chart.width - chart.plot.left - chart.plot.right;
  if (!Number.isFinite(plotWidth) || plotWidth <= 0) return 140;
  return Math.max(40, Math.min(260, Math.floor(plotWidth / DEFAULT_VISIBLE_CANDLE_WIDTH)));
}

function chartVisibleCandleCount(total = allValidCandles().length) {
  if (total <= 0) return 0;
  const requested = state.visibleCandles === "all"
    ? total
    : Number(state.visibleCandles);
  const normalized = Number.isFinite(requested) && requested > 0
    ? Math.round(requested)
    : defaultVisibleCandleCount();
  return Math.max(1, Math.min(total, normalized));
}

function maxChartStartIndex(candles = allValidCandles()) {
  return Math.max(0, candles.length - chartVisibleCandleCount(candles.length));
}

function resetChartViewport() {
  state.visibleCandles = defaultVisibleCandleCount();
  state.candleStartIndex = 0;
  state.chartPinnedToLatest = true;
  state.hoverIndex = null;
}

function scrollChartToLatest() {
  state.chartPinnedToLatest = true;
  state.candleStartIndex = maxChartStartIndex();
}

function setChartStartIndex(value) {
  const maxStart = maxChartStartIndex();
  state.candleStartIndex = Math.max(0, Math.min(maxStart, Math.round(Number(value) || 0)));
  state.chartPinnedToLatest = state.candleStartIndex >= maxStart;
  state.hoverIndex = null;
}

function syncChartScroll(maxStart = maxChartStartIndex()) {
  if (!el.chartScroll) return;
  el.chartScroll.max = String(maxStart);
  el.chartScroll.value = String(Math.max(0, Math.min(maxStart, state.candleStartIndex)));
  el.chartScroll.disabled = maxStart <= 0;
  el.chartScroll.classList.toggle("hidden", maxStart <= 0);
}

function axisNeedsDate(candles) {
  const first = candles[0]?.time;
  const last = candles.at(-1)?.time;
  const span = Number.isFinite(first) && Number.isFinite(last) ? last - first : 0;
  return state.interval.endsWith("d") || span >= 18 * 3_600_000;
}

function twoDigits(value) {
  return String(value).padStart(2, "0");
}

function shortTime(time, candles = state.candles) {
  const date = new Date(time);
  const day = twoDigits(date.getDate());
  const month = twoDigits(date.getMonth() + 1);
  const hour = twoDigits(date.getHours());
  const minute = twoDigits(date.getMinutes());
  const second = twoDigits(date.getSeconds());

  if (state.interval.endsWith("d")) return `${day}/${month}`;
  if (state.interval.endsWith("s")) return `${hour}:${minute}:${second}`;
  if (axisNeedsDate(candles)) return `${day}/${month} ${hour}:${minute}`;
  return `${hour}:${minute}`;
}

function shortDate(time) {
  return new Date(time).toLocaleString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false
  });
}

function selectMarket(symbol) {
  if (symbol === state.selectedSymbol) return;
  state.selectedSymbol = symbol;
  state.userEditedOrderPrice = false;
  state.candles = [];
  state.asks = [];
  state.bids = [];
  state.trades = [];
  resetChartViewport();
  renderAll();
  loadHistoricalCandles();
  connectSelectedStreams();
  if (state.currentPage === "newsPage") loadNews();
}

function setMode(mode) {
  state.mode = mode;
  el.spotMode.classList.toggle("active", mode === "spot");
  el.memeMode.classList.toggle("active", mode === "meme");
  document.body.classList.toggle("meme-mode", mode === "meme");
  if (mode === "meme" && getMarket().category !== "meme") {
    selectMarket("DOGEUSDT");
  }
  renderMarkets();
}

function updateOrderTotal() {
  const price = Number(el.orderPrice.value);
  const amount = Number(el.orderAmount.value);
  if (Number.isFinite(price) && Number.isFinite(amount) && price > 0 && amount > 0) {
    el.orderTotal.textContent = `${formatPrice(price * amount)} ${state.displayCurrency}`;
  } else {
    el.orderTotal.textContent = `-- ${state.displayCurrency}`;
  }
  updateSimulationButtons();
}

function simulationPosition(symbol = state.selectedSymbol) {
  return Number(state.simulation.positions[symbol] || 0);
}

function renderSimulation() {
  const cashDisplay = state.simulation.cashUsd * fxRate();
  const position = simulationPosition();
  const market = getMarket();
  el.simCash.textContent = `${formatPrice(cashDisplay)} ${state.displayCurrency}`;
  el.simPosition.textContent = `${formatPrice(position)} ${market.base}`;
  el.simHistory.innerHTML = state.simulation.history.slice(0, 5).map((item) => {
    const side = item.side === "sell" ? "sell" : "buy";
    const sideLabel = side === "buy" ? "Compra" : "Venda";
    return `
      <div class="sim-history-row ${side}">
        <span>${sideLabel} ${escapeHTML(item.base)}</span>
        <strong>${formatPrice(item.amount)} @ ${formatPrice(item.price)} ${escapeHTML(item.currency)}</strong>
      </div>
    `;
  }).join("");
  updateSimulationButtons();
}

function updateSimulationButtons() {
  const price = Number(el.orderPrice.value);
  const amount = Number(el.orderAmount.value);
  const total = price * amount;
  const valid = Number.isFinite(total) && total > 0;
  const cashDisplay = state.simulation.cashUsd * fxRate();
  el.simBuy.disabled = !valid || total > cashDisplay;
  el.simSell.disabled = !valid || amount > simulationPosition();
}

function executeSimulation(side) {
  const price = Number(el.orderPrice.value);
  const amount = Number(el.orderAmount.value);
  const totalDisplay = price * amount;
  const totalUsd = totalDisplay / fxRate();
  const market = getMarket();
  if (!Number.isFinite(totalUsd) || totalUsd <= 0 || amount <= 0) {
    showToast("Ordem invalida", "Informe preco e quantidade.", "error");
    return;
  }

  if (side === "buy") {
    if (totalUsd > state.simulation.cashUsd) {
      showToast("Saldo insuficiente", "A compra simulada excede seu saldo.", "error");
      return;
    }
    state.simulation.cashUsd -= totalUsd;
    state.simulation.positions[state.selectedSymbol] = simulationPosition() + amount;
  } else {
    if (amount > simulationPosition()) {
      showToast("Posicao insuficiente", "A venda simulada excede sua posicao.", "error");
      return;
    }
    state.simulation.cashUsd += totalUsd;
    state.simulation.positions[state.selectedSymbol] = simulationPosition() - amount;
  }

  const item = {
    side,
    symbol: state.selectedSymbol,
    base: market.base,
    amount,
    price,
    total: totalDisplay,
    currency: state.displayCurrency,
    time: Date.now()
  };
  state.simulation.history.unshift(item);
  state.simulation.history = state.simulation.history.slice(0, 30);
  writeStorage("trade-simulation", JSON.stringify(state.simulation));
  renderSimulation();
  showToast(
    side === "buy" ? "Compra simulada" : "Venda simulada",
    `${formatPrice(amount)} ${market.base} por ${formatPrice(totalDisplay)} ${state.displayCurrency}`,
    side
  );
}

function loadSimulation() {
  try {
    const saved = JSON.parse(readStorage("trade-simulation") || "null");
    if (saved && Number.isFinite(saved.cashUsd) && saved.positions && Array.isArray(saved.history)) {
      state.simulation = saved;
    }
  } catch {
    // Ignore corrupted simulation state.
  }
}

function showToast(title, message, type = "info") {
  const toast = document.createElement("div");
  toast.className = `toast ${type}`;
  toast.innerHTML = `<strong>${escapeHTML(title)}</strong><span>${escapeHTML(message)}</span>`;
  el.toastStack.appendChild(toast);
  window.setTimeout(() => toast.classList.add("visible"), 20);
  window.setTimeout(() => {
    toast.classList.remove("visible");
    window.setTimeout(() => toast.remove(), 260);
  }, 3600);
}

async function loadFxRates() {
  el.fxStatus.textContent = "Atualizando cambio";
  try {
    const response = await fetch("https://open.er-api.com/v6/latest/USD");
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();
    if (data.result && data.result !== "success") throw new Error(data.result);
    state.fxRates = { USD: 1, ...data.rates };
    state.fxUpdatedAt = new Date();
    el.fxStatus.textContent = `Atualizado ${state.fxUpdatedAt.toLocaleTimeString("pt-BR", { hour12: false })}`;
  } catch {
    el.fxStatus.textContent = "Cambio indisponivel";
  }

  renderFxSettings();
  renderAll();
}

function renderFxSettings() {
  const selected = state.fxRates[state.displayCurrency];
  el.selectedFxRate.textContent = selected
    ? `${formatPrice(selected)} ${state.displayCurrency}`
    : "--";

  el.fxGrid.innerHTML = FIAT_OPTIONS.map((currency) => {
    const rate = state.fxRates[currency];
    const active = currency === state.displayCurrency ? " active" : "";
    return `
      <button class="fx-card${active}" data-fiat="${currency}" type="button">
        <span>${currency}</span>
        <strong>${rate ? formatPrice(rate) : "--"}</strong>
      </button>
    `;
  }).join("");
}

function renderNewsFilterOptions() {
  const selectedCoin = state.newsCoin;
  el.newsSource.innerHTML = `
    <option value="all">Todos</option>
    <option value="professional">Sites conhecidos</option>
    <option value="community">Sites amadores</option>
    ${NEWS_SOURCES.map((source) => `<option value="${escapeHTML(source.id)}">${escapeHTML(source.name)}</option>`).join("")}
  `;
  el.newsSource.value = state.newsSource;

  el.newsCoin.innerHTML = `
    <option value="selected">Moeda selecionada</option>
    ${MARKETS.slice()
      .sort((a, b) => a.base.localeCompare(b.base))
      .map((market) => `<option value="${escapeHTML(market.symbol)}">${escapeHTML(market.base)} - ${escapeHTML(market.name)}</option>`)
      .join("")}
  `;
  const normalizedCoin = selectedCoin === "selected" || MARKET_SYMBOLS.has(selectedCoin)
    ? selectedCoin
    : "selected";
  state.newsCoin = normalizedCoin;
  el.newsCoin.value = normalizedCoin;
}

function applyResolutionSettings() {
  const width = Math.max(800, Math.min(7680, Number(el.resolutionWidth.value) || 1280));
  const height = Math.max(600, Math.min(4320, Number(el.resolutionHeight.value) || 1024));
  el.resolutionWidth.value = String(width);
  el.resolutionHeight.value = String(height);
  const scale = Math.max(0.82, Math.min(1.12, Math.min(width / 1280, height / 1024)));
  document.documentElement.style.setProperty("--ui-scale", scale.toFixed(2));
  document.documentElement.style.setProperty("--target-width", `${width}px`);
  document.documentElement.style.setProperty("--target-height", `${height}px`);

  const profileSlug = width <= 1320 || height <= 900 ? "compact" : width >= 1800 ? "ampla" : "padrao";
  const profileLabel = profileSlug === "compact" ? "Compacta" : profileSlug === "ampla" ? "Ampla" : "Padrao";
  document.body.dataset.resolutionProfile = profileSlug;
  el.densityValue.textContent = `${profileLabel} (${width}x${height})`;
  resizeChart();
}

function loadSavedPanelSizes() {
  ["market-left", "market-right", "order-bottom", "settings-left", "news-right"].forEach((key) => {
    const stored = readStorage(`trade-size-${key}`) ?? (key === "order-bottom" ? readStorage("trade-size-market-bottom") : null);
    const value = Number(stored);
    if (Number.isFinite(value) && value > 0) {
      const limits = resizeLimits(key, window.innerWidth, window.innerHeight);
      const clamped = Math.max(limits.min, Math.min(limits.max, value));
      document.documentElement.style.setProperty(`--${key}`, `${Math.round(clamped)}px`);
    }
  });
}

function readStorage(key) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeStorage(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Storage can be blocked in hardened browser profiles.
  }
}

function loadTheme() {
  const saved = readStorage("trade-theme");
  applyTheme(saved || "binance");
}

function applyTheme(theme) {
  const allowed = new Set(["binance", "pirate", "minecraft", "hacker", "oldschool"]);
  state.theme = allowed.has(theme) ? theme : "binance";
  document.body.dataset.theme = state.theme;
  writeStorage("trade-theme", state.theme);
  document.querySelectorAll("[data-theme]").forEach((button) => {
    button.classList.toggle("active", button.dataset.theme === state.theme);
  });
}

function setThemeDockVisible(visible) {
  if (!el.themeDock) return;
  el.themeDock.classList.toggle("hidden", !visible);
  if (!visible && el.themeMenu) {
    el.themeMenu.classList.add("hidden");
  }
}

function bindResizablePanels() {
  document.querySelectorAll(".resize-handle[data-resize]").forEach((handle) => {
    handle.addEventListener("pointerdown", (event) => {
      event.preventDefault();
      const key = handle.dataset.resize;
      const container = handle.closest(".trade-grid, .settings-grid, .news-grid");
      if (!container) return;
      handle.setPointerCapture(event.pointerId);
      document.body.classList.add("resizing");

      const onMove = (moveEvent) => {
        const rect = container.getBoundingClientRect();
        let value;
        if (key === "order-bottom") {
          value = rect.bottom - moveEvent.clientY;
        } else if (key === "market-left" || key === "settings-left") {
          value = moveEvent.clientX - rect.left;
        } else {
          value = rect.right - moveEvent.clientX;
        }
        const limits = resizeLimits(key, rect.width, rect.height);
        const clamped = Math.max(limits.min, Math.min(limits.max, value));
        document.documentElement.style.setProperty(`--${key}`, `${Math.round(clamped)}px`);
        writeStorage(`trade-size-${key}`, String(Math.round(clamped)));
        resizeChart();
      };

      const onUp = () => {
        document.body.classList.remove("resizing");
        if (handle.hasPointerCapture?.(event.pointerId)) {
          handle.releasePointerCapture(event.pointerId);
        }
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("pointerup", onUp);
        window.removeEventListener("pointercancel", onUp);
      };

      window.addEventListener("pointermove", onMove);
      window.addEventListener("pointerup", onUp, { once: true });
      window.addEventListener("pointercancel", onUp, { once: true });
    });
  });
}

function resizeLimits(key, containerWidth, containerHeight) {
  const width = Number.isFinite(containerWidth) && containerWidth > 0 ? containerWidth : window.innerWidth;
  const height = Number.isFinite(containerHeight) && containerHeight > 0 ? containerHeight : window.innerHeight;
  if (key === "market-left") return { min: 160, max: Math.max(160, Math.min(420, width * 0.38)) };
  if (key === "market-right") return { min: 190, max: Math.max(190, Math.min(440, width * 0.42)) };
  if (key === "order-bottom") return { min: 180, max: Math.max(180, Math.min(520, height * 0.52)) };
  if (key === "settings-left") return { min: 260, max: Math.max(260, Math.min(760, width * 0.68)) };
  if (key === "news-right") return { min: 240, max: Math.max(240, Math.min(520, width * 0.5)) };
  return { min: 180, max: 520 };
}

function switchPage(pageId) {
  state.currentPage = pageId;
  document.querySelectorAll(".page").forEach((page) => {
    page.classList.toggle("active", page.id === pageId);
  });
  document.querySelectorAll(".workspace-tabs button").forEach((button) => {
    button.classList.toggle("active", button.dataset.page === pageId);
  });
  if (pageId === "newsPage") loadNews();
  if (pageId === "marketPage") requestAnimationFrame(resizeChart);
}

function escapeHTML(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

async function loadNews() {
  const market = getNewsMarket();
  el.newsTitle.textContent = `News ${market.base}`;
  el.newsStatus.textContent = "Agregando fontes";
  state.newsAbort?.abort();
  state.newsAbort = new AbortController();

  try {
    const results = await Promise.allSettled(
      NEWS_SOURCES.map((source) => fetchNewsSource(source, market, state.newsAbort.signal))
    );
    const items = results.flatMap((result) => result.status === "fulfilled" ? result.value : []);
    state.newsItems = rankAndDedupeNews(items, market).slice(0, 36);
    if (!state.newsItems.length) throw new Error("empty news");
    const professional = state.newsItems.filter((item) => item.sourceType === "professional").length;
    const community = state.newsItems.filter((item) => item.sourceType === "community").length;
    el.newsStatus.textContent = `${state.newsItems.length} itens: ${professional} conhecidos, ${community} amadores`;
  } catch (error) {
    if (error.name === "AbortError") return;
    state.newsItems = fallbackNewsItems(market);
    el.newsStatus.textContent = "Noticias externas indisponiveis";
  }

  renderNews();
  renderSignals();
}

async function fetchNewsSource(source, market, signal) {
  if (source.kind === "json") return fetchCryptoCompareNews(source, market, signal);
  if (source.kind === "rss") return fetchRssNews(source, market, signal);
  if (source.kind === "hn") return fetchHackerNews(source, market, signal);
  return [];
}

async function fetchCryptoCompareNews(source, market, signal) {
  const url = new URL("https://min-api.cryptocompare.com/data/v2/news/");
  url.searchParams.set("lang", "EN");
  url.searchParams.set("categories", `${market.base},${market.name},Blockchain,Trading`);
  const response = await fetch(url, { signal });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const payload = await response.json();
  return (payload.Data || []).map((item) => normalizeNewsItem({
    title: item.title,
    body: item.body,
    url: item.url,
    publishedAt: item.published_on ? item.published_on * 1000 : Date.now(),
    sourceName: item.source || source.name,
    sourceId: source.id,
    sourceType: source.type,
    sourceWeight: source.weight
  }, market));
}

async function fetchRssNews(source, market, signal) {
  const xml = await fetchTextWithProxy(source.url, signal);
  const doc = new DOMParser().parseFromString(xml, "application/xml");
  const entries = [...doc.querySelectorAll("item, entry")].slice(0, 24);
  return entries.map((entry) => normalizeNewsItem({
    title: textFromNode(entry, "title"),
    body: textFromNode(entry, "description") || textFromNode(entry, "summary") || textFromNode(entry, "content"),
    url: textFromNode(entry, "link") || entry.querySelector("link")?.getAttribute("href"),
    publishedAt: Date.parse(textFromNode(entry, "pubDate") || textFromNode(entry, "updated") || textFromNode(entry, "published")) || Date.now(),
    sourceName: source.name,
    sourceId: source.id,
    sourceType: source.type,
    sourceWeight: source.weight
  }, market));
}

async function fetchHackerNews(source, market, signal) {
  const query = encodeURIComponent(`${market.name} ${market.base} crypto`);
  const url = `https://hn.algolia.com/api/v1/search_by_date?query=${query}&tags=story&hitsPerPage=18`;
  const response = await fetch(url, { signal });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const payload = await response.json();
  return (payload.hits || []).map((hit) => normalizeNewsItem({
    title: hit.title || hit.story_title,
    body: hit._highlightResult?.title?.value || "",
    url: hit.url || `https://news.ycombinator.com/item?id=${hit.objectID}`,
    publishedAt: Date.parse(hit.created_at) || Date.now(),
    sourceName: source.name,
    sourceId: source.id,
    sourceType: source.type,
    sourceWeight: source.weight,
    communityScore: Number(hit.points || 0),
    comments: Number(hit.num_comments || 0)
  }, market));
}

async function fetchTextWithProxy(url, signal) {
  try {
    const response = await fetch(url, { signal });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return response.text();
  } catch {
    const proxy = `https://api.allorigins.win/raw?url=${encodeURIComponent(url)}`;
    const response = await fetch(proxy, { signal });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return response.text();
  }
}

function textFromNode(parent, selector) {
  return parent.querySelector(selector)?.textContent?.trim() || "";
}

function normalizeNewsItem(raw, market) {
  const title = stripHTML(raw.title || "");
  const body = stripHTML(raw.body || "");
  const url = safeURL(raw.url);
  const text = `${title} ${body}`.toLowerCase();
  const relevance = newsRelevance(text, market);
  const sentiment = keywordScore(text, NEWS_KEYWORDS.positive) - keywordScore(text, NEWS_KEYWORDS.negative);
  const risk = keywordScore(text, NEWS_KEYWORDS.risk) + keywordScore(text, NEWS_KEYWORDS.negative);
  const ageHours = Math.max(0, (Date.now() - raw.publishedAt) / 3_600_000);
  const recency = Math.max(0, 1 - ageHours / 96);
  const community = Math.log10(1 + Number(raw.communityScore || 0) + Number(raw.comments || 0) * 2) / 4;
  const score = Math.round(100 * (
    raw.sourceWeight * 0.35 +
    relevance * 0.32 +
    recency * 0.2 +
    Math.min(0.18, community) +
    Math.min(0.12, risk * 0.02)
  ));

  return {
    title,
    body,
    url,
    source: raw.sourceName,
    sourceId: raw.sourceId,
    sourceType: raw.sourceType,
    published_on: Math.floor(raw.publishedAt / 1000),
    score: Math.max(0, Math.min(100, score)),
    sentiment,
    risk,
    relevance,
    communityScore: raw.communityScore || 0,
    comments: raw.comments || 0
  };
}

function rankAndDedupeNews(items, market) {
  const seen = new Set();
  return items
    .filter((item) => item.title && item.url && item.relevance > 0.05)
    .map((item) => ({
      ...item,
      score: item.title.toUpperCase().includes(market.base) ? Math.min(100, item.score + 8) : item.score
    }))
    .sort((a, b) => b.score - a.score || b.published_on - a.published_on)
    .filter((item) => {
      const key = item.title.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim().slice(0, 72);
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
}

function newsRelevance(text, market) {
  const tokens = [
    market.base.toLowerCase(),
    market.name.toLowerCase(),
    `${market.base.toLowerCase()}usdt`,
    "crypto",
    "bitcoin",
    "ethereum",
    "blockchain"
  ];
  const hits = tokens.reduce((count, token) => count + (text.includes(token) ? 1 : 0), 0);
  return Math.min(1, hits / 3);
}

function keywordScore(text, keywords) {
  return keywords.reduce((score, keyword) => score + (text.includes(keyword) ? 1 : 0), 0);
}

function stripHTML(value) {
  const div = document.createElement("div");
  div.innerHTML = String(value || "");
  return div.textContent?.replace(/\s+/g, " ").trim() || "";
}

function safeURL(value) {
  try {
    const url = new URL(value, window.location.href);
    return ["http:", "https:"].includes(url.protocol) ? url.href : "#";
  } catch {
    return "#";
  }
}

function fallbackNewsItems(market) {
  const query = encodeURIComponent(`${market.name} ${market.base} crypto news`);
  return [
    {
      title: `Pesquisar noticias recentes de ${market.base}`,
      body: `Abra uma busca de noticias para acompanhar manchetes recentes de ${market.name}.`,
      source: "Google News",
      sourceId: "google_news",
      sourceType: "professional",
      score: 20,
      sentiment: 0,
      risk: 0,
      relevance: 1,
      published_on: Math.floor(Date.now() / 1000),
      url: `https://news.google.com/search?q=${query}`
    }
  ];
}

function renderNews() {
  const cutoff = Date.now() - state.newsDays * 86_400_000;
  const filtered = state.newsItems.filter((item) => {
    const dateMatch = !item.published_on || item.published_on * 1000 >= cutoff;
    const typeMatch = state.newsFilter === "all" ? true : state.newsFilter === "high" ? item.score >= 65 : item.sourceType === state.newsFilter;
    const sourceMatch = state.newsSource === "all"
      ? true
      : state.newsSource === "professional" || state.newsSource === "community"
        ? item.sourceType === state.newsSource
        : item.sourceId === state.newsSource;
    return dateMatch && typeMatch && sourceMatch;
  });

  el.newsList.innerHTML = groupNewsByDate(filtered).map(([dateLabel, items]) => `
    <section class="news-day">
      <h3>${dateLabel}</h3>
      ${items.map((item) => renderNewsItem(item)).join("")}
    </section>
  `).join("");

  if (!filtered.length) {
    el.newsList.innerHTML = `<article class="news-item"><p>Nenhuma noticia nesse filtro.</p></article>`;
  }
}

function getNewsMarket() {
  if (state.newsCoin !== "selected") return getMarket(state.newsCoin);
  return getMarket();
}

function groupNewsByDate(items) {
  const map = new Map();
  items
    .slice()
    .sort((a, b) => b.published_on - a.published_on)
    .forEach((item) => {
      const label = item.published_on
        ? new Date(item.published_on * 1000).toLocaleDateString("pt-BR", { weekday: "short", day: "2-digit", month: "2-digit" })
        : "Sem data";
      if (!map.has(label)) map.set(label, []);
      map.get(label).push(item);
    });
  return [...map.entries()];
}

function renderNewsItem(item) {
  const title = escapeHTML(item.title);
  const source = escapeHTML(item.source || "Fonte externa");
  const body = escapeHTML(item.body || item.subtitle || "");
  const url = escapeHTML(safeURL(item.url));
  const date = item.published_on
    ? new Date(item.published_on * 1000).toLocaleString("pt-BR", { timeStyle: "short" })
    : "";
  const sentiment = item.sentiment > 0 ? "positivo" : item.sentiment < 0 ? "negativo" : "neutro";
  const risk = item.risk >= 2 ? "risco alto" : item.risk === 1 ? "risco medio" : "risco baixo";
  return `
    <article class="news-item">
      <a href="${url}" target="_blank" rel="noopener noreferrer">${title}</a>
      <p>${body}</p>
      <div class="news-meta"><span>${source}</span><span>${date}</span></div>
      <div class="news-badges">
        <span>${item.sourceType === "community" ? "amador/comunidade" : "site conhecido"}</span>
        <span>score ${item.score}</span>
        <span>${sentiment}</span>
        <span>${risk}</span>
      </div>
    </article>
  `;
}

function renderSignals() {
  if (!el.signalList) return;
  const ticker = state.tickers.get(state.selectedSymbol);
  const change = Number(ticker?.P || 0);
  const quoteVolume = Number(ticker?.q || 0);
  const bestAsk = Number(state.asks[0]?.[0]);
  const bestBid = Number(state.bids[0]?.[0]);
  const spreadPct = Number.isFinite(bestAsk) && Number.isFinite(bestBid)
    ? ((bestAsk - bestBid) / ((bestAsk + bestBid) / 2)) * 100
    : null;

  const volatility = Math.abs(change) >= 12 ? "Alta" : Math.abs(change) >= 5 ? "Media" : "Baixa";
  const liquidity = quoteVolume >= 100_000_000 ? "Alta" : quoteVolume >= 10_000_000 ? "Media" : "Baixa";
  const bias = change >= 3 ? "Pressao compradora no dia" : change <= -3 ? "Pressao vendedora no dia" : "Mercado lateral no dia";
  const risk = Math.abs(change) >= 10 || (spreadPct !== null && spreadPct > 0.15) ? "Risco elevado" : "Risco moderado";
  const newsSentiment = state.newsItems.reduce((sum, item) => sum + Number(item.sentiment || 0), 0);
  const newsRisk = state.newsItems.reduce((sum, item) => sum + Number(item.risk || 0), 0);
  const newsRead = state.newsItems.length
    ? `${newsSentiment > 1 ? "positivo" : newsSentiment < -1 ? "negativo" : "misto"} / risco ${newsRisk > 8 ? "alto" : newsRisk > 3 ? "medio" : "baixo"}`
    : "sem dados";

  const rows = [
    ["Tendencia 24h", bias],
    ["Volatilidade", volatility],
    ["Liquidez", `${liquidity} (${compactNumber(quoteVolume * fxRate())} ${state.displayCurrency})`],
    ["Spread", spreadPct === null ? "--" : `${spreadPct.toFixed(3)}%`],
    ["News", newsRead],
    ["Leitura", risk]
  ];

  el.signalList.innerHTML = rows.map(([label, value]) => `
    <div class="signal-row">
      <span>${escapeHTML(label)}</span>
      <strong>${escapeHTML(value)}</strong>
    </div>
  `).join("");
}

function bindEvents() {
  document.querySelectorAll(".workspace-tabs button").forEach((button) => {
    button.addEventListener("click", () => switchPage(button.dataset.page));
  });

  document.querySelectorAll("[data-news-filter]").forEach((button) => {
    button.addEventListener("click", () => {
      document.querySelectorAll("[data-news-filter]").forEach((item) => item.classList.remove("active"));
      button.classList.add("active");
      state.newsFilter = button.dataset.newsFilter;
      renderNews();
    });
  });

  el.newsDays.addEventListener("change", () => {
    state.newsDays = Math.max(1, Math.min(30, Math.floor(Number(el.newsDays.value) || 7)));
    el.newsDays.value = String(state.newsDays);
    renderNews();
  });

  el.newsSource.addEventListener("change", () => {
    state.newsSource = el.newsSource.value;
    renderNews();
  });

  el.newsCoin.addEventListener("change", () => {
    state.newsCoin = el.newsCoin.value;
    loadNews();
  });

  el.marketList.addEventListener("click", (event) => {
    const row = event.target.closest("[data-symbol]");
    if (row) selectMarket(row.dataset.symbol);
  });

  document.querySelectorAll(".market-tabs button").forEach((button) => {
    button.addEventListener("click", () => {
      document.querySelectorAll(".market-tabs button").forEach((item) => item.classList.remove("active"));
      button.classList.add("active");
      state.filter = button.dataset.filter;
      renderMarkets();
    });
  });

  document.querySelectorAll(".intervals button").forEach((button) => {
    button.addEventListener("click", () => {
      document.querySelectorAll(".intervals button").forEach((item) => item.classList.remove("active"));
      button.classList.add("active");
      state.interval = button.dataset.interval;
      state.candles = [];
      resetChartViewport();
      loadHistoricalCandles();
      connectSelectedStreams();
    });
  });

  document.querySelectorAll(".range-controls [data-range-days]").forEach((button) => {
    button.addEventListener("click", () => {
      applyChartRange(button.dataset.rangeDays);
    });
  });

  el.applyRangeDays.addEventListener("click", () => {
    applyChartRange(el.rangeDaysInput.value);
  });

  el.rangeDaysInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") applyChartRange(el.rangeDaysInput.value);
  });

  el.marketSearch.addEventListener("input", () => {
    state.query = el.marketSearch.value;
    renderMarkets();
  });

  el.spotMode.addEventListener("click", () => setMode("spot"));
  el.memeMode.addEventListener("click", () => setMode("meme"));
  el.orderPrice.addEventListener("input", () => {
    state.userEditedOrderPrice = true;
    updateOrderTotal();
  });
  el.orderAmount.addEventListener("input", updateOrderTotal);
  el.amountRange.addEventListener("input", () => {
    el.amountPercent.textContent = `${el.amountRange.value}%`;
    const price = Number(el.orderPrice.value);
    if (Number.isFinite(price) && price > 0) {
      const cashDisplay = state.simulation.cashUsd * fxRate();
      const amount = (cashDisplay * (Number(el.amountRange.value) / 100)) / price;
      el.orderAmount.value = amount > 0 ? amount.toFixed(6) : "";
      updateOrderTotal();
    }
  });

  el.simBuy.addEventListener("click", () => executeSimulation("buy"));
  el.simSell.addEventListener("click", () => executeSimulation("sell"));

  el.resolutionWidth.addEventListener("input", applyResolutionSettings);
  el.resolutionHeight.addEventListener("input", applyResolutionSettings);
  document.querySelectorAll("[data-resolution]").forEach((button) => {
    button.addEventListener("click", () => {
      const [width, height] = button.dataset.resolution.split("x");
      el.resolutionWidth.value = width;
      el.resolutionHeight.value = height;
      applyResolutionSettings();
    });
  });

  el.fiatSelect.addEventListener("change", () => {
    state.displayCurrency = el.fiatSelect.value;
    state.userEditedOrderPrice = false;
    renderFxSettings();
    renderAll();
  });

  el.fxGrid.addEventListener("click", (event) => {
    const item = event.target.closest("[data-fiat]");
    if (!item) return;
    state.displayCurrency = item.dataset.fiat;
    el.fiatSelect.value = state.displayCurrency;
    state.userEditedOrderPrice = false;
    renderFxSettings();
    renderAll();
  });

  el.favoriteButton.addEventListener("click", () => {
    el.favoriteButton.textContent = el.favoriteButton.textContent === "★" ? "☆" : "★";
  });

  el.themeToggle.addEventListener("click", () => {
    el.themeMenu.classList.toggle("hidden");
  });

  el.themeMenu.addEventListener("click", (event) => {
    const button = event.target.closest("[data-theme]");
    if (!button) return;
    applyTheme(button.dataset.theme);
    el.themeMenu.classList.add("hidden");
  });

  el.priceChart.addEventListener("mousemove", (event) => {
    const rect = el.priceChart.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const candles = visibleCandles();
    const plotWidth = chart.width - chart.plot.left - chart.plot.right;
    if (plotWidth <= 0 || !candles.length) {
      state.hoverIndex = null;
      drawChart();
      return;
    }
    const index = Math.floor(((x - chart.plot.left) / plotWidth) * candles.length);
    state.hoverIndex = index >= 0 && index < candles.length ? index : null;
    drawChart();
  });

  el.priceChart.addEventListener("mouseleave", () => {
    state.hoverIndex = null;
    drawChart();
  });

  el.chartScroll.addEventListener("input", () => {
    setChartStartIndex(el.chartScroll.value);
    drawChart();
  });

  el.priceChart.addEventListener("wheel", (event) => {
    event.preventDefault();
    const totalCandles = allValidCandles().length;
    const currentVisible = chartVisibleCandleCount(totalCandles);
    const step = Math.max(4, Math.round(currentVisible * 0.12));

    if (event.shiftKey || Math.abs(event.deltaX) > Math.abs(event.deltaY)) {
      const delta = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
      setChartStartIndex(state.candleStartIndex + (delta > 0 ? step : -step));
      drawChart();
      return;
    }

    const direction = event.deltaY > 0 ? 1 : -1;
    const nextVisible = Math.max(20, Math.min(totalCandles || currentVisible, currentVisible + direction * step));
    const rightEdge = state.candleStartIndex + currentVisible;
    state.visibleCandles = nextVisible;
    state.hoverIndex = null;
    if (state.chartPinnedToLatest) {
      scrollChartToLatest();
    } else {
      setChartStartIndex(rightEdge - nextVisible);
    }
    drawChart();
  }, { passive: false });

  // Secret keyboard combo: hold T + M to show the "Temas" button.
  // Release either key to hide the button and close the theme menu.
  const pressedKeys = new Set();
  const isTypingTarget = () => (
    document.activeElement &&
    document.activeElement.matches("input, textarea, select, [contenteditable]")
  );
  const updateThemeDockHotkey = () => {
    const shouldShowThemes = pressedKeys.has("t") && pressedKeys.has("m");
    setThemeDockVisible(shouldShowThemes);
  };

  setThemeDockVisible(false);

  document.addEventListener("keydown", (event) => {
    if (isTypingTarget()) return;
    pressedKeys.add(event.key.toLowerCase());
    updateThemeDockHotkey();
  });

  document.addEventListener("keyup", (event) => {
    pressedKeys.delete(event.key.toLowerCase());
    updateThemeDockHotkey();
  });

  window.addEventListener("blur", () => {
    pressedKeys.clear();
    setThemeDockVisible(false);
  });

  window.addEventListener("resize", resizeChart);
}

function syncIntervalButtons() {
  document.querySelectorAll(".intervals button").forEach((button) => {
    button.classList.toggle("active", button.dataset.interval === state.interval);
  });
}

function syncRangeButtons() {
  document.querySelectorAll(".range-controls [data-range-days]").forEach((button) => {
    button.classList.toggle("active", Number(button.dataset.rangeDays) === state.rangeDays);
  });
}

function init() {
  bindEvents();
  bindResizablePanels();
  loadSavedPanelSizes();
  loadSimulation();
  loadTheme();
  applyResolutionSettings();
  renderFxSettings();
  renderNewsFilterOptions();
  renderAll();
  resizeChart();
  loadMarkets();
  loadFxRates();
  setInterval(loadFxRates, 60_000);
  setInterval(() => {
    if (state.currentPage === "newsPage") loadNews();
  }, 300_000);
  loadHistoricalCandles();
  connectTickerStream();
  connectSelectedStreams();
}

init();
