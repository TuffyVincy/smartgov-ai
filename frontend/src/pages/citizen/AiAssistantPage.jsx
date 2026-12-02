import PageHeader from '../../components/common/PageHeader';
import Card from '../../components/common/Card';
import AiChatWidget from '../../components/ai/AiChatWidget';
import Button from '../../components/common/Button';

export default function AiAssistantPage() {
  return (
    <div className="container page-section stack-lg">
      <PageHeader
        title="SmartGov AI Assistant"
        subtitle="Ask questions about services, required documents, application tracking, and welfare schemes."
        breadcrumbs={[
          { label: 'Home', to: '/home' },
          { label: 'AI Assistant' },
        ]}
        actions={
          <Button to="/schemes/recommend" variant="secondary" size="sm">
            Try Scheme Recommender
          </Button>
        }
      />

      <div className="detail-layout">
        <AiChatWidget variant="page" />

        <aside className="stack-md">
          <Card title="How AI Grounding Protects You">
            <ul className="info-list" style={{ fontSize: '0.88rem' }}>
              <li>Answers are strictly grounded in SmartGov AI&apos;s verified service and scheme catalog.</li>
              <li>All AI requests run securely through the Node.js backend—no API keys exist in the browser.</li>
              <li>Assistant responses never invent fees, deadlines, or guarantee scheme approval.</li>
            </ul>
          </Card>

          <Card title="Quick Portal Links">
            <div className="stack-sm" style={{ marginTop: '0.75rem' }}>
              <Button to="/services" variant="outline" size="sm">
                Browse 12 Services
              </Button>
              <Button to="/schemes" variant="outline" size="sm">
                Explore Schemes
              </Button>
              <Button to="/schemes/recommend" variant="primary" size="sm">
                Check Scheme Eligibility
              </Button>
            </div>
          </Card>
        </aside>
      </div>
    </div>
  );
}
