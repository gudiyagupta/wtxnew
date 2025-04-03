
export interface FeatureCardProps {
    title: string;
    description: string;
  }
  
export const FeatureCard: React.FC<FeatureCardProps> = ({
  title,
  description,
}) => {
  return (
    <article className="card h-100 border border-1 rounded p-4 p-sm-5">
      <div className="card-body p-0 d-flex flex-column gap-4">
        <h3 className="card-title fw-bold text-dark fs-4">
          {title}
        </h3>
        <p className="card-text text-secondary fw-semibold">
          {description}
        </p>
      </div>
    </article>
  );
};