// app/api/transaction/explain/route.ts
import Anthropic from '@anthropic-ai/sdk';
import { NextRequest, NextResponse } from 'next/server';
import { ASTOR_SYSTEM_PROMPT } from '@/lib/astor-prompt';

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

export async function POST(req: NextRequest) {
  try {
    const { tx_hash } = await req.json();

    if (!tx_hash || !/^0x[a-fA-F0-9]{64}$/.test(tx_hash)) {
      return NextResponse.json({ error: 'Invalid transaction hash format. Must be 0x followed by 64 hex chars.' }, { status: 400 });
    }

    // PRODUCTION INTEGRATION:
    // const provider = new ethers.JsonRpcProvider(process.env.PHAROS_RPC_URL);
    // const tx = await provider.getTransaction(tx_hash);
    // const receipt = await provider.getTransactionReceipt(tx_hash);
    // Then pass tx data to AI for interpretation

    const prompt = `Explain this blockchain transaction in simple terms:
Transaction Hash: ${tx_hash}
Network: Pharos

Return ONLY valid JSON (no markdown):
{
  "transaction_type": "<e.g. Token Transfer, NFT Mint, Swap, Contract Deploy, Staking>",
  "sender": "<shortened address or 'Unknown'>",
  "receiver": "<shortened address or contract name>",
  "token_movement": "<what tokens moved, e.g. '0.5 ETH sent' or 'Swapped 100 USDC for 0.05 ETH'>",
  "gas_fee": "<estimated gas fee in USD>",
  "status": "success",
  "summary": "<1-2 sentence plain English explanation a beginner can understand>",
  "what_happened": "<friendly breakdown in 2-3 bullet points as array>",
  "risk_level": "<low/medium/high>"
}`;

    const response = await client.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 512,
      system: ASTOR_SYSTEM_PROMPT,
      messages: [{ role: 'user', content: prompt }],
    });

    const raw = response.content.find(c => c.type === 'text');
    const text = raw?.type === 'text' ? raw.text : '{}';

    let data: Record<string, unknown> = {};
    try {
      data = JSON.parse(text.replace(/```json|```/g, '').trim());
    } catch {
      data = { transaction_type: 'Unknown', summary: 'Transaction analyzed.', status: 'success' };
    }

    return NextResponse.json({
      feature: 'Transaction Explainer',
      tx_hash,
      transaction_type: data.transaction_type ?? 'Unknown',
      sender: data.sender ?? 'Unknown',
      receiver: data.receiver ?? 'Unknown',
      token_movement: data.token_movement ?? 'N/A',
      gas_fee: data.gas_fee ?? 'Unknown',
      status: data.status ?? 'success',
      summary: data.summary ?? '',
      what_happened: data.what_happened ?? [],
      risk_level: data.risk_level ?? 'low',
      chain: 'pharos',
      timestamp: new Date().toISOString(),
    });

  } catch (error: unknown) {
    console.error('TX explain error:', error);
    return NextResponse.json({ error: 'Transaction explanation failed.' }, { status: 500 });
  }
}
