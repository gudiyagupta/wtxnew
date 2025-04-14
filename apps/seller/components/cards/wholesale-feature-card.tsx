export interface FeatureCardProps {
  title: string;
  description?: string;
  bulletPoints?: string[];
}

export function FeatureCard({
  title,
  description,
  bulletPoints,
}: FeatureCardProps) {
  return (
    <div className="card border-0 h-100 p-3">
      <div className="card-body">
        <h3 className="card-title text-feature-title fw-bold mb-3">{title}</h3>
        {description && (
          <p className="card-text text-feature-text mb-3">{description}</p>
        )}
        {bulletPoints && (
          <div className="d-flex flex-column gap-3">
            <ul>
              {bulletPoints.map((item, index) => (
                <li key={index} className="mb-2">
                  {item}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
