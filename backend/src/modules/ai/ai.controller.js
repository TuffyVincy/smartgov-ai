import { chatHistoryStore } from './knowledgeBase.js';
import { generateAssistantReply } from './ai.service.js';

const SUGGESTED_QUESTIONS = [
  'What documents are needed for an Income Certificate?',
  'Which scholarship schemes can college students apply for?',
  'How do I track my application or re-upload a rejected document?',
  'What are the fee and SLA for a Birth Certificate?',
];

export async function postChatMessage(req, res, next) {
  try {
    const message = String(req.body.message).trim();
    const sessionId =
      String(req.body.sessionId || '').trim() ||
      `sess-${Date.now()}-${Math.floor(100 + Math.random() * 899)}`;

    const history = chatHistoryStore.get(sessionId) || [];
    const result = await generateAssistantReply({ message, history });

    const now = new Date().toISOString();
    const userTurn = {
      id: `msg-${Date.now()}-u`,
      sender: 'user',
      text: message,
      timestamp: now,
    };
    const botTurn = {
      id: `msg-${Date.now()}-a`,
      sender: 'assistant',
      text: result.reply,
      citations: result.citations,
      timestamp: now,
    };

    const updatedHistory = [...history, userTurn, botTurn].slice(-30);
    chatHistoryStore.set(sessionId, updatedHistory);

    return res.status(200).json({
      success: true,
      data: {
        sessionId,
        reply: result.reply,
        citations: result.citations,
        providerMode: result.providerMode,
        suggestedQuestions: SUGGESTED_QUESTIONS,
        history: updatedHistory,
      },
    });
  } catch (err) {
    return next(err);
  }
}

export function getChatHistory(req, res) {
  const { sessionId } = req.params;
  const history = chatHistoryStore.get(sessionId) || [];
  return res.status(200).json({
    success: true,
    data: {
      sessionId,
      history,
      suggestedQuestions: SUGGESTED_QUESTIONS,
    },
  });
}

export function clearChatHistory(req, res) {
  const { sessionId } = req.params;
  chatHistoryStore.delete(sessionId);
  return res.status(200).json({
    success: true,
    message: 'Conversation history cleared.',
  });
}
