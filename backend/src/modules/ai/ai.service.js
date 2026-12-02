import { env } from '../../config/env.js';
import {
  APPLICATION_WORKFLOW_KB,
  VERIFIED_SCHEMES_KB,
  VERIFIED_SERVICES_KB,
} from './knowledgeBase.js';

const STOP_WORDS = new Set([
  'what', 'are', 'the', 'for', 'needed', 'need', 'how', 'can', 'is', 'in',
  'to', 'of', 'my', 'do', 'an', 'and', 'or', 'which', 'about', 'apply',
]);

function scoreEntry(title, bodyText, rawQuery, tokens) {
  const lowerQuery = rawQuery.toLowerCase();
  const lowerTitle = title.toLowerCase();
  const lowerBody = bodyText.toLowerCase();

  let score = 0;
  if (lowerQuery.includes(lowerTitle)) {
    score += 12;
  }

  for (const token of tokens) {
    if (lowerTitle.includes(token)) score += 3;
    else if (lowerBody.includes(token)) score += 1;
  }

  return score;
}

/**
 * Retrieves top matching verified services and schemes from the Knowledge Base.
 */
export function retrieveKnowledgeContext(query) {
  const rawQuery = String(query || '');
  const tokens = rawQuery
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((t) => t.length >= 2 && !STOP_WORDS.has(t));

  const matchedServices = VERIFIED_SERVICES_KB.map((srv) => ({
    item: srv,
    score: scoreEntry(
      srv.title,
      `${srv.category} ${srv.department} ${srv.requiredDocuments.join(' ')} ${srv.eligibility}`,
      rawQuery,
      tokens
    ),
  }))
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map((e) => e.item);

  const matchedSchemes = VERIFIED_SCHEMES_KB.map((sch) => ({
    item: sch,
    score: scoreEntry(
      sch.title,
      `${sch.category} ${sch.ministry} ${sch.summary} ${sch.benefit}`,
      rawQuery,
      tokens
    ),
  }))
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map((e) => e.item);

  return { matchedServices, matchedSchemes };
}

function buildGroundedSystemPrompt(context) {
  return [
    'You are SmartGov AI Assistant, an official citizen helpdesk guide.',
    'STRICT GROUNDING RULES:',
    '1. Answer ONLY using the verified portal records provided below.',
    '2. NEVER invent fees, processing SLAs, eligibility rules, deadlines, or scheme names not present in the context.',
    '3. If the user asks about something missing from the verified context, say clearly that official details are not available in the portal catalog and advise checking with the relevant department.',
    '4. Never guarantee scheme approval; remind users that final eligibility requires document verification.',
    '',
    'VERIFIED SERVICES:',
    JSON.stringify(context.matchedServices, null, 2),
    '',
    'VERIFIED SCHEMES:',
    JSON.stringify(context.matchedSchemes, null, 2),
    '',
    'APPLICATION & UPLOAD RULES:',
    JSON.stringify(APPLICATION_WORKFLOW_KB, null, 2),
  ].join('\n');
}

function buildGroundedFallbackReply(message, context) {
  const q = message.toLowerCase();
  const lines = [];
  const citations = [];

  if (
    q.includes('track') ||
    q.includes('status') ||
    q.includes('clarification') ||
    q.includes('re-upload') ||
    q.includes('reupload') ||
    q.includes('upload')
  ) {
    lines.push(
      `Application & Document Guidance: ${APPLICATION_WORKFLOW_KB.uploadRules} Track progress across statuses: ${APPLICATION_WORKFLOW_KB.statuses.join(' -> ')}.`
    );
    if (q.includes('clarification') || q.includes('re-upload') || q.includes('reupload')) {
      lines.push(APPLICATION_WORKFLOW_KB.reuploadRule);
    }
  }

  if (context.matchedServices.length > 0) {
    const primary = context.matchedServices[0];
    lines.push(
      `${primary.title} (${primary.department}): SLA is ${primary.sla}, prescribed fee is ${primary.fee}. Required documents: ${primary.requiredDocuments.join(', ')}. Steps: ${primary.steps}`
    );
    context.matchedServices.forEach((srv) => {
      citations.push({ type: 'service', title: srv.title, url: srv.url });
    });
  }

  if (context.matchedSchemes.length > 0) {
    const topScheme = context.matchedSchemes[0];
    lines.push(
      `${topScheme.title} (${topScheme.ministry}): ${topScheme.benefit}. ${topScheme.summary} Required documents: ${topScheme.requiredDocuments.join(', ')}. (${topScheme.deadlineNote})`
    );
    context.matchedSchemes.forEach((sch) => {
      citations.push({ type: 'scheme', title: sch.title, url: sch.url });
    });
  }

  if (lines.length === 0) {
    lines.push(
      'I can help you with verified SmartGov AI services (such as Birth, Income, Residence, Community Certificates, Pension, Scholarship, Property Tax, Driving Licence), welfare schemes, required documents, and application tracking. Please ask about a specific service, document, or scheme—I only provide verified portal information and will not invent rules or fees.'
    );
  }

  return {
    reply: lines.join('\n\n'),
    citations,
    providerMode: 'verified-kb-grounded',
  };
}

/**
 * Generates an AI reply using server-side external AI API when configured,
 * falling back cleanly to the verified-KB grounded responder.
 */
export async function generateAssistantReply({ message, history = [] }) {
  const context = retrieveKnowledgeContext(message);

  const citations = [
    ...context.matchedServices.map((s) => ({
      type: 'service',
      title: s.title,
      url: s.url,
    })),
    ...context.matchedSchemes.map((s) => ({
      type: 'scheme',
      title: s.title,
      url: s.url,
    })),
  ];

  if (env.aiApiKey) {
    try {
      const systemPrompt = buildGroundedSystemPrompt(context);
      const conversationText = history
        .slice(-6)
        .map((m) => `${m.sender === 'user' ? 'Citizen' : 'Assistant'}: ${m.text}`)
        .join('\n');

      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
        env.aiModel
      )}:generateContent?key=${encodeURIComponent(env.aiApiKey)}`;

      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 8000);

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemPrompt }] },
          contents: [
            {
              role: 'user',
              parts: [
                {
                  text: conversationText
                    ? `${conversationText}\nCitizen: ${message}`
                    : message,
                },
              ],
            },
          ],
          generationConfig: { temperature: 0.2, maxOutputTokens: 450 },
        }),
      });
      clearTimeout(timeout);

      if (response.ok) {
        const data = await response.json();
        const text =
          data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || '';
        if (text) {
          return {
            reply: text,
            citations,
            providerMode: `external-llm (${env.aiModel})`,
          };
        }
      }
    } catch {
      // Fall through cleanly to verified KB responder
    }
  }

  return buildGroundedFallbackReply(message, context);
}
