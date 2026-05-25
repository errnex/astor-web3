# ASTOR — Web3 & RealFi AI Assistant

> Your intelligent navigator for Web3, NFTs, wallets, and RealFi on the Pharos Network.

![ASTOR Banner](https://via.placeholder.com/1200x400/050B18/00D4FF?text=ASTOR+%E2%80%94+Web3+%26+RealFi+AI+Assistant)

## ✨ Features

| Feature | Description |
|---------|-------------|
| 🤖 **AI Chat** | ASTOR AI — beginner-friendly Web3 guidance |
| 🔗 **Wallet Connect** | MetaMask, Rabby, OKX, Phantom, Trust Wallet |
| 🖼️ **NFT Checker** | Verify NFT ownership by contract + token ID |
| ⭐ **Wallet Reputation** | Trust score 0-100 with AI-powered analysis |
| 🔍 **TX Explainer** | Translate any transaction hash into plain English |
| 📊 **RealFi Monitor** | Track stablecoins, RWAs, staking, DeFi positions |

## 🚀 Quick Start

### 1. Clone & Install

```bash
git clone https://github.com/your-org/astor-web3-assistant
cd astor-web3-assistant
npm install
```

### 2. Environment Setup

```bash
cp .env.example .env.local
```

Edit `.env.local`:

```env
ANTHROPIC_API_KEY=sk-ant-api03-your-key-here
PHAROS_RPC_URL=https://rpc.pharos.network
```

Get your Anthropic API key at: https://console.anthropic.com

### 3. Run Development Server

```bash
npm run dev
```

Open http://localhost:3000

## ☁️ Deploy to Vercel (One-Click)

### Option A — Vercel CLI

```bash
npm i -g vercel
vercel
```

Set environment variables when prompted:
- `ANTHROPIC_API_KEY` → your Anthropic key
- `PHAROS_RPC_URL` → Pharos RPC endpoint

### Option B — Vercel Dashboard

1. Push to GitHub
2. Go to https://vercel.com/new
3. Import your repository
4. Add environment variables in Settings
5. Click Deploy ✓

### Vercel Environment Variables

In your Vercel project dashboard → Settings → Environment Variables:

| Key | Value | Required |
|-----|-------|----------|
| `ANTHROPIC_API_KEY` | `sk-ant-api03-...` | ✅ |
| `PHAROS_RPC_URL` | `https://rpc.pharos.network` | ✅ |
| `NEXT_PUBLIC_PHAROS_RPC_URL` | `https://rpc.pharos.network` | Optional |

## 🔧 API Endpoints

All endpoints are under `/api/`:

```
POST /api/chat                  → ASTOR AI conversation
POST /api/wallet/connect        → Wallet signature verification  
POST /api/wallet/reputation     → Wallet trust score analysis
POST /api/nft/check             → NFT ownership verification
POST /api/transaction/explain   → Transaction decoder
POST /api/realfi/monitor        → RealFi asset monitoring
```

### Example: Chat API

```bash
curl -X POST http://localhost:3000/api/chat \
  -H "Content-Type: application/json" \
  -d '{
    "messages": [{"role": "user", "content": "What is RealFi?"}],
    "walletAddress": "0x..."
  }'
```

### Example: Wallet Reputation

```bash
curl -X POST http://localhost:3000/api/wallet/reputation \
  -H "Content-Type: application/json" \
  -d '{"wallet_address": "0x742d35Cc6634C0532925a3b8D4e3d3d7e8b7ab6A"}'
```

## 🏗️ Architecture

```
astor-app/
├── app/
│   ├── layout.tsx          # Root layout + metadata
│   ├── page.tsx            # Main ASTOR UI (sidebar + panels)
│   ├── globals.css         # ASTOR design system
│   └── api/
│       ├── chat/           # ASTOR AI brain (Anthropic)
│       ├── wallet/
│       │   ├── connect/    # Wallet signature verification
│       │   └── reputation/ # Trust score AI analysis
│       ├── nft/check/      # NFT ownership via cast/ethers
│       ├── transaction/    # TX decoder
│       └── realfi/         # RealFi portfolio monitor
├── components/
│   ├── ASTORChat.tsx           # Chat interface
│   ├── WalletConnect.tsx       # Multi-wallet connector
│   └── FeatureComponents.tsx   # NFT, Reputation, TX, RealFi UIs
├── lib/
│   └── astor-prompt.ts     # ASTOR system prompt + constants
├── .env.example
├── vercel.json
└── README.md
```

## 🔌 Pharos Skill Engine Integration

For full on-chain verification, replace the simulation logic in API routes with real RPC calls:

```typescript
// In any API route — production RPC calls
import { ethers } from 'ethers';

const provider = new ethers.JsonRpcProvider(process.env.PHAROS_RPC_URL);

// NFT ownership check (ERC-721)
const nftContract = new ethers.Contract(contractAddress, ERC721_ABI, provider);
const owner = await nftContract.ownerOf(tokenId);
const isOwner = owner.toLowerCase() === walletAddress.toLowerCase();

// Or using cast CLI via child_process (server-side only):
import { exec } from 'child_process';
exec(`cast call ${contractAddress} "ownerOf(uint256)" ${tokenId} --rpc-url ${RPC}`);
```

## 🎨 Design System

ASTOR uses a futuristic glassmorphism theme:

| Token | Value | Usage |
|-------|-------|-------|
| `--astor-bg` | `#050B18` | Page background |
| `--astor-blue` | `#00D4FF` | Primary accent |
| `--astor-violet` | `#8B5CF6` | Secondary accent |
| `--astor-green` | `#10FFAA` | Success state |
| Font Heading | Orbitron | All headings |
| Font Body | Sora | All body text |
| Font Mono | JetBrains Mono | Addresses, hashes |

## 🔒 Security

- Private keys are **never** stored or transmitted
- Wallet connection uses **message signature only** (no transactions)
- All API routes validate input format before processing
- Signature verification happens server-side via ethers.js
- Environment variables are server-side only (not exposed to client)

## 📦 Tech Stack

- **Framework**: Next.js 14 (App Router)
- **AI Engine**: Anthropic Claude (claude-sonnet-4)
- **Blockchain**: ethers.js v6 + Pharos RPC
- **Styling**: Tailwind CSS + custom CSS design system
- **Deployment**: Vercel (zero-config)
- **Fonts**: Orbitron + Sora + JetBrains Mono

## 📄 License

MIT © Pharos Agent Center
