'use client';
// components/FeatureComponents.tsx
import { useState } from 'react';

/* ───── NFT CHECKER ───── */
export function NFTChecker({ walletAddress }: { walletAddress?: string }) {
  const [contract, setContract] = useState('');
  const [tokenId, setTokenId] = useState('');
  const [result, setResult] = useState<Record<string, unknown> | null>(null);
  const [loading, setLoading] = useState(false);

  const check = async () => {
    if (!contract) return;
    setLoading(true);
    try {
      const res = await fetch('/api/nft/check', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          wallet_address: walletAddress ?? contract.slice(0, 42),
          nft_contract_address: contract,
          token_id: tokenId || undefined,
        }),
      });
      setResult(await res.json());
    } catch { setResult({ error: 'Check failed.' }); }
    finally { setLoading(false); }
  };

  return (
    <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        <div>
          <label style={{ fontSize: '12px', color: 'var(--astor-muted)', fontFamily: 'Sora,sans-serif', display: 'block', marginBottom: '6px' }}>NFT Contract Address *</label>
          <input className="astor-input" placeholder="0x..." value={contract} onChange={e => setContract(e.target.value)} />
        </div>
        <div>
          <label style={{ fontSize: '12px', color: 'var(--astor-muted)', fontFamily: 'Sora,sans-serif', display: 'block', marginBottom: '6px' }}>Token ID (optional)</label>
          <input className="astor-input" placeholder="e.g. 1234" value={tokenId} onChange={e => setTokenId(e.target.value)} />
        </div>
        {walletAddress && (
          <div style={{ padding: '8px 12px', background: 'rgba(0,212,255,0.06)', borderRadius: '8px', border: '1px solid rgba(0,212,255,0.15)', fontSize: '12px', color: 'var(--astor-blue)', fontFamily: 'JetBrains Mono,monospace' }}>
            Checking wallet: {walletAddress.slice(0,10)}...{walletAddress.slice(-6)}
          </div>
        )}
        <button className="btn-astor btn-primary" onClick={check} disabled={loading || !contract} style={{ opacity: !contract ? 0.5 : 1 }}>
          {loading ? 'Verifying...' : '🔍 Check Ownership'}
        </button>
      </div>

      {result && !('error' in result) && (
        <div className="glass-card animate-fade-in" style={{ padding: '20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
            <span style={{ fontSize: '32px' }}>{result.ownership_status ? '✅' : '❌'}</span>
            <div>
              <p style={{ fontFamily: 'Orbitron,monospace', fontSize: '16px', color: result.ownership_status ? '#10FFAA' : '#EC4899' }}>
                {result.ownership_status ? 'NFT Owned' : 'Not Owned'}
              </p>
              <p style={{ fontSize: '12px', color: 'var(--astor-muted)' }}>{result.collection_name as string}</p>
            </div>
          </div>
          <p style={{ fontSize: '13px', color: 'var(--astor-text)', lineHeight: '1.6' }}>{result.message as string}</p>
          {result.token_metadata && (
            <div style={{ marginTop: '12px', padding: '10px 14px', background: 'rgba(139,92,246,0.08)', borderRadius: '8px', border: '1px solid rgba(139,92,246,0.2)' }}>
              <p style={{ fontSize: '12px', color: '#8B5CF6' }}>
                Token: {(result.token_metadata as Record<string, string>).name} · Rarity: {(result.token_metadata as Record<string, string>).rarity}
              </p>
            </div>
          )}
        </div>
      )}
      {result && 'error' in result && (
        <p style={{ color: '#EC4899', fontSize: '13px' }}>⚠️ {result.error as string}</p>
      )}
    </div>
  );
}

/* ───── WALLET REPUTATION ───── */
export function WalletReputation({ walletAddress }: { walletAddress?: string }) {
  const [addr, setAddr] = useState(walletAddress ?? '');
  const [result, setResult] = useState<Record<string, unknown> | null>(null);
  const [loading, setLoading] = useState(false);

  const check = async () => {
    const target = addr.trim() || walletAddress;
    if (!target) return;
    setLoading(true);
    try {
      const res = await fetch('/api/wallet/reputation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ wallet_address: target }),
      });
      setResult(await res.json());
    } catch { setResult({ error: 'Analysis failed.' }); }
    finally { setLoading(false); }
  };

  const score = (result?.score as number) ?? 0;
  const getScoreColor = (s: number) => s >= 81 ? '#10FFAA' : s >= 61 ? '#8B5CF6' : s >= 41 ? '#00D4FF' : s >= 21 ? '#F59E0B' : '#6B8BAD';

  return (
    <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div style={{ display: 'flex', gap: '10px' }}>
        <input className="astor-input" style={{ flex: 1 }} placeholder={walletAddress ?? '0x wallet address...'} value={addr} onChange={e => setAddr(e.target.value)} />
        <button className="btn-astor btn-primary" onClick={check} disabled={loading} style={{ whiteSpace: 'nowrap' }}>
          {loading ? 'Analyzing...' : '⭐ Analyze'}
        </button>
      </div>

      {result && !('error' in result) && (
        <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {/* Score Circle */}
          <div className="glass-card" style={{ padding: '24px', textAlign: 'center' }}>
            <div style={{
              width: 100, height: 100, borderRadius: '50%', margin: '0 auto 16px',
              background: `conic-gradient(${getScoreColor(score)} ${score * 3.6}deg, rgba(26,58,92,0.5) 0deg)`,
              display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative',
            }}>
              <div style={{ width: 80, height: 80, borderRadius: '50%', background: 'var(--astor-surface)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                <p style={{ fontFamily: 'Orbitron,monospace', fontSize: '22px', fontWeight: 700, color: getScoreColor(score) }}>{score}</p>
                <p style={{ fontSize: '9px', color: 'var(--astor-muted)', fontFamily: 'Sora,sans-serif' }}>/ 100</p>
              </div>
            </div>
            <p style={{ fontFamily: 'Orbitron,monospace', fontSize: '16px', color: getScoreColor(score) }}>{result.level as string}</p>
            <p style={{ fontSize: '13px', color: 'var(--astor-muted)', marginTop: '8px', lineHeight: '1.6' }}>{result.summary as string}</p>
          </div>

          {/* Stats */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
            {[
              { label: 'Wallet Age', value: `${result.wallet_age_days} days` },
              { label: 'Transactions', value: result.transaction_count },
              { label: 'NFTs Held', value: result.nft_count },
              { label: 'DeFi Interactions', value: result.defi_interactions },
            ].map(s => (
              <div key={s.label} className="glass-card" style={{ padding: '14px', textAlign: 'center' }}>
                <p style={{ fontSize: '18px', fontFamily: 'Orbitron,monospace', color: 'var(--astor-blue)' }}>{s.value as string}</p>
                <p style={{ fontSize: '11px', color: 'var(--astor-muted)', marginTop: '4px' }}>{s.label}</p>
              </div>
            ))}
          </div>

          {/* Strengths */}
          {(result.strengths as string[])?.length > 0 && (
            <div className="glass-card" style={{ padding: '16px' }}>
              <p style={{ fontSize: '12px', color: '#10FFAA', fontWeight: 600, marginBottom: '10px' }}>✅ Strengths</p>
              {(result.strengths as string[]).map((s, i) => (
                <p key={i} style={{ fontSize: '13px', color: 'var(--astor-text)', marginBottom: '6px' }}>• {s}</p>
              ))}
            </div>
          )}

          {/* Suggestions */}
          {(result.suggestions as string[])?.length > 0 && (
            <div className="glass-card" style={{ padding: '16px' }}>
              <p style={{ fontSize: '12px', color: '#F59E0B', fontWeight: 600, marginBottom: '10px' }}>💡 Suggestions</p>
              {(result.suggestions as string[]).map((s, i) => (
                <p key={i} style={{ fontSize: '13px', color: 'var(--astor-text)', marginBottom: '6px' }}>• {s}</p>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/* ───── TRANSACTION EXPLAINER ───── */
export function TransactionExplainer() {
  const [txHash, setTxHash] = useState('');
  const [result, setResult] = useState<Record<string, unknown> | null>(null);
  const [loading, setLoading] = useState(false);

  const explain = async () => {
    if (!txHash.trim()) return;
    setLoading(true);
    try {
      const res = await fetch('/api/transaction/explain', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tx_hash: txHash.trim() }),
      });
      setResult(await res.json());
    } catch { setResult({ error: 'Explanation failed.' }); }
    finally { setLoading(false); }
  };

  const riskColors: Record<string, string> = { low: '#10FFAA', medium: '#F59E0B', high: '#EC4899' };

  return (
    <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        <input className="astor-input" placeholder="0x transaction hash (64 hex chars)..." value={txHash} onChange={e => setTxHash(e.target.value)} />
        <button className="btn-astor btn-primary" onClick={explain} disabled={loading || !txHash.trim()} style={{ opacity: !txHash.trim() ? 0.5 : 1 }}>
          {loading ? 'Decoding...' : '🔍 Explain Transaction'}
        </button>
      </div>

      {result && !('error' in result) && (
        <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div className="glass-card" style={{ padding: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '14px' }}>
              <div>
                <p style={{ fontFamily: 'Orbitron,monospace', fontSize: '15px', color: 'var(--astor-blue)' }}>{result.transaction_type as string}</p>
                <p style={{ fontSize: '11px', color: 'var(--astor-muted)', fontFamily: 'JetBrains Mono,monospace', marginTop: '4px' }}>
                  {txHash.slice(0, 14)}...{txHash.slice(-8)}
                </p>
              </div>
              <div style={{ textAlign: 'right' }}>
                <span style={{ padding: '4px 10px', borderRadius: '6px', fontSize: '11px', fontWeight: 600, background: 'rgba(16,255,170,0.1)', color: '#10FFAA', border: '1px solid rgba(16,255,170,0.2)' }}>
                  ✓ {result.status as string}
                </span>
                <p style={{ fontSize: '11px', marginTop: '6px', color: riskColors[result.risk_level as string] ?? '#10FFAA' }}>
                  Risk: {result.risk_level as string}
                </p>
              </div>
            </div>
            <p style={{ fontSize: '14px', color: 'var(--astor-text)', lineHeight: '1.7', padding: '12px', background: 'rgba(0,212,255,0.04)', borderRadius: '8px', border: '1px solid rgba(0,212,255,0.1)' }}>
              {result.summary as string}
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
            {[
              { label: 'From', value: result.sender as string, color: 'var(--astor-muted)' },
              { label: 'To', value: result.receiver as string, color: 'var(--astor-muted)' },
              { label: 'Tokens Moved', value: result.token_movement as string, color: 'var(--astor-blue)' },
              { label: 'Gas Fee', value: result.gas_fee as string, color: '#F59E0B' },
            ].map(item => (
              <div key={item.label} className="glass-card" style={{ padding: '14px' }}>
                <p style={{ fontSize: '10px', color: 'var(--astor-muted)', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>{item.label}</p>
                <p style={{ fontSize: '13px', color: item.color, fontFamily: 'JetBrains Mono,monospace', wordBreak: 'break-all' }}>{item.value}</p>
              </div>
            ))}
          </div>

          {(result.what_happened as string[])?.length > 0 && (
            <div className="glass-card" style={{ padding: '16px' }}>
              <p style={{ fontSize: '12px', color: 'var(--astor-blue)', fontWeight: 600, marginBottom: '10px' }}>📋 What Happened</p>
              {(result.what_happened as string[]).map((item, i) => (
                <p key={i} style={{ fontSize: '13px', color: 'var(--astor-text)', marginBottom: '8px', lineHeight: '1.6' }}>• {item}</p>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/* ───── REALFI MONITOR ───── */
export function RealFiMonitor({ walletAddress }: { walletAddress?: string }) {
  const [addr, setAddr] = useState(walletAddress ?? '');
  const [result, setResult] = useState<Record<string, unknown> | null>(null);
  const [loading, setLoading] = useState(false);

  const monitor = async () => {
    const target = addr.trim() || walletAddress;
    if (!target) return;
    setLoading(true);
    try {
      const res = await fetch('/api/realfi/monitor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ wallet_address: target }),
      });
      setResult(await res.json());
    } catch { setResult({ error: 'Monitor failed.' }); }
    finally { setLoading(false); }
  };

  const exposureColors: Record<string, string> = { low: '#10FFAA', medium: '#F59E0B', high: '#EC4899' };
  const healthColors: Record<string, string> = { excellent: '#10FFAA', healthy: '#00D4FF', 'at-risk': '#EC4899' };

  return (
    <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div style={{ display: 'flex', gap: '10px' }}>
        <input className="astor-input" style={{ flex: 1 }} placeholder={walletAddress ?? '0x wallet address...'} value={addr} onChange={e => setAddr(e.target.value)} />
        <button className="btn-astor btn-primary" onClick={monitor} disabled={loading} style={{ whiteSpace: 'nowrap' }}>
          {loading ? 'Scanning...' : '📊 Monitor'}
        </button>
      </div>

      {result && !('error' in result) && (
        <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {/* Overview */}
          <div className="glass-card" style={{ padding: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
              <div>
                <p style={{ fontSize: '11px', color: 'var(--astor-muted)', marginBottom: '4px' }}>STABLECOIN BALANCE</p>
                <p style={{ fontFamily: 'Orbitron,monospace', fontSize: '22px', color: '#10FFAA' }}>{result.stablecoin_balance as string}</p>
              </div>
              <div style={{ textAlign: 'right' }}>
                <p style={{ fontSize: '11px', color: 'var(--astor-muted)', marginBottom: '4px' }}>PORTFOLIO HEALTH</p>
                <span style={{ fontSize: '14px', fontWeight: 600, color: healthColors[result.portfolio_health as string] ?? '#00D4FF', fontFamily: 'Orbitron,monospace' }}>
                  {result.portfolio_health as string}
                </span>
              </div>
            </div>
            <p style={{ fontSize: '13px', color: 'var(--astor-text)', lineHeight: '1.6' }}>{result.summary as string}</p>
          </div>

          {/* Stats row */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
            <div className="glass-card" style={{ padding: '14px', textAlign: 'center' }}>
              <p style={{ fontSize: '11px', color: 'var(--astor-muted)', marginBottom: '6px' }}>RealFi Exposure</p>
              <p style={{ fontFamily: 'Orbitron,monospace', fontSize: '16px', color: exposureColors[result.realfi_exposure as string] ?? '#00D4FF' }}>
                {(result.realfi_exposure as string)?.toUpperCase()}
              </p>
            </div>
            <div className="glass-card" style={{ padding: '14px', textAlign: 'center' }}>
              <p style={{ fontSize: '11px', color: 'var(--astor-muted)', marginBottom: '6px' }}>DeFi TVL</p>
              <p style={{ fontFamily: 'Orbitron,monospace', fontSize: '16px', color: 'var(--astor-blue)' }}>{result.defi_tvl as string}</p>
            </div>
          </div>

          {/* Active Protocols */}
          {(result.active_protocols as string[])?.length > 0 && (
            <div className="glass-card" style={{ padding: '16px' }}>
              <p style={{ fontSize: '12px', color: 'var(--astor-blue)', fontWeight: 600, marginBottom: '12px' }}>🔗 Active Protocols</p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                {(result.active_protocols as string[]).map((p, i) => (
                  <span key={i} style={{ padding: '4px 12px', borderRadius: '20px', fontSize: '12px', background: 'rgba(139,92,246,0.1)', border: '1px solid rgba(139,92,246,0.2)', color: '#8B5CF6' }}>{p}</span>
                ))}
              </div>
            </div>
          )}

          {/* Staking Positions */}
          {(result.staking_positions as Array<Record<string,string>>)?.length > 0 && (
            <div className="glass-card" style={{ padding: '16px' }}>
              <p style={{ fontSize: '12px', color: '#10FFAA', fontWeight: 600, marginBottom: '12px' }}>🥩 Staking Positions</p>
              {(result.staking_positions as Array<Record<string,string>>).map((s, i) => (
                <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: i < (result.staking_positions as unknown[]).length - 1 ? '1px solid var(--astor-border)' : 'none' }}>
                  <div>
                    <p style={{ fontSize: '13px', color: 'var(--astor-text)' }}>{s.protocol}</p>
                    <p style={{ fontSize: '11px', color: 'var(--astor-muted)' }}>Locked: {s.locked_until}</p>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <p style={{ fontSize: '13px', color: '#10FFAA' }}>{s.amount}</p>
                    <p style={{ fontSize: '11px', color: '#F59E0B' }}>APY: {s.apy}</p>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Recommendations */}
          {(result.recommendations as string[])?.length > 0 && (
            <div className="glass-card" style={{ padding: '16px' }}>
              <p style={{ fontSize: '12px', color: '#F59E0B', fontWeight: 600, marginBottom: '10px' }}>💡 Recommendations</p>
              {(result.recommendations as string[]).map((r, i) => (
                <p key={i} style={{ fontSize: '13px', color: 'var(--astor-text)', marginBottom: '8px', lineHeight: '1.6' }}>• {r}</p>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
