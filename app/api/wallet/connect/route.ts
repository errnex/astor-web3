// app/api/wallet/connect/route.ts
import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  try {
    const { wallet_type, address, signature, message } = await req.json();

    const SUPPORTED_WALLETS = ['MetaMask', 'Rabby', 'OKX', 'Phantom', 'TrustWallet'];

    if (!wallet_type || !SUPPORTED_WALLETS.includes(wallet_type)) {
      return NextResponse.json({
        status: 'error',
        message: `Unsupported wallet. Supported wallets: ${SUPPORTED_WALLETS.join(', ')}`,
      }, { status: 400 });
    }

    if (!address || !signature || !message) {
      return NextResponse.json({
        status: 'error',
        message: 'Missing required fields: address, signature, or message.',
      }, { status: 400 });
    }

    // Validate address format (basic EVM check)
    const isValidEVM = /^0x[a-fA-F0-9]{40}$/.test(address);
    if (!isValidEVM) {
      return NextResponse.json({
        status: 'error',
        message: 'Invalid wallet address format.',
      }, { status: 400 });
    }

    // In production: verify signature with ethers.js verifyMessage
    // const { ethers } = await import('ethers');
    // const recoveredAddr = ethers.verifyMessage(message, signature);
    // if (recoveredAddr.toLowerCase() !== address.toLowerCase()) throw new Error('Signature mismatch');

    return NextResponse.json({
      status: 'connected',
      wallet_address: address,
      wallet_type,
      chain: 'pharos',
      message: `Successfully connected ${wallet_type} wallet on Pharos Network.`,
      timestamp: new Date().toISOString(),
    });

  } catch (error: unknown) {
    console.error('Wallet connect error:', error);
    const msg = error instanceof Error ? error.message : 'Connection failed.';
    return NextResponse.json({ status: 'error', message: msg }, { status: 500 });
  }
}
