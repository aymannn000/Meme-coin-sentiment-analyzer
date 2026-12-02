const SEARCH_URL = "https://api.dexscreener.com/latest/dex/search?q=";

export async function getMarketData(address) {
  const reply = await fetch(SEARCH_URL + encodeURIComponent(address));
  if (!reply.ok) {
    throw new Error("DexScreener answered " + reply.status);
  }
  const body = await reply.json();
  const pairs = body.pairs || [];

  const wanted = address.toLowerCase();
  const matches = pairs.filter(
    (pair) => pair.baseToken?.address?.toLowerCase() === wanted,
  );
  if (matches.length === 0) {
    return null;
  }

  matches.sort((a, b) => (b.liquidity?.usd ?? 0) - (a.liquidity?.usd ?? 0));
  const pair = matches[0];

  let ageHours = null;
  if (pair.pairCreatedAt) {
    const created =
      pair.pairCreatedAt < 1e12 ? pair.pairCreatedAt * 1000 : pair.pairCreatedAt;
    ageHours = Math.round(((Date.now() - created) / 3600000) * 10) / 10;
  }

  return {
    chainId: pair.chainId,
    dexId: pair.dexId,
    pairAddress: pair.pairAddress,
    pairUrl: pair.url,
    tokenName: pair.baseToken?.name,
    tokenSymbol: pair.baseToken?.symbol,
    priceUsd: pair.priceUsd ? Number(pair.priceUsd) : null,
    liquidityUsd: pair.liquidity?.usd ?? null,
    volume24hUsd: pair.volume?.h24 ?? null,
    volume1hUsd: pair.volume?.h1 ?? null,
    priceChangePct: {
      h1: pair.priceChange?.h1 ?? null,
      h6: pair.priceChange?.h6 ?? null,
      h24: pair.priceChange?.h24 ?? null,
    },
    buys24h: pair.txns?.h24?.buys ?? null,
    sells24h: pair.txns?.h24?.sells ?? null,
    fdv: pair.fdv ?? null,
    marketCap: pair.marketCap ?? null,
    tokenAgeHours: ageHours,
    pairCount: matches.length,
    socials: pair.info?.socials ?? [],
    websites: pair.info?.websites ?? [],
  };
}
