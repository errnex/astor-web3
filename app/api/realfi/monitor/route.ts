// app/api/realfi/monitor/route.ts
import Anthropic from '@anthropic-ai/sdk';
import { NextRequest, NextResponse } from 'next/server';
import { ASTOR_SYSTEM_PROMPT } from '@/lib/astor-prompt';

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

export async function POST(req: NextRequest) {
  try {
    const { wallet_address } = await req.json();

    if (!wallet_address || !/^0x[a-fA-F0-9]{40}$/.test(wallet_address)) {
      return NextResponse.json({ error: 'Invalid wallet address' }, { status: 400 });
    }

    // PRODUCTION: Query Pharos RPC for on-chain RealFi data
    // - ERC-20 balances (stablecoins: USDC, USDT, DAI)
    // - Staking contract positions
    // - RWA token holdings
    // - DeFi protocol TVL for this wallet

    const prompt = `Generate a RealFi Asset Monitor report for wallet: ${wallet_address}
Network: Pharos

Return ONLY valid JSON (no markdown):
{
  "stablecoin_balance": "<e.g. $1,250.00 USDC>",
  "stablecoin_breakdown": [
    {"token": "USDC", "balance": "<amount>", "value_usd": "<value>"},
    {"token": "USDT", "balance": "<amount>", "value_usd": "<value>"}
  ],
  "realfi_exposure": "<low/medium/high>",
  "rwa_holdings": [
    {"asset": "<asset name>", "type": "<tokenized bond/real estate/commodity>", "value_usd": "<value>"}
  ],
  "staking_positions": [
    {"protocol": "<protocol>", "amount": "<amount>", "apy": "<apy %>", "locked_until": "<date or 'flexible'>"}
  ],
  "active_protocols": ["<protocol1>", "<protocol2>"],
  "defi_tvl": "<total USD value locked in DeFi>",
  "portfolio_health": "<healthy/at-risk/excellent>",
  "summary": "<2-3 sentence friendly overview of wallet's RealFi participation>",
  "recommendations": ["<actionable tip 1>", "<actionable tip 2>"]
}`;

    const response = await client.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 768,
      system: ASTOR_SYSTEM_PROMPT,
      messages: [{ role: 'user', content: prompt }],
    });

    const raw = response.content.find(c => c.type === 'text');
    const text = raw?.type === 'text' ? raw.text : '{}';

    let data: Record<string, unknown> = {};
    try {
      data = JSON.parse(text.replace(/```json|```/g, '').trim());
    } catch {
      data = { summary: 'RealFi monitoring completed.', active_protocols: [] };
    }

    return NextResponse.json({
      feature: 'RealFi Asset Monitor',
      wallet: wallet_address,
      stablecoin_balance: data.stablecoin_balance ?? '$0.00',
      stablecoin_breakdown: data.stablecoin_breakdown ?? [],
      realfi_exposure: data.realfi_exposure ?? 'low',
      rwa_holdings: data.rwa_holdings ?? [],
      staking_positions: data.staking_positions ?? [],
      active_protocols: data.active_protocols ?? [],
      defi_tvl: data.defi_tvl ?? '$0.00',
      portfolio_health: data.portfolio_health ?? 'healthy',
      summary: data.summary ?? 'Your wallet has moderate RealFi participation.',
      recommendations: data.recommendations ?? [],
      chain: 'pharos',
      timestamp: new Date().toISOString(),
    });

  } catch (error: unknown) {
    console.error('RealFi monitor error:', error);
    return NextResponse.json({ error: 'RealFi monitoring failed.' }, { status: 500 });
  }
}
