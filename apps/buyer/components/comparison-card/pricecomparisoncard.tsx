import './index.css';

interface ComparisonCardProps {
  service: string;
  location: string | null;
  details: Array<{ label: string; value: string | number } | null>;
}
const ComparisonCard: React.FC<ComparisonCardProps> = ({
  service,
  location,
  details,
}) => {
  return (
    <div className="freight-card">
      <div className="freight-card-left">
        <h3>{service}</h3>
        <p className="freight-card-location">{location}</p>
      </div>

      <div className="freight-card-right">
        {details && details.length > 0 ? (
          details.map((detail, index) => (
            <p key={index}>
              <strong>{detail?.label}:</strong> {detail?.value}
            </p>
          ))
        ) : (
          <p className="freight-card-no-details">No details available</p>
        )}
      </div>
    </div>
  );
};

export default ComparisonCard;
