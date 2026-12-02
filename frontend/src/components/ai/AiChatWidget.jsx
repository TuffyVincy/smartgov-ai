import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bot, Maximize2, Send, Trash2, X } from 'lucide-react';
import { apiRequest } from '../../services/apiClient';

const CHAT_SESSION_KEY = 'smartgov_ai_session_id';

const DEFAULT_SUGGESTIONS = [
  'What documents are needed for an Income Certificate?',
  'Which scholarship schemes can college students apply for?',
  'How do I track my application or re-upload a rejected document?',
  'What are the fee and SLA for a Birth Certificate?',
];

const WELCOME_MESSAGE = {
  id: 'welcome-msg',
  sender: 'assistant',
  text: 'Hello! I am the SmartGov AI Assistant. Ask me about verified services, required documents, application tracking, or government schemes.',
  citations: [],
};

function getOrCreateSessionId() {
  try {
    const existing = localStorage.getItem(CHAT_SESSION_KEY);
    if (existing) return existing;
    const created = `sess-${Date.now()}-${Math.floor(100 + Math.random() * 899)}`;
    localStorage.setItem(CHAT_SESSION_KEY, created);
    return created;
  } catch {
    return `sess-${Date.now()}`;
  }
}

/**
 * Reusable AI Conversation UI supporting both a floating widget and a full-page chat panel.
 */
export default function AiChatWidget({ variant = 'floating' }) {
  const [isOpen, setIsOpen] = useState(variant === 'page');
  const [sessionId] = useState(getOrCreateSessionId);
  const [messages, setMessages] = useState([WELCOME_MESSAGE]);
  const [suggestions, setSuggestions] = useState(DEFAULT_SUGGESTIONS);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let active = true;
    apiRequest(`/ai/history/${encodeURIComponent(sessionId)}`)
      .then((res) => {
        if (!active) return;
        const serverHistory = res?.data?.history || [];
        if (serverHistory.length > 0) {
          setMessages([WELCOME_MESSAGE, ...serverHistory]);
        }
        if (res?.data?.suggestedQuestions?.length) {
          setSuggestions(res.data.suggestedQuestions);
        }
      })
      .catch(() => {
        // Keep welcome message cleanly if backend server is offline
      });
    return () => {
      active = false;
    };
  }, [sessionId]);

  const sendMessage = async (textToSend) => {
    const trimmed = String(textToSend || '').trim();
    if (!trimmed || loading) return;

    const optimisticUserMsg = {
      id: `local-${Date.now()}`,
      sender: 'user',
      text: trimmed,
    };

    setMessages((prev) => [...prev, optimisticUserMsg]);
    setInput('');
    setLoading(true);

    try {
      const res = await apiRequest('/ai/chat', {
        method: 'POST',
        body: { sessionId, message: trimmed },
      });
      const data = res?.data;
      if (data?.history?.length) {
        setMessages([WELCOME_MESSAGE, ...data.history]);
      } else {
        setMessages((prev) => [
          ...prev,
          {
            id: `bot-${Date.now()}`,
            sender: 'assistant',
            text: data?.reply || 'Response received.',
            citations: data?.citations || [],
          },
        ]);
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          sender: 'assistant',
          text:
            'Could not reach the SmartGov AI backend server (http://localhost:5000). Please start the Node.js backend to receive live verified answers—I will never invent rules or fees offline.',
          citations: [],
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleClear = async () => {
    setMessages([WELCOME_MESSAGE]);
    try {
      await apiRequest(`/ai/history/${encodeURIComponent(sessionId)}`, {
        method: 'DELETE',
      });
    } catch {
      // Ignore network errors when clearing locally
    }
  };

  if (variant === 'floating' && !isOpen) {
    return (
      <button
        type="button"
        className="floating-ai-btn"
        aria-label="Open SmartGov AI Chatbot"
        onClick={() => setIsOpen(true)}
      >
        <Bot size={18} aria-hidden="true" />
        <span>Ask SmartGov AI</span>
      </button>
    );
  }

  return (
    <section
      className={variant === 'floating' ? 'chat-floating-panel' : 'chat-page-panel'}
      aria-label="SmartGov AI Assistant conversation"
    >
      <header className="chat-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
          <Bot size={20} aria-hidden="true" />
          <div>
            <strong style={{ display: 'block', fontSize: '0.95rem' }}>
              SmartGov AI Assistant
            </strong>
            <span style={{ fontSize: '0.74rem', color: '#dbeafe' }}>
              Grounded in verified services &amp; schemes
            </span>
          </div>
        </div>

        <div className="nav-actions">
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            style={{ color: '#ffffff', minHeight: '32px', padding: '0 0.45rem' }}
            aria-label="Clear conversation history"
            title="Clear chat"
            onClick={handleClear}
          >
            <Trash2 size={15} />
          </button>

          {variant === 'floating' && (
            <>
              <Link
                to="/ai-assistant"
                className="btn btn-ghost btn-sm"
                style={{ color: '#ffffff', minHeight: '32px', padding: '0 0.45rem' }}
                aria-label="Open full AI assistant page"
                title="Expand to full page"
                onClick={() => setIsOpen(false)}
              >
                <Maximize2 size={15} />
              </Link>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                style={{ color: '#ffffff', minHeight: '32px', padding: '0 0.45rem' }}
                aria-label="Close AI chatbot"
                onClick={() => setIsOpen(false)}
              >
                <X size={17} />
              </button>
            </>
          )}
        </div>
      </header>

      <div className="chat-messages" aria-live="polite">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`chat-bubble ${
              msg.sender === 'user' ? 'chat-bubble-user' : 'chat-bubble-assistant'
            }`}
          >
            <div>{msg.text}</div>

            {msg.citations?.length > 0 && (
              <div
                style={{
                  display: 'flex',
                  gap: '0.35rem',
                  flexWrap: 'wrap',
                  marginTop: '0.6rem',
                  paddingTop: '0.5rem',
                  borderTop: '1px solid var(--color-border)',
                }}
              >
                {msg.citations.map((cite) => (
                  <Link
                    key={`${msg.id}-${cite.url}`}
                    to={cite.url}
                    className="badge badge-info"
                  >
                    {cite.title} →
                  </Link>
                ))}
              </div>
            )}
          </div>
        ))}

        {loading && (
          <div className="chat-bubble chat-bubble-assistant">
            Checking verified portal records...
          </div>
        )}
      </div>

      <div className="chat-suggestions" aria-label="Suggested questions">
        {suggestions.slice(0, variant === 'floating' ? 2 : 4).map((q) => (
          <button
            key={q}
            type="button"
            className="suggestion-chip"
            onClick={() => sendMessage(q)}
          >
            {q}
          </button>
        ))}
      </div>

      <form
        className="chat-input-bar"
        onSubmit={(e) => {
          e.preventDefault();
          sendMessage(input);
        }}
      >
        <input
          type="text"
          className="form-input"
          style={{ minHeight: '40px' }}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about documents, fees, eligibility, or tracking..."
          aria-label="Type your message to SmartGov AI"
        />
        <button
          type="submit"
          className="btn btn-primary btn-sm"
          style={{ minHeight: '40px' }}
          disabled={loading || !input.trim()}
          aria-label="Send message"
        >
          <Send size={16} aria-hidden="true" />
          <span>Send</span>
        </button>
      </form>
    </section>
  );
}
