interface ContentItem {
  title: string;
  description: string;
}

interface StepCardProps {
  stepNumber: number;
  title: string;
  description: string;
  content: {
    title: string;
    items: ContentItem[];
  }[];
}

export function StepCard({
  stepNumber,
  title,
  description,
  content,
}: StepCardProps) {
  return (
    <section className="container mb-4">
      <div className="text-center text-md-start mb-3">
        <span className="fs-3 fw-bold me-2" style={{ color: '#6CC358' }}>
          Step {stepNumber}:
        </span>
        <span className="fs-3 fw-bold" style={{ color: '#011E2B' }}>
          {title}
        </span>
      </div>
      <div
        className="fw-bold mb-4 text-center text-md-start"
        style={{ color: '#828282' }}
      >
        {description}
      </div>
      <div className="row g-4">
        {content.map((section, index) => (
          <div key={index} className="col-md-6">
            <div
              className="fw-bold fs-5 mb-3 text-center text-md-start"
              style={{ color: '#011E2B' }}
            >
              {section.title}
            </div>
            {section.items.map((item, itemIndex) => (
              <div key={itemIndex} className="mb-3">
                <span className="fw-bold" style={{ color: '#011E2B' }}>
                  {item.title}
                </span>
                <span className="fw-bold" style={{ color: '#828282' }}>
                  {item.description}
                </span>
              </div>
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}
