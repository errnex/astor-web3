// app/api/chat/route.ts
import Anthropic from '@anthropic-ai/sdk';
import { NextRequest, NextResponse } from 'next/server';
import { ASTOR_SYSTEM_PROMPT } from '@/lib/astor-prompt';

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

export async function POST(req: NextRequest) {
  try {
    const { messages, walletAddress } = await req.json();

    if (!messages || !Array.isArray(messages)) {
      return NextResponse.json({ error: 'Invalid messages format' }, { status: 400 });
    }

    // Build context-aware system prompt
    const systemPrompt = walletAddress
      ? `${ASTOR_SYSTEM_PROMPT}\n\nCURRENT SESSION:\nConnected Wallet: ${walletAddress}\nNetwork: Pharos`
      : ASTOR_SYSTEM_PROMPT;

    const response = await client.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1024,
      system: systemPrompt,
      messages: messages.map((m: { role: string; content: string }) => ({
        role: m.role as 'user' | 'assistant',
        content: m.content,
      })),
    });

    const textContent = response.content.find(c => c.type === 'text');
    const reply = textContent?.type === 'text' ? textContent.text : '';

    return NextResponse.json({
      reply,
      usage: response.usage,
    });
  } catch (error: unknown) {
    console.error('ASTOR Chat API error:', error);
    const message = error instanceof Error ? error.message : 'ASTOR encountered an error. Please try again.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function GET() {
  return NextResponse.json({ status: 'ASTOR Chat API is online', version: '1.0.0' });
}
