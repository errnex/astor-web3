'use client';
// components/ASTORChat.tsx
import { useState, useRef, useEffect } from 'react';

interface Message {
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

interface ASTORChatProps {
  walletAddress?: string;
}

const QUICK_PROMPTS = [
  'What wallets are supported?',
  'How do I check my NFTs?',
  'Explain RealFi to me',
  'What is a wallet reputation score?',
];

export default function ASTORChat({ walletAddress }: ASTORChatProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'assistant',
      content: `Hello! I'm **ASTOR**, your Web3 & RealFi AI navigator on the Pharos Network. 🚀\n\nI can help you with:\n• Connecting your wallet securely\n• Checking NFT ownership\n• Analyzing wallet reputation\n• Explaining transactions\n• Monitoring your RealFi assets\n\nWhat would you like to explore today?`,
      timestamp: new Date(),
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async (text?: string) => {
    const content = text ?? input.trim();
    if (!content || loading) return;
    setInput('');

    const userMsg: Message = { role: 'user', content, timestamp: new Date() };
    const updated = [...messages, userMsg];
    setMessages(updated);
    setLoading(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: updated.map(m => ({ role: m.role, content: m.content })),
          walletAddress,
        }),
      });
      const data = await res.json();
      setMessages(prev => [
        ...prev,
        { role: 'assistant', content: data.reply ?? 'Sorry, I encountered an error.', timestamp: new Date() },
      ]);
    } catch {
      setMessages(prev => [
        ...prev,
        { role: 'assistant', content: '⚠️ Connection error. Please try again.', timestamp: new Date() },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const formatContent = (text: string) => {
    return text
      .replace(/\*\*(.*?)\*\*/g, '<strong style="color: #00D4FF">$1</strong>')
      .replace(/\n•/g, '<br/>•')
      .replace(/\n/g, '<br/>');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      {/* Messages */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '16px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
        {messages.map((msg, i) => (
          <div
            key={i}
            className="animate-fade-in"
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: msg.role === 'user' ? 'flex-end' : 'flex-start',
              animationDelay: `${i * 0.05}s`,
            }}
          >
            {msg.role === 'assistant' && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                <div style={{
                  width: 24, height: 24, borderRadius: '50%',
                  background: 'linear-gradient(135deg, #00D4FF, #8B5CF6)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '11px', fontWeight: 700, color: '#050B18',
                }}>A</div>
                <span style={{ fontSize: '11px', color: 'var(--astor-muted)', fontFamily: 'Sora, sans-serif' }}>ASTOR</span>
              </div>
            )}
            <div
              className={msg.role === 'user' ? 'chat-bubble-user' : 'chat-bubble-astor'}
              style={{
                maxWidth: '85%',
                padding: '12px 16px',
                fontSize: '14px',
                lineHeight: '1.7',
                fontFamily: 'Sora, sans-serif',
                color: 'var(--astor-text)',
              }}
              dangerouslySetInnerHTML={{ __html: formatContent(msg.content) }}
            />
            <span style={{ fontSize: '10px', color: 'var(--astor-muted)', marginTop: '4px' }}>
              {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </span>
          </div>
        ))}

        {loading && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{
              width: 24, height: 24, borderRadius: '50%',
              background: 'linear-gradient(135deg, #00D4FF, #8B5CF6)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '11px', fontWeight: 700, color: '#050B18',
            }}>A</div>
            <div className="chat-bubble-astor" style={{ padding: '14px 18px', display: 'flex', gap: '6px', alignItems: 'center' }}>
              <div className="typing-dot" />
              <div className="typing-dot" />
              <div className="typing-dot" />
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Quick prompts */}
      {messages.length <= 1 && (
        <div style={{ padding: '0 16px 12px', display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          {QUICK_PROMPTS.map(p => (
            <button
              key={p}
              onClick={() => sendMessage(p)}
              style={{
                padding: '6px 14px',
                borderRadius: '20px',
                fontSize: '12px',
                cursor: 'pointer',
                background: 'rgba(0, 212, 255, 0.06)',
                border: '1px solid rgba(0, 212, 255, 0.2)',
                color: 'var(--astor-blue)',
                fontFamily: 'Sora, sans-serif',
                transition: 'all 0.2s ease',
              }}
              onMouseEnter={e => { (e.target as HTMLButtonElement).style.background = 'rgba(0, 212, 255, 0.15)'; }}
              onMouseLeave={e => { (e.target as HTMLButtonElement).style.background = 'rgba(0, 212, 255, 0.06)'; }}
            >
              {p}
            </button>
          ))}
        </div>
      )}

      {/* Input */}
      <div style={{ padding: '12px 16px', borderTop: '1px solid var(--astor-border)', display: 'flex', gap: '10px' }}>
        <input
          className="astor-input"
          style={{ flex: 1 }}
          placeholder="Ask ASTOR anything about Web3..."
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); } }}
          disabled={loading}
        />
        <button
          className="btn-astor btn-primary"
          onClick={() => sendMessage()}
          disabled={loading || !input.trim()}
          style={{ opacity: loading || !input.trim() ? 0.5 : 1, minWidth: '80px', justifyContent: 'center' }}
        >
          {loading ? '...' : 'Send'}
        </button>
      </div>
    </div>
  );
}
