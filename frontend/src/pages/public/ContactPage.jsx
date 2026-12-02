import ModuleScaffold from '../../components/common/ModuleScaffold';

export default function ContactPage() {
  return (
    <div className="container page-section">
      <ModuleScaffold
        title="Contact & Citizen Helpdesk"
        subtitle="Reach our support desk for portal help, grievances, or office inquiries."
        breadcrumbs={[{ label: 'Home', to: '/home' }, { label: 'Contact' }]}
        sections={[
          {
            title: 'Support & Grievance Form',
            description: 'Submit inquiries with optional Application Reference ID.',
          },
          {
            title: 'Helpline & Office Directory',
            description: 'Toll-free helpline, support email, and working hours.',
          },
        ]}
      />
    </div>
  );
}
