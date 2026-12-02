import ModuleScaffold from '../../components/common/ModuleScaffold';
import Button from '../../components/common/Button';

export default function AboutPage() {
  return (
    <div className="container page-section">
      <ModuleScaffold
        title="About SmartGov AI"
        subtitle="Mission, digital e-governance pillars, and responsible AI principles."
        breadcrumbs={[{ label: 'Home', to: '/home' }, { label: 'About' }]}
        actions={<Button to="/services" size="sm">Explore Services</Button>}
        sections={[
          {
            title: 'Citizen-First Digital Governance',
            description: 'Unified access to certificates, welfare schemes, and appointments.',
          },
          {
            title: 'Grounded AI Assistance',
            description: 'Recommendations and chat answers backed strictly by verified portal records.',
          },
        ]}
      />
    </div>
  );
}
