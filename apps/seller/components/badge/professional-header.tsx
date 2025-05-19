
export interface FeatureHeaderProps {
    title: string;
    description: string;
  }

export const FeatureHeader: React.FC<FeatureHeaderProps> = ({
  title,
  description,
}) => {
  return (
    <header className="text-center mx-auto" style={{ maxWidth: "1156px" }}>
      <div className="d-flex flex-column align-items-center gap-3">
        <h2 className="fw-bold fs-1 text-dark">
          {title}
        </h2>
        <p className="text-secondary fw-semibold" style={{ maxWidth: "808px" }}>
          {description}
        </p>
      </div>
    </header>
  );
};
