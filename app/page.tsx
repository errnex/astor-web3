'use client';
// app/page.tsx
import { useState } from 'react';
import ASTORChat from '@/components/ASTORChat';
import WalletConnect from '@/components/WalletConnect';
import { NFTChecker, WalletReputation, TransactionExplainer, RealFiMonitor } from '@/components/FeatureComponents';
import { ASTOR_FEATURES, type FeatureId } from '@/lib/astor-prompt';

export default function ASTORPage() {
  const [activeFeature, setActiveFeature] = useState<FeatureId>('chat');
  const [walletAddress, setWalletAddress] = useState<string | undefined>();
  const [walletType, setWalletType] = useState<string | undefined>();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleConnect = (address: string, type: string) => {
    setWalletAddress(address);
    setWalletType(type);
    setActiveFeature('chat');
  };

  const current = ASTOR_FEATURES.find(f => f.id === activeFeature);

  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden', position: 'relative' }}>
      {/* ── Background Glow ── */}
      <div style={{
        position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 0,
        background: 'radial-gradient(ellipse 60% 50% at 20% 20%, rgba(0,212,255,0.05) 0%, transparent 60%), radial-gradient(ellipse 40% 40% at 80% 80%, rgba(139,92,246,0.05) 0%, transparent 60%)',
      }} />

      {/* ── Mobile Overlay ── */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', zIndex: 40 }}
        />
      )}

      {/* ── Sidebar ── */}
      <aside style={{
        width: 260,
        background: 'rgba(10, 22, 40, 0.95)',
        borderRight: '1px solid rgba(0, 212, 255, 0.1)',
        display: 'flex',
        flexDirection: 'column',
        position: 'relative',
        zIndex: 50,
        backdropFilter: 'blur(20px)',
        flexShrink: 0,
        transition: 'transform 0.3s ease',
      }}>
        {/* Logo */}
        <div style={{ padding: '24px 20px', borderBottom: '1px solid rgba(0, 212, 255, 0.08)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
            <div style={{
              width: 40, height: 40, borderRadius: '12px',
              background: 'linear-gradient(135deg, #00D4FF, #8B5CF6)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: '0 0 20px rgba(0,212,255,0.3)',
            }}>
              <span style={{ fontFamily: 'Orbitron, monospace', fontWeight: 900, fontSize: '16px', color: '#050B18' }}>A</span>
            </div>
            <div>
              <p style={{ fontFamily: 'Orbitron, monospace', fontSize: '18px', fontWeight: 700, color: 'var(--astor-text)', letterSpacing: '2px' }}>ASTOR</p>
              <p style={{ fontSize: '10px', color: 'var(--astor-muted)', letterSpacing: '1px' }}>PHAROS AGENT CENTER</p>
            </div>
          </div>

          {/* Connection Status */}
          <div style={{
            padding: '8px 12px', borderRadius: '8px', marginTop: '12px',
            background: walletAddress ? 'rgba(16,255,170,0.06)' : 'rgba(107,139,173,0.06)',
            border: `1px solid ${walletAddress ? 'rgba(16,255,170,0.2)' : 'rgba(107,139,173,0.15)'}`,
            display: 'flex', alignItems: 'center', gap: '8px',
          }}>
            <div style={{
              width: 7, height: 7, borderRadius: '50%',
              background: walletAddress ? '#10FFAA' : '#6B8BAD',
              boxShadow: walletAddress ? '0 0 6px #10FFAA' : 'none',
            }} />
            <div style={{ flex: 1, overflow: 'hidden' }}>
              {walletAddress ? (
                <>
                  <p style={{ fontSize: '10px', color: '#10FFAA', marginBottom: '1px' }}>Connected · {walletType}</p>
                  <p style={{ fontSize: '10px', color: 'var(--astor-muted)', fontFamily: 'JetBrains Mono,monospace', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {walletAddress.slice(0, 10)}...{walletAddress.slice(-6)}
                  </p>
                </>
              ) : (
                <p style={{ fontSize: '11px', color: 'var(--astor-muted)' }}>Not connected</p>
              )}
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav style={{ flex: 1, padding: '16px 12px', display: 'flex', flexDirection: 'column', gap: '4px', overflowY: 'auto' }}>
          {ASTOR_FEATURES.map(f => {
            const isActive = activeFeature === f.id;
            return (
              <button
                key={f.id}
                onClick={() => { setActiveFeature(f.id); setSidebarOpen(false); }}
                style={{
                  width: '100%', padding: '12px 14px',
                  borderRadius: '10px', cursor: 'pointer', textAlign: 'left',
                  display: 'flex', alignItems: 'center', gap: '12px',
                  background: isActive ? `rgba(${f.color === '#00D4FF' ? '0,212,255' : f.color === '#8B5CF6' ? '139,92,246' : f.color === '#EC4899' ? '236,72,153' : f.color === '#10FFAA' ? '16,255,170' : f.color === '#F59E0B' ? '245,158,11' : '6,182,212'}, 0.1)` : 'transparent',
                  border: isActive ? `1px solid ${f.color}30` : '1px solid transparent',
                  transition: 'all 0.2s ease',
                }}
                onMouseEnter={e => { if (!isActive) (e.currentTarget as HTMLButtonElement).style.background = 'rgba(255,255,255,0.04)'; }}
                onMouseLeave={e => { if (!isActive) (e.currentTarget as HTMLButtonElement).style.background = 'transparent'; }}
              >
                <span style={{ fontSize: '18px', width: 24, textAlign: 'center' }}>{f.icon}</span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ fontSize: '13px', fontWeight: 600, color: isActive ? f.color : 'var(--astor-text)', fontFamily: 'Sora,sans-serif', marginBottom: '1px' }}>{f.name}</p>
                  <p style={{ fontSize: '10px', color: 'var(--astor-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{f.description}</p>
                </div>
                {isActive && <div style={{ width: 3, height: 20, borderRadius: 2, background: f.color, boxShadow: `0 0 8px ${f.color}` }} />}
              </button>
            );
          })}
        </nav>

        {/* Footer */}
        <div style={{ padding: '16px', borderTop: '1px solid rgba(0,212,255,0.08)' }}>
          <p style={{ fontSize: '10px', color: 'var(--astor-muted)', textAlign: 'center', lineHeight: '1.6' }}>
            Powered by Pharos Skill Engine<br />
            <span style={{ color: 'rgba(0,212,255,0.4)' }}>v1.0.0 · Pharos Network</span>
          </p>
        </div>
      </aside>

      {/* ── Main Content ── */}
      <main style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', position: 'relative', zIndex: 1 }}>
        {/* Header */}
        <header style={{
          padding: '16px 24px',
          borderBottom: '1px solid rgba(0,212,255,0.08)',
          display: 'flex', alignItems: 'center', gap: '16px',
          background: 'rgba(10,22,40,0.5)',
          backdropFilter: 'blur(10px)',
          flexShrink: 0,
        }}>
          <div style={{ flex: 1 }}>
            <p style={{ fontFamily: 'Orbitron,monospace', fontSize: '16px', fontWeight: 700, color: 'var(--astor-text)', display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span style={{ fontSize: '18px' }}>{current?.icon}</span>
              {current?.name}
            </p>
            <p style={{ fontSize: '12px', color: 'var(--astor-muted)', marginTop: '2px' }}>{current?.description}</p>
          </div>
          {!walletAddress && activeFeature !== 'wallet' && (
            <button
              className="btn-astor btn-secondary"
              onClick={() => setActiveFeature('wallet')}
              style={{ fontSize: '12px', padding: '8px 16px' }}
            >
              🔗 Connect Wallet
            </button>
          )}
          {walletAddress && (
            <button
              className="btn-ghost btn-astor"
              onClick={() => { setWalletAddress(undefined); setWalletType(undefined); }}
              style={{ fontSize: '12px', padding: '8px 16px' }}
            >
              Disconnect
            </button>
          )}
        </header>

        {/* Content Panel */}
        <div style={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
          <div style={{ flex: 1, overflowY: 'auto' }}>
            {activeFeature === 'chat' && <ASTORChat walletAddress={walletAddress} />}
            {activeFeature === 'wallet' && (
              <WalletConnect onConnect={handleConnect} connectedAddress={walletAddress} />
            )}
            {activeFeature === 'nft' && <NFTChecker walletAddress={walletAddress} />}
            {activeFeature === 'reputation' && <WalletReputation walletAddress={walletAddress} />}
            {activeFeature === 'transaction' && <TransactionExplainer />}
            {activeFeature === 'realfi' && <RealFiMonitor walletAddress={walletAddress} />}
          </div>
        </div>
      </main>
    </div>
  );
}
