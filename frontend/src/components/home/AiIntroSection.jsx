import { useState } from 'react';
import { ArrowRight, Bot, Sparkles } from 'lucide-react';
import { AI_SAMPLE_PROMPTS } from '../../data/homeData';
import Button from '../common/Button';
import StatusBadge from '../common/StatusBadge';

/**
 * Interactive AI Assistant introduction card allowing visitors to preview grounded Q&A.
 */
export default function AiIntroSection() {
  const [selectedId, setSelectedId] = useState(AI_SAMPLE_PROMPTS[0].id);
  const currentPrompt =
    AI_SAMPLE_PROMPTS.find((item) => item.id === selectedId) ||
    AI_SAMPLE_PROMPTS[0];

  return (
    <aside className="ai-intro-card" aria-labelledby="ai-intro-heading">
      <div className="stack-md">
        <div className="card-meta-row">
          <StatusBadge status="info" label="SmartGov AI Assistant" />
          <Sparkles size={18} aria-hidden="true" />
        </div>

        <div>
          <h2 id="ai-intro-heading" style={{ margin: '0 0 0.4rem', fontSize: '1.4rem' }}>
            Confused About Schemes or Documents? Ask AI.
          </h2>
          <p style={{ margin: 0, color: '#dbeafe', fontSize: '0.92rem' }}>
            Get instant, plain-language guidance grounded in official portal
            services and scheme eligibility rules. Click a sample question to preview:
          </p>
        </div>

        <div className="stack-sm">
          {AI_SAMPLE_PROMPTS.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`ai-prompt-btn ${item.id === selectedId ? 'active' : ''}`}
              onClick={() => setSelectedId(item.id)}
            >
              “{item.prompt}”
            </button>
          ))}
        </div>

        <div className="ai-answer-preview" aria-live="polite">
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.4rem',
              marginBottom: '0.4rem',
              color: 'var(--color-primary)',
              fontWeight: 600,
              fontSize: '0.84rem',
            }}
          >
            <Bot size={16} aria-hidden="true" />
            <span>AI Preview Response</span>
          </div>
          <p style={{ margin: '0 0 0.65rem', color: 'var(--color-text)' }}>
            {currentPrompt.answer}
          </p>
          <Button to={currentPrompt.linkTo} variant="secondary" size="sm">
            <span>{currentPrompt.linkLabel}</span>
            <ArrowRight size={14} aria-hidden="true" />
          </Button>
        </div>
      </div>

      <Button
        to="/ai-assistant"
        variant="secondary"
        style={{ width: '100%' }}
      >
        <Bot size={17} aria-hidden="true" />
        <span>Launch Full AI Assistant</span>
      </Button>
    </aside>
  );
}
