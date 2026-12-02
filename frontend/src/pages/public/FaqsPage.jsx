import ModuleScaffold from '../../components/common/ModuleScaffold';
import Button from '../../components/common/Button';

export default function FaqsPage() {
  return (
    <div className="container page-section">
      <ModuleScaffold
        title="Frequently Asked Questions"
        subtitle="Answers on registration, document uploads, tracking, and AI guidance."
        breadcrumbs={[{ label: 'Home', to: '/home' }, { label: 'FAQs' }]}
        actions={<Button to="/contact" variant="outline" size="sm">Contact Support</Button>}
        sections={[
          {
            title: 'Search & Category Filters',
            description: 'Filter questions across Applications, Documents, AI, and Appointments.',
          },
          {
            title: 'Accessible FAQ Accordions',
            description: 'Keyboard-navigable expandable Q&A items.',
          },
        ]}
      />
    </div>
  );
}
