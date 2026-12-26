/**
 * POST /api/chat
 * Public streaming AI chat for citizens.
 * Rate-limited: 3 queries/day per IP (B2B API keys exempt).
 * Uses the swiadczenie agent from the unified agent registry.
 */

import { NextRequest } from 'next/server';
import { chatStream, aiSkonfigurowane } from '@/ai/openrouter';
import { buildAgentSystemPrompt } from '@/agents/registry';
import type { AgentContext } from '@/agents/types';
import { UserProfile, MatchResult } from '@/engine/types';
import { checkRateLimitDurable } from '@/lib/rateLimit';
import { checkApiKey, unauthorizedResponse, optionsResponse, CORS_HEADERS } from '@/lib/apiAuth';
import { oczyscWiadomosci } from '@/lib/ai/wiadomosci';
import { profilDlaAi, type ProfilDlaAi } from '@/ai/daneZdrowia';

export async function OPTIONS() {
  return optionsResponse();
}

export async function POST(request: NextRequest) {
  if (!checkApiKey(request)) return unauthorizedResponse();

  try {
    // Najpierw walidacja wejscia (zanim zuzyjemy limit i sprawdzimy klucz AI) --
    // bledne zapytanie nie powinno marnowac dziennego limitu uzytkownika ani
    // konczyc sie kodem 500. Bledny JSON / brak wiadomosci -> 400.
    let body: {
      messages?: { role: 'user' | 'assistant'; content: string }[];
      profile?: UserProfile | ProfilDlaAi | null;
      verifiedResults?: MatchResult[] | null;
      focusedBenefitId?: string | null;
    };
    try {
      body = await request.json();
    } catch {
      return new Response(JSON.stringify({ error: 'Nieprawidlowy format zapytania (oczekiwano JSON)' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json', ...CORS_HEADERS },
      });
    }

    const { profile, verifiedResults, focusedBenefitId } = body;
    const messages = oczyscWiadomosci(body.messages);

    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return new Response(JSON.stringify({ error: 'Brak wiadomosci' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json', ...CORS_HEADERS },
      });
    }

    // Klienci B2B z kluczem API -- bez limitu zapytan
    const apiKeysEnv = process.env.B2B_API_KEYS;
    const providedKey = request.headers.get('x-api-key') || request.headers.get('authorization')?.replace('Bearer ', '');
    const isBizClient = !!(apiKeysEnv && providedKey && apiKeysEnv.split(',').map(k => k.trim()).includes(providedKey));

    let remaining = 999;

    if (!isBizClient) {
      const forwarded = request.headers.get('x-forwarded-for');
      const ip = forwarded?.split(',')[0]?.trim() ?? request.headers.get('x-real-ip') ?? 'unknown';
      const { allowed, remaining: rem } = await checkRateLimitDurable(ip);
      remaining = rem;

      if (!allowed) {
        return new Response(
          JSON.stringify({
            error: 'limit',
            message: 'Osiągnąłeś dzienny limit 3 pytań do asystenta AI. wezmezadarmo.com jest projektem pro bono, utrzymywanym ze środków własnych. Limity pozwalają na to, żeby każdy mógł skorzystać z narzędzia. Limit resetuje się po 24 godzinach.',
          }),
          {
            status: 429,
            headers: {
              'Content-Type': 'application/json',
              'X-RateLimit-Remaining': '0',
              ...CORS_HEADERS,
            },
          },
        );
      }
    }

    if (!(await aiSkonfigurowane())) {
      return new Response(JSON.stringify({ error: 'Brak klucza API OpenRouter' }), {
        status: 503,
        headers: { 'Content-Type': 'application/json', ...CORS_HEADERS },
      });
    }

    // Build agent context from request data
    const agentContext: AgentContext = {
      profile: null,
      profileType: 'private',
      matchedBenefits: Array.isArray(verifiedResults) ? verifiedResults : null,
      userProfile: profile ? profilDlaAi(profile) : null, // bez danych o zdrowiu
      focusedBenefitId: focusedBenefitId ?? null,
    };

    const systemMessage = buildAgentSystemPrompt('swiadczenia', agentContext);

    const allMessages = [
      { role: 'system' as const, content: systemMessage },
      ...messages,
    ];

    const stream = await chatStream(allMessages, 'conversation');

    const encoder = new TextEncoder();
    const readable = new ReadableStream({
      async start(controller) {
        try {
          for await (const chunk of stream) {
            const content = chunk.choices[0]?.delta?.content;
            if (content) {
              controller.enqueue(encoder.encode(`data: ${JSON.stringify({ content })}\n\n`));
            }
          }
          controller.enqueue(encoder.encode('data: [DONE]\n\n'));
          controller.close();
        } catch (err) {
          controller.error(err);
        }
      },
    });

    return new Response(readable, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        Connection: 'keep-alive',
        'X-RateLimit-Remaining': String(remaining),
        ...CORS_HEADERS,
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Blad czatu';
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json', ...CORS_HEADERS },
    });
  }
}
