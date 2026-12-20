# nokycswap-cli — Zero-KYC Non-Custodial Cross-Chain Swap CLI & Docs

[![Website](https://img.shields.io/badge/Live%20App-nokycswap.app-00b4d8?style=flat-square)](https://nokycswap.app)
[![License: MIT](https://img.shields.io/badge/License-MIT-9848d8?style=flat-square)](LICENSE)

Zero-dependency command-line tool and public reference documentation for **[nokycswap.app](https://nokycswap.app)** — a **100% non-custodial, zero-KYC** cross-chain crypto swap platform supporting **200+ assets across 30+ blockchains** with **no account registration** and **no browser wallet connection required**.

---

## Why nokycswap.app?

| Feature | Details |
| :--- | :--- |
| **KYC / Accounts** | **Zero KYC** — no signup, no email, no personal data collected |
| **Custody** | **100% Non-Custodial** — unique single-use deposit addresses, no wallet approvals (`approve()`) |
| **Settlement Speed** | **~30 seconds** median cross-chain execution |
| **Fee Transparency** | Full upfront breakdown before deposit (rate + fixed network/withdrawal fee + platform fee starting from **0.20%** standard / **0.01%** stablecoins + minimum guaranteed output) |
| **Refund Safety** | Automatic origin-chain refund if a quote expires or slippage tolerance is exceeded |
| **Key Supported Assets** | **BTC**, **ETH**, **SOL**, **ZEC**, **PEARL (PRL)**, **DASH**, **ALEO**, **LTC**, **BCH**, **DOGE**, **SUI**, **XRP**, **BNB**, **NEAR**, **XAUT**, **USDC** & **USDT** across L1s & L2s |

---

## Popular Direct Swap Routes

- **PEARL (PRL) Miner Hub:** [PRL → USDC](https://nokycswap.app/swap/pearl-to-usdc) · [PRL → BTC](https://nokycswap.app/swap/pearl-to-btc) · [PRL → SOL](https://nokycswap.app/swap/pearl-to-sol) · [PRL → USDT](https://nokycswap.app/swap/pearl-to-usdt) · [PEARL Miner Guide](https://nokycswap.app/guide/how-to-swap-pearl-without-kyc)
- **Privacy & PoW Assets:** [ZEC → USDC](https://nokycswap.app/swap/zec-to-usdc) · [ZEC → BTC](https://nokycswap.app/swap/zec-to-btc) · [USDC → ZEC](https://nokycswap.app/swap/usdc-to-zec) · [DASH → USDC](https://nokycswap.app/swap/dash-to-usdc) · [ALEO → USDC](https://nokycswap.app/swap/aleo-to-usdc) · [LTC → BTC](https://nokycswap.app/swap/ltc-to-btc)
- **Cross-Chain & Stablecoin Bridges (0.01% protocol floor):** [USDT TRC-20 → USDC Solana](https://nokycswap.app/swap/usdt-trc20-to-usdc-solana) · [USDC Solana → Base](https://nokycswap.app/swap/usdc-solana-to-base) · [BTC → SOL](https://nokycswap.app/swap/btc-to-sol) · [SOL → USDC](https://nokycswap.app/swap/sol-to-usdc)
- **Guides:** [How to Swap Crypto Without KYC](https://nokycswap.app/guide/swap-crypto-without-kyc) · [ChangeNOW & SimpleSwap Alternative Comparison](https://nokycswap.app/guide/changenow-alternative-no-kyc)

---

## CLI Quick Start (Node.js 18+, Zero Dependencies)

```bash
git clone https://github.com/j2tdesign/nokycswap-cli.git
cd nokycswap-cli
```

### 1. Check supported tokens & networks
```bash
node bin/nokycswap.mjs tokens
node bin/nokycswap.mjs tokens prl
node bin/nokycswap.mjs tokens zec
node bin/nokycswap.mjs tokens usdc
```

### 2. Fetch a real-time quote with full fee breakdown
```bash
# Swap 100 PEARL (PRL) to USDC on Solana
node bin/nokycswap.mjs quote 100 PRL USDC --to-chain=sol

# Swap 0.05 BTC to native ZEC
node bin/nokycswap.mjs quote 0.05 BTC ZEC

# Bridge 500 USDT (Tron TRC-20) to USDC (Solana)
node bin/nokycswap.mjs quote 500 USDT USDC --from-chain=tron --to-chain=sol
```

### 3. Track an existing swap by tracking ID
```bash
node bin/nokycswap.mjs status sw_a1b2c3d4e5f6
```

---

## Fair-Use API Rate Limits (CLI)

To keep live quotes fast and reliable for everyone without requiring API keys or accounts, CLI endpoints enforce per-IP fair-use quotas:

- **`quote`:** up to **15 requests / minute** and **150 requests / hour** per IP (identical quotes are served from a 12-second server micro-cache).
- **`tokens`:** up to **30 requests / minute** per IP.
- **`status`:** up to **15 requests / minute** per IP.

If a limit is exceeded, the API responds with HTTP `429` and a `Retry-After` header.

---

## No-KYC Affiliate Program (Paid in USDC)

Earn **30%** (Standard) or up to **40%** (Partner / Creator Tier for mining pools, community admins, and creators) of platform fees paid directly in **USDC** on Solana, Base, Arbitrum, or Ethereum ($5 minimum payout, zero signup/KYC):

→ [Generate a referral link](https://nokycswap.app/referral)

---

## Contact

- Website: [https://nokycswap.app](https://nokycswap.app)
- Email: `contact@nokycswap.app`
