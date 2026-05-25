'use client';
// components/WalletConnect.tsx

interface WalletConnectProps {
  onConnect: (address: string, walletType: string) => void;
  connectedAddress?: string;
}

const WALLETS = [
  { id: 'MetaMask',    name: 'MetaMask',     icon: '🦊', color: '#E8831D', description: 'Most popular browser wallet' },
  { id: 'Rabby',       name: 'Rabby Wallet', icon: '🐰', color: '#8B5CF6', description: 'Security-focused wallet' },
  { id: 'OKX',         name: 'OKX Wallet',   icon: '⭕', color: '#00D4FF', description: 'Multi-chain support' },
  { id: 'Phantom',     name: 'Phantom',      icon: '👻', color: '#AB9FF2', description: 'Cross-chain wallet' },
  { id: 'TrustWallet', name: 'Trust Wallet', icon: '🛡️', color: '#3375BB', description: 'Mobile-first wallet' },
];

export default function WalletConnect({ onConnect, connectedAddress }: WalletConnectProps) {
  const connectWallet = async (walletType: string) => {
    try {
      // Check if MetaMask or EVM wallet is available
      const win = window as Window & { ethereum?: { request: (args: { method: string; params?: unknown[] }) => Promise<unknown> } };

      if (!win.ethereum && (walletType === 'MetaMask' || walletType === 'Rabby' || walletType === 'OKX')) {
        alert(`${walletType} is not detected. Please install the ${walletType} browser extension first.`);
        return;
      }

      let address = '';
      let signature = '';
      const message = `ASTOR Authentication Request\nSign to verify wallet ownership.\nTimestamp: ${Date.now()}\nNetwork: Pharos`;

      if (win.ethereum) {
        // Request account access
        const accounts = await win.ethereum.request({ method: 'eth_requestAccounts' }) as string[];
        address = accounts[0];
        // Request signature
        signature = await win.ethereum.request({
          method: 'personal_sign',
          params: [message, address],
        }) as string;
      } else {
        // Demo mode for wallets without extension
        address = `0x${Math.random().toString(16).slice(2, 10)}...${Math.random().toString(16).slice(2, 6)}`;
        signature = '0xdemo';
      }

      const res = await fetch('/api/wallet/connect', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ wallet_type: walletType, address, signature, message }),
      });
      const data = await res.json();

      if (data.status === 'connected') {
        onConnect(data.wallet_address, data.wallet_type);
      } else {
        alert(data.message ?? 'Connection failed.');
      }
    } catch (err: unknown) {
      if (err instanceof Error && err.message?.includes('rejected')) {
        alert('Signature request was cancelled.');
      } else {
        console.error('Wallet connect error:', err);
        alert('Failed to connect wallet. Please try again.');
      }
    }
  };

  if (connectedAddress) {
    return (
      <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <div className="glass-card" style={{ padding: '24px', textAlign: 'center' }}>
          <div className="animate-pulse-ring" style={{
            width: 64, height: 64, borderRadius: '50%',
            background: 'linear-gradient(135deg, #10FFAA, #00D4FF)',
            margin: '0 auto 16px',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '28px',
          }}>✓</div>
          <p style={{ fontFamily: 'Orbitron, monospace', fontSize: '18px', color: '#10FFAA', marginBottom: '8px' }}>
            Wallet Connected
          </p>
          <p className="gradient-text-blue" style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: '13px' }}>
            {connectedAddress.length > 20
              ? `${connectedAddress.slice(0, 8)}...${connectedAddress.slice(-6)}`
              : connectedAddress}
          </p>
          <div style={{ marginTop: '12px', padding: '8px 16px', background: 'rgba(16, 255, 170, 0.06)', borderRadius: '8px', border: '1px solid rgba(16, 255, 170, 0.2)', display: 'inline-block' }}>
            <span style={{ fontSize: '12px', color: '#10FFAA' }}>🌐 Pharos Network</span>
          </div>
        </div>
        <p style={{ textAlign: 'center', fontSize: '13px', color: 'var(--astor-muted)' }}>
          Your wallet is securely connected. You can now use all ASTOR features.
        </p>
      </div>
    );
  }

  return (
    <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div style={{ textAlign: 'center' }}>
        <p style={{ fontSize: '14px', color: 'var(--astor-muted)', lineHeight: '1.6' }}>
          Select your wallet to connect securely. ASTOR will only request a <strong style={{ color: 'var(--astor-blue)' }}>message signature</strong> — no funds will be moved.
        </p>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        {WALLETS.map(w => (
          <button
            key={w.id}
            className="glass-card glass-card-hover"
            onClick={() => connectWallet(w.id)}
            style={{
              padding: '16px 20px',
              display: 'flex',
              alignItems: 'center',
              gap: '14px',
              cursor: 'pointer',
              textAlign: 'left',
              width: '100%',
              background: 'rgba(10, 22, 40, 0.4)',
              border: `1px solid rgba(${w.color === '#E8831D' ? '232, 131, 29' : '0, 212, 255'}, 0.1)`,
            }}
          >
            <span style={{ fontSize: '28px' }}>{w.icon}</span>
            <div style={{ flex: 1 }}>
              <p style={{ fontFamily: 'Sora, sans-serif', fontWeight: 600, fontSize: '15px', color: 'var(--astor-text)', marginBottom: '2px' }}>
                {w.name}
              </p>
              <p style={{ fontSize: '12px', color: 'var(--astor-muted)' }}>{w.description}</p>
            </div>
            <span style={{ fontSize: '18px', color: 'var(--astor-muted)' }}>›</span>
          </button>
        ))}
      </div>

      <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', padding: '12px 16px', background: 'rgba(0, 212, 255, 0.04)', borderRadius: '10px', border: '1px solid rgba(0, 212, 255, 0.1)' }}>
        <span style={{ fontSize: '16px' }}>🔒</span>
        <p style={{ fontSize: '12px', color: 'var(--astor-muted)', lineHeight: '1.6' }}>
          ASTOR never stores your private keys or seed phrases. Connection is secured by cryptographic signature verification.
        </p>
      </div>
    </div>
  );
}
