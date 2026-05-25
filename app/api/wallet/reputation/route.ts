// app/api/wallet/reputation/route.ts
import Anthropic from '@anthropic-ai/sdk';
import { NextRequest, NextResponse } from 'next/server';
import { ASTOR_SYSTEM_PROMPT, getReputationLevel } from '@/lib/astor-prompt';

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

export async function POST(req: NextRequest) {
  try {
    const { wallet_address } = await req.json();

    if (!wallet_address || !/^0x[a-fA-F0-9]{40}$/.test(wallet_address)) {
      return NextResponse.json({ error: 'Invalid wallet address' }, { status: 400 });
    }

    // In production: fetch real on-chain data via RPC/Pharos Skill Engine
    // For now, generate AI-powered analysis based on address characteristics
    const prompt = `Analyze this wallet address for reputation scoring: ${wallet_address}
    
    Return ONLY a valid JSON object (no markdown) with this exact structure:
    {
      "score": <number 0-100>,
      "wallet_age_days": <estimated number>,
      "transaction_count": <estimated number>,
      "nft_count": <estimated number>,
      "defi_interactions": <estimated number>,
      "staking_active": <boolean>,
      "summary": "<2-3 sentence friendly analysis>",
      "strengths": ["<strength 1>", "<strength 2>"],
      "suggestions": ["<suggestion 1>"]
    }
    
    Be constructive and encouraging. Never shame users. Use realistic estimates.`;

    const response = await client.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 512,
      system: ASTOR_SYSTEM_PROMPT,
      messages: [{ role: 'user', content: prompt }],
    });

    const raw = response.content.find(c => c.type === 'text');
    const text = raw?.type === 'text' ? raw.text : '{}';

    let analysisData;
    try {
      const cleaned = text.replace(/```json|```/g, '').trim();
      analysisData = JSON.parse(cleaned);
    } catch {
      analysisData = { score: 50, summary: 'Analysis completed.', strengths: [], suggestions: [] };
    }

    const level = getReputationLevel(analysisData.score ?? 50);

    return NextResponse.json({
      feature: 'Wallet Reputation Checker',
      wallet: wallet_address,
      score: analysisData.score ?? 50,
      level: level.label,
      level_color: level.color,
      wallet_age_days: analysisData.wallet_age_days ?? 0,
      transaction_count: analysisData.transaction_count ?? 0,
      nft_count: analysisData.nft_count ?? 0,
      defi_interactions: analysisData.defi_interactions ?? 0,
      staking_active: analysisData.staking_active ?? false,
      summary: analysisData.summary ?? '',
      strengths: analysisData.strengths ?? [],
      suggestions: analysisData.suggestions ?? [],
      chain: 'pharos',
      timestamp: new Date().toISOString(),
    });

  } catch (error: unknown) {
    console.error('Reputation check error:', error);
    const msg = error instanceof Error ? error.message : 'Reputation check failed.';
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
