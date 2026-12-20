#!/usr/bin/env node

const BASE_URL = process.env.NOKYCSWAP_URL || 'https://nokycswap.app';

function printHelp() {
  console.log(`
nokycswap CLI — Live quotes, tokens & swap status for https://nokycswap.app

Usage:
  nokycswap tokens [filter]
      List live supported tokens & networks (optional symbol/chain filter).

  nokycswap quote <amount> <FROM_SYMBOL> <TO_SYMBOL> [--from-chain=CHAIN] [--to-chain=CHAIN] [--slippage=100]
      Fetch a real-time non-custodial quote with full fee breakdown.
      Example: nokycswap quote 100 PRL USDC --to-chain=sol
      Example: nokycswap quote 0.05 BTC ZEC

  nokycswap status <tracking_id>
      Check real-time swap status (e.g. sw_a1b2c3d4e5f6).
`);
}

async function fetchJson(path, options = {}) {
  const res = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers: {
      Accept: 'application/json',
      'User-Agent': 'nokycswap-cli/1.0',
      ...(options.headers || {}),
    },
  });
  const data = await res.json().catch(() => ({}));
  if (res.status === 429) {
    const retryAfter = res.headers.get('retry-after');
    throw new Error(
      data.error ||
        `Rate limit reached. Please retry${retryAfter ? ` in ${retryAfter}s` : ' shortly'}.`
    );
  }
  if (!res.ok) {
    throw new Error(data.error || `HTTP ${res.status}`);
  }
  return data;
}

function parseFlags(args) {
  const flags = {};
  const positional = [];
  for (const arg of args) {
    if (arg.startsWith('--')) {
      const [k, v = 'true'] = arg.slice(2).split('=');
      flags[k] = v;
    } else {
      positional.push(arg);
    }
  }
  return { flags, positional };
}

function findToken(tokens, symbol, chain) {
  const sym = symbol.toUpperCase();
  const matches = tokens.filter((t) => t.symbol.toUpperCase() === sym);
  if (matches.length === 0) return null;
  if (chain) {
    const exact = matches.find((t) => t.blockchain.toLowerCase() === chain.toLowerCase());
    if (exact) return exact;
  }
  // Prefer native chain match (e.g. btc on btc, sol on sol, prl on prl, zec on zec)
  const native = matches.find((t) => t.blockchain.toLowerCase() === sym.toLowerCase());
  if (native) return native;
  return matches[0];
}

async function cmdTokens(filter) {
  const { tokens = [] } = await fetchJson('/api/tokens');
  const q = (filter || '').toLowerCase();
  const filtered = q
    ? tokens.filter(
        (t) =>
          t.symbol.toLowerCase().includes(q) ||
          t.blockchain.toLowerCase().includes(q)
      )
    : tokens;

  console.log(`Found ${filtered.length} asset(s) on ${BASE_URL}:\n`);
  for (const t of filtered.slice(0, 60)) {
    const price = t.price > 0 ? `$${Number(t.price).toFixed(4)}` : 'n/a';
    console.log(
      `  ${t.symbol.padEnd(12)} chain=${t.blockchain.padEnd(10)} price=${price}`
    );
  }
  if (filtered.length > 60) {
    console.log(`\n  ... and ${filtered.length - 60} more. Pass a filter (e.g. "nokycswap tokens usdc").`);
  }
}

async function cmdQuote(positional, flags) {
  const [amount, fromSym, toSym] = positional;
  if (!amount || !fromSym || !toSym) {
    console.error('Usage: nokycswap quote <amount> <FROM_SYMBOL> <TO_SYMBOL> [--from-chain=...] [--to-chain=...]');
    process.exit(1);
  }

  const { tokens = [] } = await fetchJson('/api/tokens');
  const origin = findToken(tokens, fromSym, flags['from-chain']);
  const dest = findToken(tokens, toSym, flags['to-chain']);

  if (!origin) throw new Error(`Origin token not found: ${fromSym}`);
  if (!dest) throw new Error(`Destination token not found: ${toSym}`);

  const slippageTolerance = Number.parseInt(flags.slippage || '100', 10) || 100;

  const data = await fetchJson('/api/quote', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      originAsset: origin.assetId,
      destinationAsset: dest.assetId,
      amount: String(amount),
      slippageTolerance,
    }),
  });

  const q = data.quote;
  const f = data.fees;
  console.log(`\nLive Quote — ${BASE_URL}`);
  console.log(`  You send:     ${q.amountInFormatted} ${origin.symbol} (${origin.blockchain}) ≈ $${Number(q.amountInUsd || 0).toFixed(2)}`);
  console.log(`  You receive:  ${q.amountOutFormatted} ${dest.symbol} (${dest.blockchain}) ≈ $${Number(q.amountOutUsd || 0).toFixed(2)}`);
  console.log(`  Rate:         1 ${origin.symbol} ≈ ${Number(data.exchangeRate || 0).toFixed(6)} ${dest.symbol}`);
  console.log(`  Network fee:  ${f.withdrawFeeFormatted} ${dest.symbol} (≈ $${Number(f.withdrawFeeUsd || 0).toFixed(4)})`);
  console.log(`  Platform fee: ${(f.totalPlatformFeeBps / 100).toFixed(2)}% (service ${(f.appNetShareBps / 100).toFixed(2)}% + protocol ${(f.protocolTotalShareBps / 100).toFixed(2)}%)`);
  console.log(`  Est. speed:   ~${q.timeEstimate || 30}s`);
  console.log(`  Swap online:  ${BASE_URL}\n`);
}

async function cmdStatus(trackingId) {
  if (!trackingId) {
    console.error('Usage: nokycswap status <tracking_id>');
    process.exit(1);
  }
  const data = await fetchJson(`/api/swap/${encodeURIComponent(trackingId)}/status`);
  console.log(`\nSwap ${data.id} — Status: ${data.status}`);
  console.log(`  Pair:    ${data.amountIn} ${data.originSymbol} (${data.originChain}) -> ${data.amountOutEstimated} ${data.destSymbol} (${data.destChain})`);
  console.log(`  Track:   ${BASE_URL}/track/${data.id}\n`);
}

async function main() {
  const [cmd, ...rest] = process.argv.slice(2);
  if (!cmd || cmd === '-h' || cmd === '--help') {
    printHelp();
    return;
  }

  const { flags, positional } = parseFlags(rest);
  if (cmd === 'tokens') {
    await cmdTokens(positional[0]);
  } else if (cmd === 'quote') {
    await cmdQuote(positional, flags);
  } else if (cmd === 'status') {
    await cmdStatus(positional[0]);
  } else {
    console.error(`Unknown command: ${cmd}`);
    printHelp();
    process.exit(1);
  }
}

main().catch((err) => {
  console.error(`Error: ${err.message}`);
  process.exit(1);
});
