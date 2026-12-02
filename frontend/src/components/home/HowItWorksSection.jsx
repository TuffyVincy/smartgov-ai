import { HOW_IT_WORKS_STEPS } from '../../data/homeData';
import SectionHeader from '../common/SectionHeader';
import Card from '../common/Card';

/**
 * Four-step transparent citizen application workflow section.
 */
export default function HowItWorksSection() {
  return (
    <section className="section-block" aria-labelledby="how-it-works-heading">
      <div className="container">
        <SectionHeader
          titleId="how-it-works-heading"
          eyebrow="Simple Process"
          title="How SmartGov AI Works"
          subtitle="From finding the right service to downloading verified certificates in four clear steps."
        />

        <div className="grid-4">
          {HOW_IT_WORKS_STEPS.map((item) => (
            <Card key={item.step}>
              <div className="step-number" aria-hidden="true">
                {item.step}
              </div>
              <h3 className="card-title">{item.title}</h3>
              <p className="card-muted">{item.description}</p>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
