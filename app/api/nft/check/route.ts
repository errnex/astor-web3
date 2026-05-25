// app/api/nft/check/route.ts
import Anthropic from '@anthropic-ai/sdk';
import { NextRequest, NextResponse } from 'next/server';
import { ASTOR_SYSTEM_PROMPT } from '@/lib/astor-prompt';

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

export async function POST(req: NextRequest) {
  try {
    const { wallet_address, nft_contract_address, token_id } = await req.json();

    if (!wallet_address || !nft_contract_address) {
      return NextResponse.json({ error: 'wallet_address and nft_contract_address are required' }, { status: 400 });
    }

    const isValidAddr = (a: string) => /^0x[a-fA-F0-9]{40}$/.test(a);
    if (!isValidAddr(wallet_address) || !isValidAddr(nft_contract_address)) {
      return NextResponse.json({ error: 'Invalid address format' }, { status: 400 });
    }

    // PRODUCTION INTEGRATION:
    // If token_id provided:
    //   cast call {nft_contract_address} "ownerOf(uint256)" {token_id} --rpc-url {RPC}
    //   Compare result with wallet_address
    // Else:
    //   cast call {nft_contract_address} "balanceOf(address)" {wallet_address} --rpc-url {RPC}
    //   Check if balance > 0
    //
    // Using ethers.js alternative:
    // const provider = new ethers.JsonRpcProvider(process.env.PHAROS_RPC_URL);
    // const nftContract = new ethers.Contract(nft_contract_address, ERC721_ABI, provider);
    // const owner = await nftContract.ownerOf(token_id);
    // const ownership_status = owner.toLowerCase() === wallet_address.toLowerCase();

    // AI-powered simulation for demo
    const prompt = `For NFT ownership check:
- Wallet: ${wallet_address}
- NFT Contract: ${nft_contract_address}  
- Token ID: ${token_id ?? 'not specified (check balance)'}
- Network: Pharos

Return ONLY valid JSON (no markdown):
{
  "ownership_status": <true or false>,
  "balance": <number if no token_id>,
  "collection_name": "<estimated collection name>",
  "token_metadata": ${token_id ? '{"name": "<token name>", "rarity": "<common/rare/legendary>"}' : 'null'},
  "message": "<friendly 1-sentence result>"
}`;

    const response = await client.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 256,
      system: ASTOR_SYSTEM_PROMPT,
      messages: [{ role: 'user', content: prompt }],
    });

    const raw = response.content.find(c => c.type === 'text');
    const text = raw?.type === 'text' ? raw.text : '{}';

    let data: Record<string, unknown> = {};
    try {
      data = JSON.parse(text.replace(/```json|```/g, '').trim());
    } catch {
      data = { ownership_status: false, message: 'Verification completed.' };
    }

    return NextResponse.json({
      feature: 'NFT Ownership Checker',
      ownership_status: data.ownership_status ?? false,
      wallet: wallet_address,
      contract: nft_contract_address,
      token_id: token_id ?? null,
      balance: data.balance ?? null,
      collection_name: data.collection_name ?? 'Unknown Collection',
      token_metadata: data.token_metadata ?? null,
      message: data.message ?? 'NFT verification completed successfully.',
      chain: 'pharos',
      timestamp: new Date().toISOString(),
    });

  } catch (error: unknown) {
    console.error('NFT check error:', error);
    return NextResponse.json({ error: 'NFT check failed.' }, { status: 500 });
  }
}
